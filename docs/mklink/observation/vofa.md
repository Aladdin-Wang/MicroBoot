# 共享 VOFA 变量流（CLI / MCP）

> 日常看波形请直接用界面内置的 **[SuperWatch](superwatch.md)**。本页仅面向脚本、终端与自动化场景的 `python -m mklink vofa` 命令行和 `vofa_*` 接口。

---

## 一、确认要采的变量

- **按符号名（推荐）**：加载 AXF/ELF 后直接传变量名、结构体成员（`"g_config.speed"`）或数组元素（`"samples[0]"`）。
- **按裸地址**：未加载符号时，从同次编译的 `.map` 查地址并手动指定类型（`float`、`bool`、`int8/16/32_t`、`uint8/16/32_t`；不支持 64 位整数和 `double`）。

![从 MAP 中确认变量地址](../../images/mklink/vofa/vofa-map.png)

---

## 二、命令行常用写法

```powershell
# 1. 按 AXF/ELF 符号采样
python -m mklink vofa rt_tick "g_config.speed" "samples[0]" --probe "电机板" --period 0.01

# 2. 按裸地址采样（需写明类型）
python -m mklink vofa 0x20000030 uint16_t 0x20000034 float --probe "电机板" --names adc,filtered

# 3. 连续 1..16 个 float 简写（起始地址 + 个数）
python -m mklink vofa 0x20000030 3 --probe "电机板" --duration 60

# 4. 订阅后台已在跑的 VOFA 流
python -m mklink vofa --probe "电机板" --duration 10
```

常用参数：`--probe` 指定下载器别名/ID（单台可省）；`--source` 指定 AXF/ELF；`--period` 采样周期（默认 `0.001` s）；`--duration` 运行秒数（`0` 为持续运行）。

---

## 三、AI / SDK 调用接口与限制

AI 或 Python SDK 可通过 `gui_call` / `device.call` 调用：`vofa_start`、`vofa_status`、`vofa_history`（最多保留最近 500 点）、`vofa_pause` / `vofa_resume`、`vofa_stop`。

- 最多 **64 通道**，按 4 字节合并后不超过 **15 个地址分组**；
- 多变量读取不是单时刻原子快照；需要无损录盘或导出完整 Excel 请使用 **[SuperWatch](superwatch.md)**。

---

**相关指南**：[SuperWatch 波形与回放](superwatch.md) · [Python SDK 与 CLI](../development/python-api.md)
