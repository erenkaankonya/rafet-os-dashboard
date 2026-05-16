import React, { useState, useEffect } from 'react';
import { Heart, Activity, Flame, Moon, Smartphone } from 'lucide-react';

const VitalsCard = () => {
  const [healthData, setHealthData] = useState({
    steps: 0,
    heartRate: 0,
    sleep: "0s 0d",
    calories: 0,
    lastUpdated: null
  });

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          const data = await res.json();
          setHealthData(data);
        }
      } catch (e) {
        console.error("Health API error", e);
      }
    };

    fetchHealth();
    const interval = setInterval(fetchHealth, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  const calculateProgress = (current, goal) => {
    const percent = (current / goal) * 100;
    return percent > 100 ? 100 : percent;
  };

  const stepsGoal = 10000;
  const calGoal = 600;

  return (
    <div className="glass-panel h-full fade-in" style={{ animationDelay: '0.15s' }}>
      <div className="glass-content" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div className="text-small opacity-50">04 // SAĞLIK (APPLE HEALTH)</div>
          <div className="badge badge-red" style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>
            <Smartphone size={8} />
            <span style={{ fontSize: '8px' }}>Eşitlendi</span>
          </div>
        </div>

        {/* Main Stats Row */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          
          {/* Steps Circle */}
          <div style={{ position: 'relative', width: '64px', height: '64px', flexShrink: 0 }}>
            <svg width="64" height="64" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
              {/* Background Ring */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(34,211,238,0.1)" strokeWidth="12" />
              {/* Progress Ring */}
              <circle 
                cx="50" cy="50" r="40" fill="none" 
                stroke="#22d3ee" strokeWidth="12" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 40}`}
                strokeDashoffset={`${2 * Math.PI * 40 * (1 - calculateProgress(healthData.steps, stepsGoal) / 100)}`}
                style={{ transition: 'stroke-dashoffset 1s ease-out', filter: 'drop-shadow(0 0 6px rgba(34,211,238,0.6))' }}
              />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <Activity size={14} color="#22d3ee" style={{ marginBottom: '2px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ fontSize: '22px', fontWeight: 800, lineHeight: 1, color: '#fff', textShadow: '0 0 10px rgba(255,255,255,0.3)', marginBottom: '4px' }}>
              {healthData.steps.toLocaleString('tr-TR')}
            </div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: '#22d3ee', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Adım <span style={{ opacity: 0.5, color: '#fff' }}>/ {stepsGoal.toLocaleString('tr-TR')}</span>
            </div>
          </div>
        </div>

        {/* Grid Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', flexGrow: 1 }}>
          
          {/* Heart Rate */}
          <div className="micro-card" style={{ padding: '10px', background: 'rgba(239,68,68,0.03)', borderColor: 'rgba(239,68,68,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Heart size={12} color="#ef4444" style={{ filter: 'drop-shadow(0 0 4px rgba(239,68,68,0.6))' }} />
              <span style={{ fontSize: '8px', fontWeight: 700, color: '#ef4444', opacity: 0.8 }}>NABIZ</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
              <span style={{ fontSize: '16px', fontWeight: 800, color: '#fff' }}>{healthData.heartRate}</span>
              <span style={{ fontSize: '9px', fontWeight: 700, opacity: 0.5 }}>BPM</span>
            </div>
          </div>

          {/* Calories */}
          <div className="micro-card" style={{ padding: '10px', background: 'rgba(249,115,22,0.03)', borderColor: 'rgba(249,115,22,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Flame size={12} color="#f97316" style={{ filter: 'drop-shadow(0 0 4px rgba(249,115,22,0.6))' }} />
              <span style={{ fontSize: '8px', fontWeight: 700, color: '#f97316', opacity: 0.8 }}>HAREKET</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
              <span style={{ fontSize: '16px', fontWeight: 800, color: '#fff' }}>{healthData.calories}</span>
              <span style={{ fontSize: '9px', fontWeight: 700, opacity: 0.5 }}>KCAL</span>
            </div>
          </div>

          {/* Sleep */}
          <div className="micro-card" style={{ gridColumn: 'span 2', padding: '10px', background: 'rgba(168,85,247,0.03)', borderColor: 'rgba(168,85,247,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ padding: '6px', borderRadius: '8px', background: 'rgba(168,85,247,0.1)' }}>
                <Moon size={14} color="#a855f7" style={{ filter: 'drop-shadow(0 0 4px rgba(168,85,247,0.6))' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '8px', fontWeight: 700, color: '#a855f7', opacity: 0.8, marginBottom: '2px' }}>UYKU SÜRESİ</span>
                <span style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{healthData.sleep}</span>
              </div>
            </div>
            <div style={{ textAlign: 'right', opacity: 0.4 }}>
              <div style={{ fontSize: '7px', fontWeight: 700, marginBottom: '2px' }}>SON GÜNCELLEME</div>
              <div style={{ fontSize: '9px', fontWeight: 600 }}>{formatTime(healthData.lastUpdated) || '--:--'}</div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default VitalsCard;
