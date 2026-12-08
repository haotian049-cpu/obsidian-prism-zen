#!/usr/bin/env bash
set -euo pipefail

PLUGINS_ROOT="${HOME}/.gemini/config/plugins"
PRISM_DIR="${PLUGINS_ROOT}/obsidian-prism"
ZEN_DIR="${PLUGINS_ROOT}/obsidian-prism-zen"
RAW_BASE="https://raw.githubusercontent.com/haotian049-cpu/obsidian-prism-zen/main/plugin"

if [[ "${1:-}" == "--uninstall" ]]; then
  if [[ -d "${ZEN_DIR}" ]]; then
    rm -rf "${ZEN_DIR}"
    echo "已移除伴生插件目录: ${ZEN_DIR}"
  else
    echo "未检测到已安装的 obsidian-prism-zen 伴生插件。"
  fi
  echo "如需彻底还原 obsidian-prism 原版文件，可在 Antigravity 中重装或更新一次 obsidian-prism。"
  exit 0
fi

for cmd in node curl; do
  if ! command -v "${cmd}" >/dev/null 2>&1; then
    echo "错误: 未检测到 ${cmd}，请先安装后重试。" >&2
    exit 1
  fi
done

mkdir -p "${PLUGINS_ROOT}"

if [[ ! -d "${PRISM_DIR}" ]]; then
  echo "未检测到原版 obsidian-prism，正在自动补装上游插件..."
  if ! command -v git >/dev/null 2>&1; then
    echo "错误: 需要 git 来自动拉取上游 obsidian-prism，请先安装 git 或手动安装 obsidian-prism 后重试。" >&2
    exit 1
  fi
  git clone --depth 1 https://github.com/RMvdesi/obsidian-prism.git "${PRISM_DIR}"
  rm -rf "${PRISM_DIR}/.git"
  echo "已安装原版 obsidian-prism 到: ${PRISM_DIR}"
fi

mkdir -p "${ZEN_DIR}"
curl -fsSL "${RAW_BASE}/plugin.json" -o "${ZEN_DIR}/plugin.json"
curl -fsSL "${RAW_BASE}/apply-patch.mjs" -o "${ZEN_DIR}/apply-patch.mjs"

cat > "${ZEN_DIR}/hooks.json" <<EOF
{
  "obsidian-prism-zen": {
    "SessionStart": [
      {
        "type": "command",
        "command": "node \"${ZEN_DIR}/apply-patch.mjs\" --hook",
        "timeout": 10
      }
    ]
  }
}
EOF

echo "已安装 3 文件伴生插件到: ${ZEN_DIR}"
node "${ZEN_DIR}/apply-patch.mjs"
echo ""
echo "全部完成！请完全退出并重启一次 Antigravity（macOS 按 Cmd+Q），补丁与特效即可完整生效。"
