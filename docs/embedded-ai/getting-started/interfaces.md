# AI 与 GUI 共享数据流协作

使用 MKLink 0.5.x 时，不再需要“AI 调一次就关掉上位机，人看波形再把 AI 停掉”。MKLink 的**共享后台（Shared CDC Runtime）**实现了 **一次采集，三路复用**：

- **一路推给桌面 / Web GUI**：工程师实时盯着波形、RTT 日志或灵活面板，过程完全透明；
- **一路供 AI 通过 MCP / CLI / SDK 同步读取**：AI 直接拿到带精确时间戳的同一份样本进行分析与计算；
- **一路异步写盘记录**：开启录盘后自动保存 `.mklog`，事后可随时同窗口回放或导出 Excel / TXT。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/arch-shared-stream.png">
    <source src="../../../assets/videos/mklink/11-shared-stream-architecture.mp4" type="video/mp4">
  </video>
  <figcaption>原理动画：目标板数据仅采集一次进入统一共享后台，同步分发至 GUI 实时绘图、AI MCP 分析与异步落盘记录</figcaption>
</figure>

![一次采集，GUI 与 AI 共享高速数据流架构图](../../images/mklink/v052/arch-shared-stream.png)

---

## 一、看真实效果：AI 调参过程，波形同步看得见

让 AI 协助调节控制算法或电机参数时，你不必盲信它的文字结论——AI 修改参数并订阅同一条 SuperWatch 数据流，你直接在旁边的上位机画面上实时核对响应速度、过冲和稳态误差：

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/ai-debug-fix-flash-result.png">
    <source src="../../../assets/videos/mklink/12-ai-motor-live-tuning.mp4" type="video/mp4">
  </video>
  <figcaption>真机实录：AI 协助调参过程中，桌面/Web GUI 实时同步显示波形变化，工程师一眼核对每次修改效果</figcaption>
</figure>

---

## 二、四个组件各司其职（你无需记底层命令）

| 组件 | 面向谁 | 职责 |
| --- | --- | --- |
| **Skill** | AI 助手 | 教会 AI 工程流程、安全边界与工具选择策略 |
| **MCP / CLI** | AI 助手 | AI 调用共享后台执行烧录、采样、读日志、控界面的标准接口 |
| **共享后台** | 底层服务 | 统一持有 USB 设备连接与高速采集流，协调多客户端共存 |
| **桌面 / Web GUI** | 工程师 | 直观展示曲线、RTT、Trace、内存与灵活面板，也可随时手动接管 |

---

## 三、协作时的实用配合规则

1. **只读观测完全共享**：GUI 已经开启了 SuperWatch 或 RTT 时，直接让 AI 订阅同一条流即可，**不用关窗口，也不用停采集**。
2. **边展示边分析**：如果当前问题适合看波形或日志，你可以直接让 AI 自动切到对应界面或打开 [灵活面板](../../mklink/observation/flexible-panels.md) 同步展示。
3. **写 Flash / 切时钟 / 读选项字节需先停采集**：这类操作需要独占调试链路；执行前先明确停止正在运行的持续采集（注意：点波形“暂停”不等于停止采集）。
4. **AI 任务收尾自动释放附着**：AI 完成后仅退出自己的会话附着（`detach`），不会替你关掉 GUI 窗口或停掉你正在看的采集。

---

**相关指南**：[灵活面板（一句话搭工作台）](../../mklink/observation/flexible-panels.md) · [共享后台、并行调试与远程](../../mklink/getting-started/shared-runtime-and-remote.md) · [第一次把工程交给 AI](first-project.md)
