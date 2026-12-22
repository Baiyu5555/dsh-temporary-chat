window.__ModuleLoader__.load({
  id: '@local/dsh-temporary-chat',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useRef, useState, useSyncExternalStore } = React

    const NS = 'temporary-chat'
    const STORE_KEY = 'dsh.temporary-chat.v1'
    const SIDECHAT_ADDRESS = 'dsh-resource://sidechat/session/'
    const OFFICIAL_SIDECHAT_ID = '@deepseek-ai/dsh-client-ui-sidechat'

    const zh = {
      'button.label': '临时对话',
      'guide.description': '与主对话并排查看，可选择是否沿用当前上下文',
      'page.description': '临时对话在右侧栏打开，不会写入主对话的上下文。请选择它的起始上下文。',
      'dialog.savedNote': '临时对话会保存在本机，并可从本入口重新打开。',
      'dialog.source': '主对话：{title}',
      'option.inherit.title': '沿用主对话上下文',
      'option.inherit.description': '以主对话目前已完成的内容作为起点；之后的新消息只留在这段临时对话中。',
      'option.fresh.title': '全新上下文',
      'option.fresh.description': '不携带主对话的任何历史消息，从空白开始。',
      'option.busy': '正在开启…',
      'title.inherit': '临时对话 · 沿用',
      'title.fresh': '临时对话 · 全新',
      'mode.inherit': '沿用上下文',
      'mode.fresh': '全新上下文',
      'recent.title': '此主对话的临时对话',
      'recent.running': '回复中',
      'recent.untitled': '未命名临时对话',
      'action.archive': '归档',
      'action.switch': '切换临时对话',
      'banner.label': '临时对话',
      'banner.inherit': '这里的新消息不会写回主对话。',
      'banner.fresh': '未携带主对话历史；这里的新消息不会影响主对话。',
      'notice.created': '临时对话已创建，但会话列表尚未同步。它已保存在当前主对话的临时对话列表中，请稍后重新打开此页。',
      'notice.archived': '已归档「{title}」。',
      'error.noCompleted': '当前主对话还没有已完成的一轮内容。请等待回复完成，或选择「全新上下文」。',
      'error.notFound': '找不到当前主对话，它可能已被删除或归档。',
      'error.denied': '没有权限开启临时对话。',
      'error.busy': '当前对话正忙，请稍后重试。',
      'error.writerHeld': '当前对话正在被另一个窗口使用，请稍后重试。',
      'error.network': '无法连接到 DSH，请确认应用仍在运行后重试。',
      'error.invalid': '请求无效，请重试。',
      'error.archive': '归档失败：该临时对话可能正在回复中。请等待回复结束后再试。',
      'error.noViewer': '右侧对话视图不可用：请先安装并启用官方「侧边对话」插件。',
      'error.generic': '开启临时对话失败，请稍后重试。',
    }

    const en = {
      'button.label': 'Temporary chat',
      'guide.description': 'View beside the main conversation and choose whether to reuse its context',
      'page.description': 'A temporary chat opens in the right sidebar and never writes into the main conversation’s context. Choose where it should start.',
      'dialog.savedNote': 'Temporary chats are saved on this device and can be reopened from this entry.',
      'dialog.source': 'Main conversation: {title}',
      'option.inherit.title': 'Use main conversation context',
      'option.inherit.description': 'Copy the main conversation’s completed context as the starting point. Later messages stay in this temporary chat.',
      'option.fresh.title': 'Start fresh',
      'option.fresh.description': 'Start with no history from the main conversation.',
      'option.busy': 'Starting…',
      'title.inherit': 'Temporary chat · Main',
      'title.fresh': 'Temporary chat · Fresh',
      'mode.inherit': 'Main context',
      'mode.fresh': 'Fresh context',
      'recent.title': 'Temporary chats from this main conversation',
      'recent.running': 'Running',
      'recent.untitled': 'Untitled temporary chat',
      'action.archive': 'Archive',
      'action.switch': 'Switch temporary chat',
      'banner.label': 'Temporary chat',
      'banner.inherit': 'New messages here never enter the main conversation.',
      'banner.fresh': 'No main-conversation history is included, and new messages here stay separate.',
      'notice.created': 'The temporary chat was created, but the session list has not refreshed yet. It is saved in this main conversation’s temporary-chat list; reopen this page in a moment.',
      'notice.archived': 'Archived “{title}”.',
      'error.noCompleted': 'This conversation has no completed turn to copy yet. Wait for the reply to finish, or choose Start fresh.',
      'error.notFound': 'The main conversation could not be found. It may have been deleted or archived.',
      'error.denied': 'You do not have permission to start a temporary chat.',
      'error.busy': 'The conversation is busy. Please try again in a moment.',
      'error.writerHeld': 'The conversation is in use by another window. Please try again in a moment.',
      'error.network': 'Could not reach DSH. Check that the app is still running and try again.',
      'error.invalid': 'The request was invalid. Please try again.',
      'error.archive': 'Could not archive: the temporary chat may still be responding. Wait for it to finish and try again.',
      'error.noViewer': 'The right-side conversation view is unavailable. Install and enable the official Side chat plugin first.',
      'error.generic': 'Could not start the temporary chat. Please try again.',
    }

    const CSS = `
.dsh-tempchat-page {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  padding: 22px 18px 28px;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.5;
}
.dsh-tempchat-page-inner {
  box-sizing: border-box;
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
}
.dsh-tempchat-page-head {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.dsh-tempchat-heading-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.dsh-tempchat-page-titles { min-width: 0; }
.dsh-tempchat-page-title {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--dsw-alias-label-primary);
}
.dsh-tempchat-source {
  margin-top: 2px;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-tempchat-description {
  margin: 12px 0 6px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 1.5;
}
.dsh-tempchat-saved-note {
  margin: 0 0 14px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.45;
}
.dsh-tempchat-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(205px, 1fr));
  gap: 8px;
}
.dsh-tempchat-option {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  min-height: 84px;
  box-sizing: border-box;
  padding: 11px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 11px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease;
}
.dsh-tempchat-option:hover:not([aria-disabled="true"]) {
  border-color: var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-tempchat-option:focus-visible,
.dsh-tempchat-recent-item:focus-visible,
.dsh-tempchat-recent-remove:focus-visible,
.dsh-tempchat-banner-action:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.dsh-tempchat-option[aria-disabled="true"] { cursor: default; }
.dsh-tempchat-option[aria-disabled="true"]:not([aria-busy="true"]) { opacity: 0.56; }
.dsh-tempchat-option-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
  color: var(--dsw-alias-label-secondary);
}
.dsh-tempchat-option-text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dsh-tempchat-option-title { font-size: 13px; font-weight: 600; line-height: 1.4; }
.dsh-tempchat-option-desc { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }
.dsh-tempchat-spinner {
  flex: none;
  width: 14px;
  height: 14px;
  margin-top: 1px;
  box-sizing: border-box;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-brand-primary);
  border-radius: 50%;
  animation: dsh-tempchat-spin 0.8s linear infinite;
}
@keyframes dsh-tempchat-spin { to { transform: rotate(360deg); } }
.dsh-tempchat-error {
  margin-top: 12px;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, var(--dsw-alias-border-l1));
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.dsh-tempchat-notice {
  margin-top: 10px;
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 1.45;
}
.dsh-tempchat-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.dsh-tempchat-section-title {
  margin: 20px 0 6px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.dsh-tempchat-recent-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  max-height: 260px;
  overflow-y: auto;
}
.dsh-tempchat-recent-row {
  display: flex;
  align-items: center;
  gap: 2px;
}
.dsh-tempchat-recent-item {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  width: auto;
  box-sizing: border-box;
  padding: 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.dsh-tempchat-recent-item:hover { background: var(--dsw-alias-bg-layer-2); }
.dsh-tempchat-recent-remove {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.dsh-tempchat-recent-remove:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dsh-tempchat-recent-item[aria-disabled="true"],
.dsh-tempchat-recent-remove[aria-disabled="true"] { cursor: default; opacity: 0.56; }
.dsh-tempchat-recent-text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.dsh-tempchat-recent-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12.5px;
}
.dsh-tempchat-recent-sub {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-tempchat-banner {
  box-sizing: border-box;
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px 12px;
  flex-wrap: wrap;
  width: 100%;
  margin: 0;
  padding: 6px 8px 6px 11px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-lg, 12px);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 1.4;
}
.dsh-tempchat-banner-main {
  flex: 1 1 auto;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px 8px;
  min-width: 0;
}
.dsh-tempchat-banner-icon {
  flex: none;
  display: inline-flex;
  color: var(--dsw-alias-brand-primary);
}
.dsh-tempchat-banner-label { font-weight: 600; white-space: nowrap; }
.dsh-tempchat-pill {
  flex: none;
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  color: var(--dsw-alias-brand-primary);
  font-size: 11px;
  font-weight: 500;
  line-height: 1.6;
  white-space: nowrap;
}
.dsh-tempchat-banner-text {
  min-width: 0;
  color: var(--dsw-alias-label-secondary);
}
.dsh-tempchat-banner-action {
  flex: none;
  padding: 4px 9px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-tempchat-banner-action:hover { background: var(--dsw-alias-bg-layer-2); }
@media (prefers-reduced-motion: reduce) {
  .dsh-tempchat-option { transition: none; }
  .dsh-tempchat-spinner { animation-duration: 1.6s; }
}
`

    function useLocaleRefresh(ctx) {
      const subscribe = (listener) => ctx.locale.subscribe(listener)
      const getSnapshot = () => ctx.locale.getSnapshot()
      return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
    }

    function loadMeta() {
      try {
        const raw = globalThis.localStorage.getItem(STORE_KEY)
        if (!raw) return {}
        const parsed = JSON.parse(raw)
        return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
      } catch (_error) {
        return {}
      }
    }

    function rememberMeta(sessionId, meta) {
      try {
        const all = loadMeta()
        all[sessionId] = meta
        globalThis.localStorage.setItem(STORE_KEY, JSON.stringify(all))
      } catch (_error) {
        // The title still records the mode when localStorage is unavailable.
      }
    }

    function rootSessionId(list, fromId) {
      let id = fromId
      const seen = new Set()
      while (typeof id === 'string' && id !== '' && !seen.has(id)) {
        seen.add(id)
        const row = list.byId[id]
        if (!row) return undefined
        if (row.origin !== 'side' && row.origin !== 'subagent') return id
        if (typeof row.parentId !== 'string' || row.parentId === '') return id
        id = row.parentId
      }
      return undefined
    }

    function modeFromTitle(title) {
      return /全新|fresh/i.test(typeof title === 'string' ? title : '') ? 'fresh' : 'inherit'
    }

    function isManagedTemporaryChat(list, sessionId) {
      const known = loadMeta()[sessionId]
      if (known !== null && typeof known === 'object') return true
      const row = list.byId[sessionId]
      const title = row ? (row.title || row.displayTitle || '') : ''
      return /^(临时对话|Temporary chat)(?:\s*·|\s*\(|$)/.test(title)
    }

    function modeOf(list, sessionId) {
      const known = loadMeta()[sessionId]
      if (known && (known.mode === 'fresh' || known.mode === 'inherit')) return known.mode
      const row = list.byId[sessionId]
      return modeFromTitle(row ? (row.title || row.displayTitle || '') : '')
    }

    function parentIdOf(list, sessionId) {
      const known = loadMeta()[sessionId]
      if (known && typeof known.parentId === 'string' && known.parentId !== '') return known.parentId
      const row = list.byId[sessionId]
      return row && typeof row.parentId === 'string' && row.parentId !== '' ? row.parentId : undefined
    }

    function temporaryChildrenOf(list, sourceId) {
      const rows = []
      for (const row of Object.values(list.byId)) {
        if (row.origin === 'side' && parentIdOf(list, row.id) === sourceId && isManagedTemporaryChat(list, row.id)) {
          rows.push(row)
        }
      }
      rows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      return rows
    }

    function uniqueTitle(base, list) {
      const taken = new Set()
      for (const row of Object.values(list.byId)) {
        if (typeof row.title === 'string' && row.title !== '') taken.add(row.title)
      }
      if (!taken.has(base)) return base
      for (let index = 2; index < 1000; index += 1) {
        const candidate = base + ' (' + index + ')'
        if (!taken.has(candidate)) return candidate
      }
      return base + ' (' + Date.now() + ')'
    }

    function errorText(error, t) {
      const rpc = error && error.rpcError
      const code = (error && error.code) || (rpc && rpc.code)
      switch (code) {
        case 'session/fork-unavailable': return t('error.noCompleted')
        case 'session/not-found': return t('error.notFound')
        case 'forbidden':
        case 'remote-access/denied': return t('error.denied')
        case 'session/agent-busy': return t('error.busy')
        case 'session/writer-held': return t('error.writerHeld')
        case 'temporary-chat/network': return t('error.network')
        case 'gateway/bad-request':
        case 'temporary-chat/body-too-large': return t('error.invalid')
        case 'temporary-chat/no-viewer': return t('error.noViewer')
        default: return t('error.generic')
      }
    }

    function recentTimeLabel(timestamp, localeId) {
      if (typeof timestamp !== 'number' || !Number.isFinite(timestamp)) return ''
      try {
        return new Intl.DateTimeFormat(localeId || undefined, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(timestamp)
      } catch (_error) {
        return new Date(timestamp).toLocaleString()
      }
    }

    function temporaryChatRouteUrl(path) {
      const pageBase = typeof document !== 'undefined' && typeof document.baseURI === 'string' && document.baseURI !== ''
        ? document.baseURI
        : globalThis.location.href
      const url = new URL(pageBase)
      url.search = ''
      url.hash = ''
      if (!url.pathname.endsWith('/')) url.pathname += '/'
      return new URL(path.replace(/^\/+/, ''), url).href
    }

    async function requestTemporaryChat(payload, signal) {
      let response
      try {
        response = await fetch(temporaryChatRouteUrl('temporary-chat/create'), {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
          signal,
        })
      } catch (error) {
        const wrapped = new Error(error instanceof Error ? error.message : String(error))
        wrapped.code = 'temporary-chat/network'
        throw wrapped
      }
      let envelope = null
      try {
        envelope = await response.json()
      } catch (_error) {
        envelope = null
      }
      if (!response.ok || envelope === null || envelope.ok !== true || !envelope.value) {
        const info = envelope && envelope.error
        const error = new Error((info && info.message) || ('HTTP ' + response.status))
        error.code = (info && info.code) || 'temporary-chat/http'
        if (info && info.details !== undefined) error.details = info.details
        throw error
      }
      return envelope.value
    }

    async function waitForSessionListed(sessions, sessionId, timeoutMs) {
      if (sessions.list.getSnapshot().byId[sessionId]) return true
      try {
        if (typeof sessions.refresh === 'function') await sessions.refresh()
      } catch (_error) {
        // The live control stream may already be delivering the new row.
      }
      if (sessions.list.getSnapshot().byId[sessionId]) return true
      const until = Date.now() + timeoutMs
      while (Date.now() < until) {
        await new Promise((resolve) => globalThis.setTimeout(resolve, 50))
        if (sessions.list.getSnapshot().byId[sessionId]) return true
      }
      return Boolean(sessions.list.getSnapshot().byId[sessionId])
    }

    function sidechatAddress(childId) {
      return SIDECHAT_ADDRESS + encodeURIComponent(childId)
    }

    function openTemporaryChild(ctx, actions, childId) {
      const address = sidechatAddress(childId)
      if (actions && typeof actions.openResource === 'function') {
        actions.openResource(address, { replaceTab: true })
        return true
      }
      const right = ctx.get('sidebarRight')
      if (right && typeof right.openResource === 'function') {
        right.openResource(address)
        return true
      }
      return false
    }

    function lookupSessionStatus(ctx) {
      try {
        const direct = ctx.get('uiSession.sessionStatus')
        if (direct && typeof direct.mark === 'function') return direct
      } catch (_error) {
        // Fall through to the service's older nested shape.
      }
      try {
        const uiSession = ctx.get('uiSession')
        const nested = uiSession && uiSession.sessionStatus
        if (nested && typeof nested.mark === 'function') return nested
      } catch (_error) {
        // A deployment without the status service simply keeps the host default.
      }
      return undefined
    }

    function IconTempChat({ size = 16 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M4.5 4.1h11a1.8 1.8 0 0 1 1.8 1.8v6.3a1.8 1.8 0 0 1-1.8 1.8H9.4l-4 2.7v-2.7h-.9a1.8 1.8 0 0 1-1.8-1.8V5.9a1.8 1.8 0 0 1 1.8-1.8Z',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M10 6.7v2.5l1.7 1',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )
    }

    function IconLayers({ size = 16 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'm10 3.7 6.3 3.4L10 10.5 3.7 7.1 10 3.7Z',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'm4.1 10.6 5.9 3.2 5.9-3.2M4.1 13.5l5.9 3.1 5.9-3.1',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )
    }

    function IconSparkle({ size = 16 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M10 2.9c.5 3.7 2.2 5.4 5.9 5.9-3.7.5-5.4 2.2-5.9 5.9-.5-3.7-2.2-5.4-5.9-5.9 3.7-.5 5.4-2.2 5.9-5.9Z',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M15.3 13.4v3.2M13.7 15h3.2',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
        }),
      )
    }

    function IconArchive({ size = 15 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M3.7 4.4h12.6v3.2H3.7zM5.2 7.6v7.2a.9.9 0 0 0 .9.9h7.8a.9.9 0 0 0 .9-.9V7.6M8.3 11.2 10 12.9l1.7-1.7M10 8.4v4.2',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )
    }

    function TempChatPickerPage({ ctx, sessionId, useSessions, useTabInfo, useWorkspaces }) {
      const locale = useLocaleRefresh(ctx)
      const t = ctx.locale.bind(NS)
      const list = useSessions((state) => state)
      const workspaces = typeof useWorkspaces === 'function' ? useWorkspaces((state) => state) : undefined
      const tabInfo = typeof useTabInfo === 'function' ? useTabInfo() : undefined
      const [busy, setBusy] = useState(undefined)
      const [removingId, setRemovingId] = useState(undefined)
      const [removedIds, setRemovedIds] = useState(() => new Set())
      const [error, setError] = useState(null)
      const [notice, setNotice] = useState(null)
      const attemptRef = useRef(0)
      const requestRef = useRef(null)

      useEffect(() => () => {
        attemptRef.current += 1
        if (requestRef.current) requestRef.current.abort()
      }, [])

      const sessions = ctx.get('sessions')
      const sourceId = rootSessionId(list, sessionId) ?? sessionId
      const sourceRow = list.byId[sourceId] ?? list.byId[sessionId]
      const archived = new Set((workspaces && Array.isArray(workspaces.archivedSessionIds)) ? workspaces.archivedSessionIds : [])
      const children = sourceId
        ? temporaryChildrenOf(list, sourceId).filter((row) => !archived.has(row.id) && !removedIds.has(row.id))
        : []
      const registry = ctx.get('sidebarRightTabs')
      let sidechatReady = false
      try {
        sidechatReady = Boolean(
          registry
          && typeof registry.get === 'function'
          && registry.get('sidechat')?.id === OFFICIAL_SIDECHAT_ID,
        )
      } catch (_error) {
        sidechatReady = false
      }

      async function create(mode) {
        if (busy !== undefined) return
        if (!sidechatReady) {
          setError(t('error.noViewer'))
          return
        }
        if (!sourceId || !sessions) {
          setError(t('error.notFound'))
          return
        }
        const attempt = ++attemptRef.current
        const controller = new AbortController()
        requestRef.current = controller
        setBusy(mode)
        setError(null)
        setNotice(null)
        try {
          const title = uniqueTitle(t(mode === 'fresh' ? 'title.fresh' : 'title.inherit'), sessions.list.getSnapshot())
          const created = await requestTemporaryChat({ sessionId: sourceId, mode, title }, controller.signal)
          const childId = created.sessionId
          if (attempt !== attemptRef.current) return
          rememberMeta(childId, { mode, parentId: sourceId })
          if (created.warning) console.warn('[temporary-chat] ' + created.warning)
          if (!(await waitForSessionListed(sessions, childId, 3000))) {
            if (attempt !== attemptRef.current) return
            setNotice(t('notice.created'))
            return
          }
          if (attempt !== attemptRef.current) return
          if (!openTemporaryChild(ctx, tabInfo?.tab?.actions, childId)) {
            setError(t('error.noViewer'))
          }
        } catch (createError) {
          if (attempt !== attemptRef.current) return
          console.error('[temporary-chat] could not start a temporary chat:', createError)
          setError(errorText(createError, t))
        } finally {
          if (requestRef.current === controller) requestRef.current = null
          setBusy(undefined)
        }
      }

      function openExisting(childId) {
        if (busy !== undefined || removingId !== undefined) return
        if (!sidechatReady) {
          setError(t('error.noViewer'))
          return
        }
        if (!openTemporaryChild(ctx, tabInfo?.tab?.actions, childId)) {
          setError(t('error.noViewer'))
        }
      }

      async function archiveExisting(sessionIdToArchive) {
        if (busy !== undefined || removingId !== undefined) return
        setRemovingId(sessionIdToArchive)
        setError(null)
        setNotice(null)
        try {
          const navigation = ctx.get('uiWorkspace')
          if (!navigation || typeof navigation.archiveSession !== 'function') {
            throw new Error('archive is unavailable')
          }
          const title = list.byId[sessionIdToArchive]?.displayTitle || t('recent.untitled')
          await navigation.archiveSession(sessionIdToArchive)
          setRemovedIds((previous) => {
            const next = new Set(previous)
            next.add(sessionIdToArchive)
            return next
          })
          setNotice(t('notice.archived', { title }))
        } catch (archiveError) {
          console.error('[temporary-chat] could not archive a temporary chat:', archiveError)
          setError(t('error.archive'))
        } finally {
          setRemovingId(undefined)
        }
      }

      function optionButton(mode, icon, title, description) {
        const isLoading = busy === mode
        const unavailable = busy !== undefined || !sidechatReady
        return h(
          'button',
          {
            key: mode,
            type: 'button',
            className: 'dsh-tempchat-option',
            'data-dsh-tempchat-mode': mode,
            'aria-busy': isLoading ? 'true' : undefined,
            'aria-disabled': unavailable ? 'true' : undefined,
            onClick: () => {
              if (unavailable) return
              void create(mode)
            },
          },
          h('span', { className: 'dsh-tempchat-option-icon' }, icon),
          h(
            'span',
            { className: 'dsh-tempchat-option-text' },
            h('span', { className: 'dsh-tempchat-option-title' }, title),
            h('span', { className: 'dsh-tempchat-option-desc' }, isLoading ? t('option.busy') : description),
          ),
          isLoading ? h('span', { className: 'dsh-tempchat-spinner', 'aria-hidden': true }) : null,
        )
      }

      const sourceTitle = sourceRow ? (sourceRow.displayTitle || sourceRow.id) : ''

      return h(
        'div',
        { className: 'dsh-tempchat-page', 'data-dsh-tempchat-page': '' },
        h(
          'div',
          { className: 'dsh-tempchat-page-inner' },
          h(
            'div',
            { className: 'dsh-tempchat-page-head' },
            h('span', { className: 'dsh-tempchat-heading-icon' }, h(IconTempChat, { size: 19 })),
            h(
              'div',
              { className: 'dsh-tempchat-page-titles' },
              h('h1', { className: 'dsh-tempchat-page-title' }, t('button.label')),
              sourceTitle !== ''
                ? h('div', { className: 'dsh-tempchat-source', title: sourceTitle }, t('dialog.source', { title: sourceTitle }))
                : null,
            ),
          ),
          h('p', { className: 'dsh-tempchat-description' }, t('page.description')),
          h('p', { className: 'dsh-tempchat-saved-note' }, t('dialog.savedNote')),
          !sidechatReady
            ? h('div', { className: 'dsh-tempchat-notice', role: 'status' }, t('error.noViewer'))
            : null,
          h(
            'div',
            { className: 'dsh-tempchat-options' },
            optionButton(
              'inherit',
              h(IconLayers, { size: 16 }),
              t('option.inherit.title'),
              t('option.inherit.description'),
            ),
            optionButton(
              'fresh',
              h(IconSparkle, { size: 16 }),
              t('option.fresh.title'),
              t('option.fresh.description'),
            ),
          ),
          h(
            'span',
            { className: 'dsh-tempchat-sr-only', role: 'status', 'aria-live': 'polite' },
            busy !== undefined ? t('option.busy') : '',
          ),
          error ? h('div', { className: 'dsh-tempchat-error', role: 'alert' }, error) : null,
          notice ? h('div', { className: 'dsh-tempchat-notice', role: 'status' }, notice) : null,
          children.length > 0
            ? h(
                'div',
                { className: 'dsh-tempchat-recent' },
                h('h2', { className: 'dsh-tempchat-section-title' }, t('recent.title')),
                h(
                  'div',
                  { className: 'dsh-tempchat-recent-list' },
                  children.map((row) => {
                    const mode = modeOf(list, row.id)
                    const meta = []
                    if (row.running) meta.push(t('recent.running'))
                    meta.push(t(mode === 'fresh' ? 'mode.fresh' : 'mode.inherit'))
                    const timeLabel = recentTimeLabel(row.updatedAt, locale.active)
                    if (timeLabel !== '') meta.push(timeLabel)
                    const title = row.displayTitle || t('recent.untitled')
                    return h(
                      'div',
                      { key: row.id, className: 'dsh-tempchat-recent-row' },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'dsh-tempchat-recent-item',
                          'data-dsh-tempchat-existing': row.id,
                          'aria-disabled': busy !== undefined || removingId !== undefined ? 'true' : undefined,
                          title,
                          onClick: () => openExisting(row.id),
                        },
                        h(
                          'span',
                          { className: 'dsh-tempchat-recent-text' },
                          h('span', { className: 'dsh-tempchat-recent-title' }, title),
                          h('span', { className: 'dsh-tempchat-recent-sub' }, meta.join(' · ')),
                        ),
                      ),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'dsh-tempchat-recent-remove',
                          'data-dsh-tempchat-archive': row.id,
                          'aria-label': t('action.archive') + ' — ' + title,
                          'aria-disabled': busy !== undefined || removingId !== undefined ? 'true' : undefined,
                          title: t('action.archive') + ' — ' + title,
                          onClick: () => { void archiveExisting(row.id) },
                        },
                        h(IconArchive, { size: 15 }),
                      ),
                    )
                  }),
                ),
              )
            : null,
        ),
      )
    }

    function TempChatBanner({ ctx, sessionId, useSessions, useSessionStatus }) {
      useLocaleRefresh(ctx)
      const t = ctx.locale.bind(NS)
      const list = useSessions((state) => state)
      const statusUnread = typeof useSessionStatus === 'function'
        ? useSessionStatus((states) => Boolean(states.get(sessionId)?.completionUnread))
        : false
      const row = list.byId[sessionId]
      const isTemporary = Boolean(row && row.origin === 'side' && isManagedTemporaryChat(list, sessionId))
      const parentId = isTemporary ? parentIdOf(list, sessionId) : undefined
      const inMain = Boolean(row && row.retainedBy && (row.retainedBy.mainView || 0) > 0)
      const markingRef = useRef(false)

      // A completion notification (dsh-notify-me and similar integrations)
      // navigates by opening the notified Session in the main view. A temporary
      // conversation that was already shown beside its main conversation must
      // not replace that main conversation: put it back into the right sidebar
      // tab, where its original tab is still retained in the parent's layout.
      useEffect(() => {
        if (!isTemporary || !inMain || !parentId) return
        const navigation = ctx.get('uiWorkspace')
        const sidebar = ctx.get('sidebarRight')
        if (!navigation || typeof navigation.openSession !== 'function') return
        try {
          navigation.openSession(parentId)
        } catch (error) {
          console.warn('[temporary-chat] could not restore the main conversation after a notification jump:', error)
          return
        }
        const address = sidechatAddress(sessionId)
        try {
          if (sidebar && typeof sidebar.openResourceIn === 'function') {
            sidebar.openResourceIn(parentId, address)
          } else if (sidebar && typeof sidebar.openResource === 'function') {
            globalThis.setTimeout(() => {
              try { sidebar.openResource(address) } catch (error) {
                console.warn('[temporary-chat] could not restore the right-side temporary chat:', error)
              }
            }, 0)
          }
        } catch (error) {
          console.warn('[temporary-chat] could not restore the right-side temporary chat:', error)
        }
      }, [ctx, sessionId, parentId, isTemporary, inMain])

      // The host acknowledges completions for the focused main view only.
      // When this managed conversation is visibly rendered in the right
      // sidebar, mark its latest completion read so the unread alert and the
      // taskbar badge clear as soon as the user is looking at it again.
      useEffect(() => {
        if (!isTemporary || inMain || !statusUnread) return undefined
        let cancelled = false
        let frame = null
        const attempt = () => {
          if (cancelled || markingRef.current) return
          if (typeof document === 'undefined' || document.visibilityState !== 'visible' || !document.hasFocus()) return
          const status = lookupSessionStatus(ctx)
          if (!status) return
          markingRef.current = true
          Promise.resolve()
            .then(() => status.mark(sessionId, false))
            .catch((error) => {
              console.warn('[temporary-chat] could not acknowledge the visible temporary chat as read:', error)
            })
            .finally(() => { markingRef.current = false })
        }
        const schedule = () => {
          if (cancelled || frame !== null) return
          frame = globalThis.requestAnimationFrame(() => {
            frame = null
            attempt()
          })
        }
        const onVisibility = () => schedule()
        schedule()
        globalThis.addEventListener('focus', schedule)
        document.addEventListener('visibilitychange', onVisibility)
        return () => {
          cancelled = true
          if (frame !== null) globalThis.cancelAnimationFrame(frame)
          globalThis.removeEventListener('focus', schedule)
          document.removeEventListener('visibilitychange', onVisibility)
        }
      }, [ctx, sessionId, isTemporary, inMain, statusUnread])

      if (!row || !isTemporary || !parentId) return null
      const mode = modeOf(list, sessionId)
      const right = ctx.get('sidebarRight')
      const canSwitch = Boolean(right && typeof right.openTab === 'function')
      return h(
        'div',
        {
          className: 'dsh-tempchat-banner',
          role: 'note',
          'data-dsh-temporary-chat': mode,
        },
        h(
          'div',
          { className: 'dsh-tempchat-banner-main' },
          h('span', { className: 'dsh-tempchat-banner-icon' }, h(IconTempChat, { size: 15 })),
          h('span', { className: 'dsh-tempchat-banner-label' }, t('banner.label')),
          h('span', { className: 'dsh-tempchat-pill' }, t(mode === 'fresh' ? 'mode.fresh' : 'mode.inherit')),
          canSwitch
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'dsh-tempchat-banner-action',
                  'data-dsh-tempchat-switch': '',
                  onClick: () => right.openTab('temporary-chat'),
                },
                t('action.switch'),
              )
            : null,
          h('span', { className: 'dsh-tempchat-banner-text' }, t(mode === 'fresh' ? 'banner.fresh' : 'banner.inherit')),
        ),
      )
    }

    return {
      inject: ['slots', 'sessions', 'locale', 'sidebarRightTabs', 'sidebarRight', 'uiWorkspace'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)

        ctx.effect(() => {
          const style = document.createElement('style')
          style.setAttribute('data-dsh-plugin', '@local/dsh-temporary-chat')
          style.textContent = CSS
          document.head.appendChild(style)
          return () => style.remove()
        }, 'temporary-chat: styles')

        ctx.effect(() => ctx.locale.register(NS, 'zh', zh), 'temporary-chat: zh locale')
        ctx.effect(() => ctx.locale.register(NS, 'en', en), 'temporary-chat: en locale')

        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: '@local/dsh-temporary-chat',
          kind: 'temporary-chat',
          priority: 'extension',
          title: () => t('button.label'),
          guide: [{
            id: 'temporary-chat',
            order: 16,
            title: () => t('button.label'),
            description: () => t('guide.description'),
            icon: IconTempChat,
          }],
        }), 'temporary-chat: right sidebar guide entry')

        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: '@local/dsh-temporary-chat',
        }, (props) => h(TempChatPickerPage, { ...props, ctx })))

        ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
          name: 'conversation.input.dock',
          id: 'temporary-chat',
          order: 5,
        }, (props) => h(TempChatBanner, { ...props, ctx })))
      },
    }
  },
})
