#!/usr/bin/env bash
set -euo pipefail

PLUGINS_ROOT="${HOME}/.gemini/config/plugins"
PRISM_DIR="${PLUGINS_ROOT}/obsidian-prism"
ZEN_DIR="${PLUGINS_ROOT}/obsidian-prism-zen"
POWERTOOLS_DIR="${PLUGINS_ROOT}/agy-powertools"
PET_DIR="${PLUGINS_ROOT}/gemini-pet"
ZEN_REPO_URL="https://github.com/haotian049-cpu/obsidian-prism-zen.git"
RAW_BASE="https://raw.githubusercontent.com/haotian049-cpu/obsidian-prism-zen/main/plugin"

ONLY_ZEN=0
NO_POWERTOOLS=0
NO_PET=0
DO_UNINSTALL=0

for arg in "$@"; do
  case "${arg}" in
    --only-zen) ONLY_ZEN=1 ;;
    --no-powertools) NO_POWERTOOLS=1 ;;
    --no-pet) NO_PET=1 ;;
    --uninstall) DO_UNINSTALL=1 ;;
    -h|--help)
      cat <<EOF
Obsidian Prism Zen 智能一键安装器
用法:
  install.sh [选项]
选项:
  --only-zen       仅安装/更新 obsidian-prism-zen 补丁包（自动补装缺失的 obsidian-prism）
  --no-powertools  跳过安装 agy-powertools 实时遥测插件
  --no-pet         跳过安装 Gemini娘 桌面伙伴
  --uninstall      卸载 obsidian-prism-zen 与 gemini-pet（保留上游插件及个人配置）
EOF
      exit 0
      ;;
    *)
      echo "未知参数: ${arg}" >&2
      exit 1
      ;;
  esac
done

if [[ "${DO_UNINSTALL}" -eq 1 ]]; then
  for d in "${ZEN_DIR}" "${PET_DIR}"; do
    if [[ -d "${d}" ]]; then
      rm -rf "${d}"
      echo "已移除: ${d}"
    fi
  done
  echo "卸载完成（上游 obsidian-prism 与 agy-powertools 已保留；如需彻底还原原版文件，重装或更新一次 obsidian-prism 即可）。"
  exit 0
fi

for cmd in node curl; do
  if ! command -v "${cmd}" >/dev/null 2>&1; then
    echo "错误: 未检测到 ${cmd}，请先安装后重试。" >&2
    exit 1
  fi
done

OS_NAME="$(uname -s)"
ARCH_NAME="$(uname -m)"
IS_MAC_ARM=0
if [[ "${OS_NAME}" == "Darwin" && "${ARCH_NAME}" == "arm64" ]]; then
  IS_MAC_ARM=1
fi

echo "=== 🔍 正在检测本地插件环境 ==="
status_label() {
  if [[ -d "$1" ]]; then
    echo "已安装（保留现有配置）"
  else
    echo "未安装"
  fi
}
printf "  • obsidian-prism      : %s\n" "$(status_label "${PRISM_DIR}")"
printf "  • obsidian-prism-zen  : %s\n" "$(status_label "${ZEN_DIR}")"
printf "  • agy-powertools      : %s\n" "$(status_label "${POWERTOOLS_DIR}")"
if [[ "${IS_MAC_ARM}" -eq 1 ]]; then
  printf "  • gemini-pet (macOS)  : %s\n" "$(status_label "${PET_DIR}")"
else
  printf "  • gemini-pet (macOS)  : 当前平台 (${OS_NAME}/${ARCH_NAME}) 不适用，自动跳过\n"
fi
echo ""

mkdir -p "${PLUGINS_ROOT}"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

require_git() {
  if ! command -v git >/dev/null 2>&1; then
    echo "错误: 需要 git 来拉取缺失组件，请先安装 git 后重试。" >&2
    exit 1
  fi
}

# 1. obsidian-prism（缺失时自动补装，已存在则绝不覆盖）
if [[ ! -d "${PRISM_DIR}" ]]; then
  require_git
  echo "→ 正在补装上游 obsidian-prism ..."
  git clone --depth 1 https://github.com/RMvdesi/obsidian-prism.git "${PRISM_DIR}"
  rm -rf "${PRISM_DIR}/.git"
fi

# 2. obsidian-prism-zen（始终以增量补丁包形式安装/升级并生成本机 hooks.json）
echo "→ 正在部署/更新 obsidian-prism-zen 伴生补丁包 ..."
mkdir -p "${ZEN_DIR}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" 2>/dev/null && pwd || true)"
if [[ -f "${SCRIPT_DIR}/plugin/plugin.json" && -f "${SCRIPT_DIR}/plugin/apply-patch.mjs" ]]; then
  cp "${SCRIPT_DIR}/plugin/plugin.json" "${ZEN_DIR}/plugin.json"
  cp "${SCRIPT_DIR}/plugin/apply-patch.mjs" "${ZEN_DIR}/apply-patch.mjs"
else
  curl -fsSL "${RAW_BASE}/plugin.json" -o "${ZEN_DIR}/plugin.json"
  curl -fsSL "${RAW_BASE}/apply-patch.mjs" -o "${ZEN_DIR}/apply-patch.mjs"
fi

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

node "${ZEN_DIR}/apply-patch.mjs"

# 3. agy-powertools（仅在缺失且未禁用时按需补全）
if [[ "${ONLY_ZEN}" -eq 0 && "${NO_POWERTOOLS}" -eq 0 ]]; then
  if [[ -d "${POWERTOOLS_DIR}" ]]; then
    echo "→ agy-powertools 已安装，跳过（保留你的现有配置与记录）。"
  else
    require_git
    echo "→ 正在按需补装 agy-powertools（实时遥测 / 会话分支 / 用量面板）..."
    PT_CLONE="${TMP_DIR}/agy-powertools"
    git clone --depth 1 https://github.com/WhiteBr1ck/agy-powertools.git "${PT_CLONE}"
    if [[ -f "${PT_CLONE}/scripts/install.mjs" ]]; then
      node "${PT_CLONE}/scripts/install.mjs" || {
        rm -rf "${PT_CLONE}/.git"
        cp -R "${PT_CLONE}" "${POWERTOOLS_DIR}"
      }
    else
      rm -rf "${PT_CLONE}/.git"
      cp -R "${PT_CLONE}" "${POWERTOOLS_DIR}"
    fi
  fi
fi

# 4. gemini-pet（macOS Apple Silicon 仅在缺失且未禁用时按需补全）
if [[ "${ONLY_ZEN}" -eq 0 && "${NO_PET}" -eq 0 && "${IS_MAC_ARM}" -eq 1 ]]; then
  if [[ -d "${PET_DIR}" ]]; then
    echo "→ gemini-pet 已安装，跳过（保留你的现有桌宠设置）。"
  else
    echo "→ 正在按需补装 Gemini娘 桌面伙伴 ..."
    if [[ -d "${SCRIPT_DIR}/extras/gemini-pet" ]]; then
      cp -R "${SCRIPT_DIR}/extras/gemini-pet" "${PET_DIR}"
    else
      require_git
      ZEN_CLONE="${TMP_DIR}/zen-repo"
      git clone --depth 1 "${ZEN_REPO_URL}" "${ZEN_CLONE}"
      cp -R "${ZEN_CLONE}/extras/gemini-pet" "${PET_DIR}"
    fi
  fi
fi

echo ""
echo "✅ 智能安装/补全全部完成！"
echo "   • 请完全退出并重启一次 Antigravity（macOS 按 Cmd+Q），所有视觉补丁、遥测与桌宠即可同步生效。"
