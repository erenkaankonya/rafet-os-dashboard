import React, { useState, useEffect } from 'react';
import { MapPin, Cloud, Battery, Wifi } from 'lucide-react';

const TopBar = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('tr-TR', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: false 
    });
  };

  return (
    <div style={{ 
      width: '100%', padding: '0 4px', display: 'flex', justifyContent: 'space-between', 
      alignItems: 'center', color: 'rgba(255,255,255,0.5)', userSelect: 'none',
    }}>
      {/* Left side - branding */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ 
            width: '32px', height: '32px', borderRadius: '10px', 
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ 
              width: '12px', height: '12px', background: '#22d3ee', borderRadius: '3px', 
              transform: 'rotate(45deg)', boxShadow: '0 0 10px rgba(34,211,238,0.5)',
            }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
            <span style={{ fontWeight: 800, letterSpacing: '0.15em', color: 'white', fontSize: '12px' }}>RAFET OS</span>
            <span style={{ fontSize: '9px', fontWeight: 700, opacity: 0.2 }}>// V2.7</span>
          </div>
        </div>
        <div style={{ 
          display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', 
          borderRadius: '999px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)',
        }}>
          <MapPin size={10} style={{ color: '#22d3ee' }} />
          <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em' }}>İSTANBUL, TR</span>
        </div>
      </div>

      {/* Right side - system info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Cloud size={12} style={{ color: '#22d3ee' }} />
          <span style={{ fontSize: '10px', fontWeight: 700 }}>22°C</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', borderLeft: '1px solid rgba(255,255,255,0.06)', paddingLeft: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Battery size={12} style={{ color: '#4ade80' }} />
            <span style={{ fontSize: '10px', fontWeight: 700 }}>%94</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Wifi size={12} style={{ color: '#22d3ee' }} />
            <span style={{ fontSize: '10px', fontWeight: 700 }}>15MB/s</span>
          </div>
          <div style={{ fontSize: '13px', fontFamily: 'monospace', fontWeight: 800, color: 'white', marginLeft: '8px', fontVariantNumeric: 'tabular-nums' }}>
            {formatTime(time)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
