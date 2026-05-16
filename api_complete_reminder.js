#!/usr/bin/env osascript -l JavaScript

function run(argv) {
  if (argv.length < 1) {
    return JSON.stringify({ error: "Missing title argument" });
  }

  var title = argv[0];
  var listName = argv.length > 1 ? argv[1] : null;

  var Reminders = Application("Reminders");
  var found = false;

  var lists = listName ? [Reminders.lists.byName(listName)] : Reminders.lists();
  
  for (var i = 0; i < lists.length; i++) {
    var list;
    try { list = lists[i]; } catch(e) { continue; }
    
    var rems;
    try {
      rems = list.reminders.whose({ name: title, completed: false })();
    } catch(e) {
      continue;
    }
    
    if (rems.length > 0) {
      rems[0].completed = true;
      found = true;
      break;
    }
  }

  if (found) {
    return JSON.stringify({ success: true, message: "Reminder completed" });
  } else {
    return JSON.stringify({ error: "Reminder not found or already completed" });
  }
}
