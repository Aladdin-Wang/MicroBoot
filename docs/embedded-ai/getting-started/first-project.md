# 第一次把工程交给 AI

装好 [MKLink Skill](skill.md) 并重启 AI 客户端后，不用先去整理一长串脚本或工具参数。只需要把 **工程路径、板上真实芯片型号、你想查的问题** 这三件事用自然语言告诉 AI，就可以直接开工。

---

## 一、先做好硬件连接检查

1. 用数据线将 MKLink 接入电脑，按开发板调试口接好调试线和地线：
   - **Arm Cortex-M**：走 `SWD`（V3 / V4 均支持）；
   - **先楫 HPM**：走 `JTAG`（**仅 MKLink V4 / HPMLink V4 支持，V3 不支持 HPM**）。
2. 下载器 `VCC` 默认输出 3.3 V 且内置防倒灌二极管，不会反向给下载器供电，可与外部电源同时接入；如需调整默认输出电压，或使用 V4 扩展板将 1 脚 `VREF` 与 2 脚 `VCC` 短接供电，请先修改下载器 U 盘 `Python/default_config.py`（短接供电需关闭 `cmd.set_auto_follow_vref(0)`）。
3. 如果还没了解过界面，也可以先看 [连接硬件与配置工程](../../mklink/getting-started/project-config.md)。

---

## 二、直接复制开场提示词发给 AI

把下面这段话里的工程路径和芯片型号换成你自己的，直接发给 Codex / Claude Code / Cursor：

> 我的工程在 `E:\Projects\motor`，板上实际焊接的芯片是 `STM32F103RET6`。
> 请帮我连接 MKLink，核对当前工程的构建目标、固件镜像和最新符号文件（AXF/ELF），打开上位机界面让我同步看到；先只读检查当前连接和程序运行状态，涉及烧录或修改前先跟我确认。

!!! tip "有 BootLoader 或外接 Flash 时顺带说一句"
    如果工程里有 BootLoader、参数区或外部 Flash，直接补充一句“保留 `0x08000000`～`0x08004FFF` BootLoader 区域，应用从 `0x08005000` 开始”。板上型号以实物丝印为准，工程文件夹名不一定等于真实芯片型号。

---

## 三、AI 会替你自动完成哪些核对

AI 会结合你的工程目录与实机探针状态，自动做好准备工作：

| 你手里有什么 | AI 可以怎样接手 |
| --- | --- |
| **完整工程（Keil / GCC / IAR / HPM SDK）** | 核对实际芯片、构建目标、固件与符号文件路径，按你的确认执行编译、下载与运行检查 |
| **只有 BIN / HEX 固件** | 核对准确芯片型号与镜像基址，完成在线烧录与回读校验 |
| **想按变量名看波形或定位源码** | 自动加载与固件同次构建的 AXF / ELF / OUT（内置符号解析，无需另装 `readelf`/`addr2line`） |

> 正常查看变量、画曲线、抓 RTT 日志都属于只读观测；真正执行 **烧录、写参数、改供电、改芯片保护** 前，AI 会先说明风险并等你确认。

### 实操示例：把 STM32F103 工程首次交给 Codex 核对（点击图片可放大）

![Codex 首次接入 STM32F103RC 工程：只读核对芯片 DEV_ID、固件 SHA-256 回读一致与 SuperWatch 心跳实时曲线](../../images/mklink/v052/ai-first-project-check-v052.png)

*左侧为 MKLink 0.5.2 实时 SuperWatch 波形（`g_mklink_heartbeat` 线性递增与 64 点数组波形），右侧为 Codex 自动核对芯片 ID、Flash 容量、118,272 字节应用区 SHA-256 校验及 100 ms 心跳间隔的完整汇报。*

---

## 四、首次接通后，直接顺着往下问

确认连接和程序运行正常后，不用换工具，继续在同一对话里提问即可：

- **查变量与画曲线**：
  > 打开 SuperWatch 把 `target`、`feedback`、`output` 画在一起，帮我看看有没有抖动或过冲。
- **发命令与查日志**：
  > 打开 RTT View 给板子发一个 `help`，看看现在支持哪些调试命令。
- **改完代码闭环复测**：
  > 帮我分析这个异常的原因，改完后编译下载，再按同样条件重采一次对比结果。

换板、换构建目标或重新编译后，只需提醒 AI 核对最新构建产物即可。

---

**下一步**：[编译、下载与运行检查](../workflows/flash-workflow.md) · [遇到问题先看哪一项](../workflows/debug-workflow.md) · [STM32 实战](../cases/stm32f103-rt-thread.md) · [先楫 HPM 使用指南](../../mklink/hpm/overview.md)
