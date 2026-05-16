import React, { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Disc, Volume2, Music, ListMusic, X } from 'lucide-react';

const PREDEFINED_PLAYLISTS = [
  { name: 'Türkçe Pop', uri: 'spotify:playlist:37i9dQZF1DX1Y32E1Wk0iF' }, // Example default
  { name: 'Odaklanma', uri: 'spotify:playlist:37i9dQZF1DWZeKCadgRdKQ' },
  { name: 'Günün En İyileri', uri: 'spotify:playlist:37i9dQZF1DXcBWIGoYBM5M' },
  { name: 'Jazz & Chill', uri: 'spotify:playlist:37i9dQZF1DX4wta20PHgwo' }
];

const MusicPlayer = () => {
  const [showSelector, setShowSelector] = useState(false);
  const [customLink, setCustomLink] = useState('');
  const [spotifyData, setSpotifyData] = useState({
    running: false,
    state: 'stopped',
    artist: 'Spotify Kapalı',
    name: 'Müzik Çalmıyor',
    album: '',
    duration: 0,
    position: 0
  });

  const fetchSpotify = async () => {
    try {
      const response = await fetch('/api/spotify');
      if (response.ok) {
        const data = await response.json();
        setSpotifyData(data);
      }
    } catch (e) {
      console.error("Spotify fetch error", e);
    }
  };

  useEffect(() => {
    fetchSpotify();
    const interval = setInterval(fetchSpotify, 1000); // Check every second for smooth progress
    return () => clearInterval(interval);
  }, []);

  const handleCommand = async (command, uri = '') => {
    try {
      // If it's a web link, convert it to URI if possible
      let finalUri = uri;
      if (uri.includes('spotify.com')) {
        // e.g. https://open.spotify.com/track/12345?si=abc -> spotify:track:12345
        const match = uri.match(/spotify\.com\/(track|album|playlist|artist)\/([a-zA-Z0-9]+)/);
        if (match) {
          finalUri = `spotify:${match[1]}:${match[2]}`;
        }
      }

      await fetch('/api/spotify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command, uri: finalUri })
      });
      
      if (command === 'play_uri') {
        setShowSelector(false);
        setCustomLink('');
      }
      
      // Immediately fetch new state
      fetchSpotify();
    } catch (e) {
      console.error("Command error", e);
    }
  };

  const formatTime = (ms) => {
    if (!ms || isNaN(ms)) return '0:00';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const isPlaying = spotifyData.state === 'playing';
  const progressPercent = spotifyData.duration > 0 
    ? (spotifyData.position / spotifyData.duration) * 100 
    : 0;

  return (
    <div className="glass-panel h-full fade-in" style={{ animationDelay: '0.35s' }}>
      <div className="glass-content" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>
        
        {/* Selector Menu Overlay */}
        {showSelector && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(4, 12, 28, 0.95)', zIndex: 10,
            backdropFilter: 'blur(10px)', padding: '16px', display: 'flex', flexDirection: 'column',
            animation: 'fadeIn 0.2s ease-out', borderRadius: '28px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'white', letterSpacing: '0.05em' }}>MÜZİK SEÇ</div>
              <button onClick={() => setShowSelector(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
            
            <div style={{ overflowY: 'auto', flex: 1, paddingRight: '4px' }}>
              <div style={{ fontSize: '9px', fontWeight: 700, color: '#22d3ee', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.1em' }}>Favori Listeler</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                {PREDEFINED_PLAYLISTS.map((pl, i) => (
                  <button 
                    key={i}
                    onClick={() => handleCommand('play_uri', pl.uri)}
                    style={{
                      background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                      color: 'white', padding: '8px 12px', borderRadius: '8px', textAlign: 'left',
                      fontSize: '11px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                      display: 'flex', alignItems: 'center', gap: '8px'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(29,185,84,0.2)'; e.currentTarget.style.borderColor = '#1db954'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                  >
                    <ListMusic size={12} style={{ color: '#1db954' }} /> {pl.name}
                  </button>
                ))}
              </div>
              
              <div style={{ fontSize: '9px', fontWeight: 700, color: '#22d3ee', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.1em' }}>Link ile Çal</div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input 
                  placeholder="Spotify şarkı/liste linki..."
                  value={customLink}
                  onChange={e => setCustomLink(e.target.value)}
                  style={{
                    flex: 1, background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
                    color: 'white', padding: '8px', borderRadius: '8px', fontSize: '10px', outline: 'none'
                  }}
                />
                <button 
                  onClick={() => handleCommand('play_uri', customLink)}
                  style={{
                    background: '#1db954', border: 'none', color: '#000', padding: '0 12px',
                    borderRadius: '8px', fontSize: '11px', fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  Çal
                </button>
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <div className="text-small opacity-50">07 // ŞİMDİ ÇALINIYOR</div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button 
              onClick={() => setShowSelector(true)}
              style={{ 
                background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: '22px', height: '22px', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer' 
              }}
              title="Müzik Seç"
            >
              <ListMusic size={11} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '2px 7px', borderRadius: '999px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <Volume2 size={9} style={{ opacity: spotifyData.running ? 0.8 : 0.3, color: spotifyData.running ? '#1db954' : 'inherit' }} />
              <span style={{ fontSize: '7px', fontWeight: 700, opacity: 0.5, textTransform: 'uppercase', letterSpacing: '0.08em', color: spotifyData.running ? '#1db954' : 'inherit' }}>
                {spotifyData.running ? 'Spotify Aktif' : 'Çevrimdışı'}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexGrow: 1, minHeight: 0 }}>
          {/* Album disc */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{ 
              width: '56px', height: '56px', borderRadius: '50%', 
              background: 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', 
              border: '1px solid rgba(255,255,255,0.08)',
            }}>
              {spotifyData.running ? (
                <Disc style={{ width: '28px', height: '28px', color: 'rgba(255,255,255,0.2)' }} className={isPlaying ? "animate-spin-slow" : ""} />
              ) : (
                <Music style={{ width: '24px', height: '24px', color: 'rgba(255,255,255,0.1)' }} />
              )}
            </div>
            {isPlaying && (
              <div style={{ position: 'absolute', inset: '-2px', borderRadius: '50%', border: '2px solid transparent', borderTopColor: '#1db954' }} className="animate-spin-slow" />
            )}
          </div>

          {/* Track info */}
          <div style={{ minWidth: 0, flexGrow: 1 }}>
            <div style={{ fontSize: 'clamp(0.9rem, 1.3vw, 1.15rem)', fontWeight: 700, letterSpacing: '-0.02em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {spotifyData.name}
            </div>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {spotifyData.artist} {spotifyData.album ? `— ${spotifyData.album}` : ''}
            </div>
            
            {/* Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '10px' }}>
              <button 
                onClick={() => handleCommand('previous')}
                style={{ background: 'none', border: 'none', padding: 0, opacity: 0.7, cursor: 'pointer', color: 'white', transition: 'opacity 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.opacity = 1}
                onMouseLeave={e => e.currentTarget.style.opacity = 0.7}
              >
                <SkipBack size={15} />
              </button>
              
              <button 
                onClick={() => handleCommand('playpause')}
                style={{ 
                  width: '34px', height: '34px', borderRadius: '50%', 
                  background: spotifyData.running ? '#1db954' : 'rgba(255,255,255,0.2)', 
                  color: spotifyData.running ? '#000' : 'rgba(255,255,255,0.8)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: 'none',
                  boxShadow: spotifyData.running ? '0 2px 12px rgba(29, 185, 84, 0.4)' : '0 2px 8px rgba(0,0,0,0.2)',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => {
                  if(!spotifyData.running) {
                    e.currentTarget.style.background = '#1db954';
                    e.currentTarget.style.color = '#000';
                  }
                }}
                onMouseLeave={e => {
                  if(!spotifyData.running) {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
                    e.currentTarget.style.color = 'rgba(255,255,255,0.8)';
                  }
                }}
              >
                {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" style={{ marginLeft: '2px' }} />}
              </button>
              
              <button 
                onClick={() => handleCommand('next')}
                style={{ background: 'none', border: 'none', padding: 0, opacity: 0.7, cursor: 'pointer', color: 'white', transition: 'opacity 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.opacity = 1}
                onMouseLeave={e => e.currentTarget.style.opacity = 0.7}
              >
                <SkipForward size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div style={{ marginTop: '10px' }}>
          <div style={{ height: '3px', width: '100%', background: 'rgba(255,255,255,0.04)', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ height: '100%', background: spotifyData.running ? '#1db954' : 'transparent', width: `${progressPercent}%`, borderRadius: '999px', boxShadow: spotifyData.running ? '0 0 6px rgba(29, 185, 84, 0.5)' : 'none', transition: 'width 1s linear' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8px', fontWeight: 700, opacity: 0.3, marginTop: '4px' }}>
            <span>{formatTime(spotifyData.position)}</span>
            <span>{formatTime(spotifyData.duration)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MusicPlayer;
