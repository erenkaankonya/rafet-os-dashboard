#!/usr/bin/env osascript -l JavaScript
function run() {
  var Reminders = Application("Reminders");
  var results = [];
  
  var lists = Reminders.lists();
  for (var i = 0; i < lists.length; i++) {
    var list = lists[i];
    var listName = list.name();
    
    // Only get incomplete reminders to speed up
    var rems;
    try {
      rems = list.reminders.whose({ completed: false })();
    } catch(e) {
      continue;
    }
    
    for (var j = 0; j < rems.length; j++) {
      var r = rems[j];
      
      var title = "";
      var dueDate = "";
      var notes = "";
      var priority = 0;
      
      try { title = r.name() || ""; } catch(e) {}
      try { 
        var dd = r.dueDate();
        if (dd) dueDate = dd.toISOString();
      } catch(e) {}
      try { notes = r.body() || ""; } catch(e) {}
      try { priority = r.priority(); } catch(e) {}
      
      results.push({
        title: title,
        completed: false,
        dueDate: dueDate,
        notes: notes,
        priority: priority,
        list: listName
      });
    }
  }
  
  return JSON.stringify({ reminders: results });
}
