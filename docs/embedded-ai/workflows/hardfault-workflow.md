# HardFault 与程序卡死定位

程序突然卡死或进了 HardFault，**第一件事是不要复位**——先让 AI 把故障现场留下来。

> 程序进异常了，先别复位。读取故障寄存器和异常栈帧，结合当前 AXF 找到对应的 C 源码行并分析原因。

![MKLink HardFault 现场解码与源码定位](../../images/mklink/v052/hardfault-decoded-v052.png)

---

## 一、定位步骤

1. 确保加载了与板上固件**同次编译**的 AXF/ELF，打开 **仪表盘 → HardFault** 点检查，或直接交给 AI。
2. 核对 `CFSR`、`HFSR`、`BFAR`、`PC`、`LR` 与解码出的函数名、源码行号是否一致（不要只看第一个栈扫描候选函数就下结论）。
3. 排查 RTOS 线程栈溢出或控制块越界时，AI 会结合结构体偏移核对 TCB 字段和栈顶指针。

---

## 二、修复后同条件复测（含 SWD 被锁救砖）

> 改完代码重新编译下载，按刚才的触发条件复测，确认不再进异常。

- 如果异常固件占用了 SWD 引脚导致连不上，接好 `RST` 线，在 **在线烧录** 勾选 **复位下连接** 擦除重烧即可恢复。

---

## 三、真机实录：AI 定位 RT-Thread 线程栈溢出并闭环修复

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/ai-stack-overflow-diagnose-v052.png">
    <source src="../../../assets/videos/mklink/14-ai-fault-diagnose-and-fix.mp4" type="video/mp4">
  </video>
  <figcaption>真机实录（STM32F103RE）：AI 定位 afe 线程栈溢出（scheduler_comm.c:251）→ 加大栈空间编译烧录 → RTT 复验恢复正常</figcaption>
</figure>

![AI 实机诊断 RT-Thread 线程栈溢出](../../images/mklink/v052/ai-stack-overflow-diagnose-v052.png)

界面操作细节见 [HardFault 定位](../../mklink/debugging/hardfault.md)。
