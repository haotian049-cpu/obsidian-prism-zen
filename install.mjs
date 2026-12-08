import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGINS_ROOT = path.join(os.homedir(), '.gemini', 'config', 'plugins');
const TARGET_PRISM_DIR = path.join(PLUGINS_ROOT, 'obsidian-prism');
const TARGET_PLUGIN_DIR = path.join(PLUGINS_ROOT, 'obsidian-prism-zen');
const isUninstall = process.argv.includes('--uninstall');

function uninstall() {
  if (fs.existsSync(TARGET_PLUGIN_DIR)) {
    fs.rmSync(TARGET_PLUGIN_DIR, { recursive: true, force: true });
    console.log(`已移除伴生插件目录: ${TARGET_PLUGIN_DIR}`);
  } else {
    console.log('未检测到已安装的 obsidian-prism-zen 伴生插件。');
  }
  console.log('如需彻底还原 obsidian-prism 原版文件，可在 Antigravity 中重装或更新一次 obsidian-prism。');
}

function install() {
  if (!fs.existsSync(TARGET_PRISM_DIR)) {
    console.error(`未找到宿主插件目录: ${TARGET_PRISM_DIR}`);
    console.error('请先在 Antigravity 中安装 obsidian-prism 插件后再运行本脚本。');
    process.exitCode = 1;
    return;
  }

  fs.mkdirSync(TARGET_PLUGIN_DIR, { recursive: true });

  const srcJson = path.join(__dirname, 'plugin', 'plugin.json');
  const srcPatch = path.join(__dirname, 'plugin', 'apply-patch.mjs');
  const dstJson = path.join(TARGET_PLUGIN_DIR, 'plugin.json');
  const dstPatch = path.join(TARGET_PLUGIN_DIR, 'apply-patch.mjs');
  const dstHooks = path.join(TARGET_PLUGIN_DIR, 'hooks.json');

  fs.copyFileSync(srcJson, dstJson);
  fs.copyFileSync(srcPatch, dstPatch);

  const hooksCfg = {
    'obsidian-prism-zen': {
      SessionStart: [
        {
          type: 'command',
          command: `node "${dstPatch}" --hook`,
          timeout: 10,
        },
      ],
    },
  };
  fs.writeFileSync(dstHooks, `${JSON.stringify(hooksCfg, null, 2)}\n`, 'utf8');

  console.log('已安装 3 文件伴生插件到:', TARGET_PLUGIN_DIR);
  execFileSync(process.execPath, [dstPatch], { stdio: 'inherit' });
  console.log('\n全部完成！重启或切换 Antigravity 窗口焦点后，PrismDaemon 将自动热重载生效。');
}

if (isUninstall) uninstall();
else install();
