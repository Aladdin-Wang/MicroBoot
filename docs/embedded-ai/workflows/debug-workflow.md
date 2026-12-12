# 遇到问题，先看哪一项？

不用一次把所有面板全打开，按眼前现象选最直接的一项：

| 现象 | 直接这样问 AI | 到哪里看 |
| --- | --- | --- |
| 烧录完板子没动静 | 检查系统节拍和主任务计数有没有在走 | 对话里的运行检查结果 |
| 程序占了 SWD 连不上 | 接好 RST 线，用“复位下连接”擦除并重烧 | 在线烧录 |
| 不知道支持哪些调试命令 | 发个 `help`，看看能查哪些状态 | RTT View |
| 变量偶尔跳变 | 连续采这个变量，把异常前后波形留下来 | SuperWatch（J-Scope） |
| 抓到异常但忘了开录盘 | 保留窗口，导出缓存 ZIP 分析异常前后数据 | SuperWatch 右键导出缓存 |
| 怀疑结构体对齐或内存越界 | 查结构体成员偏移并读取当前值 | AI 符号检查、Memory |
| ADC / DMA / 定时器停了 | 把外设寄存器和 RAM 变量放一起采，看计数变不变 | SuperWatch 芯片外设、Memory |
| 调参后响应变差 | 把目标、反馈和输出画在一起，对比过冲和稳定时间 | SuperWatch（J-Scope） |
| 程序死机进异常 | 先别复位，保留现场并定位到 C 源码行 | HardFault |
| 任务响应忽快忽慢 | 采一段任务时间线，看是谁占了 CPU | RTOS Trace |

> **排障习惯**：一次只改一个条件，改完后按**相同工况再采一次**对比结果，而不是靠猜。

---

[编译与下载](flash-workflow.md) · [准备脱机任务](offline-workflow.md) · [RTT 命令行](rtt-workflow.md) · [变量与内存](memory-workflow.md) · [PID / FOC](pid-workflow.md) · [HardFault 定位](hardfault-workflow.md) · [任务时间线](systemview-workflow.md)
