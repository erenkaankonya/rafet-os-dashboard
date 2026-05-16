#!/usr/bin/env python3
import subprocess
import json
import os
import sys

def sync_reminders():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    jxa_path = os.path.join(script_dir, "sync_reminders.js")
    output_path = os.path.join(script_dir, "public", "reminders.json")

    try:
        result = subprocess.run(
            ['osascript', '-l', 'JavaScript', jxa_path],
            capture_output=True, text=True, timeout=60
        )
        if result.returncode == 0 and result.stdout.strip():
            data = json.loads(result.stdout.strip())
            reminders = data.get("reminders", [])

            with open(output_path, 'w', encoding='utf-8') as f:
                json.dump(reminders, f, ensure_ascii=False, indent=2)
            print(f"Synced {len(reminders)} reminders to {output_path}")
        else:
            print(f"JXA error: {result.stderr}", file=sys.stderr)
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)

if __name__ == "__main__":
    sync_reminders()
