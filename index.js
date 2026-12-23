/** Host half of the temporary-chat bundle: fenced creation of side conversations with a truly fresh seed. */
import { randomUUID } from 'node:crypto'

export const name = 'temporary-chat'
export const inject = ['webServer', 'connection']

const ROUTE = '/temporary-chat/create'
const MAX_BODY_BYTES = 16 * 1024

function temporaryChatError(code, message, details) {
  const error = new Error(message)
  error.code = code
  if (details !== undefined) error.details = details
  return error
}

function writeJson(res, status, value) {
  const body = JSON.stringify(value)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.setHeader('content-length', Buffer.byteLength(body))
  res.end(body)
}

async function readJsonBody(req) {
  const chunks = []
  let bytes = 0
  for await (const chunk of req) {
    bytes += chunk.length
    if (bytes > MAX_BODY_BYTES) {
      throw temporaryChatError('temporary-chat/body-too-large', 'request body is too large')
    }
    chunks.push(chunk)
  }
  if (bytes === 0) return {}
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('body must be a JSON object')
    }
    return value
  } catch (error) {
    throw temporaryChatError('gateway/bad-request', `invalid JSON body: ${error instanceof Error ? error.message : String(error)}`)
  }
}

function errorCode(error) {
  return error !== null && typeof error === 'object' && typeof error.code === 'string'
    ? error.code
    : 'temporary-chat/failed'
}

function errorStatus(code) {
  if (code === 'gateway/bad-request' || code === 'temporary-chat/body-too-large') return 400
  if (code === 'session/not-found' || code === 'session/fork-unavailable') return 404
  if (code === 'session/agent-busy' || code === 'session/writer-held') return 409
  if (code === 'remote-access/denied') return 403
  return 500
}

function agentOptions(ctx) {
  const defaults = ctx.get('agentDefaultModel')
  if (defaults === undefined) {
    throw temporaryChatError('gateway/internal', 'the default model service is unavailable')
  }
  const current = defaults.currentSelection()
  return {
    provider: current.provider,
    model: current.model,
    ...(current.reasoningEffort === undefined ? {} : { reasoningEffort: current.reasoningEffort }),
  }
}

async function renameSession(ctx, childId, title) {
  if (typeof title !== 'string' || title.trim() === '') return
  try {
    const controller = ctx.get('sessionController')
    if (controller === undefined) return
    await controller.rename({ sessionId: childId, title: title.trim().slice(0, 160) })
  } catch (error) {
    ctx.logger?.warn?.(`temporary-chat: created "${childId}" but could not set its title: ${String(error)}`)
  }
}

async function createInherited(ctx, sourceId, title) {
  try {
    const controller = ctx.get('sessionController')
    if (controller === undefined) {
      throw temporaryChatError('gateway/internal', 'the session controller is unavailable')
    }
    const result = await controller.fork({ sessionId: sourceId, origin: 'side' })
    const childId = result.sessionId
    await renameSession(ctx, childId, title)
    return { sessionId: childId, mode: 'inherit' }
  } catch (error) {
    const code = errorCode(error)
    const partial = error && error.details && error.details.sessionId
    if (code === 'session/workspace-attach-failed' && typeof partial === 'string') {
      await renameSession(ctx, partial, title)
      return { sessionId: partial, mode: 'inherit', warning: code }
    }
    throw error
  }
}

async function createFresh(ctx, sourceId, title) {
  const controller = ctx.get('sessionController')
  const agents = ctx.get('agents')
  if (controller === undefined || agents === undefined) {
    throw temporaryChatError('gateway/internal', 'the session controller is unavailable')
  }
  const resolved = await controller.resolveAgent(sourceId)
  if ('error' in resolved) throw resolved.error
  const source = resolved.agent.session
  if (source.header.origin === 'side') {
    throw temporaryChatError('gateway/bad-request', 'a side conversation cannot be the source of another side conversation')
  }
  if (source.header.origin === 'subagent') {
    throw temporaryChatError('gateway/bad-request', 'a subagent session cannot be the source of a side conversation')
  }
  const cwd = source.header.cwd
  if (typeof cwd !== 'string' || cwd === '') {
    throw temporaryChatError('gateway/bad-request', 'the source conversation has no working directory')
  }

  const presets = ctx.get('agentPresets')
  let agentPreset
  let setup
  if (presets !== undefined) {
    const recorded = presets.presetForSession(source) ?? source.header.agentPreset
    const resolvedPreset = await presets.resolve(recorded)
    agentPreset = resolvedPreset.id
    setup = async (agentCtx) => {
      await presets.mount(agentCtx, agentPreset)
    }
  }

  const childId = `session-${randomUUID()}`
  const handle = await agents.create({
    sessionId: childId,
    meta: {
      cwd,
      origin: 'side',
      parentSession: sourceId,
      ...(agentPreset === undefined ? {} : { agentPreset }),
    },
    agentOptions: agentOptions(ctx),
    ...(setup === undefined ? {} : { setup }),
  })
  const actualId = handle.agent.id

  await renameSession(ctx, actualId, title)
  return { sessionId: actualId, mode: 'fresh' }
}

/**
 * Blank temporary chats must not belong to a Workspace: DSH's New Session
 * reuses the first blank Workspace member, so a hidden side-origin blank
 * makes a normal new conversation vanish into a hidden row. Older versions
 * attached fresh temporary chats, so release any of those leftovers on load.
 */
async function releaseBlankSideChats(ctx) {
  const controller = ctx.get('sessionController')
  const registry = ctx.get('workspaceRegistry')
  if (controller === undefined || registry === undefined || typeof controller.list !== 'function') return
  const abort = new AbortController()
  try {
    const visible = await controller.list({}, abort.signal)
    const blanks = new Set()
    for (const item of visible.items) {
      if (item && item.origin === 'side' && item.blank === true) blanks.add(item.sessionId)
    }
    if (blanks.size === 0) return
    let released = 0
    for (const workspace of registry.list()) {
      for (const sessionId of workspace.sessionIds) {
        if (!blanks.has(sessionId)) continue
        try {
          await workspace.detachSession(sessionId)
          released += 1
        } catch (error) {
          ctx.logger?.warn?.(`temporary-chat: could not release blank side chat "${sessionId}" from its workspace: ${String(error)}`)
        }
      }
    }
    if (released > 0) {
      ctx.logger?.info?.(`temporary-chat: released ${released} blank side chat(s) from workspace membership`)
    }
  } catch (error) {
    ctx.logger?.warn?.(`temporary-chat: could not inspect blank side chats: ${String(error)}`)
  }
}

async function createTemporaryChat(ctx, body) {
  const mode = body && body.mode
  const sourceId = body && body.sessionId
  const title = body && body.title
  if (mode !== 'fresh' && mode !== 'inherit') {
    throw temporaryChatError('gateway/bad-request', 'mode must be "fresh" or "inherit"')
  }
  if (typeof sourceId !== 'string' || sourceId.trim() === '') {
    throw temporaryChatError('gateway/bad-request', 'sessionId must be a non-empty string')
  }
  if (mode === 'fresh') {
    return await createFresh(ctx, sourceId, title)
  }
  return await createInherited(ctx, sourceId, title)
}

/**
 * Register the same-origin endpoint used by the sidebar picker.
 * @param ctx - Host plugin context carrying the web server and connection authentication.
 */
export function apply(ctx) {
  // Connection owns authentication and request-origin trust. Follow the same
  // injected-child admission pattern as other Host UI routes; never recreate
  // its trust or token policy here.
  let admit
  const admitted = (verdict) => !(verdict !== null && typeof verdict === 'object' && 'rejection' in verdict)
  ctx.inject(['connection.authentication'], (providerCtx) => {
    const connection = providerCtx.connection
    const call = connection.admit
    admit = (req) => admitted(call.call(connection, req))
  })

  ctx.inject(['sessionController', 'workspaceRegistry'], (serviceCtx) => {
    serviceCtx.effect(() => {
      let disposed = false
      const timer = setTimeout(() => {
        if (!disposed) void releaseBlankSideChats(ctx)
      }, 0)
      return () => {
        disposed = true
        clearTimeout(timer)
      }
    }, 'temporary-chat: release legacy blank side chats from workspaces')
  })

  ctx.effect(() => ctx.webServer.register({
    auth: 'anonymous',
    kind: 'exact',
    path: ROUTE,
    handler: async (req, res) => {
      if (admit === undefined || !admit(req)) {
        writeJson(res, 403, { ok: false, error: { code: 'forbidden', message: 'forbidden' } })
        return
      }
      if (req.method !== 'POST') {
        writeJson(res, 405, { ok: false, error: { code: 'method-error', message: 'method not allowed' } })
        return
      }
      try {
        const body = await readJsonBody(req)
        const value = await createTemporaryChat(ctx, body)
        writeJson(res, 200, { ok: true, value })
      } catch (error) {
        const code = errorCode(error)
        const message = error instanceof Error ? error.message : String(error)
        ctx.logger?.warn?.(`temporary-chat: create failed (${code}): ${message}`)
        writeJson(res, errorStatus(code), {
          ok: false,
          error: {
            code,
            message,
            ...(error && error.details !== undefined ? { details: error.details } : {}),
          },
        })
      }
    },
  }), 'temporary-chat: create route')
}
