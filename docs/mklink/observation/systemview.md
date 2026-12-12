# RTOS Trace / SystemView

系统偶发卡顿、任务响应变慢或某个中断占时过长时，用 **RTOS Trace**（基于 SEGGER SystemView 协议）直接在上位机看微秒级任务切换与中断时间线，**不用 J-Link，也不用装 SEGGER PC 软件**。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/systemview-v052.png">
    <source src="../../../assets/videos/mklink/09-systemview-rtos-trace.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示（STM32F103RE · RT-Thread 5.1.0，CH2）：捕获 160,092 条事件、9 个任务、0 丢包</figcaption>
</figure>

---

## 一、前提：目标工程接入 SystemView

裸机程序不会产生任务切换事件，RTOS 工程需先完成：

1. 工程集成 SEGGER RTT 与 `SEGGER_SYSVIEW` 源码；
2. 启用 RTOS 调度 Hook（RT-Thread 开启 `PKG_USING_SYSTEMVIEW`，FreeRTOS 接入 trace 宏）；
3. 记下工程配置的 **SystemView 通道号**（通常为 `CH1` 或 `CH2`，不要与 `CH0` 普通日志混用）。

> 也可以让 AI 帮忙核对：`检查当前 RT-Thread 工程是否已接好 SystemView 和调度 Hook，确认通道号后编译烧录。`

---

## 二、4 步看任务时间线

1. 在 **配置** 页连好 MKLink 并加载 AXF/ELF，SWD 时钟建议调到 **10 MHz ～ 30 MHz**。
2. 打开 **仪表盘 → RTOS Trace**，核对 RTT 控制块地址（与 RTT View 自动共用）和 **SystemView 通道号**。
   - 目标板早就跑起来也能随时接入，后台会自动拉取系统描述和任务列表，不依赖开机瞬间的 `INIT` 包。
3. 点 **开始** 复现你要观察的场景；需要落盘时开启录制并指定保存目录（自动按本地时间命名）。
4. 点 **停止**，缩放时间轴查看微秒级调度，并在统计面板看各任务/中断的 **CPU 占用率**、丢包计数及分页事件明细。

![STM32H743 RT-Thread RTOS Trace：事件列表、多任务时间线与 CPU 占用率](../../images/mklink/v054/systemview-rtos-trace.png)

---

## 三、怎么快速找瓶颈

| 问题现象 | 看哪里 |
| --- | --- |
| **周期任务抖动 / 晚执行** | 量取该任务相邻两次执行间隔，看中间被哪个高优先级任务或中断抢占 |
| **CPU 负载太高** | 对比 Idle 空闲任务、各业务任务和中断的 CPU 占用百分比 |
| **中断太耗时** | 筛选 ISR 列表，找出单次执行时间最长的中断片段 |

> 也可以直接问 AI：`分析刚才抓到的 RTOS Trace，列出各任务和中断的 CPU 占用率，找出导致采样任务延迟的原因。`

---

## 四、常见排查

| 现象 | 处理方法 |
| --- | --- |
| 看不到任务或全是空任务名 | 核对 **通道号** 是否错选了日志通道；确认工程确实编译启用了 SystemView Hook |
| `Runtime Drop` / 溢出计数上升 | 加大目标端 SystemView RTT 缓冲区（如 `8 KiB` / `16 KiB`），提高 SWD 时钟，或减少高频打点 |
| 切去别的功能报设备忙 | 切标签页不会停后台采集，看完请点 **停止** |

---

**相关指南**：[RTT 日志与命令行](rtt.md) · [SuperWatch 波形与回放](superwatch.md) · [用 AI 分析任务时间线](../../embedded-ai/workflows/systemview-workflow.md)
