# 程序进异常，先把出错现场留下来

程序突然没反应，先别急着复位。异常寄存器和堆栈还在时，更容易找到出错位置。

> 程序进异常了，先保存现场，找到对应代码，看看是什么原因。

## AI 要拿到什么

提供当前工程以及与板上固件匹配的 AXF/ELF。AI 会结合异常状态、堆栈和源码分析，给出出错位置、支持判断的数据，以及还不能确定的部分。

![MKLink 0.5.2 HardFault 现场解码与源码定位](../../images/mklink/v052/hardfault-decoded-v052.png)

## 在网页里怎么看

Cortex-M 工程打开 **仪表盘 → HardFault**，点击检查，查看异常原因和源码位置。函数名、调用路径和寄存器状态要能相互对应；只出现一个栈扫描候选函数，还不能认定它就是根因。

> 这个位置为什么会出错？结合调用参数和内存访问再检查一下。

RTOS 工程的异常入口可能额外保存寄存器。自动定位不合理时，让 AI 核对异常栈，而不是照着第一个函数名修改。

## HPM 使用另一套异常信息

先楫 HPM 是 RISC-V 内核（**仅 MKLink V4 / HPMLink V4 支持，V3 不支持 HPM**），发生 Trap 时要看对应的异常原因（`mcause`）和指令地址（`mepc`）。工程应保留可读取的 Trap 现场，再用当前 ELF 定位源码。操作说明见 [HardFault / RISC-V Trap](../../mklink/debugging/hardfault.md)。

## 修改后再确认一次

> 修复后重新编译下载，按刚才的触发条件复测，看看任务能否继续运行。

复位能让程序重新开始，修复还需要同样条件下的验证。日常排查无需额外加入故障注入代码。

### 真机实战：AI 定位 RT-Thread 线程栈溢出 → 修改编译烧录 → RTT 复验闭环

除了 HardFault 之外，面对程序卡死在 RTOS 栈溢出检查等真实故障，AI 同样可以通过 MKLink 读取内核 `PC` 与当前 AXF 定位到源码行，随后自动增大栈空间、重新编译烧录并用 RTT `help`/`version` 复验恢复：

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/ai-stack-overflow-diagnose-v052.png">
    <source src="../../../assets/videos/mklink/14-ai-fault-diagnose-and-fix.mp4" type="video/mp4">
  </video>
  <figcaption>真机实录（STM32F103RE + MKLink V4 + Codex）：定位 afe 线程栈溢出（rt_scheduler_stack_check，scheduler_comm.c:251）→ 改代码加大栈 → 编译烧录 → RTT 复验 35 条命令与版本恢复正常</figcaption>
</figure>

![Codex 实机诊断 RT-Thread afe 线程栈溢出并定位到 scheduler_comm.c:251](../../images/mklink/v052/ai-stack-overflow-diagnose-v052.png)
