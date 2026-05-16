import React from 'react';

const Background = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" style={{ background: '#0a0f1e' }}>
      {/* Primary gradient orbs */}
      <div 
        style={{
          position: 'absolute', top: '-15%', left: '-10%', width: '55%', height: '55%',
          borderRadius: '50%', opacity: 0.5,
          background: 'radial-gradient(circle, #1e3a5f 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div 
        style={{
          position: 'absolute', bottom: '-20%', right: '-15%', width: '60%', height: '60%',
          borderRadius: '50%', opacity: 0.4,
          background: 'radial-gradient(circle, #2d1b4e 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />
      <div 
        style={{
          position: 'absolute', top: '40%', left: '30%', width: '40%', height: '40%',
          borderRadius: '50%', opacity: 0.2,
          background: 'radial-gradient(circle, #0e4d5c 0%, transparent 70%)',
          filter: 'blur(70px)',
        }}
      />
      {/* Subtle grid overlay */}
      <div 
        style={{
          position: 'absolute', inset: 0, opacity: 0.02,
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />
    </div>
  );
};

export default Background;
