# 嵌入式 AI + MKLink

写完代码后，板子到底跑没跑起来？波形哪里不对？死机停在哪一行？

装好 **MKLink Skill 与共享 MCP** 后，直接把工程路径和问题交给 AI（Codex、Claude Code、Gemini 反重力等）。AI 在后台自动 **抓波形 → 改代码编译 → 在线烧录 → 上板复测**，你在上位机实时同步看同一份波形和日志，每一步都有真机数据可核对。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../images/mklink/v052/ai-debug-fix-flash-result.png">
    <source src="../../assets/videos/mklink/00-ai-debug-fix-flash.mp4" type="video/mp4">
  </video>
  <figcaption>真机闭环实录（STM32F103RE）：AI 调起 SuperWatch（J-Scope）抓到 ch00 幅值异常 → 改代码 Keil 编译 → 在线烧录校验 → 同窗复测四路正弦波全部恢复 ±100</figcaption>
</figure>

![第一步：AI 调起 SuperWatch 抓到 ch00 幅值异常仅 ±25](../images/mklink/v052/ai-debug-capture-anomaly.png)

![第二步：AI 修复源码、编译烧录并实板复测，四路正弦波全部恢复 ±100](../images/mklink/v052/ai-debug-fix-flash-result.png)

---

## 一、3 步开始用 AI 调板子

1. **安装完整 Skill 与 MCP**：把 [安装提示词](getting-started/skill.md) 发给 AI，自动下载完整 Skill 包并配好本机 MCP。
2. **交代工程和现象**：告诉 AI 工程目录、芯片型号和要查的问题。
3. **在界面同步验收**：AI 操作时，直接在上位机看波形、RTT 日志或灵活面板确认结果。

> 我怀疑 `STM32F103RE` 上四路正弦波变量（`superwatch_ch00`、`superwatch_ch04`、`superwatch_ch08`、`superwatch_ch12`）幅值不一致。请用 MKLink 排查修复，并打开 SuperWatch 让我全程实时看到变化。

---

## 二、按场景直查

| 现在想做什么 | 对应页面 |
| --- | --- |
| 安装或更新完整 Skill 与 MCP | [安装与更新 Skill](getting-started/skill.md) |
| 了解 GUI 和 AI 怎么共享同一份波形/日志 | [AI 与 GUI 共享数据流协作](getting-started/interfaces.md) |
| 第一次把 Keil / IAR / GCC 工程交给 AI | [第一次把工程交给 AI](getting-started/first-project.md) |
| 一句话让 AI 搭出自定义调试看板 | [灵活面板](../mklink/observation/flexible-panels.md) |
| 不知道该先看波形、RTT 还是 Trace | [遇到问题先看哪一项](workflows/debug-workflow.md) |
| 编译、下载、SWD 被占救砖与运行检查 | [编译、下载与运行检查](workflows/flash-workflow.md) |
| 不接串口用 RTT 命令行和 24h 录盘 | [RTT 命令行与日志](workflows/rtt-workflow.md) |
| 查变量、结构体偏移、缓冲区与外设寄存器 | [变量、内存与寄存器](workflows/memory-workflow.md) |
| 用 SuperWatch（J-Scope）曲线调 PID / FOC | [用曲线调 PID / FOC](workflows/pid-workflow.md) |
| 死机保留现场并定位到 C 源码行 | [HardFault 定位](workflows/hardfault-workflow.md) |
| 看 RTOS 任务调度、中断和 CPU 占用 | [看任务时间线](workflows/systemview-workflow.md) |
| 制作 `.MKP` 脱机包、加密限次与逐板序列号 | [准备脱机任务](workflows/offline-workflow.md) |

---

## 三、实战案例与对比

- **[STM32 实测实战](cases/stm32f103-rt-thread.md)**：30 MHz SWD 实时波形、采集中改参、RTT 命令行与故障定位全过程；
- **[MKLink 与 J-Link 对比](../mklink/mklink-vs-jlink.md)**：常用功能、AI 配套、性能基线与使用成本对比。
