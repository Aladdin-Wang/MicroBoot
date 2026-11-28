# 安装与更新 MKLink Skill（含 MCP 配置）

完整 **MKLink Skill** 让 AI 助手（Codex、Claude Code、Cursor 等具备本地文件与命令执行能力的客户端）直接通过共享后台操作 MKLink，并与桌面 / Web GUI 实时共享同一份波形、RTT 与串口数据流。

> **全程无需手敲 Python 命令**：无论是直接在线安装，还是手动下载压缩包后离线安装，你都可以直接把任务交给 AI，由它自动处理 Skill 目录放置、Python 依赖安装、内置 FLM 校验与本机 `mklink` MCP 配置。

!!! warning "务必使用官方完整 Skill 发布包（`*-Skill.zip`）"
    完整发布包内置了常用芯片的 **FLM 算法目录**、**Pack / SVD 外设描述** 以及预构建的 Web 前端资源。**不要只复制 `SKILL.md`**，也**不要使用 GitHub 自动生成的 `Source code` 压缩包**替代完整 Skill 包。

---

## 一、方式一（推荐）：直接发一句话让 AI 自动下载并安装

把下面这段提示词直接发给你的 AI 助手（如 Codex、Claude Code、Cursor），它会自动从官方下载中心获取最新完整 Skill 发布包，并完成校验、依赖安装、MCP 配置与自检：

> 请从 https://github.com/MicroKeen/Mklink-AI-Probe （备用镜像：https://gitee.com/Aladdin-Wang/Mklink-AI-Probe ）安装或更新 MKLink AI Probe 最新正式版。优先从 https://download.microkeenai.com/ 下载完整 Skill 发布包，保留 GitHub/Gitee 备用，不要用 GitHub 自动生成的源码 ZIP 或只复制 SKILL.md 替代。
>
> 请按照包内 `SKILL.md` 和 `references/install.md` 将完整 Skill 安装到当前用户的用户级 Skill 目录，安装 Web GUI、MCP 及运行所需的全部依赖，执行依赖导入自检、内置 FLM 目录自检，并配置好本机 `mklink` MCP 供当前 AI 客户端接入。
>
> 同时帮我生成快速启动网页（优先写入卷标为 `MICROKEEN` 的下载器 U 盘，未检测到下载器时写入用户桌面）。
>
> 最后启动并验证界面显示“后端正常”，向我报告 Skill 版本、内置 FLM 数量、MCP 配置状态、快速启动页位置与当前可发现的下载器；涉及烧录、供电或保护配置时先说明操作内容，不要自动执行。

### 实操界面示例（点击图片可全屏放大）

**第一步：把安装提示词直接发给 AI，等待它完成校验、依赖与 MCP 配置并回报结果：**

![第一步：在 Codex 中直接发送安装提示词，AI 自动完成下载、依赖、FLM 自检与 MCP 配置](../../images/mklink/v052/ai-install-skill-prompt.png)

**第二步：重启 AI 客户端（或新开会话）加载刚配置好的 MCP，直接用中文问 AI 怎么开始使用：**

![第二步：安装完成后重启 AI 客户端，直接用中文对话开始使用 MKLink](../../images/mklink/v052/ai-first-use-chat.png)

---

## 二、方式二（网络受限 / 手动下包）：手动下载压缩包后交给 AI 安装

如果当前电脑网络访问不便、公司内网需要手动搬运安装包，或者 AI 下载发布包较慢，**你不需要自己配置 Python 环境或手改 MCP JSON**——只需要手动把压缩包下载到本地，再交给 AI 安装即可：

### 1. 手动下载官方完整 Skill 压缩包
1. 打开 **[官方下载中心](https://download.microkeenai.com/)**（优先腾讯云高速下载，提供 [GitHub Releases](https://github.com/MicroKeen/Mklink-AI-Probe/releases/latest) 备用）。
2. 找到最新正式版下的 **完整 Skill 发布包**（文件名类似 `MKLink-AI-Probe-Skill-v0.5.x.zip`），下载到本机任意非系统盘目录（例如 `D:\Downloads\MKLink-AI-Probe-Skill-v0.5.2.zip`）。

### 2. 把压缩包路径直接交给 AI 完成安装、依赖与 MCP 配置
打开你的 AI 客户端（Codex / Claude Code / Cursor 等），把下面这段提示词（将路径替换成你实际保存的压缩包路径）直接发给 AI：

> 我已经手动下载好了 MKLink 完整 Skill 压缩包，文件路径是 `D:\Downloads\MKLink-AI-Probe-Skill-v0.5.2.zip`。
>
> 请按包内 `SKILL.md` 和 `references/install.md` 帮我完成安装：
> 1. 把完整 Skill 解压安装到当前 AI 客户端的用户级 Skill 目录；
> 2. 自动安装 Web GUI、MCP 和运行所需的全部 Python 依赖（如缺少 Python 环境或依赖冲突，请顺手帮我处理好）；
> 3. 完成依赖导入自检与内置 FLM 算法目录自检；
> 4. 自动配置好当前 AI 客户端的本机 `mklink` MCP（保留我原有的其他 MCP 服务）并生成快速启动网页。
>
> 完成后向我汇报 Skill 版本、内置 FLM 数量、MCP 配置状态和启动验证结果。

> **说明**：MKLink 内置 `pyelftools` 完成 ELF/AXF 符号解析与源码行号定位，**不需要另装 Keil 或 GNU `readelf` / `addr2line`**。

### 3. 重启 AI 客户端并一句话验收
仅安装完 Skill 文件还不会立即生效，**请重启 AI 客户端（或按客户端提示重载 MCP 后新开会话）**，然后直接发送：

> 用 MKLink 看看当前连着什么下载器和目标板，确认共享后台和 MCP 状态正常。

看到 AI 顺利识别出下载器型号、固件版本和后台状态，即说明安装全部打通。

---

## 三、如何检查与更新版本

每个会话首次加载 MKLink Skill 时，AI 会自动后台检查官方正式版更新索引（断网不影响正常离线使用）；发现新版后会主动提醒你并征求同意，**绝不自动覆盖或中断正在进行的采集**。

你也可以随时对 AI 说：

> 检查 MKLink 有没有新正式版，告诉我更新了哪些内容。

如需离线更新，只需手动下载新版 `*-Skill.zip` 后，同样把新压缩包路径发给 AI 让它执行覆盖更新即可。

### 推荐更新顺序（避免旧进程占用）
1. **先停止正在进行的采集或烧录**，再更新正在使用的客户端（桌面上位机和完整 Skill 是两套独立入口，按需更新）。
2. **重启 AI 会话并退出旧后台**：更新 Skill 后重启 AI 客户端加载新版 MCP，并在上位机 **配置 → 后台管理** 点击 **退出后台**，避免旧后台进程残留。
3. **重连后再核对下载器固件**：重新连接 MKLink 后，如提示下载器固件有新版，再按 [下载器固件升级](../../mklink/flashing/firmware-upgrade.md) 单独确认升级。

---

**下一步**：[AI 与 GUI 共享数据流协作](interfaces.md) · [第一次把工程交给 AI](first-project.md) · [安全边界与连接排障](safety.md)
