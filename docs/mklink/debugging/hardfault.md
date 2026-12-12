# HardFault 定位：保留现场并定位到源码行

程序死机或进了 HardFault，**千万别先复位或重新下载**——复位会清空故障寄存器和异常栈帧，现场证据就没了。

> 先楫 HPM（RISC-V）Trap 现场排查见 [先楫 HPM 使用指南](../hpm/overview.md)。

---

## 一、3 步一键解码并定位到 C 代码行

1. 在 **配置** 页确认已加载与板上固件**同次编译**的 AXF / ELF，保持连接**不要复位**。
2. 打开 **仪表盘 → HardFault**，点击 **检查 / 诊断**。
3. 页面自动读取 `CFSR`、`HFSR`、`DFSR`、`MMFAR`、`BFAR` 与异常栈帧，直接解码出出错的 `PC`、`LR`、函数名和 **C 源码行号**（内置解析引擎，无需另装 Keil 或 `addr2line`）。

![HardFault 异常原因、故障寄存器与源码行号定位](../../images/mklink/v052/hardfault-decoded-v052.png)

---

## 二、常见故障标志速查

| 故障标志 | 常见原因 | 优先查什么 |
| --- | --- | --- |
| **IACCVIOL** | 跳到非法代码地址 | 空函数指针、栈溢出踩坏返回地址 `LR` |
| **DACCVIOL** | 非法地址读写或触发 MPU | 空指针/野指针、数组越界、MPU 权限 |
| **PRECISERR / IMPRECISERR** | 外设没开时钟、总线越界 | 看 `BFAR` 地址、外设时钟使能与 DMA 长度 |
| **UNALIGNED / DIVBYZERO / INVSTATE** | 除零、非 Thumb 跳转、未对齐访问 | 除数检查、函数指针 bit0、结构体强转 |

> **如果异常固件把 SWD 引脚锁死了**：接好硬件 **`RST` 线**，去 **在线烧录** 页勾选 **“复位下连接”** 即可擦除恢复。

---

## 三、让 AI 帮你“抓现场 → 查代码 → 修复复测”

> 程序进 HardFault 了，先不要复位。读取故障寄存器和异常栈帧，结合当前 AXF 找到对应的 C 代码行并分析原因。

改完代码重新下载后，务必在**相同触发条件下复测**，确认不再复发。

---

**相关指南**：[Memory、外设 SVD 与选项字节](memory.md) · [用 AI 定位异常](../../embedded-ai/workflows/hardfault-workflow.md) · [STM32 实战案例](../../embedded-ai/cases/stm32f103-rt-thread.md)
