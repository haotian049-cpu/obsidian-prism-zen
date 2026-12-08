#requires -Version 5.1
Add-Type -AssemblyName PresentationFramework
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

# Single-instance mutex
$createdNew = $false
$mutex = New-Object System.Threading.Mutex($true, "Global\ObsidianPrismZenGeminiPet", [ref]$createdNew)
if (-not $createdNew) {
    exit 0
}

$WinDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$PluginRoot = Split-Path -Parent $WinDir
$ResDir = Join-Path $PluginRoot "app\GeminiPet.app\Contents\Resources"
$TempDir = [System.IO.Path]::GetTempPath()
$TasksPath = Join-Path $TempDir "gemini-pet-tasks.json"
$ApprovalsDir = Join-Path $TempDir "gemini-pet-approvals"
$PidPath = Join-Path $TempDir "gemini-pet-win.pid"

Set-Content -Path $PidPath -Value $PID -Encoding ASCII -Force

# Win32 helper to bring Antigravity window to foreground
Add-Type @"
using System;
using System.Runtime.InteropServices;
public static class WinFocusHelper {
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);
}
"@

function Focus-Antigravity {
    try {
        $procs = Get-Process | Where-Object {
            $_.MainWindowHandle -ne 0 -and (
                $_.ProcessName -match "Antigravity" -or
                $_.MainWindowTitle -match "Antigravity"
            )
        } | Select-Object -First 1
        if ($procs) {
            $hwnd = $procs.MainWindowHandle
            if ([WinFocusHelper]::IsIconic($hwnd)) {
                [WinFocusHelper]::ShowWindow($hwnd, 9) | Out-Null
            }
            [WinFocusHelper]::SetForegroundWindow($hwnd) | Out-Null
        }
    } catch {}
}

$script:SoundEnabled = $true
$script:PreviewState = $null
$script:CurrentState = "idle"
$script:LastKey = ""
$script:CurrentApprovalId = ""
$script:BlinkTick = 0
$script:BubbleHideAt = [DateTime]::MinValue

# Preload 5 character sprites
$script:Sprites = @{}
foreach ($name in @("idle", "idle_blink", "working", "approval", "done")) {
    $imgPath = Join-Path $ResDir "$name.png"
    if (Test-Path $imgPath) {
        $bmp = New-Object System.Windows.Media.Imaging.BitmapImage
        $bmp.BeginInit()
        $bmp.UriSource = New-Object System.Uri($imgPath, [System.UriKind]::Absolute)
        $bmp.CacheOption = [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad
        $bmp.EndInit()
        $bmp.Freeze()
        $script:Sprites[$name] = $bmp
    }
}

[xml]$xaml = @"
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        WindowStyle="None" AllowsTransparency="True" Background="Transparent"
        Topmost="True" ShowInTaskbar="False" SizeToContent="WidthAndHeight"
        ResizeMode="NoResize">
    <StackPanel Orientation="Vertical" HorizontalAlignment="Center" Margin="6">
        <Border x:Name="BubbleBorder" Visibility="Collapsed"
                MaxWidth="250" Padding="12,8" Margin="0,0,0,6" CornerRadius="14"
                Background="#EEFFFFFF" BorderBrush="#44669DF6" BorderThickness="1">
            <Border.Effect>
                <DropShadowEffect BlurRadius="14" ShadowDepth="3" Opacity="0.18" Color="#0F172A"/>
            </Border.Effect>
            <StackPanel>
                <TextBlock x:Name="BubbleTitle" FontFamily="Microsoft YaHei UI" FontSize="12"
                           FontWeight="Bold" Foreground="#0F172A" TextWrapping="Wrap"/>
                <TextBlock x:Name="BubbleDetail" FontFamily="Microsoft YaHei UI" FontSize="11"
                           Foreground="#475569" TextWrapping="Wrap" Margin="0,3,0,0" Visibility="Collapsed"/>
                <StackPanel x:Name="ActionPanel" Orientation="Horizontal" HorizontalAlignment="Right"
                            Margin="0,7,0,0" Visibility="Collapsed">
                    <Button x:Name="ApproveBtn" Content="允许 ✓" Padding="9,3" Margin="0,0,6,0"
                            Background="#2563EB" Foreground="White" BorderThickness="0"
                            FontFamily="Microsoft YaHei UI" FontSize="11" FontWeight="SemiBold" Cursor="Hand"/>
                    <Button x:Name="DenyBtn" Content="拒绝 ✕" Padding="9,3"
                            Background="#E2E8F0" Foreground="#1E293B" BorderThickness="0"
                            FontFamily="Microsoft YaHei UI" FontSize="11" Cursor="Hand"/>
                </StackPanel>
            </StackPanel>
        </Border>
        <Image x:Name="PetImage" Width="136" Height="136" Stretch="Uniform" Cursor="Hand"
               RenderOptions.BitmapScalingMode="HighQuality"/>
    </StackPanel>
</Window>
"@

$reader = New-Object System.Xml.XmlNodeReader $xaml
$window = [Windows.Markup.XamlReader]::Load($reader)
$bubbleBorder = $window.FindName("BubbleBorder")
$bubbleTitle  = $window.FindName("BubbleTitle")
$bubbleDetail = $window.FindName("BubbleDetail")
$actionPanel  = $window.FindName("ActionPanel")
$approveBtn   = $window.FindName("ApproveBtn")
$denyBtn      = $window.FindName("DenyBtn")
$petImage     = $window.FindName("PetImage")

if ($script:Sprites.ContainsKey("idle")) {
    $petImage.Source = $script:Sprites["idle"]
}

# Position near bottom-right of primary screen work area
$workArea = [System.Windows.SystemParameters]::WorkArea
$window.Left = $workArea.Right - 210
$window.Top  = $workArea.Bottom - 230

# Dragging & click-to-focus on character image
$script:DragStart = $null
$script:DidDrag = $false
$petImage.Add_MouseLeftButtonDown({
    param($s, $e)
    $script:DragStart = $e.GetPosition($window)
    $script:DidDrag = $false
    $window.DragMove()
})
$petImage.Add_MouseLeftButtonUp({
    param($s, $e)
    if ($script:DragStart) {
        $end = $e.GetPosition($window)
        if ([Math]::Abs($end.X - $script:DragStart.X) -lt 4 -and [Math]::Abs($end.Y - $script:DragStart.Y) -lt 4) {
            Focus-Antigravity
        }
    }
})
$bubbleBorder.Add_MouseLeftButtonUp({
    Focus-Antigravity
})

function Send-ApprovalDecision([string]$decision) {
    $aid = $script:CurrentApprovalId
    if ([string]::IsNullOrWhiteSpace($aid)) { return }
    try {
        if (-not (Test-Path $ApprovalsDir)) { New-Item -ItemType Directory -Path $ApprovalsDir -Force | Out-Null }
        $decPath = Join-Path $ApprovalsDir "$aid.json"
        $json = "{`"decision`":`"$decision`"}"
        [System.IO.File]::WriteAllText($decPath, $json, [System.Text.Encoding]::UTF8)
        $script:CurrentApprovalId = ""
        $actionPanel.Visibility = "Collapsed"
        $bubbleTitle.Text = $(if ($decision -eq "allow") { "已允许，继续执行…" } else { "已拒绝此操作" })
        $script:BubbleHideAt = [DateTime]::Now.AddSeconds(2.5)
    } catch {}
}

$approveBtn.Add_Click({
    param($s, $e)
    $e.Handled = $true
    Send-ApprovalDecision "allow"
})
$denyBtn.Add_Click({
    param($s, $e)
    $e.Handled = $true
    Send-ApprovalDecision "deny"
})

# System tray icon + context menu
$notifyIcon = New-Object System.Windows.Forms.NotifyIcon
$logoPng = Join-Path $PluginRoot "assets\logo.png"
if (Test-Path $logoPng) {
    try {
        $logoBmp = [System.Drawing.Bitmap]::FromFile($logoPng)
        $notifyIcon.Icon = [System.Drawing.Icon]::FromHandle($logoBmp.GetHicon())
    } catch {
        $notifyIcon.Icon = [System.Drawing.SystemIcons]::Information
    }
} else {
    $notifyIcon.Icon = [System.Drawing.SystemIcons]::Information
}
$notifyIcon.Text = "Gemini娘 桌面伙伴"
$notifyIcon.Visible = $true

$menu = New-Object System.Windows.Forms.ContextMenuStrip
$toggleItem = $menu.Items.Add("显示 / 隐藏 Gemini娘")
$toggleItem.Add_Click({
    if ($window.Visibility -eq "Visible") { $window.Hide() } else { $window.Show() }
})

$soundItem = $menu.Items.Add("提示音: 开启")
$soundItem.Add_Click({
    $script:SoundEnabled = -not $script:SoundEnabled
    $soundItem.Text = $(if ($script:SoundEnabled) { "提示音: 开启" } else { "提示音: 关闭" })
})

$menu.Items.Add("-") | Out-Null
foreach ($pair in @(
    @("预览: 待机", "idle"),
    @("预览: 工作中", "working"),
    @("预览: 等待审批", "approval"),
    @("预览: 任务完成", "done"),
    @("恢复实时状态", "")
)) {
    $lbl = $pair[0]
    $stVal = $pair[1]
    $item = $menu.Items.Add($lbl)
    $item.Tag = $stVal
    $item.Add_Click({
        param($s, $e)
        $v = [string]$s.Tag
        $script:PreviewState = $(if ([string]::IsNullOrEmpty($v)) { $null } else { $v })
    })
}

$menu.Items.Add("-") | Out-Null
$exitItem = $menu.Items.Add("退出桌宠")
$exitItem.Add_Click({
    $notifyIcon.Visible = $false
    $notifyIcon.Dispose()
    $window.Close()
})
$notifyIcon.ContextMenuStrip = $menu
$notifyIcon.Add_DoubleClick({ Focus-Antigravity })

function Set-PetSprite([string]$state) {
    $key = $state
    if ($state -eq "idle") {
        $script:BlinkTick = ($script:BlinkTick + 1) % 15
        if ($script:BlinkTick -eq 0 -and $script:Sprites.ContainsKey("idle_blink")) {
            $key = "idle_blink"
        }
    }
    if ($script:Sprites.ContainsKey($key)) {
        $petImage.Source = $script:Sprites[$key]
    }
}

# Poll tasks every 250ms
$timer = New-Object System.Windows.Threading.DispatcherTimer
$timer.Interval = [TimeSpan]::FromMilliseconds(250)
$timer.Add_Tick({
    if ($script:PreviewState) {
        Set-PetSprite $script:PreviewState
        $bubbleTitle.Text = "状态预览：$($script:PreviewState)"
        $bubbleDetail.Visibility = "Collapsed"
        $actionPanel.Visibility = "Collapsed"
        $bubbleBorder.Visibility = "Visible"
        return
    }

    $activeTask = $null
    if (Test-Path $TasksPath) {
        try {
            $raw = [System.IO.File]::ReadAllText($TasksPath, [System.Text.Encoding]::UTF8)
            $doc = $raw | ConvertFrom-Json
            if ($doc -and $doc.tasks) {
                $bestUpdated = 0.0
                foreach ($prop in $doc.tasks.PSObject.Properties) {
                    $t = $prop.Value
                    if ($t.state -eq "approval") {
                        $activeTask = $t
                        break
                    }
                    if ([double]$t.updatedAt -gt $bestUpdated) {
                        $bestUpdated = [double]$t.updatedAt
                        $activeTask = $t
                    }
                }
            }
        } catch {}
    }

    if ($activeTask) {
        $st = [string]$activeTask.state
        if (-not $st) { $st = "idle" }
        $script:CurrentState = $st
        Set-PetSprite $st

        $key = "$($activeTask.id)|$st|$($activeTask.status)|$($activeTask.approvalId)"
        if ($key -ne $script:LastKey) {
            $script:LastKey = $key
            $bubbleTitle.Text = "$($activeTask.title) · $($activeTask.status)"
            if ($st -eq "approval" -and $activeTask.approvalDetail) {
                $bubbleDetail.Text = [string]$activeTask.approvalDetail
                $bubbleDetail.Visibility = "Visible"
            } else {
                $bubbleDetail.Visibility = "Collapsed"
            }

            if ($st -eq "approval" -and $activeTask.approvalId) {
                $script:CurrentApprovalId = [string]$activeTask.approvalId
                $actionPanel.Visibility = "Visible"
                $bubbleBorder.Visibility = "Visible"
                $script:BubbleHideAt = [DateTime]::MaxValue
                if ($script:SoundEnabled) { [System.Media.SystemSounds]::Exclamation.Play() }
            } elseif ($st -eq "done") {
                $script:CurrentApprovalId = ""
                $actionPanel.Visibility = "Collapsed"
                $bubbleBorder.Visibility = "Visible"
                $script:BubbleHideAt = [DateTime]::Now.AddSeconds(5)
                if ($script:SoundEnabled) { [System.Media.SystemSounds]::Asterisk.Play() }
            } elseif ($st -eq "working") {
                $script:CurrentApprovalId = ""
                $actionPanel.Visibility = "Collapsed"
                $bubbleBorder.Visibility = "Visible"
                $script:BubbleHideAt = [DateTime]::Now.AddSeconds(3)
            } else {
                $script:CurrentApprovalId = ""
                $actionPanel.Visibility = "Collapsed"
                $bubbleBorder.Visibility = "Collapsed"
            }
        }
    } else {
        Set-PetSprite "idle"
    }

    if ($bubbleBorder.Visibility -eq "Visible" -and [DateTime]::Now -gt $script:BubbleHideAt) {
        $bubbleBorder.Visibility = "Collapsed"
    }
})
$timer.Start()

$window.Add_Closed({
    $timer.Stop()
    $notifyIcon.Visible = $false
    $notifyIcon.Dispose()
    Remove-Item -Path $PidPath -Force -ErrorAction SilentlyContinue
    try { $mutex.ReleaseMutex() } catch {}
    $mutex.Dispose()
})

$window.ShowDialog() | Out-Null
