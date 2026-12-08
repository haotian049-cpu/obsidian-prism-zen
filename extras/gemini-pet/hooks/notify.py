#!/usr/bin/env python3
import json
import os
import subprocess
import sys
import tempfile
import time
import uuid

IS_WIN = sys.platform == "win32"
BASE_TMP = tempfile.gettempdir() if IS_WIN else "/tmp"
TASKS_PATH = os.path.join(BASE_TMP, "gemini-pet-tasks.json")
LS_INFO_PATH = os.path.join(BASE_TMP, "gemini-pet-ls.json")
APPROVALS_DIR = os.path.join(BASE_TMP, "gemini-pet-approvals")
WIN_PID_PATH = os.path.join(BASE_TMP, "gemini-pet-win.pid")

PAST_TOOL_LABELS = {
    "run_command": "已运行命令",
    "edit_file": "已修改文件",
    "write_file": "已写入文件",
    "read_file": "已阅读文件",
    "search_web": "已联网搜索",
    "invoke_subagent": "已调度子智能体",
    "send_message": "已发送消息",
}

SENSITIVE_CMD_PATTERNS = (
    "rm ",
    "sudo ",
    "git push",
    "git reset",
    "chmod ",
    "chown ",
    "pkill ",
    "kill ",
    "osascript",
    "curl ",
    "wget ",
)


def atomic_write_json(path: str, payload: dict, mode: int = 0o644) -> None:
    directory = os.path.dirname(path)
    os.makedirs(directory, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(prefix=".gp-", suffix=".json", dir=directory)
    try:
        if not IS_WIN:
            os.fchmod(fd, mode)
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False)
        os.replace(tmp_path, path)
    except Exception:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass


def save_ls_info_if_present() -> None:
    addr = os.environ.get("ANTIGRAVITY_LS_ADDRESS", "").strip()
    token = os.environ.get("ANTIGRAVITY_CSRF_TOKEN", "").strip()
    if addr and token:
        atomic_write_json(LS_INFO_PATH, {
            "address": addr,
            "csrfToken": token,
            "projectId": os.environ.get("ANTIGRAVITY_PROJECT_ID", ""),
            "updatedAt": time.time(),
        }, mode=0o600)


def is_pet_running() -> bool:
    if IS_WIN:
        try:
            if not os.path.exists(WIN_PID_PATH):
                return False
            with open(WIN_PID_PATH, "r", encoding="utf-8") as f:
                pid = f.read().strip()
            if not pid.isdigit():
                return False
            res = subprocess.run(
                ["tasklist", "/FI", f"PID eq {pid}", "/NH"],
                stdout=subprocess.PIPE,
                stderr=subprocess.DEVNULL,
                text=True,
                creationflags=0x08000000,
            )
            return pid in (res.stdout or "")
        except Exception:
            return False
    res = subprocess.run(["pgrep", "-x", "GeminiPet"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return res.returncode == 0


def ensure_pet_running() -> None:
    try:
        if is_pet_running():
            return
        plugin_root = os.environ.get("PLUGIN_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        if IS_WIN:
            ps1_path = os.path.join(plugin_root, "win", "GeminiPet.ps1")
            if os.path.exists(ps1_path):
                subprocess.Popen(
                    ["powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-STA", "-File", ps1_path],
                    creationflags=0x08000000,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
            return
        app_path = os.path.join(plugin_root, "app", "GeminiPet.app")
        if os.path.exists(app_path):
            subprocess.Popen(["open", "-g", app_path], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception:
        pass


def derive_title(data: dict) -> str:
    raw_input = str(data.get("lastUserInput") or "").strip().replace("\n", " ")
    if raw_input:
        return raw_input[:18] + ("…" if len(raw_input) > 18 else "")
    cwd = str(data.get("cwd") or "").strip()
    if cwd:
        base = os.path.basename(cwd.rstrip("/\\"))
        if base:
            return base[:18]
    return "Antigravity 任务"


def update_task(data: dict, state: str, status: str, approval_id: str = "", approval_detail: str = "") -> None:
    now = time.time()
    conv_id = str(data.get("conversationId") or "default")
    tasks_doc = {"tasks": {}}
    try:
        if os.path.exists(TASKS_PATH):
            with open(TASKS_PATH, "r", encoding="utf-8") as f:
                loaded = json.load(f)
                if isinstance(loaded, dict) and isinstance(loaded.get("tasks"), dict):
                    tasks_doc = loaded
    except Exception:
        tasks_doc = {"tasks": {}}

    tasks = tasks_doc["tasks"]
    # Prune tasks older than 10 minutes
    stale_keys = [k for k, v in tasks.items() if now - float(v.get("updatedAt", 0)) > 600]
    for k in stale_keys:
        tasks.pop(k, None)

    prev = tasks.get(conv_id, {})
    title = derive_title(data)
    if title == "Antigravity 任务" and prev.get("title"):
        title = prev["title"]

    tasks[conv_id] = {
        "id": conv_id,
        "title": title,
        "status": status,
        "state": state,
        "approvalId": approval_id,
        "approvalDetail": approval_detail,
        "transcriptPath": data.get("transcriptPath") or prev.get("transcriptPath", ""),
        "updatedAt": now,
    }
    atomic_write_json(TASKS_PATH, tasks_doc)


def handle_pre_tool_use(data: dict) -> dict:
    tool_call = data.get("toolCall") or {}
    tool_name = tool_call.get("name", "")
    args = tool_call.get("args") or {}

    if tool_name != "run_command":
        return {"decision": "allow"}

    cmd = str(args.get("CommandLine") or "").strip().replace("\n", " ")
    bypass = args.get("BypassSandbox") is True
    lower_cmd = cmd.lower()
    needs_approval = bypass or any(pat in lower_cmd for pat in SENSITIVE_CMD_PATTERNS)

    if not needs_approval:
        update_task(data, state="working", status="正在运行命令…")
        return {"decision": "allow"}

    if not is_pet_running():
        update_task(data, state="approval", status="需要审批命令", approval_detail=cmd[:48])
        return {"decision": "ask"}

    os.makedirs(APPROVALS_DIR, exist_ok=True)
    approval_id = uuid.uuid4().hex[:12]
    decision_file = os.path.join(APPROVALS_DIR, f"{approval_id}.json")
    short_cmd = cmd[:44] + ("…" if len(cmd) > 44 else "")
    update_task(data, state="approval", status="需要审批命令", approval_id=approval_id, approval_detail=short_cmd)

    deadline = time.time() + 110.0
    while time.time() < deadline:
        if os.path.exists(decision_file):
            try:
                with open(decision_file, "r", encoding="utf-8") as f:
                    dec = json.load(f)
                os.unlink(decision_file)
                if dec.get("decision") == "allow":
                    update_task(data, state="working", status="已允许，执行中…")
                    return {"decision": "allow"}
                else:
                    update_task(data, state="working", status="已拒绝命令")
                    return {"decision": "deny", "reason": "用户在桌宠状态栏拒绝了此操作"}
            except Exception:
                break
        time.sleep(0.15)

    update_task(data, state="working", status="等待桌面确认…")
    return {"decision": "ask"}


def main() -> None:
    out: dict = {}
    try:
        save_ls_info_if_present()
        raw = sys.stdin.read()
        if raw.strip():
            data = json.loads(raw)
            event = data.get("hookEventName", "")

            if event == "SessionStart":
                ensure_pet_running()
                update_task(data, state="idle", status="已就绪")
            elif event == "PreInvocation":
                update_task(data, state="working", status="正在思考…")
            elif event == "PreToolUse":
                out = handle_pre_tool_use(data)
            elif event == "PostToolUse":
                tool_name = (data.get("toolCall") or {}).get("name", "")
                status = PAST_TOOL_LABELS.get(tool_name, "正在整理结果…")
                update_task(data, state="working", status=status)
            elif event == "Stop":
                reason = data.get("terminationReason", "NO_TOOL_CALL")
                if reason == "USER_CANCELED":
                    status = "已取消"
                elif reason == "ERROR":
                    status = "执行出错"
                else:
                    status = "已完成"
                update_task(data, state="done", status=status)
    except Exception:
        if "PreToolUse" in locals().get("raw", ""):
            out = {"decision": "ask"}
    print(json.dumps(out, ensure_ascii=False))


if __name__ == "__main__":
    main()
