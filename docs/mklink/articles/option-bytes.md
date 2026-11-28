# 利用 OPT.FLM 修改 STM32 选项字节

!!! info "适用范围与安全提示"
    本文以 **STM32F103（Arm Cortex-M）** 为例，演示如何通过 `STM32F10x_OPT.FLM` 下载算法读写 Option Bytes（选项字节）。如果你使用的是 **先楫 HPM（仅限 MKLink V4 / HPMLink V4）**，请改看 [使用 GUI 配置 HPM 选项字节与用户 OTP](../hpm/gui-otp.md)。

很多工程师都知道 `xxx.FLM` 下载算法可以用来烧录 Flash，但其实对于 STM32 这类器件，**Option Bytes 也可以通过专用的 `OPT.FLM` 下载算法来修改**。

方法很直接：

- 加载对应的 `OPT.FLM`
- 把 Option Bytes 区当成一段“可编程地址空间”
-  **先读取、再擦除、再写入**

以 STM32F103 为例，使用 `STM32F10x_OPT.FLM`，即可直接修改：

- RDP（读保护）
- USER 配置位
- WRP 写保护位

STM32F10x_OPT.FLM的源码在Pack包，地址一般在pack的安装目录里，如下：

`...AppData\Local\Arm\Packs\Keil\STM32F1xx_DFP\2.4.1\Flash\STM32F10x`

源码如下：

![](../../images/mklink/flashing/option-bytes.png)

## 以 STM32F103 为例，设置读保护和解除读保护

### 1. 读取OPT字节选项

```c
 cmd.read_flash(0x1FFFF800,16)
         00 01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E 0F
1ffff800 a5 5a ff 00 ff 00 ff 00 ff 00 ff 00 ff 00 ff 00 
```

STM32F103 选项字节基本布局：

| 偏移 | 内容   | 含义         |
| ---- | ------ | ------------ |
| 0x00 | RDP    | 读保护字节   |
| 0x01 | nRDP   | RDP反码      |
| 0x02 | USER   | 用户配置字节 |
| 0x03 | nUSER  | USER反码     |
| 0x04 | Data0  | 用户数据0    |
| 0x05 | nData0 | Data0反码    |
| 0x06 | Data1  | 用户数据1    |
| 0x07 | nData1 | Data1反码    |
| 0x08 | WRP0   | 写保护组0    |
| 0x09 | nWRP0  | WRP0反码     |
| 0x0A | WRP1   | 写保护组1    |
| 0x0B | nWRP1  | WRP1反码     |
| 0x0C | WRP2   | 写保护组2    |
| 0x0D | nWRP2  | WRP2反码     |
| 0x0E | WRP3   | 写保护组3    |
| 0x0F | nWRP3  | WRP3反码     |

**逐字节解析**

**1）0x00 = A5**

这是 **RDP（Read Protection）读保护字节**

- `0xA5` 表示：**读保护关闭（Level 0）**
- 这意味着：
  - 可以正常 SWD/JTAG 读取 Flash
  - 可以擦除、下载、调试

**对应反码**

**2）0x01 = 5A**

- `0x5A = ~0xA5`
- 这是 RDP 的校验反码
- 说明 RDP 字节有效

**3）0x02 = FF**

这是 **USER 用户配置字节**

F103 里 USER 字节主要用到几个功能位，典型包括：

- `WDG_SW`：看门狗硬件/软件选择
- `nRST_STOP`：STOP模式是否产生复位
- `nRST_STDBY`：STANDBY模式是否产生复位

```
0xFF = 1111 1111b
```

也就是这些位全为 1，表示：

**a. WDG_SW = 1**

- **独立看门狗 IWDG 由软件控制**
- 不是上电自动硬件开启
- 这一般是最常见、最安全的开发配置

**b. nRST_STOP = 1**

- **进入/退出 STOP 模式时，不产生复位**
- 即 STOP 模式不是“复位唤醒”方式

**c. nRST_STDBY = 1**

- **进入/退出 STANDBY 模式时，不产生复位**
- 实际上 STANDBY 唤醒本身会有重新启动特征，但该位保持默认未强制额外复位逻辑

其余位一般保留为 1。

**对应反码**

**4）0x03 = 00**

- `0x00 = ~0xFF`
- USER 字节反码正确

------

**5）0x04 = FF**

这是 **Data0 用户数据字节 0**

- 这是给用户自定义存储的小数据区
- 当前值：`0xFF`

**对应反码**

**6）0x05 = 00**

- `0x00 = ~0xFF`
- Data0 有效

------

**7）0x06 = FF**

这是 **Data1 用户数据字节 1**

- 也是用户自定义数据
- 当前值：`0xFF`

**对应反码**

**8）0x07 = 00**

- `0x00 = ~0xFF`
- Data1 有效

------

**9）0x08 = FF**

这是 **WRP0 写保护字节 0**

- F103 的写保护位是“**0表示保护，1表示不保护**”
- `0xFF` 表示这一组页面**全部未写保护**

**对应反码**

**10）0x09 = 00**

- `0x00 = ~0xFF`
- WRP0 正常

------

**11）0x0A = FF**

这是 **WRP1 写保护字节 1**

- `0xFF`：这一组页面**也全部未写保护**

**对应反码**

**12）0x0B = 00**

- `0x00 = ~0xFF`
- WRP1 正常

------

**13）0x0C = FF**

这是 **WRP2 写保护字节 2**

- `0xFF`：这一组页面**也全部未写保护**

**对应反码**

**14）0x0D = 00**

- `0x00 = ~0xFF`
- WRP2 正常

------

**15）0x0E = FF**

这是 **WRP3 写保护字节 3**

- `0xFF`：这一组页面**也全部未写保护**

**对应反码**

**16）0x0F = 00**

- `0x00 = ~0xFF`
- WRP3 正常

### 2.设置读保护字节

在 **STM32F103** 上写入读保护，本质上就是把 **Option Byte 里的 RDP** 从 `0xA5` 改成 **任意非 `0xA5` 的值**。

最常见做法就是写成：

```
RDP = 0x00
nRDP = 0xFF
```

1. 先加载opt.flm下载算法

```c
load.flm("FLM/STM32F10x_OPT.FLM",0x08000000,0x20000000)
```

2. 擦除opt选项字节

```c
cmd.erase_sector_flash(0x1FFFF800)
```

3. 写入读保护

```c
cmd.write_flash(0x1FFFF800,0X00,0XFF,0XFF,0X00,0XFF,0X00,0XFF,0X00,0XFF,0X00,0XFF,0X00,0XFF,0X00,0XFF,0X00)
```

4. 写入读保护后，重新上电才会生效

### 3. 解除读保护字节

1. 先加载opt.flm下载算法

```c
load.flm("FLM/STM32F10x_OPT.FLM",0x08000000,0x20000000)
```

2. 擦除opt选项字节

```c
cmd.erase_sector_flash(0x1FFFF800)
```

3. 解除读保护

```c
cmd.write_flash(0x1FFFF800,0Xa5,0X5a,0XFF,0X00,0XFF,0X00,0XFF,0X00,0XFF,0X00,0XFF,0X00,0XFF,0X00,0XFF,0X00)
```

4. 解除读保护后，重新上电才会生效

*<u>**说明：本文仅用于原理性分析与技术交流，不构成实际操作指导。涉及芯片安全配置（如读保护）的操作具有不可逆风险，可能导致程序擦除或设备损坏。非专业人员请勿自行尝试，由此产生的任何后果概不负责。**</u>*

---

> 本文中用到的 cmd.* 与 load.* 接口完整参数、返回值及底层 MLX1 协议说明，已统一维护在 **[下载器内部 Python API 与底层 MUX 协议](../development/python-api.md)**。日常带安全校验的读/写操作建议优先使用上位机 **[Memory、外设 SVD 与选项字节](../debugging/memory.md)** 或 **[脱机下载与量产](../flashing/offline-flash.md)**。
