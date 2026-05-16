import React, { useState, useEffect, useRef } from 'react';
import { Bell, Clock, CheckCircle2, ListTodo, Plus, X } from 'lucide-react';

const RemindersCard = () => {
  const [reminders, setReminders] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  
  // Alarm state
  const [alarmActive, setAlarmActive] = useState(false);
  const [alarmMessage, setAlarmMessage] = useState('');
  const alertedIds = useRef(new Set()); // Keep track of which reminders we've alerted for
  const audioRef = useRef(null);

  const fetchReminders = async () => {
    try {
      // Use our new API endpoint instead of the static json file
      const response = await fetch('/api/reminders');
      if (response.ok) {
        const data = await response.json();
        const rems = data.reminders || [];
        setReminders(rems);
        checkAlarms(rems);
      }
    } catch (error) {
      console.error("Failed to load reminders API:", error);
    }
  };

  useEffect(() => {
    // Create an audio object for alarms
    // A simple base64 encoded beep sound
    const beepStr = "data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU" + "A".repeat(100); 
    // Wait, let's use a standard web audio API oscillator instead of a giant base64 string to be safe and clean.
    
    fetchReminders();
    // Check every 5 seconds for fast updates and alarm triggering
    const interval = setInterval(fetchReminders, 5000);
    return () => clearInterval(interval);
  }, []);

  const playAlarmSound = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.05);
      gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
      
      // Play a second beep
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(880, ctx.currentTime);
        osc2.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);
        gain2.gain.setValueAtTime(0, ctx.currentTime);
        gain2.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.05);
        gain2.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start();
        osc2.stop(ctx.currentTime + 0.5);
      }, 200);

    } catch(e) {
      console.log("Audio not allowed or not supported", e);
    }
  };

  const checkAlarms = (data) => {
    const now = new Date();
    let triggered = false;
    let message = '';
    
    data.forEach(r => {
      if (!r.completed && r.dueDate) {
        const dDate = new Date(r.dueDate);
        // If due date is in the past, and within the last 2 minutes, and not alerted yet
        const diffMs = now - dDate;
        
        // Let's trigger if it's due within 1 minute either side of now to be safe
        if (diffMs > -10000 && diffMs < 60000) {
          const uniqueId = r.title + r.dueDate;
          if (!alertedIds.current.has(uniqueId)) {
            alertedIds.current.add(uniqueId);
            triggered = true;
            message = r.title;
          }
        }
      }
    });

    if (triggered) {
      setAlarmMessage(message);
      setAlarmActive(true);
      playAlarmSound();
      
      // Auto-hide visual alarm after 10 seconds
      setTimeout(() => {
        setAlarmActive(false);
      }, 10000);
    }
  };

  const handleAdd = async () => {
    if (!newTitle.trim()) return;
    
    let dateTimeStr = '';
    if (newDate) {
      dateTimeStr = newDate;
      if (newTime) dateTimeStr += 'T' + newTime + ':00';
      else dateTimeStr += 'T09:00:00'; // default time if only date selected
    }

    // Optimistic UI update
    setReminders([...reminders, { title: newTitle, completed: false, list: 'Anımsatıcılar', dueDate: dateTimeStr ? new Date(dateTimeStr).toISOString() : '' }]);
    setShowAddForm(false);
    setNewTitle('');
    setNewDate('');
    setNewTime('');

    await fetch('/api/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newTitle,
        dueDate: dateTimeStr,
        list: 'Anımsatıcılar'
      })
    });
    fetchReminders();
  };

  const handleComplete = async (title, list) => {
    // Optimistic update
    setReminders(reminders.map(r => r.title === title ? { ...r, completed: true } : r));

    await fetch('/api/reminders', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, list })
    });
    fetchReminders();
  };

  const formatDueDate = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = date - now;
      const isPast = diffMs < 0;
      const absDiff = Math.abs(diffMs);
      const diffMins = Math.floor(absDiff / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffDays > 0) return isPast ? `${diffDays}g önce` : `${diffDays}g sonra`;
      if (diffHours > 0) return isPast ? `${diffHours}sa önce` : `${diffHours}sa sonra`;
      if (diffMins === 0) return 'Şimdi';
      return isPast ? `${diffMins}dk önce` : `${diffMins}dk sonra`;
    } catch {
      return '';
    }
  };

  const isOverdue = (isoString) => {
    if (!isoString) return false;
    return new Date(isoString) < new Date();
  };

  const activeReminders = reminders.filter(r => !r.completed);

  // Group by list
  const grouped = {};
  activeReminders.forEach(r => {
    const list = r.list || 'Diğer';
    if (!grouped[list]) grouped[list] = [];
    grouped[list].push(r);
  });

  return (
    <div className={`glass-panel h-full fade-in ${alarmActive ? 'alarm-pulse' : ''}`} style={{ 
      animationDelay: '0.5s',
      transition: 'all 0.3s',
      ...(alarmActive ? { border: '1px solid #ef4444', boxShadow: '0 0 20px rgba(239,68,68,0.5)' } : {})
    }}>
      {alarmActive && (
        <style>{`
          @keyframes alarmPulse {
            0%, 100% { box-shadow: 0 0 20px rgba(239,68,68,0.5); border-color: rgba(239,68,68,0.8); }
            50% { box-shadow: 0 0 40px rgba(239,68,68,0.8); border-color: #ef4444; }
          }
          .alarm-pulse {
            animation: alarmPulse 1s infinite !important;
          }
        `}</style>
      )}

      <div className="glass-content" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>
        
        {/* Alarm Overlay */}
        {alarmActive && (
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, 
            background: 'rgba(239,68,68,0.9)', color: 'white',
            padding: '8px', zIndex: 10, textAlign: 'center',
            fontSize: '11px', fontWeight: 800, letterSpacing: '0.05em',
            borderBottomLeftRadius: '16px', borderBottomRightRadius: '16px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <span>ZAMANI GELDİ: {alarmMessage}</span>
            <button onClick={() => setAlarmActive(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><X size={12} /></button>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexShrink: 0, marginTop: alarmActive ? '24px' : '0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Bell size={12} style={{ color: '#22d3ee' }} />
            <div className="text-small opacity-50">ANIMSATICILAR</div>
          </div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              style={{
                background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.3)',
                color: '#22d3ee', borderRadius: '50%', width: '20px', height: '20px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
              }}
            >
              <Plus size={12} />
            </button>
            <div className="badge badge-cyan">{activeReminders.length}</div>
          </div>
        </div>

        {/* Add Form */}
        {showAddForm && (
          <div style={{ 
            background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '10px', 
            marginBottom: '10px', border: '1px solid rgba(255,255,255,0.1)', flexShrink: 0
          }}>
            <input 
              placeholder="Yeni Anımsatıcı..." 
              value={newTitle} onChange={e => setNewTitle(e.target.value)}
              style={{ 
                width: '100%', background: 'rgba(255,255,255,0.05)', border: 'none', color: 'white',
                padding: '6px 8px', borderRadius: '6px', fontSize: '11px', marginBottom: '6px', outline: 'none'
              }}
            />
            <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
              <input 
                type="date" value={newDate} onChange={e => setNewDate(e.target.value)}
                style={{ 
                  flex: 1, background: 'rgba(255,255,255,0.05)', border: 'none', color: 'rgba(255,255,255,0.7)',
                  padding: '4px 6px', borderRadius: '6px', fontSize: '10px', outline: 'none'
                }}
              />
              <input 
                type="time" value={newTime} onChange={e => setNewTime(e.target.value)}
                style={{ 
                  width: '70px', background: 'rgba(255,255,255,0.05)', border: 'none', color: 'rgba(255,255,255,0.7)',
                  padding: '4px 6px', borderRadius: '6px', fontSize: '10px', outline: 'none'
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
              <button onClick={() => setShowAddForm(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', fontSize: '10px', cursor: 'pointer' }}>İptal</button>
              <button onClick={handleAdd} style={{ background: '#22d3ee', color: '#000', border: 'none', borderRadius: '4px', padding: '4px 10px', fontSize: '10px', fontWeight: 600, cursor: 'pointer' }}>Ekle</button>
            </div>
          </div>
        )}

        <div style={{ overflowY: 'auto', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {Object.keys(grouped).length > 0 ? Object.entries(grouped).map(([listName, items]) => (
            <div key={listName}>
              {/* Liste başlığı */}
              <div style={{ 
                display: 'flex', alignItems: 'center', gap: '4px',
                marginBottom: '4px', paddingLeft: '2px',
              }}>
                <ListTodo size={9} style={{ opacity: 0.3 }} />
                <span style={{ fontSize: '8px', fontWeight: 700, opacity: 0.3, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  {listName}
                </span>
              </div>
              {/* Anımsatıcılar */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {items.map((r, i) => {
                  const overdue = isOverdue(r.dueDate);
                  return (
                    <div key={i} className="micro-card"
                         style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', transition: 'all 0.2s' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
                        
                        {/* Complete Button */}
                        <button 
                          onClick={() => handleComplete(r.title, r.list)}
                          style={{ 
                            width: '22px', height: '22px', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                            background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
                            padding: 0
                          }}
                          onMouseEnter={e => { e.currentTarget.style.color = '#4ade80'; e.currentTarget.style.borderColor = '#4ade80'; }}
                          onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                        >
                          <CheckCircle2 size={12} />
                        </button>

                        <div style={{ minWidth: 0 }}>
                          <div style={{ 
                            fontSize: '11px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}>{r.title}</div>
                          {r.notes && (
                            <div style={{ fontSize: '9px', opacity: 0.35, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '1px' }}>
                              {r.notes}
                            </div>
                          )}
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1px', flexShrink: 0, marginLeft: '8px' }}>
                        {r.dueDate && (
                          <span style={{ 
                            fontSize: '8px', fontWeight: 700, 
                            color: overdue ? '#f87171' : 'rgba(34,211,238,0.7)',
                          }}>
                            {formatDueDate(r.dueDate)}
                          </span>
                        )}
                        {r.priority > 0 && (
                          <span style={{ fontSize: '7px', color: '#ff9500', fontWeight: 800 }}>
                            {'!'.repeat(Math.min(r.priority, 3))}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )) : (
            <div style={{ 
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              flexGrow: 1, opacity: 0.2, gap: '8px',
            }}>
              <Bell size={20} />
              <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Anımsatıcı Bulunamadı
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RemindersCard;
