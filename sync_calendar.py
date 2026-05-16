#!/usr/bin/env python3
"""
macOS Calendar sync script using JXA (JavaScript for Automation).
Reads events from macOS Calendar app and writes to public/calendar_events.json
"""
import subprocess
import json
import sys
import os
from datetime import datetime

def sync_calendar():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    jxa_path = os.path.join(script_dir, "sync_calendar.js")
    output_path = os.path.join(script_dir, "public", "calendar_events.json")
    notes_path = os.path.join(script_dir, "public", "calendar_notes.json")

    # Run JXA script
    try:
        result = subprocess.run(
            ['osascript', '-l', 'JavaScript', jxa_path],
            capture_output=True, text=True, timeout=30
        )
        if result.returncode == 0 and result.stdout.strip():
            data = json.loads(result.stdout.strip())
            events = data.get("events", [])
        else:
            print(f"JXA error: {result.stderr}", file=sys.stderr)
            events = []
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        events = []

    # Load user notes
    notes = {}
    if os.path.exists(notes_path):
        try:
            with open(notes_path, 'r') as f:
                notes = json.load(f)
        except:
            pass

    output = {
        "events": events,
        "notes": notes,
        "synced_at": datetime.now().isoformat()
    }

    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    print(f"Synced {len(events)} events to {output_path}")

if __name__ == "__main__":
    sync_calendar()
