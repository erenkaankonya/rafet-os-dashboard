import React from 'react';

const ProfileCard = () => {

  return (
    <div className="glass-panel h-full fade-in">
      <div className="glass-content" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <div className="text-small opacity-50">01 // OPERATÖR</div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px', flexShrink: 0 }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{ 
              width: '112px', height: '112px', borderRadius: '20px', overflow: 'hidden', 
              border: '2px solid rgba(255,255,255,0.25)',
              boxShadow: '0 4px 16px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05)'
            }}>
              <img 
                src="/profile.jpg" 
                alt="Rafet Öztürk" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  e.target.src = "https://api.dicebear.com/7.x/avataaars/svg?seed=Rafet&backgroundColor=f0f0f5";
                }}
              />
            </div>
            <div style={{ 
              position: 'absolute', bottom: '-2px', right: '-2px', width: '14px', height: '14px', 
              borderRadius: '50%', background: '#22c55e', border: '2px solid #0a0f1e',
              boxShadow: '0 0 8px rgba(34,197,94,0.6)'
            }} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 'clamp(0.95rem, 1.4vw, 1.2rem)', fontWeight: 700, letterSpacing: '-0.02em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Rafet Öztürk
            </div>
            <div style={{ fontSize: '9px', fontWeight: 700, color: '#4ade80', textTransform: 'uppercase', letterSpacing: '0.12em', marginTop: '3px' }}>
              ● Çevrimiçi
            </div>
          </div>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: 'auto', flexShrink: 0 }}>
          <div className="micro-card">
            <div style={{ fontSize: '8px', fontWeight: 700, opacity: 0.3, textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '0.1em' }}>Odak</div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: '#22d3ee' }}>DERİN ÇALIŞMA</div>
          </div>
          <div className="micro-card">
            <div style={{ fontSize: '8px', fontWeight: 700, opacity: 0.3, textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '0.1em' }}>Durum</div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: '#f87171' }}>RAHATSIZ ETMEYİN</div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProfileCard;
