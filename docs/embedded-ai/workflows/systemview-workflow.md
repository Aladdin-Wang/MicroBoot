# 看任务时间线（RTOS Trace / SystemView）

任务响应忽快忽慢、系统偶发卡顿，打开 **RTOS Trace** 直接看微秒级任务切换、中断耗时和 CPU 占用率。

> 采一段任务时间线，看看采样任务为什么晚执行，是不是被日志任务或中断抢占了。

---

## 一、前提：RTOS 工程接好 SystemView

裸机程序没有任务切换事件；RTOS 工程（如 RT-Thread、FreeRTOS）需开启 SystemView 与调度 Hook。不确定是否接好可直接问 AI：

> 检查这个工程是否接好了 SystemView，确认跟踪通道号后编译烧录并打开 RTOS Trace。

---

## 二、抓一段调度时间线并分析

1. 打开 **仪表盘 → RTOS Trace**，加载符号文件并确认跟踪通道号（与 RTT View 共享控制块地址，目标已运行很久也能随时接入）。
2. 复现卡顿场景后点 **停止**，在界面看微秒级时间轴、各任务/中断的 **CPU 占用率** 和丢包计数。
3. AI 支持**游标分页读取大量历史事件**、**指定目录按本地时间录制 JSONL** 并自动算出各任务与中断耗时：

![MKLink RTOS Trace：微秒级事件列表、任务时间轴与 CPU 占用率](../../images/mklink/v054/systemview-rtos-trace.png)

| 关心的问题 | 让 AI 帮你看什么 |
| --- | --- |
| 周期任务晚了 | 两次执行的间隔，中间是谁占了 CPU |
| CPU 忙不忙 | 业务任务、中断和空闲任务各自占比 |
| 中断是不是太长 | 找出单次耗时最长的 ISR 片段 |

> 改完优先级或周期后，按相同场景再抓一次对比。详细操作见 [RTOS Trace / SystemView](../../mklink/observation/systemview.md)。
