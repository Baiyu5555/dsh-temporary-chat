# 临时对话 · Temporary chat

**在 DeepSeek Harness 的右侧边栏，与主对话并排开一条独立对话。**

临时对话适合「想基于当前内容继续追问，又不想打断主对话」的场景：左侧主对话保持原位，右侧临时对话有自己的输入框和会话记录。你可以选择复制主对话已有的上下文，也可以完全从空白开始。

> **快速开始：** 从 [最新 Release](https://github.com/Baiyu5555/dsh-temporary-chat/releases/latest) 下载安装 → 启用后打开右侧边栏的「开始」页 → 点击 **临时对话**。详见[下载与安装](#下载与安装)。

## 界面预览

### 1. 从右侧边栏进入

在右侧边栏的「开始」页点击 **临时对话**。如果右侧栏不在「开始」页，点击标签栏的 `+` 回到引导页。

![右侧边栏开始页里的临时对话卡片](docs/images/01-guide.png)

### 2. 选择起始上下文

- **沿用主对话上下文**：把主对话截至目前已完成的对话内容复制为起点，两边之后各自独立。
- **全新上下文**：不携带主对话的任何历史，从空白开始。

同一个入口还会列出此主对话下保存的临时对话，可以重新打开或归档。

![临时对话选择页，包含沿用上下文、全新上下文和已保存的临时对话](docs/images/02-context.png)

### 3. 左侧主对话，右侧临时对话

下面是一张实际界面截图：左侧主对话保持原位，右侧边栏中打开了一条临时对话。点击可查看原图。

[![实际界面：左侧主对话与右侧临时对话并排显示](docs/images/03-side-by-side.png)](docs/images/03-side-by-side.png)

## 下载与安装

### 环境要求

- DeepSeek Harness `0.3.0-rc.4`（Web / Desktop）。
- 官方侧边对话插件 [`@deepseek-ai/dsh-client-ui-sidechat`](https://www.npmjs.com/package/@deepseek-ai/dsh-client-ui-sidechat) `0.2.3-alpha.3` 已安装并启用。右侧的临时对话聊天界面由它提供。

如果还没有安装这个依赖，可以使用 DSH CLI（把 `<profile>` 换成你的 profile 名，例如 `desktop` 或 `web`）：

```sh
dsh plugin --profile <profile> add @deepseek-ai/dsh-client-ui-sidechat@0.2.3-alpha.3
```

### 方式一：在 DSH 界面安装

1. 打开 [Releases](https://github.com/Baiyu5555/dsh-temporary-chat/releases/latest)，在 **Assets** 中下载 `dsh-temporary-chat-1.1.2.tgz`，或者下载 **Source code (zip)**。
2. 解压下载的文件。压缩包里的插件目录中应该能看到 `package.json`、`index.js`、`client.js` 等文件。
3. 在 DSH 左侧打开 **插件** → **添加插件**，选择解压后的插件目录。
4. 确认 **临时对话** 已启用，然后展开右侧边栏，在「开始」页使用。

### 方式二：使用 DSH CLI 安装

在终端中执行下面任意一种：

```sh
# 直接从 GitHub 安装
dsh plugin --profile <profile> add https://github.com/Baiyu5555/dsh-temporary-chat

# 或者先下载 Release 里的 dsh-temporary-chat-1.1.2.tgz，再安装本地压缩包
dsh plugin --profile <profile> add ./dsh-temporary-chat-1.1.2.tgz
```

也可以先 `git clone https://github.com/Baiyu5555/dsh-temporary-chat.git`，再执行 `dsh plugin --profile <profile> add ./dsh-temporary-chat`。

> 首次安装后如果右侧边栏没有显示新的页面，请按 DSH 的提示刷新页面或重启。官方侧边对话插件未启用时，临时对话入口仍会显示，但页面会提示需要先启用它。

## 使用

1. 打开任意主对话并展开右侧边栏，在「开始」页点击 **临时对话**。
2. 选择 **沿用主对话上下文** 或 **全新上下文**。
3. 临时对话会在右侧边栏打开，左侧主对话保持原位；两边可以同时查看、分别输入。
4. 临时对话提示条里的 **切换临时对话** 按钮会打开入口，可再次新建，或重新打开、归档已保存的临时对话。
5. 主对话还没有已完成的一轮内容时，「沿用主对话上下文」会提示稍候或改用「全新上下文」；「全新上下文」不要求主对话已有消息。

## 行为与边界

- 临时对话是 `origin: side` 的独立会话。选择「沿用主对话上下文」时使用 DSH 内置的会话分叉；选择「全新上下文」时创建一个不带继承事件的空白会话。
- 它不会进入左侧普通会话列表，后续消息只保存在自己的会话日志中，不会写回主对话。
- 「沿用主对话上下文」复制的是开始时刻已经完成的对话前缀；之后两边各自独立。
- 临时对话保存在 DSH 的会话存储中，可从同一入口重新打开。归档后会从入口列表中移除。
- 全新的空白临时对话不会占用工作区的「新会话」名额；旧版本遗留的空白临时对话会在插件加载时自动从工作区成员关系中移除，对话本身仍会保留。
- 归档不会强制停止正在回复的临时对话；请等待回复结束后再试。归档成功会显示确认信息。已经打开在右侧栏标签里的对话不会被自动关闭。
- 与 [`dsh-notify-me`](https://www.npmjs.com/package/dsh-notify-me) 等回复完成通知配合时：如果点击通知把临时对话错误地切到了主区域，插件会自动把主对话切回来，并在原来的右侧栏标签中恢复临时对话；临时对话在右侧栏可见时，会将其最新回复标记为已读，使任务栏角标及时清除。
- 临时对话的右侧聊天界面由官方侧边对话插件提供。如果它不可用，入口页会说明原因，不会创建会话。

## 兼容性

- 已在以下组合上验证：DSH `0.3.0-rc.4` + `@deepseek-ai/dsh-client-ui-sidechat@0.2.3-alpha.3` + `dsh-notify-me@1.28.15`。
- `dsh-notify-me` 是可选的通知搭配，不安装也不影响临时对话本身。
- 不依赖 Better Sidebar。

## English quick start

**Temporary chat** adds an independent conversation to the DeepSeek Harness right sidebar, beside the main conversation. Keep the main thread untouched while you branch off with **the current context** or a **fresh context**. Both conversations keep their own history and composer.

**Requirements:** DeepSeek Harness `0.3.0-rc.4` and the official `@deepseek-ai/dsh-client-ui-sidechat@0.2.3-alpha.3` plugin installed and enabled.

**Install with the DSH CLI:**

```sh
dsh plugin --profile <profile> add @deepseek-ai/dsh-client-ui-sidechat@0.2.3-alpha.3
dsh plugin --profile <profile> add https://github.com/Baiyu5555/dsh-temporary-chat
```

You can also download `dsh-temporary-chat-1.1.2.tgz` from the [latest release](https://github.com/Baiyu5555/dsh-temporary-chat/releases/latest) and add it with `dsh plugin --profile <profile> add ./dsh-temporary-chat-1.1.2.tgz`, or extract the source archive and choose the extracted folder under **Plugins → Add plugin** in DSH.

**Use it:** open a main conversation → open the right sidebar and its **Start** page → click **Temporary chat** → choose **Use main conversation context** or **Start fresh**. The temporary chat opens in a right-sidebar tab while the main conversation stays on the left.

## 反馈

欢迎在 [GitHub Issues](https://github.com/Baiyu5555/dsh-temporary-chat/issues) 反馈问题或建议。
