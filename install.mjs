import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGINS_ROOT = path.join(os.homedir(), '.gemini', 'config', 'plugins');
const TARGET_PRISM_DIR = path.join(PLUGINS_ROOT, 'obsidian-prism');
const TARGET_ZEN_DIR = path.join(PLUGINS_ROOT, 'obsidian-prism-zen');
const TARGET_POWERTOOLS_DIR = path.join(PLUGINS_ROOT, 'agy-powertools');
const TARGET_PET_DIR = path.join(PLUGINS_ROOT, 'gemini-pet');

const args = new Set(process.argv.slice(2));
const isUninstall = args.has('--uninstall');
const onlyZen = args.has('--only-zen');
const noPowertools = args.has('--no-powertools');
const noPet = args.has('--no-pet');
const isMacArm = process.platform === 'darwin' && process.arch === 'arm64';
const isWin = process.platform === 'win32';
const isPetSupported = isMacArm || isWin;

function uninstall() {
  let removed = 0;
  for (const dir of [TARGET_ZEN_DIR, TARGET_PET_DIR]) {
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
      console.log(`已移除: ${dir}`);
      removed++;
    }
  }
  if (!removed) console.log('未检测到可卸载的 obsidian-prism-zen 或 gemini-pet 目录。');
  console.log('上游 obsidian-prism 与 agy-powertools 已保留；如需彻底还原原版文件，在 Antigravity 中重装或更新一次 obsidian-prism 即可。');
}

function ensureUpstreamPrism() {
  if (fs.existsSync(TARGET_PRISM_DIR)) return true;
  console.log('→ 正在补装上游 obsidian-prism ...');
  try {
    fs.mkdirSync(PLUGINS_ROOT, { recursive: true });
    execFileSync('git', ['clone', '--depth', '1', 'https://github.com/RMvdesi/obsidian-prism.git', TARGET_PRISM_DIR], { stdio: 'inherit' });
    fs.rmSync(path.join(TARGET_PRISM_DIR, '.git'), { recursive: true, force: true });
    return true;
  } catch (err) {
    console.error(`自动安装上游 obsidian-prism 失败: ${err?.message || err}`);
    console.error('请先安装 git 或手动安装 obsidian-prism 后再运行本脚本。');
    return false;
  }
}

function ensurePowertools(tmpDir) {
  if (onlyZen || noPowertools) return;
  if (fs.existsSync(TARGET_POWERTOOLS_DIR)) {
    console.log('→ agy-powertools 已安装，跳过（保留你的现有配置与记录）。');
    return;
  }
  console.log('→ 正在按需补装 agy-powertools（实时遥测 / 会话分支 / 用量面板）...');
  const cloneDir = path.join(tmpDir, 'agy-powertools');
  try {
    execFileSync('git', ['clone', '--depth', '1', 'https://github.com/WhiteBr1ck/agy-powertools.git', cloneDir], { stdio: 'inherit' });
    const installer = path.join(cloneDir, 'scripts', 'install.mjs');
    if (fs.existsSync(installer)) {
      try {
        execFileSync(process.execPath, [installer], { stdio: 'inherit' });
        return;
      } catch {}
    }
    fs.rmSync(path.join(cloneDir, '.git'), { recursive: true, force: true });
    fs.cpSync(cloneDir, TARGET_POWERTOOLS_DIR, { recursive: true });
  } catch (err) {
    console.warn(`提示: agy-powertools 补装跳过 (${err?.message || err})，不影响 Zen 主插件使用。`);
  }
}

function detectPythonCmd() {
  const candidates = isWin
    ? [
        ['python', ['--version']],
        ['py', ['-3', '--version']],
        ['python3', ['--version']],
      ]
    : [['python3', ['--version']]];
  for (const [bin, probeArgs] of candidates) {
    try {
      execFileSync(bin, probeArgs, { stdio: 'ignore' });
      return bin === 'py' ? 'py -3' : bin;
    } catch {}
  }
  return isWin ? 'python' : 'python3';
}

function ensureGeminiPet() {
  if (onlyZen || noPet || !isPetSupported) return;
  if (fs.existsSync(TARGET_PET_DIR)) {
    console.log('→ gemini-pet 已安装，跳过（保留你的现有桌宠设置）。');
    return;
  }
  const srcPet = path.join(__dirname, 'extras', 'gemini-pet');
  if (!fs.existsSync(srcPet)) return;
  console.log('→ 正在按需补装 Gemini娘 桌面伙伴 ...');
  fs.cpSync(srcPet, TARGET_PET_DIR, { recursive: true });
  if (isWin) {
    const pyCmd = detectPythonCmd();
    const hooksPath = path.join(TARGET_PET_DIR, 'hooks.json');
    if (fs.existsSync(hooksPath)) {
      const hooksRaw = fs.readFileSync(hooksPath, 'utf8').replaceAll('python3 ./hooks/notify.py', `${pyCmd} ./hooks/notify.py`);
      fs.writeFileSync(hooksPath, hooksRaw, 'utf8');
    }
  }
}

function install() {
  console.log('=== 🔍 正在检测本地插件环境 ===');
  console.log(`  • obsidian-prism      : ${fs.existsSync(TARGET_PRISM_DIR) ? '已安装（保留现有配置）' : '未安装'}`);
  console.log(`  • obsidian-prism-zen  : ${fs.existsSync(TARGET_ZEN_DIR) ? '已安装（将增量更新）' : '未安装'}`);
  console.log(`  • agy-powertools      : ${fs.existsSync(TARGET_POWERTOOLS_DIR) ? '已安装（保留现有配置）' : '未安装'}`);
  console.log(`  • gemini-pet (macOS/Win) : ${isPetSupported ? (fs.existsSync(TARGET_PET_DIR) ? '已安装（保留现有设置）' : '未安装') : `当前平台 (${process.platform}/${process.arch}) 不适用，自动跳过`}\n`);

  if (!ensureUpstreamPrism()) {
    process.exitCode = 1;
    return;
  }

  console.log('→ 正在部署/更新 obsidian-prism-zen 伴生补丁包 ...');
  fs.mkdirSync(TARGET_ZEN_DIR, { recursive: true });
  const dstJson = path.join(TARGET_ZEN_DIR, 'plugin.json');
  const dstPatch = path.join(TARGET_ZEN_DIR, 'apply-patch.mjs');
  const dstHooks = path.join(TARGET_ZEN_DIR, 'hooks.json');
  fs.copyFileSync(path.join(__dirname, 'plugin', 'plugin.json'), dstJson);
  fs.copyFileSync(path.join(__dirname, 'plugin', 'apply-patch.mjs'), dstPatch);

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
  execFileSync(process.execPath, [dstPatch], { stdio: 'inherit' });

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zen-install-'));
  try {
    ensurePowertools(tmpDir);
    ensureGeminiPet();
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log('\n✅ 智能安装/补全全部完成！请完全退出并重启一次 Antigravity（macOS 按 Cmd+Q），所有视觉补丁、遥测与桌宠即可同步生效。');
}

if (isUninstall) uninstall();
else install();
