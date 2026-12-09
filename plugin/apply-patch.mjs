import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const PRISM_DIR = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'obsidian-prism');
const PATCH_VERSION = 'v21';
const PATCH_MARKER = `/* @obsidian-prism-liquid-patch:${PATCH_VERSION} */`;
const isHook = process.argv.includes('--hook');

function checkJsSyntax(filePath) {
  execFileSync(process.execPath, ['--check', filePath], { stdio: 'pipe' });
}

function replaceFirstRegex(src, regex, replacement, label, conflicts) {
  if (regex.test(src)) return src.replace(regex, replacement);
  conflicts.push(`未找到匹配锚点: ${label}`);
  return src;
}

function upgradePillPointerLogic(src) {
  let out = src;
  const oldPill = `const pillBox = ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"]');`;
  const newPill = `const pillCard = ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"] .surface-composer-card');\n      const pillBox = pillCard ? pillCard.closest('[data-testid="agent-input-box"]') : null;`;
  if (out.includes(oldPill)) out = out.replace(oldPill, newPill);
  const oldInComposer = `const inComposer = Boolean(ev.target?.closest?.('[data-testid="agent-input-box"],.surface-composer-card,[role="menu"],[role="listbox"],[role="dialog"],.agy-overlay,[data-radix-popper-content-wrapper]'));`;
  const newInComposer = `const inComposer = Boolean(ev.target?.closest?.('[data-testid="agent-input-box"],.surface-composer-card,[data-testid="interaction-takeover-card"],[data-testid="side-question-panel"],[data-testid="queued-messages-card"],.agy-takeover-frame,[data-ag-cs-takeover="1"],[data-ag-cs-queued="1"],[role="menu"],[role="listbox"],[role="dialog"],.agy-overlay,[data-radix-popper-content-wrapper]'));`;
  if (out.includes(oldInComposer)) out = out.replace(oldInComposer, newInComposer);
  return out;
}

function patchWallpaperClient(src, conflicts) {
  let out = src;
  const pillTakeoverPointerRule = `    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"][data-ag-pill-view-collapsed="1"] .z-10[data-ag-cs-input-layer="1"]>*:not([data-testid="agent-input-box"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"][data-ag-pill-view-collapsed="1"] .z-10[data-ag-cs-input-layer="1"] :is([data-testid="interaction-takeover-card"],[data-testid="side-question-panel"],[data-testid="queued-messages-card"],.agy-takeover-frame,[data-ag-cs-takeover="1"],[data-ag-cs-queued="1"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"]>*:not(.surface-composer-card):not([data-testid="input-box-bottom-toolbar"]):not(.ag-cs-crab):not(.ag-prism-composer-resizer){pointer-events:auto !important;}',`;

  if (!out.includes('[data-testid="aux-pane-split"]>div:first-child')) {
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
    pillTakeoverPointerRule,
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
  if (!out.includes('[data-ag-pill-collapsed="1"]>*:not(.surface-composer-card)')) {
    out = replaceFirstRegex(
      out,
      /(    'html\[data-ag-prism-wallpaper="on"\]:not\(\[data-ag-prism-wallpaper-hole="1"\]\) \[data-testid="conversation-view"\] \[data-testid="agent-input-box"\]\[data-ag-pill-collapsed="1"\]\{[^}]*\}',)/,
      `$1\n${pillTakeoverPointerRule}`,
      'collapsed pill takeover pointer-events',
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
      `const RESIZE_STORAGE_KEY = 'ag_prism_composer_h';\n    let allowExpandUntil = 0, pillCollapseCheckTimer = 0;\n\n    function setPillCollapsed(box, collapsed) {\n      const view = box?.closest?.('[data-testid="conversation-view"]') || doc.querySelector?.('[data-testid="conversation-view"]');\n      if (collapsed) {\n        box?.setAttribute?.('data-ag-pill-collapsed', '1');\n        view?.setAttribute?.('data-ag-pill-view-collapsed', '1');\n      } else {\n        box?.removeAttribute?.('data-ag-pill-collapsed');\n        view?.removeAttribute?.('data-ag-pill-view-collapsed');\n      }\n    }\n\n    function composerHasContent(box) {\n      const nodes = box?.querySelectorAll?.('[data-lexical-editor="true"],[contenteditable="true"],textarea') || [];\n      for (let i = 0; i < nodes.length; i++) {\n        const raw = typeof nodes[i].value === 'string' ? nodes[i].value : nodes[i].textContent;\n        if (String(raw || '').replace(/\\u200B/g, '').trim().length > 0) return true;\n      }\n      const sendBtn = box?.querySelector?.('[data-testid="send-button"]');\n      if (sendBtn && sendBtn.disabled === false) return true;\n      if (box?.querySelector?.('.ag-prism-att-chip,[data-testid="attachment-preview"]')) return true;\n      return false;\n    }\n\n    function applySavedComposerHeight(card) {\n      if (!card) return;\n      const ed = card.querySelector?.('[data-lexical-editor="true"]');\n      if (!ed || !ed.style) return;\n      let saved = 0;\n      try { saved = Number(win.localStorage?.getItem?.(RESIZE_STORAGE_KEY) || 0); } catch {}\n      if (Number.isFinite(saved) && saved >= 40) {\n        ed.style.setProperty('min-height', \`\${Math.round(saved)}px\`, 'important');\n        ed.style.setProperty('max-height', \`\${Math.round(saved)}px\`, 'important');\n        ed.style.setProperty('overflow-y', 'auto', 'important');\n      } else {\n        ed.style.removeProperty('min-height');\n        ed.style.removeProperty('max-height');\n        ed.style.removeProperty('overflow-y');\n      }\n    }\n\n    function ensureComposerResizer() {\n      if (destroyed) return;\n      const card = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"] .surface-composer-card');\n      if (!card) return;\n      applySavedComposerHeight(card);\n      if (card.querySelector?.('.ag-prism-composer-resizer')) return;\n      const handle = doc.createElement('div');\n      handle.className = 'ag-prism-composer-resizer';\n      markNoTrOwned(handle);\n      handle.setAttribute('aria-hidden', 'true');\n      handle.addEventListener('pointerdown', (ev) => {\n        if (ev.button !== 0) return;\n        const ed = card.querySelector?.('[data-lexical-editor="true"]');\n        if (!ed) return;\n        ev.preventDefault();\n        ev.stopPropagation();\n        const startY = ev.clientY;\n        const startH = Math.max(40, Math.round(ed.getBoundingClientRect?.().height || 40));\n        const maxH = Math.min(420, Math.max(180, Math.round((win.innerHeight || 800) * 0.55)));\n        handle.setAttribute('data-dragging', '1');\n        const onMove = (me) => {\n          const nextH = Math.round(Math.min(maxH, Math.max(40, startH + (startY - me.clientY))));\n          ed.style.setProperty('min-height', \`\${nextH}px\`, 'important');\n          ed.style.setProperty('max-height', \`\${nextH}px\`, 'important');\n          ed.style.setProperty('overflow-y', 'auto', 'important');\n        };\n        const onUp = () => {\n          handle.removeAttribute('data-dragging');\n          win.removeEventListener?.('pointermove', onMove);\n          win.removeEventListener?.('pointerup', onUp);\n          win.removeEventListener?.('pointercancel', onUp);\n          const curH = Math.round(ed.getBoundingClientRect?.().height || startH);\n          try { win.localStorage?.setItem?.(RESIZE_STORAGE_KEY, String(curH)); } catch {}\n        };\n        win.addEventListener?.('pointermove', onMove, { passive: true });\n        win.addEventListener?.('pointerup', onUp, { passive: true });\n        win.addEventListener?.('pointercancel', onUp, { passive: true });\n      });\n      handle.addEventListener('dblclick', (ev) => {\n        ev.preventDefault();\n        ev.stopPropagation();\n        try { win.localStorage?.removeItem?.(RESIZE_STORAGE_KEY); } catch {}\n        applySavedComposerHeight(card);\n      });\n      card.appendChild(handle);\n    }\n\n    function syncComposerPillState() {\n      if (destroyed) return;\n      ensureComposerResizer();\n      const box = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n      if (!box) return;\n      if (!state.enabled || state.autoCollapsePill === false) {\n        setPillCollapsed(box, false);\n        return;\n      }\n      if (composerHasContent(box) || Date.now() <= allowExpandUntil) {\n        setPillCollapsed(box, false);\n      }\n    }\n\n    const onDocPointerDown = (ev) => {\n      if (destroyed) return;\n      if (winBlurred) { winBlurred = false; syncVideoPlayback(); }\n      ensureComposerResizer();\n      if (!state.enabled || state.autoCollapsePill === false) return;\n      const pillCard = ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"][data-ag-pill-collapsed="1"] .surface-composer-card');\n      const pillBox = pillCard ? pillCard.closest('[data-testid="agent-input-box"]') : null;\n      if (pillBox) {\n        allowExpandUntil = Date.now() + 450;\n        setPillCollapsed(pillBox, false);\n        const ed = pillBox.querySelector?.('[data-lexical-editor="true"]');\n        if (ed && typeof ed.focus === 'function') setTimeout(() => { try { ed.focus(); } catch {} }, 20);\n        return;\n      }\n      const inComposer = Boolean(ev.target?.closest?.('[data-testid="agent-input-box"],.surface-composer-card,[data-testid="interaction-takeover-card"],[data-testid="side-question-panel"],[data-testid="queued-messages-card"],.agy-takeover-frame,[data-ag-cs-takeover="1"],[data-ag-cs-queued="1"],[role="menu"],[role="listbox"],[role="dialog"],.agy-overlay,[data-radix-popper-content-wrapper]'));\n      if (!inComposer) {\n        allowExpandUntil = 0;\n        const box = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n        if (!box) return;\n        if (doc.activeElement && box.contains(doc.activeElement)) { try { doc.activeElement.blur(); } catch {} }\n        const hasOverlay = Boolean(\n          box.getAttribute('data-ag-cs-menu-open') === '1' ||\n          box.querySelector?.('[data-testid="queued-messages-card"],[data-testid="interaction-takeover-card"],[data-testid="side-question-panel"]')\n        );\n        if (!composerHasContent(box) && !hasOverlay) {\n          setPillCollapsed(box, true);\n          if (pillCollapseCheckTimer) clearTimeout(pillCollapseCheckTimer);\n          pillCollapseCheckTimer = setTimeout(() => {\n            pillCollapseCheckTimer = 0;\n            if (destroyed || state.autoCollapsePill === false) return;\n            const liveBox = doc.querySelector?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n            if (liveBox && Date.now() > allowExpandUntil && !composerHasContent(liveBox)) {\n              if (doc.activeElement && liveBox.contains(doc.activeElement)) { try { doc.activeElement.blur(); } catch {} }\n              setPillCollapsed(liveBox, true);\n            }\n          }, 35);\n        }\n      } else {\n        allowExpandUntil = Date.now() + 450;\n      }\n    };\n    const onDocFocusIn = (ev) => {\n      if (destroyed) return;\n      ensureComposerResizer();\n      const box = ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]');\n      if (!box) return;\n      if (box.getAttribute('data-ag-pill-collapsed') === '1' && Date.now() > allowExpandUntil && !composerHasContent(box)) {\n        try { ev.target?.blur?.(); } catch {}\n        return;\n      }\n      syncComposerPillState();\n    };\n    const onDocInput = (ev) => {\n      if (!destroyed && ev.target?.closest?.('[data-testid="conversation-view"] [data-testid="agent-input-box"]')) syncComposerPillState();\n    };\n    const onWinResize = () => { if (!destroyed && isBrowserHoleActive()) syncHoleAvoidance(); };\n\n    function bindObserversAndListeners() {\n      if (destroyed || listenersBound) return;\n      listenersBound = true;\n      try { doc.addEventListener?.('visibilitychange', onVisibilityChange); doc.addEventListener?.('pointerdown', onDocPointerDown, { passive: true }); doc.addEventListener?.('focusin', onDocFocusIn, { passive: true }); doc.addEventListener?.('input', onDocInput, { passive: true }); } catch {}\n      try { win.addEventListener?.('blur', onWindowBlur); win.addEventListener?.('focus', onWindowFocus); win.addEventListener?.('resize', onWinResize, { passive: true }); } catch {}`,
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
  } else {
    out = upgradePillPointerLogic(out);
  }

  out = out.replace(/\n\/\* @obsidian-prism-liquid-patch:v\d+ \*\/\s*$/, '');
  out = out.replace(/\n\/\* @ag-zen-sidebar-projects:v\d+ \*\/[\s\S]*$/, '');
  out = `${out.trimEnd()}\n${SIDEBAR_PROJECTS_IIFE}\n`;
  return `${out.trimEnd()}\n${PATCH_MARKER}\n`;
}

const SIDEBAR_PROJECTS_IIFE = `
/* @ag-zen-sidebar-projects:v3 */
;(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__agZenSidebarProjectsLoaded) return;
  window.__agZenSidebarProjectsLoaded = true;

  var STORAGE_KEY = 'ag_zen_sidebar_projects_v1';
  var STYLE_ID = 'ag-zen-proj-style';
  var PANEL_ID = 'ag-zen-proj-panel';
  var POPOVER_ID = 'ag-zen-proj-popover';
  var ALL = '__all__';
  var UNASSIGNED = '__unassigned__';
  var EXPLICIT_NONE = '__none__';

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            projects: Array.isArray(parsed.projects) ? parsed.projects.filter(function (x) { return typeof x === 'string' && x.trim(); }) : [],
            map: parsed.map && typeof parsed.map === 'object' ? parsed.map : {},
            active: typeof parsed.active === 'string' ? parsed.active : ALL,
            collapsed: Boolean(parsed.collapsed)
          };
        }
      }
    } catch (e) {}
    return { projects: [], map: {}, active: ALL, collapsed: false };
  }

  function saveStore(st) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function normTitleKey(s) {
    return String(s || '').replace(/\\s+/g, ' ').trim().toLowerCase();
  }

  function getHostCatalogData() {
    var cat = window.__agZenHostCatalog;
    var hostProjectNames = [];
    var hostConvById = {};
    var hostConvByTitle = {};
    if (!cat || typeof cat !== 'object') return { hostProjectNames: hostProjectNames, hostConvById: hostConvById, hostConvByTitle: hostConvByTitle };
    try {
      if (Array.isArray(cat.projects)) {
        for (var i = 0; i < cat.projects.length; i++) {
          var p = cat.projects[i];
          var pname = (p && (p.name || (p.path ? String(p.path).split(/[\\\\/]/).filter(Boolean).pop() : ''))) || '';
          pname = String(pname).trim();
          if (pname && hostProjectNames.indexOf(pname) === -1) hostProjectNames.push(pname);
        }
      }
      var list = Array.isArray(cat.resolved) ? cat.resolved : (Array.isArray(cat.items) ? cat.items : []);
      for (var j = 0; j < list.length; j++) {
        var it = list[j];
        if (!it) continue;
        var ws = String(it.projectName || it.workspace || '').trim();
        if (ws && ws !== 'Standalone') {
          var id = String(it.id || it.cascadeId || '').trim();
          if (id) hostConvById[id] = ws;
          var tk = normTitleKey(it.title || '');
          if (tk && !hostConvByTitle[tk]) hostConvByTitle[tk] = ws;
          if (hostProjectNames.indexOf(ws) === -1) hostProjectNames.push(ws);
        }
      }
    } catch (e) {}
    return { hostProjectNames: hostProjectNames, hostConvById: hostConvById, hostConvByTitle: hostConvByTitle };
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = [
      '#' + PANEL_ID + '{margin:2px 8px 6px 8px;padding:4px 6px;border-radius:10px;background:rgba(255,255,255,0.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;font-size:12.5px;color:#0B0D12;user-select:none;}',
      'html:not([data-ag-cs-theme="light"]) body:not(.theme-light):not(.light-theme):not(.light) #' + PANEL_ID + '{background:rgba(24,28,40,0.34);color:#E5E7EB;}',
      '.ag-zen-proj-head{display:flex;align-items:center;justify-content:space-between;padding:2px 6px 4px 6px;font-weight:700;font-size:12px;opacity:0.78;}',
      '.ag-zen-proj-add-btn{appearance:none;border:none;background:transparent;color:inherit;width:20px;height:20px;border-radius:6px;cursor:pointer;font-size:15px;line-height:18px;display:inline-flex;align-items:center;justify-content:center;opacity:0.75;}',
      '.ag-zen-proj-add-btn:hover{background:rgba(15,23,42,0.08);opacity:1;}',
      '.ag-zen-proj-list{display:flex;flex-direction:column;gap:1px;}',
      '.ag-zen-proj-item{display:flex;align-items:center;justify-content:space-between;padding:4px 8px;border-radius:7px;cursor:pointer;font-weight:500;line-height:1.35;gap:6px;}',
      '.ag-zen-proj-item:hover{background:rgba(15,23,42,0.06);}',
      'html:not([data-ag-cs-theme="light"]) body:not(.theme-light):not(.light-theme):not(.light) .ag-zen-proj-item:hover{background:rgba(255,255,255,0.08);}',
      '.ag-zen-proj-item[data-active="1"]{background:rgba(59,130,246,0.14);color:#1D4ED8;font-weight:700;}',
      'html:not([data-ag-cs-theme="light"]) body:not(.theme-light):not(.light-theme):not(.light) .ag-zen-proj-item[data-active="1"]{background:rgba(96,165,250,0.20);color:#93C5FD;}',
      '.ag-zen-proj-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;}',
      '.ag-zen-proj-right{display:inline-flex;align-items:center;gap:4px;font-size:11px;opacity:0.65;}',
      '.ag-zen-proj-del{display:none;border:none;background:transparent;color:inherit;cursor:pointer;padding:0 3px;font-size:12px;line-height:1;opacity:0.7;}',
      '.ag-zen-proj-item:hover .ag-zen-proj-del{display:inline-block;}',
      '.ag-zen-proj-del:hover{color:#EF4444;opacity:1;}',
      '.ag-zen-proj-toggle{padding:3px 8px;font-size:11.5px;opacity:0.68;cursor:pointer;border-radius:6px;margin-top:2px;}',
      '.ag-zen-proj-toggle:hover{opacity:1;background:rgba(15,23,42,0.05);}',
      '.ag-zen-proj-input,.ag-zen-proj-input:focus,.ag-zen-proj-input:focus-visible{width:100%;box-sizing:border-box;margin:4px 0;padding:4px 8px;border-radius:6px;border:1px solid rgba(59,130,246,0.52) !important;background:rgba(255,255,255,0.88) !important;color:#0B0D12 !important;font-size:12px;outline:none !important;box-shadow:none !important;}',
      '[data-testid="conversation-row-sidebar"][data-ag-zen-proj-hidden="1"]{display:none !important;}',
      '.ag-zen-row-tag{font-size:10px;padding:1px 5px;border-radius:999px;background:rgba(59,130,246,0.13);color:#1D4ED8;font-weight:600;margin-left:4px;flex-shrink:0;max-width:68px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.ag-zen-row-assign-btn{opacity:0;border:none;background:rgba(15,23,42,0.08);color:inherit;border-radius:5px;padding:1px 5px;font-size:10.5px;cursor:pointer;margin-left:3px;flex-shrink:0;transition:opacity 120ms;}',
      '[data-testid="conversation-row-sidebar"]:hover .ag-zen-row-assign-btn,.ag-zen-row-assign-btn:focus{opacity:0.9;}',
      '#' + POPOVER_ID + '{position:fixed;z-index:99999;min-width:176px;max-width:230px;padding:6px;border-radius:10px;background:rgba(255,255,255,0.94);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(15,23,42,0.12);box-shadow:0 12px 30px rgba(15,23,42,0.22);font-family:"PingFang SC","Microsoft YaHei",sans-serif;font-size:12.5px;color:#0B0D12;}',
      'html:not([data-ag-cs-theme="light"]) body:not(.theme-light):not(.light-theme):not(.light) #' + POPOVER_ID + '{background:rgba(24,28,40,0.95);border-color:rgba(255,255,255,0.16);color:#F3F4F6;}',
      '.ag-zen-pop-title{font-size:11px;font-weight:700;opacity:0.6;padding:3px 8px 4px;}',
      '.ag-zen-pop-opt{display:flex;align-items:center;justify-content:space-between;padding:5px 8px;border-radius:6px;cursor:pointer;}',
      '.ag-zen-pop-opt:hover{background:rgba(59,130,246,0.14);}',
      '.ag-zen-pop-sep{height:1px;background:rgba(128,136,156,0.22);margin:4px 0;}'
    ].join('\\n');
    (document.head || document.documentElement).appendChild(st);
  }

  function getConvKey(row) {
    if (!row) return '';
    var cid = row.getAttribute && row.getAttribute('data-cascade-id');
    if (cid) return cid;
    var link = row.querySelector && row.querySelector('a[href^="/c/"]');
    if (link) {
      var href = link.getAttribute('href');
      if (href) return decodeURIComponent(href.replace(/^\\/c\\//, ''));
    }
    var txt = (row.textContent || '').replace(/\\s+/g, ' ').trim();
    return txt ? txt.slice(0, 40) : '';
  }

  function getRowTitleText(row) {
    if (!row) return '';
    try {
      var clone = row.cloneNode(true);
      clone.querySelectorAll && clone.querySelectorAll('.ag-zen-row-tag,.ag-zen-row-assign-btn').forEach(function (el) { el.remove(); });
      var txt = (clone.textContent || '').replace(/\\s+/g, ' ').trim();
      txt = txt.replace(/\\s+\\d+(?:s|m|h|d|w)$/i, '').trim();
      return txt;
    } catch (e) {
      return (row.textContent || '').replace(/\\s+/g, ' ').trim();
    }
  }

  function matchProjectByTitleKeyword(titleText, allProjects) {
    var lower = normTitleKey(titleText);
    if (!lower) return '';
    var sorted = allProjects.slice().sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < sorted.length; i++) {
      var p = sorted[i];
      if (!p || p === '项目外' || p === '全部' || p === '未归类') continue;
      var pl = p.toLowerCase();
      if (pl.length >= 2 && lower.indexOf(pl) !== -1) return p;
      var base = pl.split('/').pop();
      if (base && base.length >= 3 && lower.indexOf(base) !== -1) return p;
    }
    return '';
  }

  function resolveRowProject(row, key, st, hostData, allProjects) {
    if (!key) return '';
    var manual = st.map[key];
    if (manual === EXPLICIT_NONE) return '';
    if (manual && allProjects.indexOf(manual) !== -1) return manual;
    var hostProj = hostData.hostConvById[key] || '';
    if (hostProj && allProjects.indexOf(hostProj) !== -1) return hostProj;
    var rTitle = getRowTitleText(row);
    var tk = normTitleKey(rTitle);
    if (tk && hostData.hostConvByTitle[tk]) {
      var byT = hostData.hostConvByTitle[tk];
      if (allProjects.indexOf(byT) !== -1) return byT;
    }
    return matchProjectByTitleKeyword(rTitle, allProjects);
  }

  function getMergedProjects(st, hostData) {
    var list = [];
    hostData.hostProjectNames.forEach(function (n) { if (list.indexOf(n) === -1) list.push(n); });
    st.projects.forEach(function (n) { if (list.indexOf(n) === -1) list.push(n); });
    return list;
  }

  function closePopover() {
    var old = document.getElementById(POPOVER_ID);
    if (old) old.remove();
  }

  function openAssignPopover(row, anchorX, anchorY) {
    closePopover();
    var key = getConvKey(row);
    if (!key) return;
    var st = loadStore();
    var hostData = getHostCatalogData();
    var allProjects = getMergedProjects(st, hostData);
    var curProj = resolveRowProject(row, key, st, hostData, allProjects);

    var pop = document.createElement('div');
    pop.id = POPOVER_ID;
    pop.setAttribute('data-ag-zen-own', '1');

    var title = document.createElement('div');
    title.className = 'ag-zen-pop-title';
    title.textContent = '归类到项目';
    pop.appendChild(title);

    allProjects.forEach(function (p) {
      var opt = document.createElement('div');
      opt.className = 'ag-zen-pop-opt';
      var lbl = document.createElement('span');
      lbl.textContent = p;
      var chk = document.createElement('span');
      chk.textContent = curProj === p ? '✓' : '';
      opt.appendChild(lbl);
      opt.appendChild(chk);
      opt.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var s = loadStore();
        s.map[key] = p;
        saveStore(s);
        closePopover();
        syncAll();
      });
      pop.appendChild(opt);
    });

    if (curProj) {
      var unassign = document.createElement('div');
      unassign.className = 'ag-zen-pop-opt';
      unassign.textContent = '移出项目（设为未归类）';
      unassign.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var s = loadStore();
        s.map[key] = EXPLICIT_NONE;
        saveStore(s);
        closePopover();
        syncAll();
      });
      pop.appendChild(unassign);
    }

    var sep = document.createElement('div');
    sep.className = 'ag-zen-pop-sep';
    pop.appendChild(sep);

    var inp = document.createElement('input');
    inp.className = 'ag-zen-proj-input';
    inp.placeholder = '+ 新建项目并归类（回车）';
    inp.addEventListener('click', function (ev) { ev.stopPropagation(); });
    inp.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') {
        var name = inp.value.trim();
        if (name) {
          var s = loadStore();
          if (s.projects.indexOf(name) === -1) s.projects.push(name);
          s.map[key] = name;
          saveStore(s);
          closePopover();
          syncAll();
        }
      } else if (ev.key === 'Escape') {
        closePopover();
      }
    });
    pop.appendChild(inp);

    document.body.appendChild(pop);
    var pw = pop.offsetWidth || 190;
    var ph = pop.offsetHeight || 160;
    var left = Math.min(window.innerWidth - pw - 10, Math.max(8, anchorX));
    var top = Math.min(window.innerHeight - ph - 10, Math.max(8, anchorY));
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
  }

  var addingMode = false;

  function renderPanel(listEl, rows, st, hostData, allProjects) {
    if (st.active !== ALL && st.active !== UNASSIGNED && allProjects.indexOf(st.active) === -1) {
      st.active = ALL;
      saveStore(st);
    }

    var counts = {};
    var unassignedCount = 0;
    for (var i = 0; i < rows.length; i++) {
      var k = getConvKey(rows[i]);
      var p = resolveRowProject(rows[i], k, st, hostData, allProjects);
      if (p) counts[p] = (counts[p] || 0) + 1;
      else unassignedCount++;
    }

    var panel = document.getElementById(PANEL_ID);
    if (!panel) {
      panel = document.createElement('div');
      panel.id = PANEL_ID;
      panel.setAttribute('data-ag-zen-own', '1');
      listEl.parentElement.insertBefore(panel, listEl);
    } else if (panel.nextElementSibling !== listEl) {
      listEl.parentElement.insertBefore(panel, listEl);
    }

    panel.innerHTML = '';

    var head = document.createElement('div');
    head.className = 'ag-zen-proj-head';
    var hTitle = document.createElement('span');
    hTitle.textContent = '项目';
    var addBtn = document.createElement('button');
    addBtn.className = 'ag-zen-proj-add-btn';
    addBtn.type = 'button';
    addBtn.title = '新建项目分组';
    addBtn.textContent = '+';
    addBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      addingMode = !addingMode;
      var s = loadStore();
      if (s.collapsed) { s.collapsed = false; saveStore(s); }
      syncAll();
    });
    head.appendChild(hTitle);
    head.appendChild(addBtn);
    panel.appendChild(head);

    if (addingMode && !st.collapsed) {
      var inp = document.createElement('input');
      inp.className = 'ag-zen-proj-input';
      inp.placeholder = '输入项目名，回车创建…';
      inp.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          var name = inp.value.trim();
          if (name) {
            var s = loadStore();
            if (s.projects.indexOf(name) === -1) s.projects.push(name);
            s.active = name;
            saveStore(s);
          }
          addingMode = false;
          syncAll();
        } else if (ev.key === 'Escape') {
          addingMode = false;
          syncAll();
        }
      });
      panel.appendChild(inp);
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 10);
    }

    if (!st.collapsed) {
      var listBox = document.createElement('div');
      listBox.className = 'ag-zen-proj-list';

      function makeItem(label, keyName, countVal, deletable) {
        var item = document.createElement('div');
        item.className = 'ag-zen-proj-item';
        if (st.active === keyName) item.setAttribute('data-active', '1');

        var nameSpan = document.createElement('span');
        nameSpan.className = 'ag-zen-proj-name';
        nameSpan.textContent = label;

        var right = document.createElement('span');
        right.className = 'ag-zen-proj-right';
        var cnt = document.createElement('span');
        cnt.textContent = String(countVal);
        right.appendChild(cnt);

        if (deletable) {
          var del = document.createElement('button');
          del.className = 'ag-zen-proj-del';
          del.type = 'button';
          del.title = '删除该项目分组';
          del.textContent = '×';
          del.addEventListener('click', function (ev) {
            ev.stopPropagation();
            var s = loadStore();
            s.projects = s.projects.filter(function (x) { return x !== keyName; });
            Object.keys(s.map).forEach(function (ck) { if (s.map[ck] === keyName) delete s.map[ck]; });
            if (s.active === keyName) s.active = ALL;
            saveStore(s);
            syncAll();
          });
          right.appendChild(del);
        }

        item.appendChild(nameSpan);
        item.appendChild(right);
        item.addEventListener('click', function () {
          var s = loadStore();
          s.active = (s.active === keyName && keyName !== ALL) ? ALL : keyName;
          saveStore(s);
          syncAll();
        });
        listBox.appendChild(item);
      }

      makeItem('全部', ALL, rows.length, false);
      allProjects.forEach(function (p) {
        var isCustomOnly = hostData.hostProjectNames.indexOf(p) === -1;
        makeItem(p, p, counts[p] || 0, isCustomOnly);
      });
      if (allProjects.length > 0) makeItem('未归类', UNASSIGNED, unassignedCount, false);
      panel.appendChild(listBox);
    }

    var toggle = document.createElement('div');
    toggle.className = 'ag-zen-proj-toggle';
    toggle.textContent = st.collapsed ? '展开项目 (' + allProjects.length + ')' : '收起';
    toggle.addEventListener('click', function () {
      var s = loadStore();
      s.collapsed = !s.collapsed;
      saveStore(s);
      syncAll();
    });
    panel.appendChild(toggle);
  }

  function applyFilterAndTags(rows, st, hostData, allProjects) {
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var key = getConvKey(row);
      var proj = resolveRowProject(row, key, st, hostData, allProjects);

      var show = true;
      if (st.active === UNASSIGNED) show = !proj;
      else if (st.active !== ALL) show = (proj === st.active);

      if (show) row.removeAttribute('data-ag-zen-proj-hidden');
      else row.setAttribute('data-ag-zen-proj-hidden', '1');

      if (!row.getAttribute('data-ag-zen-ctx')) {
        row.setAttribute('data-ag-zen-ctx', '1');
        row.addEventListener('contextmenu', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          openAssignPopover(this, ev.clientX, ev.clientY);
        });
      }

      var tag = row.querySelector('.ag-zen-row-tag');
      if (proj) {
        if (!tag) {
          tag = document.createElement('span');
          tag.className = 'ag-zen-row-tag';
          tag.setAttribute('data-ag-zen-own', '1');
          row.appendChild(tag);
        }
        if (tag.textContent !== proj) tag.textContent = proj;
      } else if (tag) {
        tag.remove();
      }

      var btn = row.querySelector('.ag-zen-row-assign-btn');
      if (!btn) {
        btn = document.createElement('button');
        btn.className = 'ag-zen-row-assign-btn';
        btn.type = 'button';
        btn.setAttribute('data-ag-zen-own', '1');
        btn.title = '归类到项目';
        btn.textContent = '归类';
        btn.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          var r = ev.currentTarget.closest('[data-testid="conversation-row-sidebar"]');
          var rect = ev.currentTarget.getBoundingClientRect();
          if (r) openAssignPopover(r, rect.left, rect.bottom + 4);
        });
        row.appendChild(btn);
      }
    }
  }

  function syncAll() {
    try {
      ensureStyle();
      var listEl = document.querySelector('[data-testid="conversation-list-sidebar"]');
      if (!listEl || !listEl.parentElement) return;
      var rows = listEl.querySelectorAll('[data-testid="conversation-row-sidebar"]');
      var st = loadStore();
      var hostData = getHostCatalogData();
      var allProjects = getMergedProjects(st, hostData);
      renderPanel(listEl, rows, st, hostData, allProjects);
      applyFilterAndTags(rows, st, hostData, allProjects);
    } catch (e) {}
  }

  var syncTimer = 0;
  function scheduleSync() {
    if (syncTimer) return;
    syncTimer = setTimeout(function () {
      syncTimer = 0;
      syncAll();
    }, 120);
  }

  window.addEventListener('ag-zen-catalog-ready', scheduleSync);
  document.addEventListener('click', function (ev) {
    var pop = document.getElementById(POPOVER_ID);
    if (pop && !pop.contains(ev.target)) closePopover();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') closePopover();
  });

  var obs = new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var t = muts[i].target;
      if (t && t.closest && t.closest('[data-ag-zen-own="1"]')) continue;
      scheduleSync();
      break;
    }
  });
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true });
    syncAll();
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      obs.observe(document.body, { childList: true, subtree: true });
      syncAll();
    });
  }
})();
`;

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

  const zenCatalogCode = `catalogItems = items;\n        try {\n          const resolved = [];\n          const normP = (p) => String(p || '').replace(/\\\\/g, '/').replace(/\\/+$/, '').toLowerCase();\n          for (let i = 0; i < entries.length; i++) {\n            const [cid, s] = entries[i];\n            if (!cid || !s) continue;\n            const meta = s.trajectoryMetadata || s || {};\n            const pid = String(s.projectId || s.workspaceId || meta.projectId || meta.workspaceId || '').trim();\n            const wsArr = Array.isArray(meta.workspaces) ? meta.workspaces : [];\n            const ws0 = wsArr[0] || {};\n            const cands = [ws0.workspaceFolderAbsoluteUri, ws0.gitRootAbsoluteUri, ws0.absoluteUri, meta.workspaceFolderAbsoluteUri, meta.cwdUri, meta.workingDirectoryUri, s.workspaceFolderAbsoluteUri, s.workspacePath];\n            let fsP = '';\n            for (let k = 0; k < cands.length; k++) {\n              if (typeof cands[k] === 'string' && cands[k].trim()) { fsP = fileUriToFsPath(cands[k].trim()) || cands[k].trim(); if (fsP) break; }\n            }\n            let pName = pid && projectById.get(pid)?.name ? String(projectById.get(pid).name).trim() : '';\n            if (!pName && fsP) {\n              const nFs = normP(fsP);\n              for (let h = 0; h < hostProjects.length; h++) {\n                const hp = hostProjects[h];\n                const paths = Array.isArray(hp.paths) && hp.paths.length ? hp.paths : hp.path ? [hp.path] : [];\n                for (let m = 0; m < paths.length; m++) {\n                  const nHp = normP(paths[m]);\n                  if (nHp && (nFs === nHp || nFs.startsWith(nHp + '/'))) { pName = hp.name || ''; break; }\n                }\n                if (pName) break;\n              }\n              if (!pName) pName = fsP.split(/[\\\\/]/).filter(Boolean).pop() || '';\n            }\n            const title = String(s.annotations?.title || s.summary || s.title || '').slice(0, 140);\n            resolved.push({ id: String(cid), title, projectName: pName, fsPath: fsP });\n          }\n          W.__agZenHostCatalog = { projects: hostProjects, items, resolved, updatedAt: Date.now() };\n          W.dispatchEvent?.(new CustomEvent('ag-zen-catalog-ready'));\n        } catch {}\n        return { health: 'ready', items, codeWorkspacePaths: wsPaths, hostProjects };`;

  if (!out.includes('__agZenHostCatalog')) {
    out = replaceFirstRegex(
      out,
      /catalogItems = items;\s*return \{ health: 'ready', items, codeWorkspacePaths: wsPaths, hostProjects \};/,
      zenCatalogCode,
      'expose host projects catalog',
      conflicts
    );
  } else if (!out.includes('workspaceFolderAbsoluteUri')) {
    out = replaceFirstRegex(
      out,
      /catalogItems = items;\s*try \{ W\.__agZenHostCatalog = \{ projects: hostProjects, items, updatedAt: Date\.now\(\) \}; W\.dispatchEvent\?\.\(new CustomEvent\('ag-zen-catalog-ready'\)\); \} catch \{\}\s*return \{ health: 'ready', items, codeWorkspacePaths: wsPaths, hostProjects \};/,
      zenCatalogCode,
      'upgrade host projects catalog v21',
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
    else console.log(`All files already patched with ${PATCH_VERSION}.`);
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
          additionalContext: `[obsidian-prism-zen] 检测到 obsidian-prism 更新导致补丁冲突，已自动回滚冲突文件。请为用户重新适配：${conflicts.join(' | ')}`,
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
      console.log(`Patched ${PATCH_VERSION} successfully.`);
    }
  }
}

main();
