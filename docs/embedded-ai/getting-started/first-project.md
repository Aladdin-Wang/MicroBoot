# 第一次把工程交给 AI

装好 [MKLink Skill](skill.md) 并重启 AI 客户端后，只要把 **工程路径、芯片型号、想查的问题** 告诉 AI，就能直接开工。

---

## 一、确认硬件已接好

1. 插上 MKLink，按开发板接口接好 `SWDIO`、`SWCLK`、`GND`（建议同时接 `RST`）。
2. `VCC` 默认输出 3.3 V 且内置防倒灌二极管，可与外部电源同接；需要调电压、自动扫描、`VREF` 跟随或屏幕/灯光亮度，直接在上位机 **配置 → 后台设置** 或 MKLink V4 彩屏菜单修改即可（详见 [连接硬件与配置工程](../../mklink/getting-started/project-config.md)）。

---

## 二、把这段话改好发给 AI

把工程路径和芯片型号换成你自己的，直接发给 **Codex / Claude Code / Gemini 反重力**：

> 我的工程在 `E:\Projects\motor`，板上实际芯片是 `STM32F103RET6`。
> 请用 MKLink 连接板子，核对工程构建目标、固件和最新 AXF/ELF，打开上位机让我同步看到；先只读检查连接和运行状态，涉及烧录或修改前先跟我确认。

> 有 BootLoader 或参数区时顺带说一句，例如：“保留 `0x08000000`～`0x08004FFF` BootLoader，应用从 `0x08005000` 开始”。

---

## 三、AI 会自动帮你核对什么

| 你提供的内容 | AI 自动完成 |
| --- | --- |
| **完整工程（Keil / GCC / IAR）** | 核对芯片型号、固件与符号路径，匹配内置烧录算法，经你确认后编译、下载并查运行状态 |
| **只有 BIN / HEX** | 按芯片丝印完整料号匹配算法，核对基址后在线烧录或打包脱机 |
| **想按变量名看波形 / 查源码** | 自动加载同次编译的 AXF / ELF / OUT（内置符号解析，无需另装工具链） |

![AI 首次接入 STM32F103RC 工程：只读核对芯片 ID、固件校验与 SuperWatch 心跳曲线](../../images/mklink/v052/ai-first-project-check-v052.png)

---

## 四、接通后直接继续提问

- **看波形**：`打开 SuperWatch（J-Scope）把 target、feedback、output 画在一起，看看有没有过冲。`
- **发命令**：`打开 RTT View 给板子发一个 help，看看支持哪些命令。`
- **闭环复测**：`帮我定位这个异常的原因，改完编译下载，再按同样条件复测对比。`

---

**下一步**：[编译、下载与运行检查](../workflows/flash-workflow.md) · [遇到问题先看哪一项](../workflows/debug-workflow.md) · [STM32 实战](../cases/stm32f103-rt-thread.md)
