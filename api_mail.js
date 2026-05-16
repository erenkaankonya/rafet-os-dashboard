const Mail = Application('Mail');

function run() {
  try {
    const account = Mail.accounts.byName('Google');
    const inbox = account.mailboxes.byName('INBOX');
    const numMessages = Math.min(inbox.messages.length, 10); // Fetch top 10
    
    const results = [];
    for (let i = 0; i < numMessages; i++) {
      const msg = inbox.messages[i];
      let content = "";
      try {
        content = msg.content() || "";
      } catch (e) {
        content = "(İçerik okunamadı)";
      }
      
      results.push({
        id: i, // simple ID
        subject: msg.subject() || "(Konu yok)",
        sender: msg.sender() || "Bilinmiyor",
        date: msg.dateReceived() ? msg.dateReceived().toISOString() : new Date().toISOString(),
        isRead: msg.readStatus(),
        content: content
      });
    }
    
    return JSON.stringify({ success: true, emails: results });
  } catch (error) {
    return JSON.stringify({ success: false, error: error.toString() });
  }
}
