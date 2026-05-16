#!/usr/bin/env osascript -l JavaScript
function run() {
  var Mail = Application("Mail");
  var targetEmail = "rafetozturk2004@gmail.com";
  
  var targetAccount = null;
  var accounts = Mail.accounts();
  for (var i = 0; i < accounts.length; i++) {
    var addrs = accounts[i].emailAddresses();
    if (addrs.includes(targetEmail)) {
      targetAccount = accounts[i];
      break;
    }
  }
  
  if (!targetAccount) {
    return JSON.stringify({ error: "Account not found" });
  }
  
  var inbox = targetAccount.mailboxes.byName("INBOX");
  var messages = inbox.messages;
  
  // Get latest 15 messages to avoid loading too long
  var limit = Math.min(15, messages.length);
  var results = [];
  
  for (var j = 0; j < limit; j++) {
    var msg = messages[j];
    var sender = "";
    var subject = "";
    var content = "";
    var dateSent = "";
    
    try { sender = msg.sender() || ""; } catch(e) {}
    try { subject = msg.subject() || ""; } catch(e) {}
    try { 
      // getting the full content might be large, just get first 1000 chars
      content = msg.content() || ""; 
      if (content.length > 2000) content = content.substring(0, 2000) + "...";
    } catch(e) {}
    try { 
      var d = msg.dateSent(); 
      dateSent = d ? d.toISOString() : new Date().toISOString();
    } catch(e) {}
    
    // clean up sender format "Name <email>" -> "Name"
    var senderName = sender;
    var match = sender.match(/^([^<]+)</);
    if (match && match[1]) {
      senderName = match[1].trim();
      if (senderName.startsWith('"') && senderName.endsWith('"')) {
        senderName = senderName.substring(1, senderName.length - 1);
      }
    }
    
    results.push({
      id: j,
      sender: senderName,
      fullSender: sender,
      subject: subject,
      content: content,
      date: dateSent,
      isRead: msg.readStatus()
    });
  }
  
  return JSON.stringify({ emails: results });
}
