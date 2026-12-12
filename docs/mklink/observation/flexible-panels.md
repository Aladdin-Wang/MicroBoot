# 灵活面板（自定义调试工作台）

调电机想把 **波形 + 转速大字 + 仪表 + 按钮** 放同一屏，查通信想把 **RTT + 串口 + 外设寄存器** 左右并排——进入 **仪表盘 → 灵活面板**，直接拖放拼装，或者让 AI 一句话帮你搭好，不用写代码。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/flexible-panels-cover.png">
    <source src="../../../assets/videos/mklink/13-flexible-panels-demo.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示：自由拖拽排版、AI 一句话搭建调试工作台与模板复用</figcaption>
</figure>

---

## 一、可以往工作台里放什么

| 类别 | 可用卡片 / 组件 |
| --- | --- |
| **实时数据** | SuperWatch 波形、变量列表、RTT 通道、串口会话 |
| **数值与控制** | 大字数值卡、径向仪表（Gauge）、条形表（Bar Meter）、按钮、参数表单（直接绑定 SuperWatch 信号） |
| **完整工具页** | 在线烧录、脱机烧录、Memory、RTOS Trace、HardFault、外设 SVD、Modbus、固件升级、后台设置 |
| **协作与图表** | 日志问答、信息卡、柱状图 / 折线图 / 饼图 |

![灵活面板工作台界面](../../images/mklink/v052/flexible-panels-cover.png)

---

## 二、手动排版与保存模板

1. 进入 **仪表盘 → 灵活面板**。
2. 拖拽卡片边缘调大小、点 **编辑布局** 拖动调整位置、点 **面板配置** 绑定变量和量程。
3. 边看 Keil 代码边盯波形时，可对任意卡片点 **专注放大 → 浮窗置顶**。
4. 点 **保存布局** 存到当前工程（`.mklink/frontend_layout.json`），或点 **另存为** 存成跨工程复用的全局模板（自带 3 套预置模板开箱即用）。

> 加载布局只恢复界面排布，**不会自动连接硬件、不会自动开采集、也不会自动写参数**。

---

## 三、一句话让 AI 搭工作台

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/ai-flexible-panel-motor-v052.png">
    <source src="../../../assets/videos/mklink/15-ai-flexible-panel-motor-workbench.mp4" type="video/mp4">
  </video>
  <figcaption>真机实录：AI 一句话搭建电机监控工作台（大字数值 + 波形 + RTT 日志）并烧录验证</figcaption>
</figure>

![AI 一句话搭建电机监控工作台](../../images/mklink/v052/ai-flexible-panel-motor-v052.png)

常用说法示例：

- “搭一个电机监控工作台，显示转速波形、4 个大字数值卡和 RTT 日志。”
- “在控制卡里加一个 `0~3000 rpm` 的径向仪表，绑定 `motor_speed_rpm`。”
- “把当前布局另存为 **电机调试**，下次打开直接用。”

---

**相关指南**：[SuperWatch 波形与回放](superwatch.md) · [用 AI 定制企业上位机](../development/custom-web-gui.md)
