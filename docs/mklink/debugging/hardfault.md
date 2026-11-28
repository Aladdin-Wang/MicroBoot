# HardFault / RISC-V Trap：保留现场并定位到源码行

程序突然卡死或触发硬件异常时，**第一原则是先保留现场，不要急着复位或重新下载**。复位会清空异常寄存器与异常栈帧，导致最关键的定位证据消失。

---

## 一、Cortex-M：一键解码 HardFault 并定位源码

MKLink 内置 `pyelftools` 符号与行号解析引擎（无需另装 GNU `addr2line` / `readelf`）：

1. 在 **配置** 页确认已加载与板上固件**同次构建**的 AXF / ELF，并保持目标连接（不要复位）；
2. 打开 **仪表盘 → HardFault**，点击 **检查 / 诊断**；
3. 页面会自动读取 Cortex-M 架构故障寄存器（`CFSR`、`HFSR`、`DFSR`、`MMFAR`、`BFAR`）与异常栈帧，解码出触发异常的指令地址（`PC`）、返回地址（`LR`）以及对应的 **函数名与源码行号**。

![MKLink 0.5.2 HardFault 异常原因、故障寄存器与源码行号定位](../../images/mklink/v052/hardfault-decoded-v052.png)

### 常见故障类型速查

| 故障标志 | 典型原因 | 优先排查方向 |
| --- | --- | --- |
| **指令访问违规（IACCVIOL）** | 跳到了非法代码地址 | 函数指针为空/损坏、栈溢出破坏返回地址 `LR` |
| **数据访问违规（DACCVIOL）** | 非法地址读写或触发 MPU | 空指针/野指针解引用、数组越界、MPU 权限配置 |
| **总线错误（PRECISERR / IMPRECISERR）** | 外设未开时钟、访问非法地址或未对齐总线事务 | 查看 `BFAR` 地址、外设时钟使能状态与 DMA 越界 |
| **用法错误（UNALIGNED / DIVBYZERO / INVSTATE）** | 除零、非 Thumb 状态跳转或未对齐访问 | 检查除数边界、向量表/函数指针 bit0、结构体强转 |

!!! note "结合源码与 RTOS 栈布局复核"
    部分不精确总线错误可能不留有效 `BFAR`；RTOS 任务切换或异常入口也可能在栈上额外压栈。解码结果与候选调用栈应结合当前工程源码共同判断。

---

## 二、先楫 HPM（RISC-V）：查看 Trap 现场

先楫 HPM 采用 RISC-V 架构，不能套用 Cortex-M 故障寄存器，应核对以下关键状态并结合 ELF 定位源码：

| 现场寄存器 | 含义与作用 |
| --- | --- |
| `mcause` | 区分中断或异常的具体编号与原因 |
| `mepc` | 触发异常时的指令地址（结合 ELF 映射到源码行） |
| `mtval` | 异常附带的非法访问地址或出错指令编码 |
| `mstatus` 与堆栈 | 进入 Trap 前的处理器模式与调用上下文 |

对于在异常 Handler 中把 Trap 现场保存到固定 RAM 区的工程，可直接通过 **Memory** 或 AI 读取该结构并按 ELF 定位源码：

![HPM5301 保存在 RAM 中的 Trap 现场](../../images/mklink/cases/hpm5301/riscv-trap-memory.png)

---

## 三、让 AI 帮你完成“取现场 → 查源码 → 修复复测”

> 程序进 HardFault 了，先不要复位。请读取故障寄存器和异常栈帧，结合当前工程 AXF 找到对应的 C 代码行，分析为什么会走到这里。

修复代码、重新编译并下载后，务必在**相同输入条件下复测**，确认不仅重启成功，而且原触发路径不再复发异常。

---

**相关指南**：[Memory、外设 SVD 与选项字节](memory.md) · [用 AI 定位异常](../../embedded-ai/workflows/hardfault-workflow.md) · [STM32 实战案例](../../embedded-ai/cases/stm32f103-rt-thread.md)
