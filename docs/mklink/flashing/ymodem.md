# IAP 升级固件（YModem）

使用 MKLink 内置 USB 转串口（UART）或 V4 内置 RS485，可通过 **上位机串口助手** 或 **AI 助手** 向产品 APP 发跳转指令，再通过 **YModem（最大支持 32 MiB）** 完成现场升级。

> 开始前请确认目标板已烧录可恢复的 BootLoader，并先在样机上验证通过再用于批量设备。

---

## 一、上位机串口助手执行升级（推荐）

整个过程就两步：**发指令跳进 BootLoader → YModem 发固件**。

1. 把 MKLink 的 UART（或 V4 的 RS485）接到目标板，打开 **仪表盘 → 串口助手**。
2. 选好串口与 APP 波特率（300 bps ～ 10 Mbps 共 34 档），打开串口。
3. 发送产品约定的跳转指令（如文本发 `boot` 并勾选回车换行，或发自定义 HEX 帧），看到目标进入 BootLoader 并开始等待 YModem（通常会周期打印 `C`）。
   - 如果 BootLoader 波特率与 APP 不同，先关串口改选 BootLoader 波特率再重开。
4. 在 **YModem 传输** 区域选择 `.bin` 固件（最大 32 MiB，文件名不超过 31 字节），点击发送，等进度 100% 且板子自动重启即可。

### 也可以直接让 AI 执行

> 用串口 COM6（115200）发 `boot\r\n` 让板子进 BootLoader，确认收到等待字符 `C` 后，用 YModem 发送 `D:\fw\app.bin` 并汇报结果。

---

## 二、目标板 APP 跳转参考代码

APP 收到跳转指令后，把通信口和波特率传给 BootLoader 并复位即可（以 MicroBoot + RT-Thread MSH 为例）：

```c
typedef struct {
    char chProjectName[16];
    char chHardWareVersion[16];
    char chSoftBootVersion[16];
    char chSoftAppVersion[16];
    char chPortName[16];
    int  wPortBaudrate;
} msgSig_t;

typedef struct {
    union {
        msgSig_t sig;
        char B[sizeof(msgSig_t)];
    } msg_data;
} user_data_t;

typedef struct {
    void (*fnGoToBoot)(uint8_t *pchDate, uint16_t hwLength);
    bool (*target_flash_init)(uint32_t addr);
    bool (*target_flash_uninit)(uint32_t addr);
    int  (*target_flash_read)(uint32_t addr, uint8_t *buf, size_t size);
    int  (*target_flash_write)(uint32_t addr, const uint8_t *buf, size_t size);
    int  (*target_flash_erase)(uint32_t addr, size_t size);
} boot_ops_t;

user_data_t tUserData = {
    .msg_data.sig.chProjectName = "app",
};

void boot(void)
{
    /* 1. 告知 BootLoader 使用哪个串口与波特率 */
    memcpy(tUserData.msg_data.sig.chPortName, "UART1", strlen("UART1"));
    tUserData.msg_data.sig.wPortBaudrate = 115200;

    /* 2. 调用固定地址处的 BootLoader 跳转入口并复位 */
    boot_ops_t *ptBootOps = (boot_ops_t *)BOOT_FLASH_OPS_ADDR;
    ptBootOps->fnGoToBoot((uint8_t *)tUserData.msg_data.B, sizeof(tUserData));
    reboot();
}
MSH_CMD_EXPORT(boot, go to bootloader);
```

- `tUserData`：把端口名（如 `"UART1"`）和波特率以字节流形式交给 BootLoader；
- `BOOT_FLASH_OPS_ADDR`：BootLoader 导出的接口表固定地址，调用 `fnGoToBoot()` 后执行 `reboot()` 进入升级模式；
- `MSH_CMD_EXPORT`：注册为命令行指令，串口发 `boot` 即可触发。

---

## 三、BootLoader 准备

BootLoader 移植与配置请参考 [MicroBoot CMSIS-Pack 移植教程](../../microboot/getting-started/cmsis-pack.md)。
