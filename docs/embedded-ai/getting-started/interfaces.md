# AI 与 GUI 共享数据流协作

使用 MKLink 时，不用在“AI 调试”和“自己看界面”之间来回关软件。共享后台实现 **一次采集，多端复用**：

- **上位机界面**：实时看 SuperWatch（J-Scope）波形、RTT 日志、Memory 变化标红或灵活面板；
- **AI 助手**：通过共享 MCP 同步读同一份波形/日志，帮你查变量、分析异常、改代码和烧录；
- **后台录盘**：开启录盘后自动写入 `.mklog`（超 24 小时跨午夜切分），忘开录盘也可在波形区右键导出缓存 ZIP。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/arch-shared-stream.png">
    <source src="../../../assets/videos/mklink/11-shared-stream-architecture.mp4" type="video/mp4">
  </video>
  <figcaption>原理动画：目标板数据只采一次，同步送给 GUI 绘图、AI 分析与本地录盘</figcaption>
</figure>

![一次采集，GUI 与 AI 共享高速数据流架构图](../../images/mklink/v052/arch-shared-stream.png)

---

## AI 调参过程，你在界面同步看得见

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/ai-debug-fix-flash-result.png">
    <source src="../../../assets/videos/mklink/12-ai-motor-live-tuning.mp4" type="video/mp4">
  </video>
  <figcaption>真机实录：AI 调参时，上位机实时同步画出波形变化，工程师直接核对效果</figcaption>
</figure>

---

## 日常配合的 4 条实用规则

1. **看波形 / 看 RTT 不用互相关**：界面开着采集时，直接让 AI 共享读取即可，不用关窗口也不用停采集。
2. **边看边分析**：可以让 AI 自动切到对应界面，或直接打开 [灵活面板](../../mklink/observation/flexible-panels.md) 同步展示。
3. **烧录、改时钟、读选项字节前先停采集**：这类操作需要独占连接（点波形“暂停”不算停止采集）。
4. **AI 结束不会关你窗口**：AI 做完后只断开自己的连接，不会关闭你的界面或停掉你正在看的波形。

---

**相关指南**：[第一次把工程交给 AI](first-project.md) · [安全边界与连接排障](safety.md)
