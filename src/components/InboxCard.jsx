import React, { useState, useEffect } from 'react';
import { Mail, ArrowLeft } from 'lucide-react';

const InboxCard = () => {
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);

  useEffect(() => {
    const fetchEmails = () => {
      fetch('/api/mail')
        .then(res => res.json())
        .then(data => {
          if (data.success && data.emails) {
            setEmails(data.emails);
          }
        })
        .catch(e => console.error("Could not load emails", e));
    };
    
    fetchEmails();
    const interval = setInterval(fetchEmails, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const formatDate = (isoString) => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 60) return `${diffMins}dk`;
      if (diffHours < 24) return `${diffHours}sa`;
      return `${diffDays}g`;
    } catch {
      return '';
    }
  };

  const unreadCount = emails.filter(e => !e.isRead).length;

  return (
    <div className="glass-panel h-full fade-in" style={{ animationDelay: '0.3s' }}>
      <div className="glass-content" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        
        {/* Email Content View */}
        {selectedEmail ? (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', animation: 'fadeIn 0.2s ease-out' }}>
            {/* Header: Back button */}
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
              <button 
                onClick={() => setSelectedEmail(null)}
                style={{
                  background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', fontWeight: 600,
                  padding: 0
                }}
              >
                <ArrowLeft size={12} /> Geri
              </button>
            </div>
            
            {/* Email Details */}
            <div style={{ overflowY: 'auto', flexGrow: 1, paddingRight: '4px' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '6px', color: '#fff', lineHeight: 1.3 }}>
                {selectedEmail.subject || '(Konu yok)'}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', opacity: 0.7 }}>
                <div style={{ fontSize: '10px', fontWeight: 600 }}>{selectedEmail.sender}</div>
                <div style={{ fontSize: '9px' }}>{new Date(selectedEmail.date).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })}</div>
              </div>
              
              {/* Body */}
              <div style={{ 
                fontSize: '11px', 
                lineHeight: 1.5, 
                opacity: 0.8, 
                whiteSpace: 'pre-wrap', 
                color: '#e2e8f0',
                background: 'rgba(0,0,0,0.1)',
                padding: '10px',
                borderRadius: '8px'
              }}>
                {selectedEmail.content || '(İçerik yok)'}
              </div>
            </div>
          </div>
        ) : (
          /* Inbox List View */
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexShrink: 0 }}>
              <div className="text-small opacity-50">05 // GELEN KUTUSU</div>
              {unreadCount > 0 && (
                <div className="badge badge-cyan">{unreadCount} Okunmamış</div>
              )}
            </div>

            <div style={{ overflowY: 'auto', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {emails.length > 0 ? emails.map((item, i) => (
                <div key={i} className="micro-card" onClick={() => setSelectedEmail(item)}
                     style={{ 
                       display: 'flex', gap: '10px', alignItems: 'center', cursor: 'pointer', flexShrink: 0, padding: '8px 10px',
                       background: !item.isRead ? 'rgba(34, 211, 238, 0.08)' : undefined,
                       border: !item.isRead ? '1px solid rgba(34, 211, 238, 0.15)' : undefined
                     }}>
                  <div style={{ 
                    width: '32px', height: '32px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    background: 'rgba(255,255,255,0.06)',
                    color: !item.isRead ? '#22d3ee' : 'rgba(255,255,255,0.4)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}>
                    <Mail size={13} />
                  </div>
                  <div style={{ minWidth: 0, flexGrow: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1px' }}>
                      <div style={{ fontSize: '12px', fontWeight: !item.isRead ? 800 : 600, color: !item.isRead ? '#fff' : 'rgba(255,255,255,0.8)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.sender}
                      </div>
                      <div style={{ fontSize: '8px', opacity: 0.4, fontWeight: 700, marginLeft: '8px', flexShrink: 0 }}>{formatDate(item.date)}</div>
                    </div>
                    <div style={{ fontSize: '10px', fontWeight: !item.isRead ? 600 : 400, opacity: !item.isRead ? 0.8 : 0.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.subject || '(Konu yok)'}
                    </div>
                  </div>
                  {!item.isRead && (
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22d3ee', boxShadow: '0 0 8px rgba(34,211,238,0.6)', flexShrink: 0 }} />
                  )}
                </div>
              )) : (
                <div style={{ padding: '20px', textAlign: 'center', opacity: 0.4, fontSize: '11px' }}>
                  E-posta yükleniyor veya boş...
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default InboxCard;
