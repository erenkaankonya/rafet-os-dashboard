import React, { useState, useEffect, useCallback } from 'react';

const MONTHS_TR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];
const DAYS_TR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

const CalendarCard = () => {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [notes, setNotes] = useState({});
  const [events, setEvents] = useState([]);
  const [noteInput, setNoteInput] = useState('');
  const [timeInput, setTimeInput] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [view, setView] = useState('calendar'); // 'calendar' | 'yearPicker'

  // Load calendar events and notes
  useEffect(() => {
    fetch('/calendar_events.json')
      .then(r => r.json())
      .then(data => {
        if (data.events) setEvents(data.events);
        if (data.notes) setNotes(data.notes);
      })
      .catch(() => {});

    fetch('/calendar_notes.json')
      .then(r => r.json())
      .then(data => setNotes(prev => ({ ...prev, ...data })))
      .catch(() => {});
  }, []);

  const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;

  // Calendar math
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const startOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1; // Monday-based

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
    setSelectedDay(1);
  };

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
    setSelectedDay(1);
  };

  const goToday = () => {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
    setSelectedDay(today.getDate());
  };

  const isToday = (d) =>
    d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const hasNote = (d) => {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    return notes[key] && notes[key].length > 0;
  };

  const hasEvent = (d) => {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    return events.some(e => e.date === key);
  };

  const dayEvents = events.filter(e => e.date === dateKey);
  const dayNotes = notes[dateKey] || [];

  const saveNote = useCallback(() => {
    if (!noteInput.trim()) return;
    const updated = { ...notes };
    if (!updated[dateKey]) updated[dateKey] = [];
    updated[dateKey].push({
      text: noteInput.trim(),
      time: timeInput || new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    });
    setNotes(updated);
    setNoteInput('');
    setTimeInput('');
    setShowNoteInput(false);

    // Save to file
    fetch('/calendar_notes.json', { method: 'PUT', body: JSON.stringify(updated) }).catch(() => {});
    // Also save via localStorage as backup
    localStorage.setItem('calendar_notes', JSON.stringify(updated));
  }, [noteInput, notes, dateKey]);

  const deleteNote = (idx) => {
    const updated = { ...notes };
    updated[dateKey].splice(idx, 1);
    if (updated[dateKey].length === 0) delete updated[dateKey];
    setNotes(updated);
    localStorage.setItem('calendar_notes', JSON.stringify(updated));
  };

  // Load notes from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('calendar_notes');
    if (saved) {
      try { setNotes(prev => ({ ...prev, ...JSON.parse(saved) })); }
      catch {}
    }
  }, []);

  // Year picker grid
  const yearRange = [];
  const baseYear = Math.floor(year / 12) * 12;
  for (let i = 0; i < 12; i++) yearRange.push(baseYear + i);

  const btnStyle = {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'white', borderRadius: '8px',
    cursor: 'pointer', fontSize: '10px', fontWeight: 700,
    padding: '3px 8px', transition: 'all 0.2s',
  };

  return (
    <div style={{
      background: 'rgba(255,255,255,0.06)',
      backdropFilter: 'blur(48px) saturate(180%)',
      WebkitBackdropFilter: 'blur(48px) saturate(180%)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '28px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.12)',
      padding: '16px',
      height: '100%',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Başlık */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '8px', flexShrink: 0,
      }}>
        <div style={{
          fontSize: '0.65rem', fontWeight: 600,
          color: 'rgba(255,255,255,0.5)',
          textTransform: 'uppercase', letterSpacing: '0.12em',
        }}>
          04 // TAKVİM
        </div>
        <button onClick={goToday} style={{
          ...btnStyle,
          fontSize: '8px', padding: '2px 6px',
          color: '#22d3ee', borderColor: 'rgba(34,211,238,0.3)',
        }}>
          BUGÜN
        </button>
      </div>

      {/* Ay/Yıl navigasyonu */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '8px', flexShrink: 0,
      }}>
        <button onClick={prevMonth} style={btnStyle}>◀</button>
        <button onClick={() => setView(view === 'yearPicker' ? 'calendar' : 'yearPicker')} style={{
          ...btnStyle, background: 'transparent', border: 'none',
          fontSize: '11px', letterSpacing: '0.05em',
        }}>
          {MONTHS_TR[month].toUpperCase()} {year}
        </button>
        <button onClick={nextMonth} style={btnStyle}>▶</button>
      </div>

      {view === 'yearPicker' ? (
        /* ──── YIL SEÇİCİ ──── */
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px', overflow: 'hidden' }}>
          {/* Yıl navigasyonu */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button onClick={() => setYear(y => y - 12)} style={btnStyle}>◀</button>
            <span style={{ fontSize: '10px', fontWeight: 700, opacity: 0.5 }}>{baseYear}–{baseYear + 11}</span>
            <button onClick={() => setYear(y => y + 12)} style={btnStyle}>▶</button>
          </div>
          {/* Yıllar grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
            {yearRange.map(y => (
              <button key={y} onClick={() => { setYear(y); setView('calendar'); }} style={{
                ...btnStyle, padding: '6px',
                ...(y === year ? { background: 'white', color: '#0a0f1e', borderColor: 'white' } : {}),
                ...(y === today.getFullYear() ? { borderColor: '#22d3ee' } : {}),
              }}>
                {y}
              </button>
            ))}
          </div>
          {/* Aylar grid */}
          <div style={{ fontSize: '8px', fontWeight: 700, opacity: 0.4, marginTop: '4px', textTransform: 'uppercase' }}>Ay seç</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '3px' }}>
            {MONTHS_TR.map((m, i) => (
              <button key={m} onClick={() => { setMonth(i); setView('calendar'); }} style={{
                ...btnStyle, padding: '4px 2px', fontSize: '8px',
                ...(i === month ? { background: 'white', color: '#0a0f1e', borderColor: 'white' } : {}),
                ...(i === today.getMonth() && year === today.getFullYear() ? { borderColor: '#22d3ee' } : {}),
              }}>
                {m.substring(0, 3).toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* ──── TAKVİM GÖRÜNÜMÜ ──── */
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Gün başlıkları */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1px',
            marginBottom: '4px', flexShrink: 0,
          }}>
            {DAYS_TR.map(d => (
              <div key={d} style={{
                textAlign: 'center', fontSize: '7px', fontWeight: 700,
                opacity: 0.3, letterSpacing: '0.05em',
              }}>{d}</div>
            ))}
          </div>

          {/* Gün hücreleri */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '2px', flexShrink: 0,
          }}>
            {/* Boş hücreler */}
            {Array.from({ length: startOffset }).map((_, i) => (
              <div key={`e-${i}`} />
            ))}
            {/* Günler */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const d = i + 1;
              const sel = d === selectedDay;
              const tod = isToday(d);
              const hn = hasNote(d);
              const he = hasEvent(d);
              return (
                <button key={d} onClick={() => setSelectedDay(d)} onDoubleClick={() => { setSelectedDay(d); setShowNoteInput(true); }} style={{
                  background: sel ? 'white' : tod ? 'rgba(34,211,238,0.15)' : 'transparent',
                  color: sel ? '#0a0f1e' : 'white',
                  border: tod && !sel ? '1px solid rgba(34,211,238,0.4)' : '1px solid transparent',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '10px',
                  fontWeight: sel || tod ? 800 : 500,
                  padding: '4px 0',
                  position: 'relative',
                  transition: 'all 0.15s',
                  boxShadow: sel ? '0 2px 8px rgba(255,255,255,0.2)' : 'none',
                }}>
                  {d}
                  {/* Not/etkinlik göstergesi */}
                  {(hn || he) && (
                    <div style={{
                      position: 'absolute', bottom: '1px', left: '50%', transform: 'translateX(-50%)',
                      display: 'flex', gap: '2px',
                    }}>
                      {he && <div style={{ width: '3px', height: '3px', borderRadius: '50%', background: sel ? '#0a0f1e' : '#ff9500' }} />}
                      {hn && <div style={{ width: '3px', height: '3px', borderRadius: '50%', background: sel ? '#0a0f1e' : '#22c55e' }} />}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Seçili gün detayları */}
          <div style={{
            flex: 1, marginTop: '6px', overflowY: 'auto',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            paddingTop: '6px', minHeight: 0,
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginBottom: '4px',
            }}>
              <span style={{ fontSize: '9px', fontWeight: 700, opacity: 0.4 }}>
                {selectedDay} {MONTHS_TR[month]} {year}
              </span>
              <button onClick={() => setShowNoteInput(!showNoteInput)} style={{
                ...btnStyle, fontSize: '8px', padding: '2px 6px',
                color: '#22c55e', borderColor: 'rgba(34,197,94,0.3)',
              }}>
                + NOT
              </button>
            </div>

            {/* Not ekleme */}
            {showNoteInput && (
              <div style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}>
                <input
                  type="time"
                  value={timeInput}
                  onChange={e => setTimeInput(e.target.value)}
                  style={{
                    width: '60px', background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(34,197,94,0.3)',
                    borderRadius: '8px', padding: '5px',
                    color: 'white', fontSize: '10px', outline: 'none',
                    fontFamily: 'Inter, sans-serif',
                  }}
                />
                <input
                  value={noteInput}
                  onChange={e => setNoteInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && saveNote()}
                  placeholder="Not yazın..."
                  autoFocus
                  style={{
                    flex: 1, background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(34,197,94,0.3)',
                    borderRadius: '8px', padding: '5px 8px',
                    color: 'white', fontSize: '10px', outline: 'none',
                    fontFamily: 'Inter, sans-serif',
                  }}
                />
                <button onClick={saveNote} style={{
                  ...btnStyle, color: '#22c55e', borderColor: 'rgba(34,197,94,0.4)',
                }}>
                  ✓
                </button>
              </div>
            )}

            {/* Etkinlikler ve notlar */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {dayEvents.map((evt, i) => (
                <div key={`e-${i}`} style={{
                  display: 'flex', gap: '6px', alignItems: 'center',
                  padding: '4px 6px', borderRadius: '8px',
                  background: 'rgba(255,149,0,0.08)', border: '1px solid rgba(255,149,0,0.15)',
                }}>
                  <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#ff9500', flexShrink: 0 }} />
                  <div style={{ fontSize: '9px', fontWeight: 600, opacity: 0.7, flexShrink: 0 }}>
                    {evt.start?.split('T')[1] || ''}
                  </div>
                  <div style={{ fontSize: '9px', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {evt.title}
                  </div>
                </div>
              ))}
              {dayNotes.map((note, i) => (
                <div key={`n-${i}`} style={{
                  display: 'flex', gap: '6px', alignItems: 'center',
                  padding: '4px 6px', borderRadius: '8px',
                  background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.15)',
                }}>
                  <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#22c55e', flexShrink: 0 }} />
                  <div style={{ fontSize: '9px', fontWeight: 600, opacity: 0.7, flexShrink: 0 }}>
                    {note.time}
                  </div>
                  <div style={{ fontSize: '9px', fontWeight: 700, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {note.text}
                  </div>
                  <button onClick={() => deleteNote(i)} style={{
                    background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)',
                    cursor: 'pointer', fontSize: '10px', padding: '0 2px',
                  }}>✕</button>
                </div>
              ))}
              {dayEvents.length === 0 && dayNotes.length === 0 && !showNoteInput && (
                <div style={{ fontSize: '9px', opacity: 0.2, textAlign: 'center', padding: '8px' }}>
                  Etkinlik veya not yok
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarCard;
