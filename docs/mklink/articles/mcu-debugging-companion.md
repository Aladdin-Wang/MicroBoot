# SEGGER RTT 工作原理与 MUX 共享机制

在嵌入式开发中，“串口打印”是最常用的调试手段，但传统 UART 调试长期存在几个明显短板：

- **阻塞耗时**：低波特率下频繁 `printf` 占用大量 CPU 时间，难以在实时中断或高频控制环路中使用；
- **占用硬件外设**：必须牺牲一颗宝贵的 MCU UART 与引脚，且现场需要额外接 USB 转串口模块与杜邦线；
- **单路独占**：串口一旦被日志或命令行占满，难以同时输出二进制波形或 RTOS 跟踪流。

**SEGGER RTT（Real-Time Transfer）** 结合 **MKLink 原生固件高速 MUX 共享引擎**，通过现成的 SWD / JTAG 调试接口一次性解决了这些问题。

---

## 一、SEGGER RTT 的内存共享工作原理

RTT 不经过任何 UART 外设，而是在 **目标 MCU 的 RAM 中建立一组共享环形缓冲区（Ring Buffer）**，把数据搬运交给调试器：

> **形象理解**：就像在 MCU 的 RAM 里放了一排“双向邮箱”。MCU 把要打印的字节写入邮箱就立刻继续跑业务，MKLink 通过 SWD / JTAG 高速后台取信或投递指令，两边互不阻塞。

![SEGGER RTT 双向环形缓冲区工作原理](../../images/mklink/rtt/rtt-data-flow.jpg)

核心组成如下：

1. **控制块 `_SEGGER_RTT`**：位于目标 MCU RAM 中，包含固定魔数签名（`"SEGGER RTT"`）以及所有 **上行缓冲区（UpBuffer：MCU → PC）** 与 **下行缓冲区（DownBuffer：PC → MCU）** 的首地址、容量、写指针（`WrOff`）和读指针（`RdOff`）；
2. **MCU 发送（UpBuffer）**：固件调用 `SEGGER_RTT_Write` / `SEGGER_RTT_printf`，直接将字节 `memcpy` 到 UpBuffer 空闲空间并推进 `WrOff`；MKLink 读取新字节后推进 `RdOff`；
3. **PC 发送（DownBuffer）**：上位机或 AI 将命令行输入写入 DownBuffer 并推进 `WrOff`；MCU 随时通过 `SEGGER_RTT_Read` 取出交给命令行（如 RT-Thread MSH）执行；
4. **溢出策略**：缓冲区满时，非阻塞模式（`NO_BLOCK_SKIP`）丢弃溢出字节以保实时性，阻塞模式（`BLOCK_IF_FIFO_FULL`）等待调试器取走空位后再继续写入（高速无损传大数据常配合 8 KiB / 16 KiB 大缓冲区使用）。详见 [SEGGER RTT 缓冲模式说明](https://kb.segger.com/RTT)。

---

## 二、MKLink 原生固件的 MUX 多路复用与共享机制

传统调试工具往往只能“单窗口独占一根线”：开了 RTT 就不能看变量波形，开了波形就不能看 SystemView，AI 工具一连又会把 GUI 顶掉。MKLink 在下载器原生固件与上位机之间构建了 **两层共享架构**：

```text
目标 MCU RAM（_SEGGER_RTT + 全局变量 + 外设寄存器）
        │  SWD / JTAG（1 kHz ～ 30 MHz）
        ▼
MKLink 原生固件高速 MUX 引擎（单链路按通道帧调度 RTT 0~7 / SystemView / SuperWatch）
        │  USB 高速二进制流
        ▼
MKLink 共享后台（统一持有探针连接、按通道分发、支持跨午夜 .mklog 录盘）
   ├──▶ 桌面 / Web GUI（RTT View · SuperWatch · RTOS Trace · 灵活面板）
   ├──▶ CLI 终端（python -m mklink rtt / superwatch）
   └──▶ AI 助手（共享 MCP 并发订阅日志、发命令、读波形）
```

1. **固件层原生 MUX 调度**：MKLink 原生固件内置高速 MUX 多路复用引擎，通过单次调试会话公平调度 **RTT 0 ～ 7 通道**、**SystemView 跟踪通道**与 **SuperWatch 内存/外设采样**，Arm SWD 与先楫 HPM JTAG 复用同一套上层通道协议；
2. **后台单点持有、多端并发订阅**：桌面或 Web 上位机的共享后台独占管理物理下载器端口，向上提供多订阅分发。你在 **RTT View** 看日志的同时，AI 助手可直接订阅同一路 RTT 抓取报错片段或下发调试命令，**无需关闭界面、不会发生端口争抢**；
3. **同通道去重与安全释放**：多个客户端订阅同一 RTT 通道时，底层只读取一次再分别分发；任一客户端退出只解除自身订阅，直到最后一个观察者停止后才释放底层通道。

---

## 三、控制块定位与多通道分工建议

在 MKLink 上位机中使用 RTT 时，无需手写底层命令或手工翻查串口号：

- **自动定位与通道预览**：加载与板上固件同次构建的 AXF / ELF 后，**RTT View** 与 **RTOS Trace** 自动共享解析到的 `_SEGGER_RTT` 地址；点击 **自动搜索** 找到控制块后，界面会**只读预览全部有效上行通道复选框**，无需先启动采集；
- **推荐通道分工**：
  - `CH0`：系统启动日志、业务状态打印与双向命令行（如 RT-Thread MSH / 自定义 Shell）；
  - `CH1` 或 `CH2`：独立分配给专用协议回显或 **SEGGER SystemView**（确保 `SEGGER_RTT_MAX_NUM_UP_BUFFERS` / `DOWN_BUFFERS` 足够，且先完成 SystemView 初始化再配置额外 RTT 通道）；
- **无损留档**：开启录盘后后台按本地日期自动跨午夜切分 `.mklog` 文件，停止后可按需转换为带本地时区时间戳的 UTF-8 TXT，或在同窗口直接拖动时间轴回放。

![RTT View 中的双向命令行回显示例](../../images/mklink/cases/stm32f103-rt-thread/stm32-rtt-console-version.png)

*STM32 示例使用 RT-Thread 5.1.0，不占用业务 UART，通过 RTT CH0 直接交互执行 `help` 与 `version`。*

---

## 四、下一步操作

- 需要在 Keil MDK、RT-Thread 或裸机工程中移植 RTT，或查看上位机完整操作与排障表，请继续阅读 **[RTT 原理、单片机移植与上位机多通道操作](../observation/rtt.md)**；
- 需要通过 RTT 通道捕获微秒级任务调度时间线，请查看 **[RTOS Trace / SystemView](../observation/systemview.md)**；
- 需要让 AI 自动完成 RTT 移植、日志抓取与命令验证，请查看 **[用 AI 进行 RTT 调试](../../embedded-ai/workflows/rtt-workflow.md)**。
