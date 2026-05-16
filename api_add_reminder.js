#!/usr/bin/env osascript -l JavaScript

function run(argv) {
  if (argv.length < 1) {
    return JSON.stringify({ error: "Missing title argument" });
  }

  var title = argv[0];
  var dueDateStr = argv.length > 1 ? argv[1] : null;
  var listName = argv.length > 2 ? argv[2] : "Anımsatıcılar";

  var Reminders = Application("Reminders");
  
  // Find the list
  var targetList = null;
  try {
    targetList = Reminders.lists.byName(listName);
    // test if it exists
    targetList.name();
  } catch(e) {
    // fallback to default list if not found
    try {
      targetList = Reminders.defaultList();
    } catch(e2) {
      if (Reminders.lists().length > 0) {
        targetList = Reminders.lists()[0];
      }
    }
  }

  if (!targetList) {
    return JSON.stringify({ error: "No reminders list found" });
  }

  var props = { name: title };
  
  if (dueDateStr && dueDateStr.trim() !== "") {
    var d = new Date(dueDateStr);
    if (!isNaN(d.getTime())) {
      props.dueDate = d;
    }
  }

  var newReminder = Reminders.Reminder(props);
  targetList.reminders.push(newReminder);

  return JSON.stringify({ success: true, title: title });
}
