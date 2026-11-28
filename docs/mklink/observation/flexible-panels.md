# 灵活面板：一句话搭出你的专属调试工作台（V0.5.2）

标准功能页面再全，每个项目的盯盘组合也各不相同——调电机想把 **波形曲线 + 转速大字 + 仪表 + 启停按钮** 摆在同一屏；查通信想把 **RTT 日志 + 串口终端 + 外设寄存器** 左右并排；看调度想把 **RTOS Trace + 变量波形** 同步对照。

从 **MKLink AI Probe V0.5.2** 开始，仪表盘最右侧新增了 **灵活面板（Flexible Panels）**：不用写前端代码、也不用编辑 JSON，你可以手动拖放拼装，或者直接**对 AI 说一句话**，把任意调试面板、大字数值、仪表与按钮组合成专属工作台，并存成工程布局或全局模板反复复用。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/flexible-panels-cover.png">
    <source src="../../../assets/videos/mklink/13-flexible-panels-demo.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示（MKLink AI Probe V0.5.2）：自由布局拖拽缩放、AI 一句话搭建专属调试工作台与模板复用</figcaption>
</figure>

---

## 一、灵活面板里可以放哪些卡片和组件？

灵活面板直接复用现有共享数据流与标准工具，不额外增加硬件占用：

| 类别 | 可添加的视图 / 组件 | 典型用途 |
| --- | --- | --- |
| **实时数据视图** | 波形面板（SuperWatch）、变量列表、RTT 通道、已有串口会话 | 边看曲线边看状态日志，共享同一路高速数据流 |
| **组态与控制组件** | **大字数值卡**、**径向仪表（Gauge）**、**条形表（Bar Meter）**、操作按钮、参数表单 | 直接绑定 SuperWatch 已解码信号，大字盯转速/电压/温度，自定义单位、精度与量程上下限 |
| **完整工具视图** | 在线烧录、脱机烧录、Memory、RTOS Trace、HardFault、外设 SVD、Modbus、固件升级、后台管理等 | 把任意完整功能页嵌进同一工作台，免去来回切标签页 |
| **协作与分析视图** | 日志问答（Log）、信息卡（Information）、分析图表（柱状图/折线图/饼图） | 自动记录人工与 AI 操作，展示阶段性对比图表 |

![灵活面板工作台界面](../../images/mklink/v052/flexible-panels-cover.png)

---

## 二、手动操作：拖拽、分栏、专注浮窗与保存模板

1. **进入入口**：在上位机顶部进入 **仪表盘**，切到最右侧的 **灵活面板** 标签页。
2. **添加与排版**：
   - 普通模式下可直接拖拽卡片边缘调整大小、点标题栏 `×` 关闭卡片（支持恢复最近关闭的面板）；
   - 点击 **编辑布局** 后可拖动标题栏自由移动（基于 GridStack 碰撞让位引擎），也可点击 **面板配置** 精确设定标题、信号来源和尺寸。
3. **专注放大与系统置顶**：任意卡片可开启专注查看模式，需要一边看 Keil 代码一边盯波形时，可在专注模式下点击 **浮窗置顶**。
4. **保存与复用布局**：
   - **保存布局**：写入当前工程 `.mklink/frontend_layout.json`，下次打开自动恢复；
   - **另存为 / 加载布局**：可存为**工程命名布局**，或存为跨工程共享的 **全局模板**（内置“RTT 与变量波形”“串口调试”“内存与 RTOS Trace”三套只读预置模板开箱即用）。

> 安全设计：加载或恢复布局只还原界面排布与绑定关系，**绝不会自动连接硬件、自动启动采集或执行任何写入动作**；无效、过期、断连或回放期间，仪表和大字数值会自动清除旧指针并显示明确文字状态，不会拿过期值冒充实时测量。

---

## 三、一句话让 AI 帮你搭工作台

已接入 MKLink Skill / MCP 的 AI 助手可以直接通过语义协议操作你当前打开的灵活面板，甚至按你的调试需求**顺手改好验证代码、编译烧录并实机跑通**：

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/ai-flexible-panel-motor-v052.png">
    <source src="../../../assets/videos/mklink/15-ai-flexible-panel-motor-workbench.mp4" type="video/mp4">
  </video>
  <figcaption>真机实录（MKLink V4 + 上位机 V0.5.2 + Codex）：一句话搭建「电机监控工作台」（4 张大字数值卡 + 转速阶跃波形 + RTT CH0 仿真事件日志），并同步修改仿真代码、烧录上板完成闭环验证</figcaption>
</figure>

![Codex 一句话搭建「电机监控工作台」并完成代码修改、烧录与实机验证](../../images/mklink/v052/ai-flexible-panel-motor-v052.png)

> **实测对话示例**：
> 帮我用 MKLink 灵活面板搭一个电机监控工作台，显示波形、实时数值和 RTT 日志，并根据这个需求修改代码模拟验证。

常用自然语言指令：

- “把当前布局另存为**电机调试**，下次打开接着用。”
- “加载全局模板里的**RTT 与变量波形**。”
- “把刚才关掉的 RTT 面板恢复回来，和波形左右分栏显示。”
- “在控制卡片里加一个量程 0~3000 rpm 的径向仪表，绑定 `motor_speed_rpm`。”

---

**相关指南**：[SuperWatch 波形与回放](superwatch.md) · [AI 与 GUI 共享数据流协作](../../embedded-ai/getting-started/interfaces.md) · [用 AI 定制企业上位机](../development/custom-web-gui.md)
