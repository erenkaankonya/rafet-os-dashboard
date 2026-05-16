#!/usr/bin/env osascript -l JavaScript
// JXA (JavaScript for Automation) - macOS Calendar sync
// Türkçe locale sorunlarını aşmak için JXA kullanıyoruz

function run() {
  var app = Application("Calendar");
  var now = new Date();
  var startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var endDate = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000);
  
  var results = [];
  
  var calendars = app.calendars();
  for (var i = 0; i < calendars.length; i++) {
    var cal = calendars[i];
    var calName = cal.name();
    
    try {
      var events = cal.events.whose({
        startDate: { _greaterThan: startDate },
        startDate: { _lessThan: endDate }
      })();
      
      for (var j = 0; j < events.length; j++) {
        var evt = events[j];
        var evtStart = evt.startDate();
        var evtEnd = evt.endDate();
        
        var y = evtStart.getFullYear();
        var m = String(evtStart.getMonth() + 1).padStart(2, '0');
        var d = String(evtStart.getDate()).padStart(2, '0');
        var h = String(evtStart.getHours()).padStart(2, '0');
        var min = String(evtStart.getMinutes()).padStart(2, '0');
        
        var ey = evtEnd.getFullYear();
        var em = String(evtEnd.getMonth() + 1).padStart(2, '0');
        var ed = String(evtEnd.getDate()).padStart(2, '0');
        var eh = String(evtEnd.getHours()).padStart(2, '0');
        var emin = String(evtEnd.getMinutes()).padStart(2, '0');
        
        var desc = "";
        try { desc = evt.description() || ""; } catch(e) {}
        var loc = "";
        try { loc = evt.location() || ""; } catch(e) {}
        
        results.push({
          title: evt.summary(),
          start: y + "-" + m + "-" + d + "T" + h + ":" + min,
          end: ey + "-" + em + "-" + ed + "T" + eh + ":" + emin,
          date: y + "-" + m + "-" + d,
          calendar: calName,
          location: loc,
          description: desc
        });
      }
    } catch(e) {
      // skip calendars with errors
    }
  }
  
  return JSON.stringify({ events: results });
}
