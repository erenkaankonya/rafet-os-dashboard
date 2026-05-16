import React from 'react';
import { TURKEY_PATH } from './turkeyPath';

// Konya konumu (viewBox 0 0 1000 422 içinde)
// Konya: 37.87°N, 32.48°E
const KONYA = { x: 369, y: 278 };

const LocationCard = () => {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.06)',
      backdropFilter: 'blur(48px) saturate(180%)',
      WebkitBackdropFilter: 'blur(48px) saturate(180%)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '28px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.12)',
      padding: '20px',
      height: '100%',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Başlık */}
      <div style={{
        fontSize: '0.65rem', fontWeight: 600,
        color: 'rgba(255,255,255,0.5)',
        textTransform: 'uppercase', letterSpacing: '0.12em',
        marginBottom: '10px', flexShrink: 0,
      }}>
        03 // KONUM
      </div>

      {/* Harita kutusu */}
      <div style={{
        flex: 1,
        position: 'relative',
        borderRadius: '16px',
        background: 'rgba(4, 12, 28, 0.9)',
        border: '1px solid rgba(34,211,238,0.15)',
        overflow: 'hidden',
        minHeight: '80px',
      }}>
        {/* Noktalı arka plan */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(rgba(34,211,238,0.15) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }} />

        {/* Gerçek Türkiye SVG haritası */}
        <svg
          viewBox="0 0 1000 422"
          style={{ position: 'absolute', inset: '8px', width: 'calc(100% - 16px)', height: 'calc(100% - 16px)' }}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <style>{`
              @keyframes konyaPingOuter {
                0% { r: 16; opacity: 0.9; }
                100% { r: 80; opacity: 0; }
              }
              @keyframes konyaPingInner {
                0% { r: 16; opacity: 0.7; }
                100% { r: 50; opacity: 0; }
              }
              @keyframes konyaBlink {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.3; }
              }
              .konya-ping1 { animation: konyaPingOuter 2s ease-out infinite; }
              .konya-ping2 { animation: konyaPingInner 2s ease-out infinite 0.5s; }
              .konya-blink { animation: konyaBlink 1.5s ease-in-out infinite; }
            `}</style>
            <filter id="mapGlow">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Türkiye haritası */}
          <path
            d={TURKEY_PATH}
            fill="rgba(34,211,238,0.08)"
            stroke="rgba(34,211,238,0.45)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#mapGlow)"
          />

          {/* Şehir referansları */}
          <circle cx="388" cy="152" r="3" fill="rgba(255,255,255,0.25)" /> {/* Ankara */}
          <circle cx="91" cy="385" r="3" fill="rgba(255,255,255,0.25)" /> {/* İzmir civarı */}
          <circle cx="546" cy="235" r="3" fill="rgba(255,255,255,0.25)" /> {/* İç Anadolu */}

          {/* ── KONYA ── */}
          {/* Ping halkaları */}
          <circle className="konya-ping1" cx={KONYA.x} cy={KONYA.y} r="16"
            fill="none" stroke="#ef4444" strokeWidth="4" />
          <circle className="konya-ping2" cx={KONYA.x} cy={KONYA.y} r="16"
            fill="none" stroke="#f87171" strokeWidth="3" />
          {/* Yanıp sönen merkez nokta */}
          <circle className="konya-blink" cx={KONYA.x} cy={KONYA.y} r="20"
            fill="#22c55e" filter="url(#mapGlow)" />
          <circle cx={KONYA.x} cy={KONYA.y} r="10" fill="white" />

          {/* Konya etiketi */}
          <text x={KONYA.x + 25} y={KONYA.y + 6}
            fill="#22c55e" fontSize="26" fontWeight="900"
            fontFamily="Inter, sans-serif" letterSpacing="2"
            filter="url(#mapGlow)">
            KONYA
          </text>
        </svg>
      </div>

      {/* Koordinatlar */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        marginTop: '8px', fontSize: '8px', fontWeight: 700,
        letterSpacing: '0.06em', color: 'rgba(34,211,238,0.5)',
        flexShrink: 0,
      }}>
        <span>37.8746° K</span>
        <span style={{ color: '#22c55e' }}>● Konya, TR</span>
        <span>32.4932° D</span>
      </div>
    </div>
  );
};

export default LocationCard;
