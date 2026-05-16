#!/usr/bin/env python3
import subprocess
import json
import os
import sys

def sync_mail():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    jxa_path = os.path.join(script_dir, "sync_mail.js")
    output_path = os.path.join(script_dir, "public", "emails.json")

    try:
        result = subprocess.run(
            ['osascript', '-l', 'JavaScript', jxa_path],
            capture_output=True, text=True, timeout=45
        )
        if result.returncode == 0 and result.stdout.strip():
            data = json.loads(result.stdout.strip())
            
            with open(output_path, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            print(f"Successfully synced emails to {output_path}")
        else:
            print(f"JXA script failed. Error: {result.stderr}", file=sys.stderr)
    except Exception as e:
        print(f"Failed to sync mail: {e}", file=sys.stderr)

if __name__ == "__main__":
    sync_mail()
