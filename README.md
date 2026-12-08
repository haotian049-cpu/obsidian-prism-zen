<div align="center">

# ❄️ Obsidian Prism Zen

**让 Antigravity 变得「好看、清晰、静心、又省电」的轻量级伴生增强插件**

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)
[![Based on](https://img.shields.io/badge/Based%20on-Obsidian%20Prism-8A2BE2)](https://github.com/RMvdesi/obsidian-prism)
[![Zero Daemon](https://img.shields.io/badge/Background%20Cost-0%25%20CPU-10B981)](#四省电不给电脑添堵才是真优雅)
[![Auto Persist](https://img.shields.io/badge/Update%20Safe-SessionStart%20Hook-F59E0B)](#更新不丢改动冲突还能自愈)

*如果你也喜欢 [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) 的灵动美学，但总觉得动态壁纸有点费电、浅色模式侧边栏字太淡、长对话时底部输入框占地方——这个仅 3 个文件的轻量二次开发伴生插件，就是为你准备的。*

<br/>

<img src="assets/fullscreen-reading.jpg" width="88%" alt="全屏阅读与微玻璃胶囊效果" />

</div>

---

## ✨ 为什么做这个二次开发？

原版 `obsidian-prism` 已经把 Antigravity 的视觉拉高了好几个档次，但在日常重度写代码、读长回复时，还是有几个让人忍不住想动手的痛点：

- **强迫症难受**：动态壁纸只铺了一半，左侧列表、Chat 主页、分屏浏览器的外框各有各的色块，像打了补丁。
- **浅色模式看瞎眼**：浅色雪景下，侧边栏灰色文字几乎融进背景里，找个历史对话要眯着眼睛。
- **输入框太抢戏**：读长篇分析时，底部大输入框一直占着一块视野；想多写几行字时，又没法顺手拉高。
- **笔记本风扇狂转**：全屏视频壁纸 + 实时高斯模糊 + 120Hz 全特效，GPU 占用飙升，电池肉眼可见地掉电。

于是我们把这些痛点全部打包解决，做成了这个**零常驻进程、更新不覆盖、开箱即用**的 `Obsidian Prism Zen`！

---

## 🌟 四大核心体验

### 一、好看：强迫症福音，全窗口一体穿透

- **左侧栏、对话区、Chat 主页、浏览器分屏全打通**：不再是“右半边下雪、左半边黑块”。左侧任务栏从左到右做成了平滑渐变，自然融进右侧动态背景；打开内置浏览器分屏时，连顶部的**标签栏、地址栏和外框**都透出同一片风景，只把网页正文区域精准抠出来。
- **Chat 与 Code 视觉彻底统一**：Chat 主页的输入框、快捷标签和切换胶囊，全部对齐 Code 模式的主题质感，再也不会一边发黄一边发白。
- **多层次微玻璃折叠胶囊**：收起后不是一块单调的纯白弧形，而是带顶部高光、纵深渐变与淡淡虹彩底缘的磨砂玻璃胶囊，居中有力，看着就舒服。

<p align="center">
  <img src="assets/browser-split.jpg" width="48%" alt="浏览器分屏全链路壁纸穿透" />
  <img src="assets/chat-home.jpg" width="48%" alt="Chat 主页沉浸雪景" />
</p>

> 🎞️ **想看「胶囊展开 / 收起」与「上边缘拖拽调高」的丝滑手势？**
> 欢迎把你的录屏动图放到 `assets/demo-capsule.gif` 提 PR 一起展示！

---

### 二、清晰：浅色模式终于不用眯眼找字了

- **浅色黑体纯黑高对比**：开启浅色壁纸时，左侧列表文字自动切换为高对比黑体纯黑（`#0B0D12`），保留 `BETA` 标签与状态圆点原有的彩色提示。
- **吸顶分组标题不再叠字**：给侧边栏的「置顶 / 空闲」吸顶标题加上独立磨砂背板，列表滚过去时再也不会字叠字。
- **独立「左侧列表蒙版」滑块**：在设置 → `自定义静态 / 动态背景壁纸 (Beta)` 里，专门多了一个 **左侧列表蒙版（`0%–85%`）** 滑块，嫌字暗或嫌背景遮得多，随手一拖实时预览。

<p align="center">
  <img src="assets/sidebar-contrast.jpg" width="52%" alt="左侧列表渐变融入与黑体纯黑高对比" />
</p>

---

### 三、静心：把屏幕还给阅读，把高度还给输入

- **默认展开，点外即收**：
  - 打开对话时输入框默认正常展开，不打断思路；
  - 想专注看长回复时，**点击窗口内任意非输入框区域**（包括侧边栏或对话正文），空输入框立刻安静收起为底部的微玻璃「**向 Gemini 提问**」胶囊，底部不再有一整条水平遮挡，**文字真正铺满全屏**；
  - 想要继续提问？**单击胶囊**瞬间展开并自动聚焦光标；如果框里**已经打了字或有附件**，点外面只会失去焦点，**绝不误收起**！
- **上边缘拖拽调高，底部纹丝不动**：鼠标移到展开态输入框的正上边缘，会出现一条细长的调节握把，上下拖拽即可自由拉伸编辑区高度（下边缘与工具栏完全固定），并自动记住你的偏好高度；双击握把一键恢复默认。
- **设置面板自带开关**：嫌不想收起？在壁纸设置最下方随时关掉「**输入框自动折叠胶囊**」即可（默认开启）。

---

### 四、省电：不给电脑添堵，才是真优雅

- **把高耗电的「逐帧 GPU 模糊」搬到离线做**：
  - 原版开启实时 `blur` 后，GPU 每一帧都要对整块高分屏视频重算高斯模糊，耗电惊人。
  - 我们附赠了零依赖的 macOS 原生工具 [`tools/make-seamless-wallpaper.swift`](tools/make-seamless-wallpaper.swift)，直接把柔和的均匀柔焦**离线烘焙**进视频画面里，同时用 2 秒 `smoothstep` 交叉叠化解决视频头尾跳帧！运行时自动跳过逐帧 `filter: blur()`，既有柔焦美感，又大幅解放 GPU。
- **零 `:has()` 高频样式重算**：所有补丁选择器全部避开重型 `:has()`，AI 流式输出刷屏时更跟手。
- **3 文件零常驻后台**：伴生插件只包含 `plugin.json`、`hooks.json`、`apply-patch.mjs` 三个小文件，仅在会话启动时花 ~60ms 校验一次并立即退出，**后台 CPU 占用 `0%`**。

<div align="center">
  <img src="assets/demo-snow-loop.gif" width="70%" alt="离线柔焦 + 2秒叠化无缝循环实录" />
  <br/>
  <sub>▲ 实录证明：跨越循环接缝的 4 秒片段，离线柔焦、头尾连贯无跳帧，运行时 0 实时滤镜开销</sub>
</div>

---

## 🚀 极简一键安装（连同原版自动搞定）

> **前置条件**：只需已安装 **Node.js（>= 20）**。如果本机还没装原版 [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism)，安装脚本会**自动帮你连同原版一起装好**！

### 方式一：🤖 懒人首选 — 直接发给 AI 助手全自动安装（推荐）

把下面这段提示词直接复制发给你的 **Antigravity / Claude Code / Cursor** 等 AI 助手，它会自动完成检查、安装、校验与清理：

```text
请帮我全自动安装整套 Obsidian Prism Zen 美化与省电增强插件（仓库：https://github.com/haotian049-cpu/obsidian-prism-zen）：
1. 检查本地是否已安装 ~/.gemini/config/plugins/obsidian-prism，若未安装请自动从 https://github.com/RMvdesi/obsidian-prism 拉取安装上游底座插件；
2. 安装 obsidian-prism-zen 伴生插件（plugin.json、apply-patch.mjs 及适配我本机路径的 hooks.json）到 ~/.gemini/config/plugins/obsidian-prism-zen/，或直接执行一键安装脚本并运行补丁校验；
3. 确认所有目标文件已成功打上补丁、无语法错误且无冲突；
4. 清理安装过程中产生的所有临时文件（若有）；
5. 完成后用中文告诉我安装结果，并提醒我完全重启一次 Antigravity 生效（如我后续想把自己的动态壁纸做成离线柔焦省电版，也请附上 swift tools/make-seamless-wallpaper.swift 的用法）。
```

### 方式二：⚡ 一行命令一键安装（macOS / Linux）

```bash
curl -fsSL https://raw.githubusercontent.com/haotian049-cpu/obsidian-prism-zen/main/install.sh | bash
```

一键卸载：

```bash
curl -fsSL https://raw.githubusercontent.com/haotian049-cpu/obsidian-prism-zen/main/install.sh | bash -s -- --uninstall
```

### 方式三：🪟 跨平台 / 手动安装（Windows / macOS / Linux）

```bash
git clone https://github.com/haotian049-cpu/obsidian-prism-zen.git
cd obsidian-prism-zen
node install.mjs
```

> 安装脚本会自动将 3 个伴生文件部署到 `~/.gemini/config/plugins/obsidian-prism-zen/`，生成适配你本机路径的 `hooks.json`，并在缺失时自动补装 `obsidian-prism`，随后立刻打上增强补丁。**完全退出并重启一次 Antigravity（macOS 按 `Cmd + Q`）即可生效！**

### 附赠：自制「无缝循环 + 离线柔焦」省电壁纸（macOS）

```bash
# 用法: swift tools/make-seamless-wallpaper.swift <输入视频> <输出mp4> [模糊半径=4.5] [叠化秒数=2.0]
swift tools/make-seamless-wallpaper.swift ~/Downloads/my-snow.mp4 ~/Pictures/ObsidianPrism/slow-motion-snow-pine-forest.mp4 4.5 2.0
```

### 跨平台卸载

```bash
node install.mjs --uninstall
```

---

## 🛡️ 更新不丢改动，冲突还能自愈

很多人改插件最怕“作者一更新，我的魔改全没了”。`obsidian-prism-zen` 通过 Antigravity 的 `SessionStart` Hook 解决了这个问题：

1. 每次会话启动时，`apply-patch.mjs` 会先检查特征标记，已打好补丁则 `0ms` 跳过（返回 `{}`），绝不重复改写；
2. 一旦检测到 `obsidian-prism` 更新覆盖了文件，Hook 会在毫秒级自动重打补丁并用 `node --check` 校验语法；
3. 如果某天上游重构了代码导致锚点冲突，脚本会**自动无损回滚**冲突文件，并在会话启动时主动向 AI 报告精确的冲突位置，让 AI 帮你无缝重新适配。

---

## 🙏 致谢与开源协议

- **致敬上游**：本项目基于优秀的开源项目 [**RMvdesi/obsidian-prism**](https://github.com/RMvdesi/obsidian-prism) 进行二次开发与伴生增强，所有核心渲染底座与壁纸引擎归原作者所有，强烈建议大家也给原仓库点个 Star！
- **开源协议**：遵循上游相同的 [**GPL-3.0 License**](LICENSE)。

<div align="center">
  <b>如果这个小插件让你的 Antigravity 变得更好看、更省电、更顺手，欢迎点一颗右上角的 ⭐ Star 支持一下！</b>
</div>
