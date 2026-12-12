# 安装上位机与 AI Skill

MKLink 提供两种安装方式，可单装也可同时装（共用同一后台，互不冲突）：

| 方式 | 适合场景 | 需要配 Python 吗 |
| --- | --- | :---: |
| **方式一：桌面上位机安装包（推荐新手）** | 直接点界面完成烧录、看波形、看 RTT、调串口 | **不需要**（开箱即用） |
| **方式二：完整 AI Skill（推荐 AI 协作）** | 让 Codex、Claude Code、Gemini 反重力等 AI 直接操作 MKLink | AI 自动装好 |

> 桌面上位机和 AI Skill 相互独立：只装桌面版不能让 AI 调工具；只装 AI Skill 也能通过浏览器打开同一套界面。

---

## 方式一：安装桌面上位机

1. 打开 **[官方下载中心](https://download.microkeenai.com/)**（备用：[GitHub Releases](https://github.com/MicroKeen/Mklink-AI-Probe/releases/latest)）。
2. 下载对应系统安装包：
   - **Windows x64**：下载 `*-Setup.exe` 双击安装；
   - **macOS / Linux x64**：以发布页实际提供的 `.dmg` / `.deb` / `.AppImage` 为准。
3. 插上 MKLink，打开 **MKLink AI Probe**，确认界面显示 **“后端正常”** 即可使用。

> 点击界面右下角版本号可检查更新；弹出新版本提示时可选择 **“立即安装”** 或 **“稍后”**。

---

## 方式二：一句话让 AI 安装完整 Skill 与 MCP

把下面这段话直接发给你的 AI 助手（**Codex、Claude Code、Gemini 反重力** 等）：

> 请从 https://github.com/MicroKeen/Mklink-AI-Probe 安装或更新 MKLink AI Probe 最新正式版。优先从 https://download.microkeenai.com/ 下载完整 Skill 发布包，仅在腾讯云不可用时回退到 MicroKeen GitHub Releases，不要用 GitHub 自动生成的源码 ZIP 或只复制 SKILL.md 替代。
>
> 请按照包内 `SKILL.md` 和 `references/install.md` 将完整 Skill 安装到当前用户的用户级 Skill 目录，安装 Web GUI、MCP 及运行所需的全部依赖，执行依赖导入自检、内置 FLM 目录自检，并生成本机 `mcp-config` 供当前 AI 客户端接入。
>
> 同时帮我生成快速启动网页（优先写入卷标为 `MICROKEEN` 的下载器 U 盘，未检测到下载器时写入用户桌面）。
>
> 最后启动并验证界面显示“后端正常”，向我报告 Skill 版本、内置 FLM 数量、MCP 配置状态、快速启动页位置与当前可发现的下载器；涉及烧录、供电或保护配置时先说明操作内容，不要自动执行。

装完后**重启 AI 客户端（或新开会话）**，直接用中文对话即可：

> 用 MKLink 看看当前连着什么下载器和板子，打开界面让我看一下。

![第一步：在 AI 客户端一句话安装完整 MKLink Skill](../../images/mklink/v052/ai-install-skill-prompt.png)

![第二步：安装完成后直接问 AI 开始使用](../../images/mklink/v052/ai-first-use-chat.png)

> 如果网络受限，可先手动去官方下载中心下载 `*-Skill.zip`，再把压缩包路径发给 AI 完成离线安装，详见 [安装与更新 Skill](../../embedded-ai/getting-started/skill.md)。

---

## 确认安装成功

启动后看到以下 3 项即表示就绪：

1. 顶部菜单显示 **配置、仪表盘、在线烧录、脱机烧录、远程服务**；
2. 状态栏显示 **“后端正常”**；
3. 插上下载器后，**配置 → 本地设备** 能列出设备与序列号。

![MKLink 本地设备配置页面](../../images/mklink/v052/config-local-v052.png)

### 常见启动排查

| 现象 | 处理方法 |
| --- | --- |
| 桌面版能用，但 AI 找不到 MKLink 工具 | 按上方“方式二”安装完整 Skill 并**重启 AI 客户端** |
| 页面提示“无法连接本地服务” | 关闭桌面窗口会直接退出实例，重新打开应用即可；旧浏览器地址不要收藏 |
| 找不到下载器 | 换一根支持数据传输的 USB 线，在设备管理器确认 `CMSIS-DAP` 正常枚举 |

---

**下一步**：[连接硬件与配置工程](project-config.md) · [共享后台、并行调试与远程](shared-runtime-and-remote.md)
