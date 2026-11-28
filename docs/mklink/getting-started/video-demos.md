# 真机实录演示合集（MKLink V4 + 上位机 V0.5.2）

本页汇总基于 **MKLink V4（固件 V4.7.5）+ 上位机 V0.5.2 + STM32F103RE（RT-Thread 5.1.0）** 实机录制的 **16 段核心操作视频与原理动画**。每段视频均支持页内直接播放，并附对应官方操作手册直达入口。

!!! tip "按需快速跳转"
    - [一、AI 闭环调试与底层架构](#ai)（AI 排错下载闭环 · 单探针并行 · 共享数据流 · 电机调参实录）
    - [二、烧录与芯片配置](#flash)（在线烧录 · 脱机量产 · 选项字节与外设 SVD）
    - [三、实时观测与任务分析](#observe)（SuperWatch 波形与回放 · RTT 命令行与回放 · RTOS Trace）
    - [四、Memory 读写与灵活面板](#tools)（Memory 读写核对 · V0.5.2 灵活面板）

---

<a id="ai"></a>

## 一、AI 闭环调试与底层架构

### 00｜AI 操作 MKLink 完成“抓异常 → 改代码编译 → 烧录 → 复测”闭环
对应手册：[嵌入式 AI 使用概览](../../embedded-ai/overview.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/ai-debug-fix-flash-result.png">
    <source src="../../../assets/videos/mklink/00-ai-debug-fix-flash.mp4" type="video/mp4">
  </video>
  <figcaption>Codex 自动调起 SuperWatch 抓到 superwatch_ch00 异常 ±25（源码额外乘 0.25）→ 移除缩放并 Keil 编译 → MKLink 在线烧录校验 → 同窗重载符号复测 545 点，四路全部恢复 ±100 等幅正弦波</figcaption>
</figure>

### 10｜单探针并行原理：IDE 调试 + SuperWatch + RTT 同时跑
对应手册：[共享后台、并行调试与远程](shared-runtime-and-remote.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/arch-parallel-debug.png">
    <source src="../../../assets/videos/mklink/10-parallel-debug-architecture.mp4" type="video/mp4">
  </video>
  <figcaption>同一只探针同时承载 IDE（CMSIS-DAP）与 SuperWatch / RTT（CDC MUX）</figcaption>
</figure>

### 11｜一次采集，GUI 与 AI 共享高速数据流原理
对应手册：[AI 与 GUI 共享数据流协作](../../embedded-ai/getting-started/interfaces.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/arch-shared-stream.png">
    <source src="../../../assets/videos/mklink/11-shared-stream-architecture.mp4" type="video/mp4">
  </video>
  <figcaption>统一共享后台一次采集，同步分送 GUI 波形、AI MCP 分析与异步落盘记录</figcaption>
</figure>

### 12｜AI 调参过程看得见：电机调试实录
对应手册：[用曲线调 PID / FOC](../../embedded-ai/workflows/pid-workflow.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/ai-debug-fix-flash-result.png">
    <source src="../../../assets/videos/mklink/12-ai-motor-live-tuning.mp4" type="video/mp4">
  </video>
  <figcaption>AI 调参过程中，桌面/Web GUI 实时同步画出波形变化，工程师一眼核对效果</figcaption>
</figure>

### 14｜AI 定位 RT-Thread 栈溢出 → 修改编译烧录 → RTT 复验闭环
对应手册：[HardFault 与异常定位](../../embedded-ai/workflows/hardfault-workflow.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/ai-stack-overflow-diagnose-v052.png">
    <source src="../../../assets/videos/mklink/14-ai-fault-diagnose-and-fix.mp4" type="video/mp4">
  </video>
  <figcaption>Codex 定位 afe 线程栈溢出（scheduler_comm.c:251）→ 增大栈空间重编译烧录 → RTT 复验 35 条命令与版本回显</figcaption>
</figure>

---

<a id="flash"></a>

## 二、烧录与芯片配置

### 01｜在线烧录（内置 FLM 自动匹配与校验）
对应手册：[在线编译与烧录](../flashing/online-flash.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/online-flash-v052.png">
    <source src="../../../assets/videos/mklink/01-online-flash-stm32f103.mp4" type="video/mp4">
  </video>
  <figcaption>STM32F103RE · 10 MHz SWD，自动匹配内置 FLM，擦除/写入/校验/复位 100% 通过</figcaption>
</figure>

### 02｜脱机烧录与量产验证（30 MHz SWD）
对应手册：[脱机下载与量产](../flashing/offline-flash.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/offline-flash-v052.png">
    <source src="../../../assets/videos/mklink/02-offline-flash-stm32f103.mp4" type="video/mp4">
  </video>
  <figcaption>生成脱机脚本、部署至绑定 U 盘并触发测试，8.4 秒完成烧录与校验（board download OK）</figcaption>
</figure>

### 03｜选项字节读取 + 芯片外设 SVD（4,876 项）实时观测
对应手册：[Memory、外设 SVD 与选项字节](../debugging/memory.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/peripheral-svd-live.png">
    <source src="../../../assets/videos/mklink/03-peripherals-and-option-bytes.mp4" type="video/mp4">
  </video>
  <figcaption>脱机页读取 STM32F103RE 选项字节（RDP/WDG_SW/WRP）+ SuperWatch 芯片外设 SVD 实时监控 GPIOC.ODR</figcaption>
</figure>

---

<a id="observe"></a>

## 三、实时观测与任务分析

### 07｜SuperWatch 四路 90° 正弦波实时采样
对应手册：[SuperWatch 波形与回放](../observation/superwatch.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/superwatch-sine4-v052.png">
    <source src="../../../assets/videos/mklink/07-superwatch-sine4-live.mp4" type="video/mp4">
  </video>
  <figcaption>勾选 superwatch_ch00/04/08/12，1000 Hz 流畅实时绘图</figcaption>
</figure>

### 08｜SuperWatch 波形录盘、导出 Excel 与同窗倍速回放
对应手册：[SuperWatch 波形与回放](../observation/superwatch.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/superwatch-record-replay-v052.png">
    <source src="../../../assets/videos/mklink/08-superwatch-record-replay.mp4" type="video/mp4">
  </video>
  <figcaption>录制四路波形 → 一键导出 .xlsx → 同窗口载入 .mklog 并倍速/分窗回放</figcaption>
</figure>

### 05｜RTT 多通道实时日志与命令交互
对应手册：[RTT 日志、命令与回放](../observation/rtt.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/rtt-live-console-v052.png">
    <source src="../../../assets/videos/mklink/05-rtt-live-console.mp4" type="video/mp4">
  </video>
  <figcaption>自动定位 RTT 控制块 0x20000d00，CH0 看 RT-Thread 日志，CH1 发 STM32_OK 实时回显</figcaption>
</figure>

### 06｜RTT 带时间戳录盘、导出 TXT 与时间轴回放
对应手册：[RTT 日志、命令与回放](../observation/rtt.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/rtt-record-replay-v052.png">
    <source src="../../../assets/videos/mklink/06-rtt-record-replay.mp4" type="video/mp4">
  </video>
  <figcaption>开启带时间戳记录 → 发送 MSH version → 导出 TXT → 同窗载入 .mklog 时间轴回放</figcaption>
</figure>

### 09｜RTOS Trace / SystemView 任务调度时间线
对应手册：[RTOS Trace / SystemView](../observation/systemview.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/systemview-v052.png">
    <source src="../../../assets/videos/mklink/09-systemview-rtos-trace.mp4" type="video/mp4">
  </video>
  <figcaption>RT-Thread 5.1.0（72 MHz，CH2）实测捕获 160,092 条事件、9 个任务、0 丢包，暂停放大查看微秒级调度</figcaption>
</figure>

---

<a id="tools"></a>

## 四、Memory 读写与灵活面板

### 04｜Memory 读写内存并回读验证
对应手册：[Memory、外设 SVD 与选项字节](../debugging/memory.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/memory-rw-v052.png">
    <source src="../../../assets/videos/mklink/04-memory-read-write.mp4" type="video/mp4">
  </video>
  <figcaption>读取 0x20006340 起始 128 字节，写入 78563412 后回读核对完全一致</figcaption>
</figure>

### 13｜V0.5.2 灵活面板：自由布局与模板复用
对应手册：[灵活面板（自定义工作台）](../observation/flexible-panels.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/flexible-panels-cover.png">
    <source src="../../../assets/videos/mklink/13-flexible-panels-demo.mp4" type="video/mp4">
  </video>
  <figcaption>自由拖拽布局、大字数值/仪表绑定、对话搭建工作台与工程/全局模板复用</figcaption>
</figure>

### 15｜AI 一句话搭建「电机监控工作台」并实机闭环验证
对应手册：[灵活面板（自定义工作台）](../observation/flexible-panels.md)

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/ai-flexible-panel-motor-v052.png">
    <source src="../../../assets/videos/mklink/15-ai-flexible-panel-motor-workbench.mp4" type="video/mp4">
  </video>
  <figcaption>Codex 一句话搭建目标/反馈/误差/输出 4 张大字数值卡 + 阶跃波形 + RTT 日志工作台，并修改代码烧录完成验证</figcaption>
</figure>

---

**下一步**：[安装上位机与 AI Skill](gui-install.md) · [连接硬件与配置工程](project-config.md) · [产品总览与选型指南](../overview.md)
