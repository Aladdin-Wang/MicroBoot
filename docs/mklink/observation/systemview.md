# RTOS Trace / SystemView：微秒级看清任务调度与中断

多任务系统偶发卡顿、高优先级任务响应变慢、或者某个中断占了过长时间，光靠打印日志很难还原全貌。**RTOS Trace** 基于 SEGGER SystemView 协议，把 RT-Thread、FreeRTOS 等 RTOS 的每一次任务切换、中断进出和系统事件摊开在同一条微秒级时间线上。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/systemview-v052.png">
    <source src="../../../assets/videos/mklink/09-systemview-rtos-trace.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示（MKLink V4 + 上位机 0.5.2 + STM32F103RE 72 MHz · RT-Thread 5.1.0）：CH2 实时捕获 160,092 条事件、9 个任务、0 丢包，暂停放大查看微秒级调度</figcaption>
</figure>

---

## 一、前提：目标工程接入 SystemView

目标程序需要完成以下集成（裸机程序不会自动产生任务切换事件）：

1. 集成 SEGGER RTT 与 `SEGGER_SYSVIEW` 源码；
2. 启用对应 RTOS 的调度 Hook（如 RT-Thread 启用 `PKG_USING_SYSTEMVIEW`，FreeRTOS 接入 trace 宏）；
3. 记住工程配置的 **SystemView RTT 通道号**（通常为 `CH1` 或 `CH2`，避免与 `CH0` 普通日志混用）。

> 也可以直接让 AI 核对工程集成：
>
> **检查这个 RT-Thread 工程是否已正确接入 SystemView 和调度 Hook，确认跟踪通道号后编译下载。**

---

## 二、4 步捕获并分析任务时间线

1. 在 **配置** 页连接 MKLink 并加载与固件匹配的 AXF/ELF；建议将 SWD / JTAG 调试时钟调至 **10 MHz ~ 30 MHz** 以减少丢包风险。
2. 进入 **仪表盘 → RTOS Trace**，核对 RTT 控制块地址与 **SystemView 通道号**（与工程配置保持一致，如 STM32F103 示例中为 `CH2`）。
3. 点击 **开始**，复现你要观察的业务场景（支持同时开启录盘保存完整事件流）。
4. 点击 **停止**，缩放时间轴并展开左侧任务/中断列表，检查运行片段、CPU 占比与丢失计数。

![STM32F103 RT-Thread SystemView 16 万事件 0 丢包实测界面](../../images/mklink/v052/systemview-v052.png)

*72 MHz STM32F103RE（RT-Thread 5.1.0，CH2）实测：捕获 160,092 条事件、9 个具名任务、`Runtime Drop = 0`。在最新固件协调测试中，1 ms SuperWatch + RTT CH0/1 + Trace CH2 可连续并行 60 秒无目标溢出与丢包。*

---

## 三、怎么从时间线里快速定位瓶颈

| 排查目标 | 在 RTOS Trace 中看什么 |
| --- | --- |
| **周期任务抖动 / 晚执行** | 量取该任务相邻两次执行起点的时间差，查看间隔期间是哪个高优先级任务或 ISR 抢占了 CPU |
| **CPU 负载过高** | 对比 Idle（空闲）任务、业务任务与中断的总耗时占比 |
| **中断处理过重** | 筛选 ISR 列表，找出单次执行最长的中断片段并与系统实时性指标对照 |

> **直接让 AI 帮你算指标**：
>
> **分析刚刚采集的 RTOS Trace 事件，列出各任务与中断的 CPU 占用、最长连续执行片段，并找出导致采样任务延迟的原因。**

---

## 四、先楫 HPM 同样支持 RTOS Trace

HPM 系列接入 FreeRTOS 与 SystemView 后，可在同一 RTOS Trace 页面通过 30 MHz JTAG 观察任务调度时间线，详见 [先楫 HPM 使用指南](../hpm/overview.md)。

![HPM5301 FreeRTOS 任务时间线](../../images/mklink/cases/hpm5301-hello-world/22-rtos-repeat-fixed.png)

---

## 五、常见问题排查

| 现象 | 排查要点 |
| --- | --- |
| 看不到任何任务，或全是空任务名 | 核对 **通道号** 是否错选成了普通文本 RTT 通道；检查目标是否真的编译并启用了 SystemView Hook |
| 出现 `Runtime Drop` / 目标溢出计数增长 | 适当增大目标端 SystemView RTT 上行缓冲区，调高 SWD/JTAG 时钟档位，或减少高频无关事件打点 |
| 切换页面后其他功能报设备忙 | 切走标签页或暂停视图不会停止后台采集，结束后请明确点击 **停止** |

---

**相关指南**：[RTT 日志与命令行](rtt.md) · [SuperWatch 波形与回放](superwatch.md) · [用 AI 分析任务时间线](../../embedded-ai/workflows/systemview-workflow.md)
