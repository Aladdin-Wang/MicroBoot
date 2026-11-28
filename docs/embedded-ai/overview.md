# 嵌入式 AI + MKLink：让 AI 看见真实板子，你在界面同步验收

写完代码后，程序真的跑起来了吗？电机或波形为什么异常？死机停在哪一行？

通过 **MKLink Skill / MCP**，你可以把工程目录和问题直接交给 AI 助手（Codex、Claude Code、Cursor 等）。AI 通过共享后台完成 **实机抓波形 → 查代码改 Bug → 编译烧录 → 重新采样复测**，而你在桌面上位机 / Web GUI 中实时看到同一份波形和日志，每一步都有真机数据可查。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../images/mklink/v052/ai-debug-fix-flash-result.png">
    <source src="../../assets/videos/mklink/00-ai-debug-fix-flash.mp4" type="video/mp4">
  </video>
  <figcaption>真机闭环实录（MKLink V4 + 上位机 0.5.2 + Codex + STM32F103RE）：AI 自动调起 SuperWatch 采集 379 点抓到 superwatch_ch00 幅值仅 ±25（源码额外乘了 0.25）→ 移除多余缩放并调用 Keil 编译 → MKLink 在线烧录校验 → 同窗重载符号恢复采集 545 点，四路正弦波全部恢复 ±100（周期约 4.00 s）</figcaption>
</figure>

**第一步：Codex 自动打开 SuperWatch 抓到 `superwatch_ch00` 幅值仅 ±25（源码写入前额外乘了 `0.25`，其余三路均为 ±100，点击图片可放大）：**

![第一步：Codex 调起 MKLink 0.5.2 SuperWatch 抓到 ch00 幅值异常仅 ±25](../images/mklink/v052/ai-debug-capture-anomaly.png)

**第二步：Codex 移除额外缩放、重新编译并经 MKLink 在线烧录校验后，同窗恢复 SuperWatch 采集 545 点，四路正弦波全部恢复 ±100 等幅并输出修复前后对比表：**

![第二步：Codex 修复源码、编译烧录并实板复测，四路正弦波全部恢复 ±100 等幅](../images/mklink/v052/ai-debug-fix-flash-result.png)

---

## 一、3 步开启 AI 硬件调试

1. **安装完整 Skill 与 MCP**：把 [安装提示词](getting-started/skill.md) 发给 AI，由它自动下载完整 Skill 包、校验内置 FLM 并配置本机 MCP；
2. **告诉 AI 工程与问题**：提供工程目录、板上芯片型号和你关心的现象；
3. **边看界面边验收**：AI 通过共享后台与上位机共用同一份数据流，你只需盯着波形、RTT 或灵活面板确认结论。

> 我怀疑 `STM32F103RE` 板子上四路正弦波变量（`superwatch_ch00`、`superwatch_ch04`、`superwatch_ch08`、`superwatch_ch12`）幅值不一致。请用 MKLink 帮我全流程排查并修复，同时打开上位机 SuperWatch 让我全程实时看到变化。

---

## 二、按场景直接查阅工作流

| 现在想做什么 | 推荐页面 |
| --- | --- |
| 第一次安装与更新完整 Skill / MCP | [安装与更新 Skill](getting-started/skill.md) |
| 理解 GUI 与 AI 共享数据流（边展示边分析） | [AI 与 GUI 共享数据流协作](getting-started/interfaces.md) |
| 一句话让 AI 拼出专属调试界面 | [灵活面板（自定义工作台）](../mklink/observation/flexible-panels.md) |
| 第一次把自己的 Keil / IAR / GCC / HPM 工程交给 AI | [第一次把工程交给 AI](getting-started/first-project.md) |
| 不知道该先看波形、RTT 还是 Trace | [遇到问题先看哪一项](workflows/debug-workflow.md) |
| 编译、下载并核对程序是否真正在跑 | [编译、下载与运行检查](workflows/flash-workflow.md) |
| 不接串口用 RTT 命令行交互与查日志 | [RTT 命令行与日志](workflows/rtt-workflow.md) |
| 查变量、DMA 缓冲区与外设 SVD 寄存器 | [变量、内存与寄存器](workflows/memory-workflow.md) |
| 用实时曲线辅助调 PID / FOC 参数 | [用曲线调 PID / FOC](workflows/pid-workflow.md) |
| 死机保留现场并定位到源码行 | [HardFault 定位](workflows/hardfault-workflow.md) |
| 分析 RTOS 任务卡顿与中断时间线 | [看任务时间线](workflows/systemview-workflow.md) |
| 验证通过后一键生成并部署脱机烧录任务 | [准备脱机任务](workflows/offline-workflow.md) |

---

## 三、更多真机案例与对比

- **[MKLink × Arm MCU（STM32 实测）](cases/stm32f103-rt-thread.md)**：30 MHz SWD 实时波形、连续采集中实时写参、RTT 命令行与故障定位全记录；
- **[MKLink × 先楫 HPM 使用指南](../mklink/hpm/overview.md)**：30 MHz JTAG 写入 632.49 KiB/s、单变量 12.79 万次/秒与 AI 自动调参实测；
- **[MKLink 与 J-Link 对比](../mklink/mklink-vs-jlink.md)**：功能、AI 配套、性能基线与使用成本对比。
