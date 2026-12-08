import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const PRISM_DIR = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'obsidian-prism');
const PATCH_MARKER = '/* @obsidian-prism-liquid-patch:v17 */';
const isHook = process.argv.includes('--hook');

function checkJsSyntax(filePath) {
  execFileSync(process.execPath, ['--check', filePath], { stdio: 'pipe' });
}

function replaceFirstRegex(src, regex, replacement, label, conflicts) {
  if (regex.test(src)) return src.replace(regex, replacement);
  conflicts.push(`未找到匹配锚点: ${label}`);
  return src;
}

function patchWallpaperClient(src, conflicts) {
  let out = src;

  if (!out.includes('[data-testid="sidebar-split"],[data-ag-cs-home-sheet="1"]')) {
    out = replaceFirstRegex(
      out,
      /'html\[data-ag-prism-wallpaper="on"\]:not\(\[data-ag-prism-wallpaper-hole="1"\]\)>body:not\(\[data-has-browser-hole="true"\]\):not\(\[data-has-drawer-browser-hole="true"\]\)\{[^}]*\}'/,
      `'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body{background:transparent !important;background-color:transparent !important;}'`,
      'transparent body',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /'html\[data-ag-prism-wallpaper="on"\]:not\(\[data-ag-prism-wallpaper-hole="1"\]\) :is\(\.agy-shell,\.agy-inset-shell,\.agy-sheet,\[data-ag-cs-home-sheet="1"\],\[data-main-content-body\]\):not\(\[data-has-browser-hole="true"\]\):not\(\[data-has-drawer-browser-hole="true"\]\)\{[^}]*\}'/,
      `'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is(.agy-shell,.agy-inset-shell,.agy-sheet,[data-testid="sidebar-split"],[data-testid="aux-pane-split"],[data-testid="aux-pane-split"]>div:first-child,[data-split-panes],[data-split-root],[data-tiling-pane],[data-pane-id],[data-side-panel-body],[data-split-sized],[data-ag-cs-home-sheet="1"],[data-main-content-body]):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){--shell-canvas:transparent !important;--onyx-frame:transparent !important;background:transparent !important;background-color:transparent !important;}',\n    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-tiling-pane],[data-pane-id],[data-side-panel-body]):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"])>div{background:transparent !important;background-color:transparent !important;}',\n    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-side-panel-strip],[data-testid="aux-pane-split"]>div:last-child,[data-testid="aux-pane-split"]>div:last-child [data-testid="pane-titlebar-toolbar"]){background-color:color-mix(in srgb,var(--background,#0B0B0E) var(--ag-prism-wp-conv-scrim,52%),transparent) !important;background-image:none !important;}',\n    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-side-panel-strip],[data-testid="aux-pane-split"]>div:last-child,[data-testid="aux-pane-split"]>div:last-child [data-testid="pane-titlebar-toolbar"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) :is([data-side-panel-strip],[data-testid="aux-pane-split"]>div:last-child,[data-testid="aux-pane-split"]>div:last-child [data-testid="pane-titlebar-toolbar"]){background-color:color-mix(in srgb,var(--background,#F4F7FB) var(--ag-prism-wp-conv-scrim,66%),transparent) !important;background-image:none !important;}',\n    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-side-panel-strip]>div,[data-testid="aux-pane-split"]>div:last-child>div:not([data-has-browser-hole="true"])):not(.agy-aux-tab){background:transparent !important;background-color:transparent !important;}',\n    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="aux-pane-split"]>div:last-child :is(input,[role="textbox"]){background:rgba(255,255,255,0.08) !important;}',\n    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="aux-pane-split"]>div:last-child :is(input,[role="textbox"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) [data-testid="aux-pane-split"]>div:last-child :is(input,[role="textbox"]){background:rgba(255,255,255,0.42) !important;}',\n    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-ag-cs-conv-seat="1"],.agy-home):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){isolation:auto !important;}'`,
      'dark transparent shell',
      conflicts
    );
  }
  out = out.replace(
    `'body[data-has-browser-hole="true"] #ag-prism-wallpaper-root,body[data-has-drawer-browser-hole="true"] #ag-prism-wallpaper-root,html[data-ag-prism-wallpaper-hole="1"] #ag-prism-wallpaper-root{display:none !important;visibility:hidden !important;opacity:0 !important;}'`,
    `'html[data-ag-prism-wallpaper-hole="1"] #ag-prism-wallpaper-root{display:none !important;visibility:hidden !important;opacity:0 !important;}'`
  );

  const darkSidebarBlock = [
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="sidebar-split"]>div:first-child:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){--sidebar:transparent !important;--onyx-frame:transparent !important;--shell-canvas:transparent !important;background:linear-gradient(90deg,rgba(0,0,0,calc(var(--ag-prism-wp-sidebar-scrim,0.48) * 1.12)) 0%,rgba(0,0,0,calc(var(--ag-prism-wp-sidebar-scrim,0.48) * 0.82)) 62%,rgba(0,0,0,calc(var(--ag-prism-wp-sidebar-scrim,0.48) * 0.28)) 90%,rgba(0,0,0,0) 100%) !important;background-color:transparent !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="sidebar-split"]>div:nth-child(2):not([data-sash-handle]){background:transparent !important;opacity:0.12 !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="sidebar-split"]>div:first-child :is(aside,nav,[role="navigation"],[data-testid="conversation-list-sidebar"],.bg-sidebar,.ag-prism-chat-pane):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="sidebar-split"]>div:first-child>div:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="sidebar-split"]>div:first-child [role="navigation"]>div:not(.ag-prism-mode-dock):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background:transparent !important;background-color:transparent !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) .ag-prism-chat-home:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background:transparent !important;background-color:transparent !important;}',`,
    `    'html[data-ag-cs-style][data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) .ag-prism-vessel:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background-color:var(--_cg) !important;background-image:var(--_sh) !important;border:1px solid var(--border,var(--ag-cs-border-2)) !important;box-shadow:var(--_sp),var(--_cx) !important;}',`,
    `    'html[data-ag-cs-style][data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) .ag-prism-vessel-wrap[data-focused="1"] .ag-prism-vessel:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){border-color:var(--ag-prism-b38,var(--border)) !important;box-shadow:inset 0 1px 0 var(--_fs,rgba(255,255,255,0.6)),var(--_cx) !important;}',`,
    `    'html[data-ag-cs-style][data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) .ag-prism-starter-chip:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background-color:var(--_cg) !important;background-image:var(--_sh) !important;border:1px solid var(--border,var(--ag-cs-border-1)) !important;box-shadow:var(--_sp) !important;color:var(--foreground) !important;}',`,
    `    'html[data-ag-cs-style][data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) .ag-prism-subseg:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background:var(--ag-cs-pill-bg,rgba(128,128,128,0.12)) !important;border:1px solid var(--border,var(--ag-cs-border-1)) !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="sidebar-split"]>div:first-child :is([data-testid="section-header"],[data-testid="pinned-section-header"]){position:sticky !important;z-index:6 !important;background:rgba(18,22,30,0.78) !important;backdrop-filter:blur(12px) !important;-webkit-backdrop-filter:blur(12px) !important;border-radius:8px !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="sidebar-split"]>div:first-child :is([data-testid="section-header"],[data-testid="pinned-section-header"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) [data-testid="sidebar-split"]>div:first-child :is([data-testid="section-header"],[data-testid="pinned-section-header"]){background:rgba(236,240,246,0.82) !important;backdrop-filter:blur(12px) !important;-webkit-backdrop-filter:blur(12px) !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"][data-ag-pill-view-collapsed="1"] .z-10[data-ag-cs-input-layer="1"]{position:absolute !important;left:0 !important;right:0 !important;bottom:10px !important;z-index:30 !important;margin:0 !important;padding:0 !important;background:transparent !important;background-image:none !important;pointer-events:none !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"][data-ag-pill-view-collapsed="1"] [data-testid="autoscroll-viewport"]{mask-image:none !important;-webkit-mask-image:none !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"][data-ag-pill-view-collapsed="1"] [data-testid="autoscroll-viewport"]>div:first-child{padding-bottom:64px !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"]{padding:0 !important;margin:0 !important;background:transparent !important;background-image:none !important;pointer-events:none !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"] .surface-composer-card{pointer-events:auto !important;box-sizing:border-box !important;width:214px !important;max-width:214px !important;min-height:42px !important;height:42px !important;padding:0 20px !important;margin-inline:auto !important;border-radius:999px !important;cursor:pointer !important;display:flex !important;flex-direction:row !important;align-items:center !important;justify-content:center !important;gap:0 !important;overflow:hidden !important;background-color:rgba(24,28,40,0.62) !important;background-image:linear-gradient(180deg,rgba(255,255,255,0.16) 0%,rgba(255,255,255,0.03) 50%,rgba(124,146,214,0.12) 100%) !important;backdrop-filter:blur(18px) saturate(180%) !important;-webkit-backdrop-filter:blur(18px) saturate(180%) !important;border:1px solid rgba(255,255,255,0.22) !important;box-shadow:inset 0 1px 0.5px rgba(255,255,255,0.34),inset 0 -1px 1.5px rgba(102,157,246,0.18),0 10px 28px -6px rgba(0,0,0,0.50),0 2px 6px rgba(0,0,0,0.24) !important;transition:transform 220ms cubic-bezier(0.34,1.4,0.64,1),box-shadow 200ms ease,border-color 200ms ease !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"] .surface-composer-card,html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) [data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"] .surface-composer-card{background-color:rgba(255,255,255,0.58) !important;background-image:linear-gradient(180deg,rgba(255,255,255,0.84) 0%,rgba(246,249,255,0.36) 48%,rgba(232,238,250,0.56) 100%) !important;border:1px solid rgba(255,255,255,0.88) !important;box-shadow:0 0 0 0.5px rgba(15,23,42,0.11),inset 0 1.5px 1px rgba(255,255,255,0.98),inset 0 -1.5px 2px rgba(124,146,214,0.24),0 10px 26px -6px rgba(15,23,42,0.18),0 2px 6px -1px rgba(15,23,42,0.08) !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"] .surface-composer-card:hover{transform:translateY(-2px) scale(1.03) !important;border-color:rgba(102,157,246,0.45) !important;box-shadow:0 0 0 1px rgba(102,157,246,0.28),inset 0 1.5px 1px rgba(255,255,255,0.95),0 14px 32px -6px rgba(15,23,42,0.24) !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"] .surface-composer-card>*{opacity:0 !important;pointer-events:none !important;position:absolute !important;width:1px !important;height:1px !important;overflow:hidden !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"] :is([data-testid="input-box-bottom-toolbar"],.ag-cs-crab,.ag-prism-composer-resizer){display:none !important;}',`,
    `    'html[data-ag-cs-style][data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"] .surface-composer-card::before,html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"] .surface-composer-card::before{content:none !important;display:none !important;}',`,
    `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"] .surface-composer-card::after{content:"向 Gemini 提问" !important;font-family:"Songti SC","STSong","Noto Serif SC",Georgia,serif !important;font-size:14px !important;font-weight:700 !important;line-height:1 !important;text-align:center !important;letter-spacing:0.05em !important;color:var(--foreground) !important;white-space:nowrap !important;pointer-events:none !important;}',`,
    `    '.ag-prism-composer-resizer{position:absolute;top:-6px;left:28px;right:28px;height:12px;cursor:ns-resize;z-index:35;display:flex;align-items:center;justify-content:center;user-select:none;touch-action:none;}',`,
    `    '.ag-prism-composer-resizer::after{content:"";width:38px;height:3px;border-radius:999px;background:rgba(128,136,156,0.45);opacity:0;transition:opacity 160ms ease,width 160ms ease,background-color 160ms ease;}',`,
    `    '.ag-prism-composer-resizer:hover::after,.ag-prism-composer-resizer[data-dragging="1"]::after{opacity:1;width:54px;background:rgba(102,157,246,0.75);}',`,
  ].join('\n');

  if (!out.includes('rgba(0,0,0,calc(var(--ag-prism-wp-sidebar-scrim,0.48) * 1.12))')) {
    out = replaceFirstRegex(
      out,
      /    'html\[data-ag-prism-wallpaper="on"\]:not\(\[data-ag-prism-wallpaper-hole="1"\]\) :is\(aside,\[data-testid="sidebar-split"\]>div:first-child,\.agy-shell \.bg-sidebar\):not\(\[data-has-browser-hole="true"\]\):not\(\[data-has-drawer-browser-hole="true"\]\)\{[^}]*\}',/,
      darkSidebarBlock,
      'dark sidebar gradient (stock)',
      conflicts
    );
  }

  if (!out.includes('[data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) :is(.agy-shell,.agy-inset-shell,.agy-sheet,[data-testid="sidebar-split"]')) {
    out = replaceFirstRegex(
      out,
      /    'html\[data-ag-prism-wallpaper="on"\]\[data-ag-cs-theme="light"\]:not\(\[data-ag-prism-wallpaper-hole="1"\]\) :is\(\.agy-shell,\.agy-inset-shell,\.agy-sheet,\[data-ag-cs-home-sheet="1"\],\[data-main-content-body\]\)[^']*?',/,
      `    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) :is(.agy-shell,.agy-inset-shell,.agy-sheet,[data-testid="sidebar-split"],[data-testid="aux-pane-split"],[data-testid="aux-pane-split"]>div:first-child,[data-split-panes],[data-split-root],[data-tiling-pane],[data-pane-id],[data-side-panel-body],[data-split-sized],[data-ag-cs-home-sheet="1"],[data-main-content-body]):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) :is(.agy-shell,.agy-inset-shell,.agy-sheet,[data-testid="sidebar-split"],[data-testid="aux-pane-split"],[data-testid="aux-pane-split"]>div:first-child,[data-split-panes],[data-split-root],[data-tiling-pane],[data-pane-id],[data-side-panel-body],[data-split-sized],[data-ag-cs-home-sheet="1"],[data-main-content-body]):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){--shell-canvas:transparent !important;--onyx-frame:transparent !important;background:transparent !important;background-color:transparent !important;}',`,
      'light transparent shell',
      conflicts
    );
  }

  if (!out.includes('#0B0D12')) {
    const lightSidebarAndChatBlock = [
      `    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="sidebar-split"]>div:first-child:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) [data-testid="sidebar-split"]>div:first-child:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){--sidebar:transparent !important;--onyx-frame:transparent !important;--shell-canvas:transparent !important;--foreground:#0B0D12 !important;--secondary-foreground:#0B0D12 !important;--muted-foreground:#141820 !important;--ag-sb-fg:#0B0D12 !important;--ag-sb-muted:#11151C !important;--ag-sb-dim:#161B24 !important;--ag-sb-font-display:"PingFang SC","Hiragino Sans GB","Heiti SC","Microsoft YaHei",-apple-system,BlinkMacSystemFont,sans-serif !important;background:linear-gradient(90deg,rgba(16,20,30,calc(var(--ag-prism-wp-sidebar-scrim,0.34) * 1.15)) 0%,rgba(18,22,32,calc(var(--ag-prism-wp-sidebar-scrim,0.34) * 0.85)) 62%,rgba(22,26,36,calc(var(--ag-prism-wp-sidebar-scrim,0.34) * 0.32)) 90%,rgba(24,28,38,0) 100%) !important;background-color:transparent !important;color:#0B0D12 !important;font-family:"PingFang SC","Hiragino Sans GB","Heiti SC","Microsoft YaHei",-apple-system,BlinkMacSystemFont,sans-serif !important;}',`,
      `    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="sidebar-split"]>div:first-child :is(a,button,span,p,h1,h2,h3,div,label):not(.ag-prism-sb-beta-pill):not(.ag-prism-sb-dot):not(.ag-prism-sb-amber),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) [data-testid="sidebar-split"]>div:first-child :is(a,button,span,p,h1,h2,h3,div,label):not(.ag-prism-sb-beta-pill):not(.ag-prism-sb-dot):not(.ag-prism-sb-amber){font-family:"PingFang SC","Hiragino Sans GB","Heiti SC","Microsoft YaHei",-apple-system,BlinkMacSystemFont,sans-serif !important;color:#0B0D12 !important;}',`,
      `    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="sidebar-split"]>div:first-child :is(.ag-prism-sb-cnt,.ag-prism-sb-empty,.ag-prism-sb-sec,.ag-prism-sb-mode-btn,.ag-prism-sb-new-btn,.ag-prism-sb-row,[data-testid="conversation-row-sidebar"],[data-testid="section-header"],[data-testid="pinned-section-header"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) [data-testid="sidebar-split"]>div:first-child :is(.ag-prism-sb-cnt,.ag-prism-sb-empty,.ag-prism-sb-sec,.ag-prism-sb-mode-btn,.ag-prism-sb-new-btn,.ag-prism-sb-row,[data-testid="conversation-row-sidebar"],[data-testid="section-header"],[data-testid="pinned-section-header"]){opacity:1 !important;font-weight:500 !important;}',`,
      `    'html[data-ag-cs-style][data-ag-prism-wallpaper="on"][data-ag-prism-mode="chat"]:not([data-ag-prism-wallpaper-hole="1"]) [data-ag-cs-conv-seat="1"]:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background-color:color-mix(in srgb,var(--ag-sb-canvas,var(--background,#0B0B0E)) var(--ag-prism-wp-conv-scrim,52%),transparent) !important;}',`,
      `    'html[data-ag-cs-style][data-ag-prism-wallpaper="on"][data-ag-prism-mode="chat"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) [data-ag-cs-conv-seat="1"]:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]),html[data-ag-cs-style][data-ag-prism-wallpaper="on"][data-ag-prism-mode="chat"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) [data-ag-cs-conv-seat="1"]:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background-color:color-mix(in srgb,var(--ag-sb-canvas,var(--background,#F4F7FB)) var(--ag-prism-wp-conv-scrim,66%),transparent) !important;}',`,
    ].join('\n');
    out = replaceFirstRegex(
      out,
      /    'html\[data-ag-prism-wallpaper="on"\]\[data-ag-cs-theme="light"\]:not\(\[data-ag-prism-wallpaper-hole="1"\]\) :is\(aside,\[data-testid="sidebar-split"\]>div:first-child,\.agy-shell \.bg-sidebar\)[^']*?',/,
      lightSidebarAndChatBlock,
      'light sidebar + black text (stock)',
      conflicts
    );
  }

  if (!out.includes('SIDEBAR_SCRIM_VAR')) {
    out = replaceFirstRegex(
      out,
      /const CONV_SCRIM_VAR = '--ag-prism-wp-conv-scrim';\s*const normConvOverlay = \([^\n]+\);/,
      `const CONV_SCRIM_VAR = '--ag-prism-wp-conv-scrim';\n  const normConvOverlay = (v, fb) => (v === null || v === '' ? null : v === undefined ? fb : clampNum(v, 0, 1, fb));\n  const SIDEBAR_SCRIM_VAR = '--ag-prism-wp-sidebar-scrim';\n  const normSidebarOverlay = (v, fb) => (v === null || v === '' ? null : v === undefined ? fb : clampNum(v, 0, 0.85, fb));`,
      'sidebar scrim var declaration',
      conflicts
    );
  }
  if (!out.includes('autoCollapsePill:')) {
    out = replaceFirstRegex(
      out,
      /convOverlay: null, sidebarOverlay: null, fit: 'cover', pauseOnBlur: true/,
      `convOverlay: null, sidebarOverlay: null, fit: 'cover', pauseOnBlur: true, autoCollapsePill: true`,
      'client initial state autoCollapsePill',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /(pauseOnBlur: nextCfg\.pauseOnBlur === undefined \? state\.pauseOnBlur : Boolean\(nextCfg\.pauseOnBlur\),)/,
      `$1\n        autoCollapsePill: nextCfg.autoCollapsePill === undefined ? state.autoCollapsePill : Boolean(nextCfg.autoCollapsePill),`,
      'client applyConfig autoCollapsePill',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /(if \('sidebarOverlay' in patch\) state\.sidebarOverlay = normSidebarOverlay\(patch\.sidebarOverlay, state\.sidebarOverlay\);)/,
      `$1\n      if ('autoCollapsePill' in patch) { state.autoCollapsePill = Boolean(patch.autoCollapsePill); syncComposerPillState(); }`,
      'client previewVisualVars autoCollapsePill',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /(renderMedia\(\);\s*return getState\(\);)/,
      `renderMedia();\n      syncComposerPillState();\n      return getState();`,
      'client applyConfig syncComposerPillState',
      conflicts
    );
  }
  if (!out.includes('holeClipActive')) {
    out = replaceFirstRegex(
      out,
      /let htmlObserver = null, bodyObserver = null, listenersBound = false, videoPausedByRule = false, adoptedSheet = null;/,
      `let htmlObserver = null, bodyObserver = null, holeRo = null, listenersBound = false, videoPausedByRule = false, adoptedSheet = null, holeClipActive = false;`,
      'holeClipActive state',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /function syncHoleAvoidance\(\) \{[\s\S]*?return hole;\s*\}\s*function shouldPauseVideo\(\) \{[\s\S]*?if \(isBrowserHoleActive\(\)\) return true;/,
      `function findBrowserHoleTarget() {\n      const candidates = doc.querySelectorAll?.('[data-side-panel-body][data-has-browser-hole="true"], [data-has-browser-hole="true"], [data-has-drawer-browser-hole="true"]') || [];\n      let best = null, bestArea = Infinity;\n      for (let i = 0; i < candidates.length; i++) {\n        const el = candidates[i];\n        if (!el || el === doc.body || el === doc.documentElement) continue;\n        if (el.querySelector?.('[data-has-browser-hole="true"],[data-has-drawer-browser-hole="true"],[data-testid="conversation-view"],[data-testid="sidebar-split"]')) continue;\n        const r = el.getBoundingClientRect?.();\n        if (r && r.width > 100 && r.height > 100) {\n          const area = r.width * r.height;\n          if (area < bestArea) { bestArea = area; best = el; }\n        }\n      }\n      return best;\n    }\n\n    function syncHoleAvoidance() {\n      if (destroyed) return false;\n      const hole = isBrowserHoleActive();\n      const html = doc.documentElement;\n      const target = hole ? findBrowserHoleTarget() : null;\n      const rect = target ? target.getBoundingClientRect?.() : null;\n      if (hole && rect && rect.width > 100 && rect.height > 100) {\n        holeClipActive = true;\n        if (html) html.removeAttribute(WALLPAPER_HOLE_ATTR);\n        if (rootEl) {\n          rootEl.hidden = false;\n          rootEl.removeAttribute('data-hole-hidden');\n          if (rootEl.style) {\n            rootEl.style.display = '';\n            const l = Math.max(0, Math.floor(rect.left));\n            let t = Math.max(0, Math.floor(rect.top));\n            const r = Math.ceil(rect.right), b = Math.ceil(rect.bottom);\n            const chromeEls = doc.querySelectorAll?.('[data-side-panel-strip],.agy-aux-tab,[data-testid*="browser-toolbar"],[data-testid*="address"],[data-testid*="url-bar"],[data-testid="aux-pane-split"]>div:last-child input,[data-testid="aux-pane-split"]>div:last-child [role="textbox"]') || [];\n            let chromeBottom = t;\n            for (let i = 0; i < chromeEls.length; i++) {\n              const ce = chromeEls[i];\n              const cr = ce?.getBoundingClientRect?.();\n              if (!cr || cr.width <= 0 || cr.height <= 0) continue;\n              if (cr.left >= rect.left - 12 && cr.right <= rect.right + 12 && cr.bottom <= rect.top + 160) {\n                const isInput = ce.tagName === 'INPUT' || ce.getAttribute?.('role') === 'textbox';\n                const rowBottom = isInput ? (ce.parentElement?.getBoundingClientRect?.()?.bottom || cr.bottom + 8) : cr.bottom;\n                if (rowBottom > chromeBottom) chromeBottom = rowBottom;\n              }\n            }\n            t = Math.max(t, Math.min(b - 40, Math.ceil(chromeBottom)));\n            rootEl.style.clipPath = \`polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, \${l}px \${t}px, \${r}px \${t}px, \${r}px \${b}px, \${l}px \${b}px, \${l}px \${t}px)\`;\n          }\n        }\n        try { holeRo?.disconnect?.(); if (target && typeof (win.ResizeObserver || ResizeObserver) === 'function') { if (!holeRo) holeRo = new (win.ResizeObserver || ResizeObserver)(() => { if (!destroyed) syncHoleAvoidance(); }); holeRo.observe(target); } } catch {}\n        return false;\n      }\n      holeClipActive = false;\n      try { holeRo?.disconnect?.(); } catch {}\n      if (rootEl?.style) rootEl.style.clipPath = '';\n      if (html) {\n        if (hole) html.setAttribute(WALLPAPER_HOLE_ATTR, '1');\n        else html.removeAttribute(WALLPAPER_HOLE_ATTR);\n      }\n      if (rootEl) {\n        rootEl.hidden = hole;\n        if (hole) {\n          rootEl.setAttribute('data-hole-hidden', '1');\n          if (rootEl.style) rootEl.style.display = 'none';\n        } else {\n          rootEl.removeAttribute('data-hole-hidden');\n          if (rootEl.style) rootEl.style.display = '';\n        }\n      }\n      return hole;\n    }\n\n    function shouldPauseVideo() {\n      if (destroyed || !state.enabled || state.mediaType !== 'video') return true;\n      if (isBrowserHoleActive() && !holeClipActive) return true;`,
      'syncHoleAvoidance clip-path',
      conflicts
    );
  }
  if (out.includes(`html.getAttribute('data-ag-prism-mode') === 'chat'`)) {
    out = out.replace(/\s*if \(html\.getAttribute\('data-ag-prism-mode'\) === 'chat'\) return true;/, '');
  }
  if (!out.includes('doc.body?.style?.setProperty?.(SIDEBAR_SCRIM_VAR')) {
    out = replaceFirstRegex(
      out,
      /(if \(state\.convOverlay !== null[\s\S]*?removeProperty\?\.\(CONV_SCRIM_VAR\);\s*\})/,
      `$1\n      if (state.sidebarOverlay !== null && Number.isFinite(Number(state.sidebarOverlay))) {\n        doc.body?.style?.setProperty?.(SIDEBAR_SCRIM_VAR, String(clampNum(state.sidebarOverlay, 0, 0.85, 0.34)));\n      } else {\n        doc.body?.style?.removeProperty?.(SIDEBAR_SCRIM_VAR);\n      }`,
      'applyCssVars sidebarOverlay',
      conflicts
    );
  }
  if (!out.includes('removeProperty?.(SIDEBAR_SCRIM_VAR)')) {
    out = replaceFirstRegex(
      out,
      /(doc\.documentElement\?\.style\?\.removeProperty\?\.\(CONV_SCRIM_VAR\);)/,
      `$1\n      doc.body?.style?.removeProperty?.(SIDEBAR_SCRIM_VAR);\n      doc.documentElement?.style?.removeProperty?.(SIDEBAR_SCRIM_VAR);`,
      'clearCssVars sidebarOverlay',
      conflicts
    );
  }
  if (!out.includes('normSidebarOverlay(nextCfg.sidebarOverlay')) {
    out = replaceFirstRegex(
      out,
      /(convOverlay: normConvOverlay\(nextCfg\.convOverlay, state\.convOverlay\),)/,
      `$1\n        sidebarOverlay: normSidebarOverlay(nextCfg.sidebarOverlay, state.sidebarOverlay),`,
      'applyConfig sidebarOverlay',
      conflicts
    );
  }
  if (!out.includes(`'sidebarOverlay' in patch`)) {
    out = replaceFirstRegex(
      out,
      /(if \('convOverlay' in patch\) state\.convOverlay = normConvOverlay\(patch\.convOverlay, state\.convOverlay\);)/,
      `$1\n      if ('sidebarOverlay' in patch) state.sidebarOverlay = normSidebarOverlay(patch.sidebarOverlay, state.sidebarOverlay);`,
      'previewVisualVars sidebarOverlay',
      conflicts
    );
  }
  if (!out.includes('onWinResize')) {
    out = replaceFirstRegex(
      out,
      /const onDocPointerDown = \(\) => \{ if \(!destroyed && winBlurred\) \{ winBlurred = false; syncVideoPlayback\(\); \} \};/,
      `const onDocPointerDown = () => { if (!destroyed && winBlurred) { winBlurred = false; syncVideoPlayback(); } };\n    const onWinResize = () => { if (!destroyed && isBrowserHoleActive()) syncHoleAvoidance(); };`,
      'resize listener for hole',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /try \{ win\.addEventListener\?\.\('blur', onWindowBlur\); win\.addEventListener\?\.\('focus', onWindowFocus\); \} catch \{\}/,
      `try { win.addEventListener?.('blur', onWindowBlur); win.addEventListener?.('focus', onWindowFocus); win.addEventListener?.('resize', onWinResize, { passive: true }); } catch {}`,
      'bind resize listener',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /try \{ win\.removeEventListener\?\.\('blur', onWindowBlur\); win\.removeEventListener\?\.\('focus', onWindowFocus\); \} catch \{\}/,
      `try { win.removeEventListener?.('blur', onWindowBlur); win.removeEventListener?.('focus', onWindowFocus); win.removeEventListener?.('resize', onWinResize); } catch {}\n        try { holeRo?.disconnect?.(); } catch {} holeRo = null;`,
      'unbind resize listener',
      conflicts
    );
  }

  if (!out.includes('isPreBlurred')) {
    out = replaceFirstRegex(
      out,
      /const b = clampNum\(state\.blurPx, 0, 24, 4\);/,
      `const rawB = clampNum(state.blurPx, 0, 24, 4);\n      const isPreBlurred = state.mediaType === 'video' && /slow-motion-snow-pine-forest\\.mp4$/i.test(String(state.mediaPath || ''));\n      const b = isPreBlurred ? 0 : rawB;`,
      'pre-blurred video filter bypass',
      conflicts
    );
  }
  if (!out.includes('syncComposerPillState')) {
    out = replaceFirstRegex(
      out,
      /const onDocPointerDown = \(\) => \{ if \(!destroyed && winBlurred\) \{ winBlurred = false; syncVideoPlayback\(\); \} \};[\s\S]*?try \{ win\.addEventListener\?\.\('blur', onWindowBlur\); win\.addEventListener\?\.\('focus', onWindowFocus\); win\.addEventListener\?\.\('resize', onWinResize, \{ passive: true \}\); \} catch \{\}/,
      `const RESIZE_STORAGE_KEY = 'ag_prism_composer_h';\n    let allowExpandUntil = 0, pillCollapseCheckTimer = 0;\n\n    function setPillCollapsed(box, collapsed) {\n      const view = box?.closest?.('[data-testid="conversation-view"]') || doc.querySelector?.('[data-testid="conversation-view"]');\n      if (collapsed) {\n        box?.setAttribute?.('data-ag-pill-collapsed', '1');\n        view?.setAttribute?.('data-ag-pill-view-collapsed', '1');\n      } else {\n        box?.removeAttribute?.('data-ag-pill-collapsed');\n        view?.removeAttribute?.('data-ag-pill-view-collapsed');\n      }\n    }\n\n    function composerHasContent(box) {\n      const nodes = box?.querySelectorAll?.('[data-lexical-editor="true"],[contenteditable="true"],textarea') || [];\n      for (let i = 0; i < nodes.length; i++) {\n        const raw = typeof nodes[i].value === 'string' ? nodes[i].value : nodes[i].textContent;\n        if (String(raw || '').replace(/\\u200B/g, '').trim().length > 0) return true;\n      }\n      const sendBtn = box?.querySelector?.('[data-testid="send-button"]');\n      if (sendBtn && sendBtn.disabled === false) return true;\n      if (box?.querySelector?.('.ag-prism-att-chip,[data-testid="attachment-preview"]')) return true;\n      return false;\n    }\n\n    function applySavedComposerHeight(card) {\n      if (!card) return;\n      const ed = card.querySelector?.('[data-lexical-editor="true"]');\n      if (!ed || !ed.style) return;\n      let saved = 0;\n      try { saved = Number(win.localStorage?.getItem?.(RESIZE_STORAGE_KEY) || 0); } catch {}\n      if (Number.isFinite(saved) && saved >= 40) {\n        ed.style.setProperty('min-height', \`\${Math.round(saved)}px\`, 'important');\n        ed.style.setProperty('max-height', \`\${Math.round(saved)}px\`, 'important');\n        ed.style.setProperty('overflow-y', 'auto', 'important');\n      } else {\n        ed.style.removeProperty('min-height');\n        ed.style.removeProperty('max-height');\n        ed.style.removeProperty('overflow-y');\n      }\n    }\n\n    function ensureComposerResizer() {\n      if (destroyed) return;\n      const card = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"] .surface-composer-card');\n      if (!card) return;\n      applySavedComposerHeight(card);\n      if (card.querySelector?.('.ag-prism-composer-resizer')) return;\n      const handle = doc.createElement('div');\n      handle.className = 'ag-prism-composer-resizer';\n      markNoTrOwned(handle);\n      handle.setAttribute('aria-hidden', 'true');\n      handle.addEventListener('pointerdown', (ev) => {\n        if (ev.button !== 0) return;\n        const ed = card.querySelector?.('[data-lexical-editor="true"]');\n        if (!ed) return;\n        ev.preventDefault();\n        ev.stopPropagation();\n        const startY = ev.clientY;\n        const startH = Math.max(40, Math.round(ed.getBoundingClientRect?.().height || 40));\n        const maxH = Math.min(420, Math.max(180, Math.round((win.innerHeight || 800) * 0.55)));\n        handle.setAttribute('data-dragging', '1');\n        const onMove = (me) => {\n          const nextH = Math.round(Math.min(maxH, Math.max(40, startH + (startY - me.clientY))));\n          ed.style.setProperty('min-height', \`\${nextH}px\`, 'important');\n          ed.style.setProperty('max-height', \`\${nextH}px\`, 'important');\n          ed.style.setProperty('overflow-y', 'auto', 'important');\n        };\n        const onUp = () => {\n          handle.removeAttribute('data-dragging');\n          win.removeEventListener?.('pointermove', onMove);\n          win.removeEventListener?.('pointerup', onUp);\n          win.removeEventListener?.('pointercancel', onUp);\n          const curH = Math.round(ed.getBoundingClientRect?.().height || startH);\n          try { win.localStorage?.setItem?.(RESIZE_STORAGE_KEY, String(curH)); } catch {}\n        };\n        win.addEventListener?.('pointermove', onMove, { passive: true });\n        win.addEventListener?.('pointerup', onUp, { passive: true });\n        win.addEventListener?.('pointercancel', onUp, { passive: true });\n      });\n      handle.addEventListener('dblclick', (ev) => {\n        ev.preventDefault();\n        ev.stopPropagation();\n        try { win.localStorage?.removeItem?.(RESIZE_STORAGE_KEY); } catch {}\n        applySavedComposerHeight(card);\n      });\n      card.appendChild(handle);\n    }\n\n    function syncComposerPillState() {\n      if (destroyed) return;\n      ensureComposerResizer();\n      const box = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n      if (!box) return;\n      if (!state.enabled || state.autoCollapsePill === false) {\n        setPillCollapsed(box, false);\n        return;\n      }\n      if (composerHasContent(box) || Date.now() <= allowExpandUntil) {\n        setPillCollapsed(box, false);\n      }\n    }\n\n    const onDocPointerDown = (ev) => {\n      if (destroyed) return;\n      if (winBlurred) { winBlurred = false; syncVideoPlayback(); }\n      ensureComposerResizer();\n      if (!state.enabled || state.autoCollapsePill === false) return;\n      const pillBox = ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"]');\n      if (pillBox) {\n        allowExpandUntil = Date.now() + 450;\n        setPillCollapsed(pillBox, false);\n        const ed = pillBox.querySelector?.('[data-lexical-editor="true"]');\n        if (ed && typeof ed.focus === 'function') setTimeout(() => { try { ed.focus(); } catch {} }, 20);\n        return;\n      }\n      const inComposer = Boolean(ev.target?.closest?.('[data-testid="agent-input-box"],.surface-composer-card,[role="menu"],[role="listbox"],[role="dialog"],.agy-overlay,[data-radix-popper-content-wrapper]'));\n      if (!inComposer) {\n        allowExpandUntil = 0;\n        const box = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n        if (!box) return;\n        if (doc.activeElement && box.contains(doc.activeElement)) { try { doc.activeElement.blur(); } catch {} }\n        const hasOverlay = Boolean(\n          box.getAttribute('data-ag-cs-menu-open') === '1' ||\n          box.querySelector?.('[data-testid="queued-messages-card"],[data-testid="interaction-takeover-card"],[data-testid="side-question-panel"]')\n        );\n        if (!composerHasContent(box) && !hasOverlay) {\n          setPillCollapsed(box, true);\n          if (pillCollapseCheckTimer) clearTimeout(pillCollapseCheckTimer);\n          pillCollapseCheckTimer = setTimeout(() => {\n            pillCollapseCheckTimer = 0;\n            if (destroyed || state.autoCollapsePill === false) return;\n            const liveBox = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n            if (liveBox && Date.now() > allowExpandUntil && !composerHasContent(liveBox)) {\n              if (doc.activeElement && liveBox.contains(doc.activeElement)) { try { doc.activeElement.blur(); } catch {} }\n              setPillCollapsed(liveBox, true);\n            }\n          }, 35);\n        }\n      } else {\n        allowExpandUntil = Date.now() + 450;\n      }\n    };\n    const onDocFocusIn = (ev) => {\n      if (destroyed) return;\n      ensureComposerResizer();\n      const box = ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n      if (!box) return;\n      if (box.getAttribute('data-ag-pill-collapsed') === '1' && Date.now() > allowExpandUntil && !composerHasContent(box)) {\n        try { ev.target?.blur?.(); } catch {}\n        return;\n      }\n      syncComposerPillState();\n    };\n    const onDocInput = (ev) => {\n      if (!destroyed && ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]')) syncComposerPillState();\n    };\n    const onWinResize = () => { if (!destroyed && isBrowserHoleActive()) syncHoleAvoidance(); };\n\n    function bindObserversAndListeners() {\n      if (destroyed || listenersBound) return;\n      listenersBound = true;\n      try { doc.addEventListener?.('visibilitychange', onVisibilityChange); doc.addEventListener?.('pointerdown', onDocPointerDown, { passive: true }); doc.addEventListener?.('focusin', onDocFocusIn, { passive: true }); doc.addEventListener?.('input', onDocInput, { passive: true }); } catch {}\n      try { win.addEventListener?.('blur', onWindowBlur); win.addEventListener?.('focus', onWindowFocus); win.addEventListener?.('resize', onWinResize, { passive: true }); } catch {}`,
      'composer pill listeners',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /try \{ doc\.removeEventListener\?\.\('visibilitychange', onVisibilityChange\); doc\.removeEventListener\?\.\('pointerdown', onDocPointerDown\); \} catch \{\}/,
      `try { doc.removeEventListener?.('visibilitychange', onVisibilityChange); doc.removeEventListener?.('pointerdown', onDocPointerDown); doc.removeEventListener?.('focusin', onDocFocusIn); doc.removeEventListener?.('input', onDocInput); } catch {}\n        if (pillCollapseCheckTimer) { try { clearTimeout(pillCollapseCheckTimer); } catch {} pillCollapseCheckTimer = 0; }\n        try { doc.querySelectorAll?.('.ag-prism-composer-resizer')?.forEach?.((el) => el.remove?.()); } catch {}\n        try { doc.querySelectorAll?.('[data-ag-pill-collapsed],[data-ag-pill-view-collapsed]')?.forEach?.((el) => { el.removeAttribute('data-ag-pill-collapsed'); el.removeAttribute('data-ag-pill-view-collapsed'); }); } catch {}`,
      'destroy composer pill listeners',
      conflicts
    );
  }

  out = out.replace(/\n\/\* @obsidian-prism-liquid-patch:v\d+ \*\/\s*$/, '');
  return `${out.trimEnd()}\n${PATCH_MARKER}\n`;
}

function patchWallpaperService(src, conflicts) {
  let out = src;
  if (!out.includes('sidebarOverlay:')) {
    out = replaceFirstRegex(
      out,
      /(dimOverlay: 0\.45,\s*convOverlay: null,)/,
      `$1\n  sidebarOverlay: null,`,
      'service DEFAULT_WALLPAPER_CONFIG',
      conflicts
    );
  }
  if (!out.includes('function normalizeSidebarOverlay')) {
    out = replaceFirstRegex(
      out,
      /(function normalizeConvOverlay\(val, fallback = null\) \{[\s\S]*?\n\})/,
      `$1\n\nfunction normalizeSidebarOverlay(val, fallback = null) {\n  if (val === null || val === '') return null;\n  if (val === undefined) return fallback;\n  const n = Number(val);\n  return Number.isFinite(n) ? clampNumber(n, 0, 0.85, fallback, 2) : fallback;\n}`,
      'service normalizeSidebarOverlay',
      conflicts
    );
  }
  if (!out.includes('normalizeSidebarOverlay(src.sidebarOverlay')) {
    out = replaceFirstRegex(
      out,
      /(convOverlay: normalizeConvOverlay\(src\.convOverlay, null\),)/,
      `$1\n    sidebarOverlay: normalizeSidebarOverlay(src.sidebarOverlay, null),`,
      'service normalizeConfig',
      conflicts
    );
  }
  if (!out.includes('sidebarOverlay: config.sidebarOverlay')) {
    out = replaceFirstRegex(
      out,
      /(convOverlay: config\.convOverlay \?\? null,)/,
      `$1\n      sidebarOverlay: config.sidebarOverlay ?? null,`,
      'service getPublicConfig',
      conflicts
    );
  }
  if (!out.includes(`hasOwnProperty.call(src, 'sidebarOverlay')`)) {
    out = replaceFirstRegex(
      out,
      /(if \(Object\.prototype\.hasOwnProperty\.call\(src, 'convOverlay'\)\) \{\s*nextCfg\.convOverlay = normalizeConvOverlay\(src\.convOverlay, nextCfg\.convOverlay\);\s*\})/,
      `$1\n    if (Object.prototype.hasOwnProperty.call(src, 'sidebarOverlay')) {\n      nextCfg.sidebarOverlay = normalizeSidebarOverlay(src.sidebarOverlay, nextCfg.sidebarOverlay);\n    }`,
      'service saveConfig',
      conflicts
    );
  }
  if (!out.includes('isPreBlurred')) {
    out = replaceFirstRegex(
      out,
      /const b = clampNum\(state\.blurPx, 0, 24, 4\);/,
      `const rawB = clampNum(state.blurPx, 0, 24, 4);\n      const isPreBlurred = state.mediaType === 'video' && /slow-motion-snow-pine-forest\\.mp4$/i.test(String(state.mediaPath || ''));\n      const b = isPreBlurred ? 0 : rawB;`,
      'pre-blurred video filter bypass',
      conflicts
    );
  }
  if (!out.includes('syncComposerPillState')) {
    out = replaceFirstRegex(
      out,
      /const onDocPointerDown = \(\) => \{ if \(!destroyed && winBlurred\) \{ winBlurred = false; syncVideoPlayback\(\); \} \};[\s\S]*?try \{ win\.addEventListener\?\.\('blur', onWindowBlur\); win\.addEventListener\?\.\('focus', onWindowFocus\); win\.addEventListener\?\.\('resize', onWinResize, \{ passive: true \}\); \} catch \{\}/,
      `const RESIZE_STORAGE_KEY = 'ag_prism_composer_h';\n    let allowExpandUntil = 0, pillCollapseCheckTimer = 0;\n\n    function setPillCollapsed(box, collapsed) {\n      const view = box?.closest?.('[data-testid="conversation-view"]') || doc.querySelector?.('[data-testid="conversation-view"]');\n      if (collapsed) {\n        box?.setAttribute?.('data-ag-pill-collapsed', '1');\n        view?.setAttribute?.('data-ag-pill-view-collapsed', '1');\n      } else {\n        box?.removeAttribute?.('data-ag-pill-collapsed');\n        view?.removeAttribute?.('data-ag-pill-view-collapsed');\n      }\n    }\n\n    function composerHasContent(box) {\n      const nodes = box?.querySelectorAll?.('[data-lexical-editor="true"],[contenteditable="true"],textarea') || [];\n      for (let i = 0; i < nodes.length; i++) {\n        const raw = typeof nodes[i].value === 'string' ? nodes[i].value : nodes[i].textContent;\n        if (String(raw || '').replace(/\\u200B/g, '').trim().length > 0) return true;\n      }\n      const sendBtn = box?.querySelector?.('[data-testid="send-button"]');\n      if (sendBtn && sendBtn.disabled === false) return true;\n      if (box?.querySelector?.('.ag-prism-att-chip,[data-testid="attachment-preview"]')) return true;\n      return false;\n    }\n\n    function applySavedComposerHeight(card) {\n      if (!card) return;\n      const ed = card.querySelector?.('[data-lexical-editor="true"]');\n      if (!ed || !ed.style) return;\n      let saved = 0;\n      try { saved = Number(win.localStorage?.getItem?.(RESIZE_STORAGE_KEY) || 0); } catch {}\n      if (Number.isFinite(saved) && saved >= 40) {\n        ed.style.setProperty('min-height', \`\${Math.round(saved)}px\`, 'important');\n        ed.style.setProperty('max-height', \`\${Math.round(saved)}px\`, 'important');\n        ed.style.setProperty('overflow-y', 'auto', 'important');\n      } else {\n        ed.style.removeProperty('min-height');\n        ed.style.removeProperty('max-height');\n        ed.style.removeProperty('overflow-y');\n      }\n    }\n\n    function ensureComposerResizer() {\n      if (destroyed) return;\n      const card = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"] .surface-composer-card');\n      if (!card) return;\n      applySavedComposerHeight(card);\n      if (card.querySelector?.('.ag-prism-composer-resizer')) return;\n      const handle = doc.createElement('div');\n      handle.className = 'ag-prism-composer-resizer';\n      markNoTrOwned(handle);\n      handle.setAttribute('aria-hidden', 'true');\n      handle.addEventListener('pointerdown', (ev) => {\n        if (ev.button !== 0) return;\n        const ed = card.querySelector?.('[data-lexical-editor="true"]');\n        if (!ed) return;\n        ev.preventDefault();\n        ev.stopPropagation();\n        const startY = ev.clientY;\n        const startH = Math.max(40, Math.round(ed.getBoundingClientRect?.().height || 40));\n        const maxH = Math.min(420, Math.max(180, Math.round((win.innerHeight || 800) * 0.55)));\n        handle.setAttribute('data-dragging', '1');\n        const onMove = (me) => {\n          const nextH = Math.round(Math.min(maxH, Math.max(40, startH + (startY - me.clientY))));\n          ed.style.setProperty('min-height', \`\${nextH}px\`, 'important');\n          ed.style.setProperty('max-height', \`\${nextH}px\`, 'important');\n          ed.style.setProperty('overflow-y', 'auto', 'important');\n        };\n        const onUp = () => {\n          handle.removeAttribute('data-dragging');\n          win.removeEventListener?.('pointermove', onMove);\n          win.removeEventListener?.('pointerup', onUp);\n          win.removeEventListener?.('pointercancel', onUp);\n          const curH = Math.round(ed.getBoundingClientRect?.().height || startH);\n          try { win.localStorage?.setItem?.(RESIZE_STORAGE_KEY, String(curH)); } catch {}\n        };\n        win.addEventListener?.('pointermove', onMove, { passive: true });\n        win.addEventListener?.('pointerup', onUp, { passive: true });\n        win.addEventListener?.('pointercancel', onUp, { passive: true });\n      });\n      handle.addEventListener('dblclick', (ev) => {\n        ev.preventDefault();\n        ev.stopPropagation();\n        try { win.localStorage?.removeItem?.(RESIZE_STORAGE_KEY); } catch {}\n        applySavedComposerHeight(card);\n      });\n      card.appendChild(handle);\n    }\n\n    function syncComposerPillState() {\n      if (destroyed) return;\n      ensureComposerResizer();\n      const box = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n      if (!box) return;\n      if (!state.enabled || state.autoCollapsePill === false) {\n        setPillCollapsed(box, false);\n        return;\n      }\n      if (composerHasContent(box) || Date.now() <= allowExpandUntil) {\n        setPillCollapsed(box, false);\n      }\n    }\n\n    const onDocPointerDown = (ev) => {\n      if (destroyed) return;\n      if (winBlurred) { winBlurred = false; syncVideoPlayback(); }\n      ensureComposerResizer();\n      if (!state.enabled || state.autoCollapsePill === false) return;\n      const pillBox = ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"]');\n      if (pillBox) {\n        allowExpandUntil = Date.now() + 450;\n        setPillCollapsed(pillBox, false);\n        const ed = pillBox.querySelector?.('[data-lexical-editor="true"]');\n        if (ed && typeof ed.focus === 'function') setTimeout(() => { try { ed.focus(); } catch {} }, 20);\n        return;\n      }\n      const inComposer = Boolean(ev.target?.closest?.('[data-testid="agent-input-box"],.surface-composer-card,[role="menu"],[role="listbox"],[role="dialog"],.agy-overlay,[data-radix-popper-content-wrapper]'));\n      if (!inComposer) {\n        allowExpandUntil = 0;\n        const box = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n        if (!box) return;\n        if (doc.activeElement && box.contains(doc.activeElement)) { try { doc.activeElement.blur(); } catch {} }\n        const hasOverlay = Boolean(\n          box.getAttribute('data-ag-cs-menu-open') === '1' ||\n          box.querySelector?.('[data-testid="queued-messages-card"],[data-testid="interaction-takeover-card"],[data-testid="side-question-panel"]')\n        );\n        if (!composerHasContent(box) && !hasOverlay) {\n          setPillCollapsed(box, true);\n          if (pillCollapseCheckTimer) clearTimeout(pillCollapseCheckTimer);\n          pillCollapseCheckTimer = setTimeout(() => {\n            pillCollapseCheckTimer = 0;\n            if (destroyed || state.autoCollapsePill === false) return;\n            const liveBox = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n            if (liveBox && Date.now() > allowExpandUntil && !composerHasContent(liveBox)) {\n              if (doc.activeElement && liveBox.contains(doc.activeElement)) { try { doc.activeElement.blur(); } catch {} }\n              setPillCollapsed(liveBox, true);\n            }\n          }, 35);\n        }\n      } else {\n        allowExpandUntil = Date.now() + 450;\n      }\n    };\n    const onDocFocusIn = (ev) => {\n      if (destroyed) return;\n      ensureComposerResizer();\n      const box = ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n      if (!box) return;\n      if (box.getAttribute('data-ag-pill-collapsed') === '1' && Date.now() > allowExpandUntil && !composerHasContent(box)) {\n        try { ev.target?.blur?.(); } catch {}\n        return;\n      }\n      syncComposerPillState();\n    };\n    const onDocInput = (ev) => {\n      if (!destroyed && ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]')) syncComposerPillState();\n    };\n    const onWinResize = () => { if (!destroyed && isBrowserHoleActive()) syncHoleAvoidance(); };\n\n    function bindObserversAndListeners() {\n      if (destroyed || listenersBound) return;\n      listenersBound = true;\n      try { doc.addEventListener?.('visibilitychange', onVisibilityChange); doc.addEventListener?.('pointerdown', onDocPointerDown, { passive: true }); doc.addEventListener?.('focusin', onDocFocusIn, { passive: true }); doc.addEventListener?.('input', onDocInput, { passive: true }); } catch {}\n      try { win.addEventListener?.('blur', onWindowBlur); win.addEventListener?.('focus', onWindowFocus); win.addEventListener?.('resize', onWinResize, { passive: true }); } catch {}`,
      'composer pill listeners',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /try \{ doc\.removeEventListener\?\.\('visibilitychange', onVisibilityChange\); doc\.removeEventListener\?\.\('pointerdown', onDocPointerDown\); \} catch \{\}/,
      `try { doc.removeEventListener?.('visibilitychange', onVisibilityChange); doc.removeEventListener?.('pointerdown', onDocPointerDown); doc.removeEventListener?.('focusin', onDocFocusIn); doc.removeEventListener?.('input', onDocInput); } catch {}\n        if (pillCollapseCheckTimer) { try { clearTimeout(pillCollapseCheckTimer); } catch {} pillCollapseCheckTimer = 0; }\n        try { doc.querySelectorAll?.('.ag-prism-composer-resizer')?.forEach?.((el) => el.remove?.()); } catch {}\n        try { doc.querySelectorAll?.('[data-ag-pill-collapsed],[data-ag-pill-view-collapsed]')?.forEach?.((el) => { el.removeAttribute('data-ag-pill-collapsed'); el.removeAttribute('data-ag-pill-view-collapsed'); }); } catch {}`,
      'destroy composer pill listeners',
      conflicts
    );
  }

  if (!out.includes('autoCollapsePill:')) {
    out = replaceFirstRegex(
      out,
      /(fit: 'cover',\s*pauseOnBlur: true,)/,
      `$1\n  autoCollapsePill: true,`,
      'service DEFAULT_WALLPAPER_CONFIG autoCollapsePill',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /(pauseOnBlur: src\.pauseOnBlur === undefined \? true : Boolean\(src\.pauseOnBlur\),)/,
      `$1\n    autoCollapsePill: src.autoCollapsePill === undefined ? true : Boolean(src.autoCollapsePill),`,
      'service sanitizeStoredConfig autoCollapsePill',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /(pauseOnBlur: config\.pauseOnBlur,)/,
      `$1\n      autoCollapsePill: config.autoCollapsePill !== false,`,
      'service getConfigSync autoCollapsePill',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /(if \(Object\.prototype\.hasOwnProperty\.call\(src, 'pauseOnBlur'\)\) \{\s*nextCfg\.pauseOnBlur = Boolean\(src\.pauseOnBlur\);\s*\})/,
      `$1\n    if (Object.prototype.hasOwnProperty.call(src, 'autoCollapsePill')) {\n      nextCfg.autoCollapsePill = Boolean(src.autoCollapsePill);\n    }`,
      'service saveConfig autoCollapsePill',
      conflicts
    );
  }
  out = out.replace(/\n\/\* @obsidian-prism-liquid-patch:v\d+ \*\/\s*$/, '');
  return `${out.trimEnd()}\n${PATCH_MARKER}\n`;
}

function patchWallpaperSettingsUi(src, conflicts) {
  let out = src;
  if (!out.includes('sidebarOverlayLabel')) {
    out = replaceFirstRegex(out, /convOverlayLabel\|fitLabel/, 'convOverlayLabel|sidebarOverlayLabel|fitLabel', 'settings I18N_KEYS', conflicts);
    const langs = [
      ['|护眼遮罩|对话区蒙版|铺满模式|', '|护眼遮罩|对话区蒙版|左侧列表蒙版|铺满模式|'],
      ['|護眼遮罩|對話區遮罩|鋪滿模式|', '|護眼遮罩|對話區遮罩|左側列表遮罩|鋪滿模式|'],
      ['|Eye-Care Dim|Chat Area Scrim|Fit Mode|', '|Eye-Care Dim|Chat Area Scrim|Sidebar Scrim|Fit Mode|'],
      ['|保護オーバーレイ|チャット背景マスク|表示モード|', '|保護オーバーレイ|チャット背景マスク|サイドバーマスク|表示モード|'],
      ['|화면 어둡게|대화 영역 마스크|맞춤 모드|', '|화면 어둡게|대화 영역 마스크|사이드바 마스크|맞춤 모드|'],
      ['|Atenuación|Velo del chat|Ajuste|', '|Atenuación|Velo del chat|Velo lateral|Ajuste|'],
      ['|Assombrissement|Voile du chat|Ajustement|', '|Assombrissement|Voile du chat|Voile latéral|Ajustement|'],
      ['|Abdunklung|Chat-Deckschicht|Anpassung|', '|Abdunklung|Chat-Deckschicht|Seitenleisten-Maske|Anpassung|'],
      ['|Göz Koruma Karartması|Sohbet Alanı Perdesi|Sığdırma Modu|', '|Göz Koruma Karartması|Sohbet Alanı Perdesi|Kenar Çubuğu Perdesi|Sığdırma Modu|'],
    ];
    for (const [from, to] of langs) {
      if (out.includes(from)) out = out.replace(from, to);
      else conflicts.push(`settings i18n 缺失: ${from}`);
    }
  }
  if (!out.includes('defaultSidebarOverlay')) {
    out = replaceFirstRegex(out, /(convOverlay: null,)( fit: 'cover')/, `$1 sidebarOverlay: null,$2`, 'settings lastState', conflicts);
    out = replaceFirstRegex(
      out,
      /(const defaultConvOverlay = \(\) => \(isLightTheme\(\) \? 0\.66 : 0\.52\);)/,
      `$1\n    const defaultSidebarOverlay = () => (isLightTheme() ? 0.34 : 0.48);`,
      'settings defaults',
      conflicts
    );
  }
  if (!out.includes('prism-wp-sidebar-overlay')) {
    out = replaceFirstRegex(
      out,
      /(const convOverlayCtrl = mkSlider\('prism-wp-conv-overlay', pack\.convOverlayLabel, 0, 1, 0\.01, '52%'\);)/,
      `$1\n    const sidebarOverlayCtrl = mkSlider('prism-wp-sidebar-overlay', pack.sidebarOverlayLabel, 0, 0.85, 0.01, '34%');`,
      'settings sliders',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /(const co = hasCo \? Number\(lastState\.convOverlay\) : defaultConvOverlay\(\);)/,
      `$1\n        const hasSo = lastState.sidebarOverlay !== null && lastState.sidebarOverlay !== undefined && lastState.sidebarOverlay !== '' && Number.isFinite(Number(lastState.sidebarOverlay));\n        const so = hasSo ? Number(lastState.sidebarOverlay) : defaultSidebarOverlay();`,
      'settings renderUiFromState value',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /(convOverlayCtrl\.inp\.value = String\(co\); convOverlayCtrl\.val\.textContent = `\$\{Math\.round\(co \* 100\)\}%`;)/,
      `$1\n        sidebarOverlayCtrl.inp.value = String(so); sidebarOverlayCtrl.val.textContent = \`\${Math.round(so * 100)}%\`;`,
      'settings renderUiFromState dom',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /(convOverlayCtrl\.lbl\.textContent = pack\.convOverlayLabel;)/,
      `$1 sidebarOverlayCtrl.lbl.textContent = pack.sidebarOverlayLabel;`,
      'settings updateLang',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /(bindSlider\(convOverlayCtrl, 'convOverlay', \(v\) => `\$\{Math\.round\(v \* 100\)\}%`\);)/,
      `$1\n    bindSlider(sidebarOverlayCtrl, 'sidebarOverlay', (v) => \`\${Math.round(v * 100)}%\`);`,
      'settings bindSlider',
      conflicts
    );
  }
  if (!out.includes('autoCollapseLabel')) {
    out = replaceFirstRegex(out, /pauseBlurDesc\|stIdle/, 'pauseBlurDesc|autoCollapseLabel|autoCollapseDesc|stIdle', 'settings autoCollapse keys', conflicts);
    const acLangs = [
      ['|失焦自动暂停视频|窗口失焦或最小化时立即暂停动态视频，减少 GPU 占用。|', '|失焦自动暂停视频|窗口失焦或最小化时立即暂停动态视频，减少 GPU 占用。|输入框自动折叠胶囊|点击窗口内非输入框区域时自动收起为底部胶囊，单击胶囊展开（有内容时不折叠）。|'],
      ['|失焦自動暫停影片|視窗失焦或最小化時立即暫停動態影片，降低 GPU 負載。|', '|失焦自動暫停影片|視窗失焦或最小化時立即暫停動態影片，降低 GPU 負載。|輸入框自動折疊膠囊|點擊視窗內非輸入框區域時自動收起為底部膠囊，單擊膠囊展開（有內容時不折疊）。|'],
      ['|Pause Video on Blur|Automatically pauses video wallpaper when window loses focus or minimizes.|', '|Pause Video on Blur|Automatically pauses video wallpaper when window loses focus or minimizes.|Auto-Collapse Composer Pill|Collapses empty composer into a floating pill when clicking outside it; click the pill to expand.|'],
      ['|フォーカス喪失時に動画を一時停止|ウィンドウが非アクティブ・最小化時に動画再生を自動停止し GPU 負荷を抑えます。|', '|フォーカス喪失時に動画を一時停止|ウィンドウが非アクティブ・最小化時に動画再生を自動停止し GPU 負荷を抑えます。|入力欄の自動折りたたみ|入力欄以外をクリックすると下部ピルに折りたたみ、ピルをクリックで展開します（入力中は折りたたまない）。|'],
      ['|포커스 잃을 때 동영상 일시정지|창이 비활성화되거나 최소화되면 동영상 재생을 자동으로 멈춰 GPU 사용을 줄입니다.|', '|포커스 잃을 때 동영상 일시정지|창이 비활성화되거나 최소화되면 동영상 재생을 자동으로 멈춰 GPU 사용을 줄입니다.|입력창 자동 접기 캡슐|입력창 외부를 클릭하면 하단 캡슐로 접히며, 캡슐을 클릭하면 다시 펼쳐집니다.|'],
      ['|Pausar vídeo al desenfocar|Pausa automáticamente el vídeo cuando la ventana pierde el foco o se minimiza.|', '|Pausar vídeo al desenfocar|Pausa automáticamente el vídeo cuando la ventana pierde el foco o se minimiza.|Contraer barra de entrada|Contrae la caja vacía en una cápsula al hacer clic fuera; haz clic para expandir.|'],
      ['|Mettre la vidéo en pause hors focus|Met automatiquement la vidéo en pause quand la fenêtre perd le focus ou est réduite.|', '|Mettre la vidéo en pause hors focus|Met automatiquement la vidéo en pause quand la fenêtre perd le focus ou est réduite.|Repli auto en capsule|Replie la zone vide en capsule en cliquant ailleurs ; cliquez dessus pour l’ouvrir.|'],
      ['|Video bei Fokusverlust pausieren|Pausiert Live-Videos automatisch bei Fokusverlust oder Minimieren, um GPU zu sparen.|', '|Video bei Fokusverlust pausieren|Pausiert Live-Videos automatisch bei Fokusverlust oder Minimieren, um GPU zu sparen.|Eingabefeld als Kapsel einklappen|Klappt das leere Eingabefeld bei Klick außerhalb als Kapsel ein; zum Öffnen anklicken.|'],
      ['|Odak Kaybında Videoyu Duraklat|Pencere odağı kaybettiğinde veya küçültüldüğünde video duvar kağıdını otomatik duraklatır.|', '|Odak Kaybında Videoyu Duraklat|Pencere odağı kaybettiğinde veya küçültüldüğünde video duvar kağıdını otomatik duraklatır.|Giriş Kutusunu Otomatik Daralt|Boş giriş kutusunu dışına tıklayınca kapsüle daraltır; açmak için kapsüle tıklayın.|'],
    ];
    for (const [from, to] of acLangs) {
      if (out.includes(from)) out = out.replace(from, to);
      else conflicts.push(`settings autoCollapse i18n 缺失: ${from}`);
    }
    out = replaceFirstRegex(out, /(pauseOnBlur: true,)( renderMode:)/, `$1 autoCollapsePill: true,$2`, 'settings lastState autoCollapsePill', conflicts);
    out = replaceFirstRegex(
      out,
      /(pauseRow\.appendChild\(pauseMeta\); pauseRow\.appendChild\(pauseGrp\);)/,
      `$1\n    const autoCollapseRow = mk('div', 'ag-prism-wp-row'), autoCollapseMeta = mk('div', 'ag-prism-wp-meta');\n    const autoCollapseLbl = mk('span', 'ag-prism-wp-title', pack.autoCollapseLabel), autoCollapseDesc = mk('span', 'ag-prism-wp-desc', pack.autoCollapseDesc);\n    autoCollapseMeta.appendChild(autoCollapseLbl); autoCollapseMeta.appendChild(autoCollapseDesc);\n    const autoCollapseGrp = mk('div', 'ag-cs-seg-group'); autoCollapseGrp.setAttribute('role', 'group'); autoCollapseGrp.setAttribute('data-ui-kind', 'switch'); autoCollapseGrp.setAttribute('data-switch-on', '1');\n    const autoCollapseThumb = mk('span', 'ag-cs-switch-thumb'); autoCollapseThumb.setAttribute('aria-hidden', 'true');\n    const autoCollapseOnBtn = mkBtn(segBtnCls, pack.on, 'prism-wp-auto-collapse-on'), autoCollapseOffBtn = mkBtn(segBtnCls, pack.off, 'prism-wp-auto-collapse-off');\n    autoCollapseGrp.appendChild(autoCollapseThumb); autoCollapseGrp.appendChild(autoCollapseOnBtn); autoCollapseGrp.appendChild(autoCollapseOffBtn);\n    autoCollapseRow.appendChild(autoCollapseMeta); autoCollapseRow.appendChild(autoCollapseGrp);`,
      'settings autoCollapseRow ui',
      conflicts
    );
    out = replaceFirstRegex(out, /card\.appendChild\(pauseRow\);/, `card.appendChild(pauseRow); card.appendChild(autoCollapseRow);`, 'settings append autoCollapseRow', conflicts);
    out = replaceFirstRegex(
      out,
      /(setBtnPressed\(pauseOnBtn, pBlur\); setBtnPressed\(pauseOffBtn, !pBlur\);)/,
      `$1\n        const aCollapse = lastState.autoCollapsePill !== false;\n        autoCollapseGrp.setAttribute('data-switch-on', aCollapse ? '1' : '0');\n        setBtnPressed(autoCollapseOnBtn, aCollapse); setBtnPressed(autoCollapseOffBtn, !aCollapse);`,
      'settings renderUiFromState autoCollapsePill',
      conflicts
    );
    out = replaceFirstRegex(out, /enableOnBtn\.textContent = pauseOnBtn\.textContent = pack\.on; enableOffBtn\.textContent = pauseOffBtn\.textContent = pack\.off;/, `enableOnBtn.textContent = pauseOnBtn.textContent = autoCollapseOnBtn.textContent = pack.on; enableOffBtn.textContent = pauseOffBtn.textContent = autoCollapseOffBtn.textContent = pack.off;`, 'settings updateLang autoCollapse buttons', conflicts);
    out = replaceFirstRegex(out, /pauseLbl\.textContent = pack\.pauseBlurLabel; pauseDesc\.textContent = pack\.pauseBlurDesc;/, `pauseLbl.textContent = pack.pauseBlurLabel; pauseDesc.textContent = pack.pauseBlurDesc; autoCollapseLbl.textContent = pack.autoCollapseLabel; autoCollapseDesc.textContent = pack.autoCollapseDesc;`, 'settings updateLang autoCollapse labels', conflicts);
    out = replaceFirstRegex(
      out,
      /(pauseOffBtn\.addEventListener\('click', \(\) => void saveConfigPatch\(\{ pauseOnBlur: false \}, \{ silentBusy: true \}\)\);)/,
      `$1\n    autoCollapseOnBtn.addEventListener('click', () => { resolveClient()?.previewVisualVars?.({ autoCollapsePill: true }); void saveConfigPatch({ autoCollapsePill: true }, { silentBusy: true }); });\n    autoCollapseOffBtn.addEventListener('click', () => { resolveClient()?.previewVisualVars?.({ autoCollapsePill: false }); void saveConfigPatch({ autoCollapsePill: false }, { silentBusy: true }); });`,
      'settings bind autoCollapse events',
      conflicts
    );
  }
  if (!out.includes('isPreBlurred')) {
    out = replaceFirstRegex(
      out,
      /const b = clampNum\(state\.blurPx, 0, 24, 4\);/,
      `const rawB = clampNum(state.blurPx, 0, 24, 4);\n      const isPreBlurred = state.mediaType === 'video' && /slow-motion-snow-pine-forest\\.mp4$/i.test(String(state.mediaPath || ''));\n      const b = isPreBlurred ? 0 : rawB;`,
      'pre-blurred video filter bypass',
      conflicts
    );
  }
  if (!out.includes('syncComposerPillState')) {
    out = replaceFirstRegex(
      out,
      /const onDocPointerDown = \(\) => \{ if \(!destroyed && winBlurred\) \{ winBlurred = false; syncVideoPlayback\(\); \} \};[\s\S]*?try \{ win\.addEventListener\?\.\('blur', onWindowBlur\); win\.addEventListener\?\.\('focus', onWindowFocus\); win\.addEventListener\?\.\('resize', onWinResize, \{ passive: true \}\); \} catch \{\}/,
      `const RESIZE_STORAGE_KEY = 'ag_prism_composer_h';\n    let allowExpandUntil = 0, pillCollapseCheckTimer = 0;\n\n    function setPillCollapsed(box, collapsed) {\n      const view = box?.closest?.('[data-testid="conversation-view"]') || doc.querySelector?.('[data-testid="conversation-view"]');\n      if (collapsed) {\n        box?.setAttribute?.('data-ag-pill-collapsed', '1');\n        view?.setAttribute?.('data-ag-pill-view-collapsed', '1');\n      } else {\n        box?.removeAttribute?.('data-ag-pill-collapsed');\n        view?.removeAttribute?.('data-ag-pill-view-collapsed');\n      }\n    }\n\n    function composerHasContent(box) {\n      const nodes = box?.querySelectorAll?.('[data-lexical-editor="true"],[contenteditable="true"],textarea') || [];\n      for (let i = 0; i < nodes.length; i++) {\n        const raw = typeof nodes[i].value === 'string' ? nodes[i].value : nodes[i].textContent;\n        if (String(raw || '').replace(/\\u200B/g, '').trim().length > 0) return true;\n      }\n      const sendBtn = box?.querySelector?.('[data-testid="send-button"]');\n      if (sendBtn && sendBtn.disabled === false) return true;\n      if (box?.querySelector?.('.ag-prism-att-chip,[data-testid="attachment-preview"]')) return true;\n      return false;\n    }\n\n    function applySavedComposerHeight(card) {\n      if (!card) return;\n      const ed = card.querySelector?.('[data-lexical-editor="true"]');\n      if (!ed || !ed.style) return;\n      let saved = 0;\n      try { saved = Number(win.localStorage?.getItem?.(RESIZE_STORAGE_KEY) || 0); } catch {}\n      if (Number.isFinite(saved) && saved >= 40) {\n        ed.style.setProperty('min-height', \`\${Math.round(saved)}px\`, 'important');\n        ed.style.setProperty('max-height', \`\${Math.round(saved)}px\`, 'important');\n        ed.style.setProperty('overflow-y', 'auto', 'important');\n      } else {\n        ed.style.removeProperty('min-height');\n        ed.style.removeProperty('max-height');\n        ed.style.removeProperty('overflow-y');\n      }\n    }\n\n    function ensureComposerResizer() {\n      if (destroyed) return;\n      const card = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"] .surface-composer-card');\n      if (!card) return;\n      applySavedComposerHeight(card);\n      if (card.querySelector?.('.ag-prism-composer-resizer')) return;\n      const handle = doc.createElement('div');\n      handle.className = 'ag-prism-composer-resizer';\n      markNoTrOwned(handle);\n      handle.setAttribute('aria-hidden', 'true');\n      handle.addEventListener('pointerdown', (ev) => {\n        if (ev.button !== 0) return;\n        const ed = card.querySelector?.('[data-lexical-editor="true"]');\n        if (!ed) return;\n        ev.preventDefault();\n        ev.stopPropagation();\n        const startY = ev.clientY;\n        const startH = Math.max(40, Math.round(ed.getBoundingClientRect?.().height || 40));\n        const maxH = Math.min(420, Math.max(180, Math.round((win.innerHeight || 800) * 0.55)));\n        handle.setAttribute('data-dragging', '1');\n        const onMove = (me) => {\n          const nextH = Math.round(Math.min(maxH, Math.max(40, startH + (startY - me.clientY))));\n          ed.style.setProperty('min-height', \`\${nextH}px\`, 'important');\n          ed.style.setProperty('max-height', \`\${nextH}px\`, 'important');\n          ed.style.setProperty('overflow-y', 'auto', 'important');\n        };\n        const onUp = () => {\n          handle.removeAttribute('data-dragging');\n          win.removeEventListener?.('pointermove', onMove);\n          win.removeEventListener?.('pointerup', onUp);\n          win.removeEventListener?.('pointercancel', onUp);\n          const curH = Math.round(ed.getBoundingClientRect?.().height || startH);\n          try { win.localStorage?.setItem?.(RESIZE_STORAGE_KEY, String(curH)); } catch {}\n        };\n        win.addEventListener?.('pointermove', onMove, { passive: true });\n        win.addEventListener?.('pointerup', onUp, { passive: true });\n        win.addEventListener?.('pointercancel', onUp, { passive: true });\n      });\n      handle.addEventListener('dblclick', (ev) => {\n        ev.preventDefault();\n        ev.stopPropagation();\n        try { win.localStorage?.removeItem?.(RESIZE_STORAGE_KEY); } catch {}\n        applySavedComposerHeight(card);\n      });\n      card.appendChild(handle);\n    }\n\n    function syncComposerPillState() {\n      if (destroyed) return;\n      ensureComposerResizer();\n      const box = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n      if (!box) return;\n      if (!state.enabled || state.autoCollapsePill === false) {\n        setPillCollapsed(box, false);\n        return;\n      }\n      if (composerHasContent(box) || Date.now() <= allowExpandUntil) {\n        setPillCollapsed(box, false);\n      }\n    }\n\n    const onDocPointerDown = (ev) => {\n      if (destroyed) return;\n      if (winBlurred) { winBlurred = false; syncVideoPlayback(); }\n      ensureComposerResizer();\n      if (!state.enabled || state.autoCollapsePill === false) return;\n      const pillBox = ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"]');\n      if (pillBox) {\n        allowExpandUntil = Date.now() + 450;\n        setPillCollapsed(pillBox, false);\n        const ed = pillBox.querySelector?.('[data-lexical-editor="true"]');\n        if (ed && typeof ed.focus === 'function') setTimeout(() => { try { ed.focus(); } catch {} }, 20);\n        return;\n      }\n      const inComposer = Boolean(ev.target?.closest?.('[data-testid="agent-input-box"],.surface-composer-card,[role="menu"],[role="listbox"],[role="dialog"],.agy-overlay,[data-radix-popper-content-wrapper]'));\n      if (!inComposer) {\n        allowExpandUntil = 0;\n        const box = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n        if (!box) return;\n        if (doc.activeElement && box.contains(doc.activeElement)) { try { doc.activeElement.blur(); } catch {} }\n        const hasOverlay = Boolean(\n          box.getAttribute('data-ag-cs-menu-open') === '1' ||\n          box.querySelector?.('[data-testid="queued-messages-card"],[data-testid="interaction-takeover-card"],[data-testid="side-question-panel"]')\n        );\n        if (!composerHasContent(box) && !hasOverlay) {\n          setPillCollapsed(box, true);\n          if (pillCollapseCheckTimer) clearTimeout(pillCollapseCheckTimer);\n          pillCollapseCheckTimer = setTimeout(() => {\n            pillCollapseCheckTimer = 0;\n            if (destroyed || state.autoCollapsePill === false) return;\n            const liveBox = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n            if (liveBox && Date.now() > allowExpandUntil && !composerHasContent(liveBox)) {\n              if (doc.activeElement && liveBox.contains(doc.activeElement)) { try { doc.activeElement.blur(); } catch {} }\n              setPillCollapsed(liveBox, true);\n            }\n          }, 35);\n        }\n      } else {\n        allowExpandUntil = Date.now() + 450;\n      }\n    };\n    const onDocFocusIn = (ev) => {\n      if (destroyed) return;\n      ensureComposerResizer();\n      const box = ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n      if (!box) return;\n      if (box.getAttribute('data-ag-pill-collapsed') === '1' && Date.now() > allowExpandUntil && !composerHasContent(box)) {\n        try { ev.target?.blur?.(); } catch {}\n        return;\n      }\n      syncComposerPillState();\n    };\n    const onDocInput = (ev) => {\n      if (!destroyed && ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]')) syncComposerPillState();\n    };\n    const onWinResize = () => { if (!destroyed && isBrowserHoleActive()) syncHoleAvoidance(); };\n\n    function bindObserversAndListeners() {\n      if (destroyed || listenersBound) return;\n      listenersBound = true;\n      try { doc.addEventListener?.('visibilitychange', onVisibilityChange); doc.addEventListener?.('pointerdown', onDocPointerDown, { passive: true }); doc.addEventListener?.('focusin', onDocFocusIn, { passive: true }); doc.addEventListener?.('input', onDocInput, { passive: true }); } catch {}\n      try { win.addEventListener?.('blur', onWindowBlur); win.addEventListener?.('focus', onWindowFocus); win.addEventListener?.('resize', onWinResize, { passive: true }); } catch {}`,
      'composer pill listeners',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /try \{ doc\.removeEventListener\?\.\('visibilitychange', onVisibilityChange\); doc\.removeEventListener\?\.\('pointerdown', onDocPointerDown\); \} catch \{\}/,
      `try { doc.removeEventListener?.('visibilitychange', onVisibilityChange); doc.removeEventListener?.('pointerdown', onDocPointerDown); doc.removeEventListener?.('focusin', onDocFocusIn); doc.removeEventListener?.('input', onDocInput); } catch {}\n        if (pillCollapseCheckTimer) { try { clearTimeout(pillCollapseCheckTimer); } catch {} pillCollapseCheckTimer = 0; }\n        try { doc.querySelectorAll?.('.ag-prism-composer-resizer')?.forEach?.((el) => el.remove?.()); } catch {}\n        try { doc.querySelectorAll?.('[data-ag-pill-collapsed],[data-ag-pill-view-collapsed]')?.forEach?.((el) => { el.removeAttribute('data-ag-pill-collapsed'); el.removeAttribute('data-ag-pill-view-collapsed'); }); } catch {}`,
      'destroy composer pill listeners',
      conflicts
    );
  }

  out = out.replace(/\n\/\* @obsidian-prism-liquid-patch:v\d+ \*\/\s*$/, '');
  return `${out.trimEnd()}\n${PATCH_MARKER}\n`;
}

function patchSidebarClient(src, conflicts) {
  let out = src;
  if (!out.includes('[data-ag-prism-chat-home-open="1"]')) {
    out = replaceFirstRegex(
      out,
      /(\.ag-prism-chat-home\{[^\n]*\})/,
      `$1\n    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) .ag-prism-chat-home{background:transparent!important;background-color:transparent!important}',\n    '[data-ag-prism-chat-home-open="1"]>:not(.ag-prism-chat-home){visibility:hidden!important;opacity:0!important;pointer-events:none!important}',`,
      'sidebar chat-home css',
      conflicts
    );
  }
  if (!out.includes(':not([data-ag-prism-wallpaper="on"]) [data-ag-cs-conv-seat="1"]')) {
    out = replaceFirstRegex(
      out,
      /html\[data-ag-cs-style\]\[data-ag-prism-mode="chat"\] \[data-ag-cs-conv-seat="1"\]:not\(\[data-has-browser-hole="true"\]\)/,
      `html[data-ag-cs-style][data-ag-prism-mode="chat"]:not([data-ag-prism-wallpaper="on"]) [data-ag-cs-conv-seat="1"]:not([data-has-browser-hole="true"])`,
      'sidebar conv-seat condition',
      conflicts
    );
  }
  if (!out.includes(`setAttribute('data-ag-prism-chat-home-open', '1')`)) {
    out = replaceFirstRegex(
      out,
      /(if \(!shouldShow\) \{\s*host\.chatHomeEl\.setAttribute\('data-visible', '0'\);)/,
      `$1\n          mainHost.removeAttribute('data-ag-prism-chat-home-open');`,
      'sidebar !shouldShow attr',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /(host\.chatHomeEl\.setAttribute\('data-visible', '1'\);)/,
      `$1\n        mainHost.setAttribute('data-ag-prism-chat-home-open', '1');`,
      'sidebar shouldShow attr',
      conflicts
    );
  }
  if (!out.includes('isPreBlurred')) {
    out = replaceFirstRegex(
      out,
      /const b = clampNum\(state\.blurPx, 0, 24, 4\);/,
      `const rawB = clampNum(state.blurPx, 0, 24, 4);\n      const isPreBlurred = state.mediaType === 'video' && /slow-motion-snow-pine-forest\\.mp4$/i.test(String(state.mediaPath || ''));\n      const b = isPreBlurred ? 0 : rawB;`,
      'pre-blurred video filter bypass',
      conflicts
    );
  }
  if (!out.includes('syncComposerPillState')) {
    out = replaceFirstRegex(
      out,
      /const onDocPointerDown = \(\) => \{ if \(!destroyed && winBlurred\) \{ winBlurred = false; syncVideoPlayback\(\); \} \};[\s\S]*?try \{ win\.addEventListener\?\.\('blur', onWindowBlur\); win\.addEventListener\?\.\('focus', onWindowFocus\); win\.addEventListener\?\.\('resize', onWinResize, \{ passive: true \}\); \} catch \{\}/,
      `const RESIZE_STORAGE_KEY = 'ag_prism_composer_h';\n    let allowExpandUntil = 0, pillCollapseCheckTimer = 0;\n\n    function setPillCollapsed(box, collapsed) {\n      const view = box?.closest?.('[data-testid="conversation-view"]') || doc.querySelector?.('[data-testid="conversation-view"]');\n      if (collapsed) {\n        box?.setAttribute?.('data-ag-pill-collapsed', '1');\n        view?.setAttribute?.('data-ag-pill-view-collapsed', '1');\n      } else {\n        box?.removeAttribute?.('data-ag-pill-collapsed');\n        view?.removeAttribute?.('data-ag-pill-view-collapsed');\n      }\n    }\n\n    function composerHasContent(box) {\n      const nodes = box?.querySelectorAll?.('[data-lexical-editor="true"],[contenteditable="true"],textarea') || [];\n      for (let i = 0; i < nodes.length; i++) {\n        const raw = typeof nodes[i].value === 'string' ? nodes[i].value : nodes[i].textContent;\n        if (String(raw || '').replace(/\\u200B/g, '').trim().length > 0) return true;\n      }\n      const sendBtn = box?.querySelector?.('[data-testid="send-button"]');\n      if (sendBtn && sendBtn.disabled === false) return true;\n      if (box?.querySelector?.('.ag-prism-att-chip,[data-testid="attachment-preview"]')) return true;\n      return false;\n    }\n\n    function applySavedComposerHeight(card) {\n      if (!card) return;\n      const ed = card.querySelector?.('[data-lexical-editor="true"]');\n      if (!ed || !ed.style) return;\n      let saved = 0;\n      try { saved = Number(win.localStorage?.getItem?.(RESIZE_STORAGE_KEY) || 0); } catch {}\n      if (Number.isFinite(saved) && saved >= 40) {\n        ed.style.setProperty('min-height', \`\${Math.round(saved)}px\`, 'important');\n        ed.style.setProperty('max-height', \`\${Math.round(saved)}px\`, 'important');\n        ed.style.setProperty('overflow-y', 'auto', 'important');\n      } else {\n        ed.style.removeProperty('min-height');\n        ed.style.removeProperty('max-height');\n        ed.style.removeProperty('overflow-y');\n      }\n    }\n\n    function ensureComposerResizer() {\n      if (destroyed) return;\n      const card = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"] .surface-composer-card');\n      if (!card) return;\n      applySavedComposerHeight(card);\n      if (card.querySelector?.('.ag-prism-composer-resizer')) return;\n      const handle = doc.createElement('div');\n      handle.className = 'ag-prism-composer-resizer';\n      markNoTrOwned(handle);\n      handle.setAttribute('aria-hidden', 'true');\n      handle.addEventListener('pointerdown', (ev) => {\n        if (ev.button !== 0) return;\n        const ed = card.querySelector?.('[data-lexical-editor="true"]');\n        if (!ed) return;\n        ev.preventDefault();\n        ev.stopPropagation();\n        const startY = ev.clientY;\n        const startH = Math.max(40, Math.round(ed.getBoundingClientRect?.().height || 40));\n        const maxH = Math.min(420, Math.max(180, Math.round((win.innerHeight || 800) * 0.55)));\n        handle.setAttribute('data-dragging', '1');\n        const onMove = (me) => {\n          const nextH = Math.round(Math.min(maxH, Math.max(40, startH + (startY - me.clientY))));\n          ed.style.setProperty('min-height', \`\${nextH}px\`, 'important');\n          ed.style.setProperty('max-height', \`\${nextH}px\`, 'important');\n          ed.style.setProperty('overflow-y', 'auto', 'important');\n        };\n        const onUp = () => {\n          handle.removeAttribute('data-dragging');\n          win.removeEventListener?.('pointermove', onMove);\n          win.removeEventListener?.('pointerup', onUp);\n          win.removeEventListener?.('pointercancel', onUp);\n          const curH = Math.round(ed.getBoundingClientRect?.().height || startH);\n          try { win.localStorage?.setItem?.(RESIZE_STORAGE_KEY, String(curH)); } catch {}\n        };\n        win.addEventListener?.('pointermove', onMove, { passive: true });\n        win.addEventListener?.('pointerup', onUp, { passive: true });\n        win.addEventListener?.('pointercancel', onUp, { passive: true });\n      });\n      handle.addEventListener('dblclick', (ev) => {\n        ev.preventDefault();\n        ev.stopPropagation();\n        try { win.localStorage?.removeItem?.(RESIZE_STORAGE_KEY); } catch {}\n        applySavedComposerHeight(card);\n      });\n      card.appendChild(handle);\n    }\n\n    function syncComposerPillState() {\n      if (destroyed) return;\n      ensureComposerResizer();\n      const box = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n      if (!box) return;\n      if (!state.enabled || state.autoCollapsePill === false) {\n        setPillCollapsed(box, false);\n        return;\n      }\n      if (composerHasContent(box) || Date.now() <= allowExpandUntil) {\n        setPillCollapsed(box, false);\n      }\n    }\n\n    const onDocPointerDown = (ev) => {\n      if (destroyed) return;\n      if (winBlurred) { winBlurred = false; syncVideoPlayback(); }\n      ensureComposerResizer();\n      if (!state.enabled || state.autoCollapsePill === false) return;\n      const pillBox = ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"]');\n      if (pillBox) {\n        allowExpandUntil = Date.now() + 450;\n        setPillCollapsed(pillBox, false);\n        const ed = pillBox.querySelector?.('[data-lexical-editor="true"]');\n        if (ed && typeof ed.focus === 'function') setTimeout(() => { try { ed.focus(); } catch {} }, 20);\n        return;\n      }\n      const inComposer = Boolean(ev.target?.closest?.('[data-testid="agent-input-box"],.surface-composer-card,[role="menu"],[role="listbox"],[role="dialog"],.agy-overlay,[data-radix-popper-content-wrapper]'));\n      if (!inComposer) {\n        allowExpandUntil = 0;\n        const box = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n        if (!box) return;\n        if (doc.activeElement && box.contains(doc.activeElement)) { try { doc.activeElement.blur(); } catch {} }\n        const hasOverlay = Boolean(\n          box.getAttribute('data-ag-cs-menu-open') === '1' ||\n          box.querySelector?.('[data-testid="queued-messages-card"],[data-testid="interaction-takeover-card"],[data-testid="side-question-panel"]')\n        );\n        if (!composerHasContent(box) && !hasOverlay) {\n          setPillCollapsed(box, true);\n          if (pillCollapseCheckTimer) clearTimeout(pillCollapseCheckTimer);\n          pillCollapseCheckTimer = setTimeout(() => {\n            pillCollapseCheckTimer = 0;\n            if (destroyed || state.autoCollapsePill === false) return;\n            const liveBox = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n            if (liveBox && Date.now() > allowExpandUntil && !composerHasContent(liveBox)) {\n              if (doc.activeElement && liveBox.contains(doc.activeElement)) { try { doc.activeElement.blur(); } catch {} }\n              setPillCollapsed(liveBox, true);\n            }\n          }, 35);\n        }\n      } else {\n        allowExpandUntil = Date.now() + 450;\n      }\n    };\n    const onDocFocusIn = (ev) => {\n      if (destroyed) return;\n      ensureComposerResizer();\n      const box = ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n      if (!box) return;\n      if (box.getAttribute('data-ag-pill-collapsed') === '1' && Date.now() > allowExpandUntil && !composerHasContent(box)) {\n        try { ev.target?.blur?.(); } catch {}\n        return;\n      }\n      syncComposerPillState();\n    };\n    const onDocInput = (ev) => {\n      if (!destroyed && ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]')) syncComposerPillState();\n    };\n    const onWinResize = () => { if (!destroyed && isBrowserHoleActive()) syncHoleAvoidance(); };\n\n    function bindObserversAndListeners() {\n      if (destroyed || listenersBound) return;\n      listenersBound = true;\n      try { doc.addEventListener?.('visibilitychange', onVisibilityChange); doc.addEventListener?.('pointerdown', onDocPointerDown, { passive: true }); doc.addEventListener?.('focusin', onDocFocusIn, { passive: true }); doc.addEventListener?.('input', onDocInput, { passive: true }); } catch {}\n      try { win.addEventListener?.('blur', onWindowBlur); win.addEventListener?.('focus', onWindowFocus); win.addEventListener?.('resize', onWinResize, { passive: true }); } catch {}`,
      'composer pill listeners',
      conflicts
    );
    out = replaceFirstRegex(
      out,
      /try \{ doc\.removeEventListener\?\.\('visibilitychange', onVisibilityChange\); doc\.removeEventListener\?\.\('pointerdown', onDocPointerDown\); \} catch \{\}/,
      `try { doc.removeEventListener?.('visibilitychange', onVisibilityChange); doc.removeEventListener?.('pointerdown', onDocPointerDown); doc.removeEventListener?.('focusin', onDocFocusIn); doc.removeEventListener?.('input', onDocInput); } catch {}\n        if (pillCollapseCheckTimer) { try { clearTimeout(pillCollapseCheckTimer); } catch {} pillCollapseCheckTimer = 0; }\n        try { doc.querySelectorAll?.('.ag-prism-composer-resizer')?.forEach?.((el) => el.remove?.()); } catch {}\n        try { doc.querySelectorAll?.('[data-ag-pill-collapsed],[data-ag-pill-view-collapsed]')?.forEach?.((el) => { el.removeAttribute('data-ag-pill-collapsed'); el.removeAttribute('data-ag-pill-view-collapsed'); }); } catch {}`,
      'destroy composer pill listeners',
      conflicts
    );
  }

  out = out.replace(/\n\/\* @obsidian-prism-liquid-patch:v\d+ \*\/\s*$/, '');
  return `${out.trimEnd()}\n${PATCH_MARKER}\n`;
}

function main() {
  const targets = [
    { rel: 'vendor/wallpaper/wallpaper-client.js', fn: patchWallpaperClient },
    { rel: 'vendor/wallpaper/wallpaper-service.mjs', fn: patchWallpaperService },
    { rel: 'vendor/wallpaper/wallpaper-settings-ui.js', fn: patchWallpaperSettingsUi },
    { rel: 'vendor/sidebar-studio/sidebar-client.js', fn: patchSidebarClient },
  ];

  let allMarked = true;
  for (const t of targets) {
    const p = path.join(PRISM_DIR, t.rel);
    if (!fs.existsSync(p) || !fs.readFileSync(p, 'utf8').includes(PATCH_MARKER)) {
      allMarked = false;
      break;
    }
  }
  if (allMarked) {
    if (isHook) process.stdout.write('{}');
    else console.log('All files already patched with v17.');
    return;
  }

  const conflicts = [];
  for (const t of targets) {
    const absPath = path.join(PRISM_DIR, t.rel);
    if (!fs.existsSync(absPath)) {
      conflicts.push(`${t.rel}: 目标文件不存在`);
      continue;
    }
    const orig = fs.readFileSync(absPath, 'utf8');
    if (orig.includes(PATCH_MARKER)) continue;
    const fileConflicts = [];
    const next = t.fn(orig, fileConflicts);
    if (fileConflicts.length > 0) {
      conflicts.push(...fileConflicts.map((c) => `${t.rel}: ${c}`));
      continue;
    }
    fs.writeFileSync(absPath, next, 'utf8');
    try {
      checkJsSyntax(absPath);
    } catch (err) {
      fs.writeFileSync(absPath, orig, 'utf8');
      conflicts.push(`${t.rel}: 语法校验失败已自动回滚 (${err?.message || err})`);
    }
  }

  if (isHook) {
    if (conflicts.length > 0) {
      process.stdout.write(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'SessionStart',
          additionalContext: `[obsidian-prism-liquid-patch] 检测到 obsidian-prism 更新导致补丁冲突，已自动回滚冲突文件。请为用户重新适配：${conflicts.join(' | ')}`,
        },
      }));
    } else {
      process.stdout.write('{}');
    }
  } else {
    if (conflicts.length > 0) {
      console.error(conflicts.join('\n'));
      process.exitCode = 1;
    } else {
      console.log('Patched v17 successfully.');
    }
  }
}

main();
