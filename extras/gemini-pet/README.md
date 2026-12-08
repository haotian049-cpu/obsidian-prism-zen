# Gemini娘 桌面伙伴 (`gemini-pet`)

面向 macOS（Apple Silicon 原生 Swift）与 Windows 10/11（原生 .NET WPF，零第三方依赖）的 Antigravity 二次元萌娘桌面宠物插件。

## 功能特性
- **四种状态立绘与动画**：待机呼吸、工作中（全息眼镜+平板）、等待审批（高光闪烁提示+系统通知）、任务完成（欢呼庆祝）。
- **审批与完成提醒**：需要确认、跳出沙箱命令或长时间等待工具审批时，自动弹出气泡、播放提示音（macOS 同步系统通知；Windows 气泡直接支持点击「允许 ✓ / 拒绝 ✕」）。
- **点击直达**：点击 Gemini娘 或气泡，立即将 Antigravity 窗口切回前台。
- **菜单栏 / 系统托盘控制**：macOS 点击顶部菜单栏 `✦` 图标、Windows 右键系统托盘图标，可显示/隐藏桌宠、预览四种状态、开关提示音。

## 手动启动（Windows 调试）
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File .\win\GeminiPet.ps1
```
