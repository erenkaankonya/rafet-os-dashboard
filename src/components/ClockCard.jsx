import React, { useState, useEffect } from 'react';

const ClockCard = () => {
  const [time, setTime] = useState(new Date());
  const [newsItems, setNewsItems] = useState([
    { pubDate: '00:00', title: 'Haberler yükleniyor...' }
  ]);

  // Clock tick
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch News
  useEffect(() => {
    const fetchNews = async () => {
      try {
        const urls = [
          'https://api.rss2json.com/v1/api.json?rss_url=https://www.ntv.com.tr/son-dakika.rss',
          'https://api.rss2json.com/v1/api.json?rss_url=https://www.haberturk.com/rss/manset.xml',
          'https://api.rss2json.com/v1/api.json?rss_url=https://www.cnnturk.com/feed/rss/all/news'
        ];

        const responses = await Promise.all(
          urls.map(url => fetch(url).catch(e => null))
        );

        let allItems = [];
        for (const res of responses) {
          if (res && res.ok) {
            const data = await res.json();
            if (data && data.items) {
              allItems = [...allItems, ...data.items];
            }
          }
        }

        // Deduplicate by title
        const uniqueItemsMap = new Map();
        allItems.forEach(item => {
          const cleanTitle = item.title.trim();
          if (!uniqueItemsMap.has(cleanTitle)) {
            uniqueItemsMap.set(cleanTitle, item);
          }
        });

        const uniqueItems = Array.from(uniqueItemsMap.values());
        // Sort by pubDate descending if possible
        uniqueItems.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));

        if (uniqueItems.length > 0) {
          setNewsItems(uniqueItems);
        }
      } catch (e) {
        console.error("News fetch error", e);
      }
    };
    fetchNews();
    // Refresh news every 5 minutes
    const newsInterval = setInterval(fetchNews, 5 * 60 * 1000);
    return () => clearInterval(newsInterval);
  }, []);



  const formatBigTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const getGreeting = () => {
    const h = time.getHours();
    if (h < 6) return 'İyi geceler';
    if (h < 12) return 'Günaydın';
    if (h < 18) return 'İyi günler';
    return 'İyi akşamlar';
  };

  const getDayDetails = () => {
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    const dateStr = time.toLocaleDateString('tr-TR', options);
    const start = new Date(time.getFullYear(), 0, 0);
    const diff = time - start;
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    return { dateStr, dayOfYear };
  };

  const formatNewsTime = (dateStr) => {
    try {
      const match = dateStr.match(/\d{4}-\d{2}-\d{2} (\d{2}:\d{2})/);
      return match ? match[1] : '--:--';
    } catch {
      return '--:--';
    }
  };

  const { dateStr, dayOfYear } = getDayDetails();

  // Create a duplicated array for seamless infinite scrolling
  const scrollingItems = newsItems.length > 0 ? [...newsItems, ...newsItems] : [];
  // Calculate dynamic duration based on number of items (approx 3.5 seconds per item to read comfortably)
  const animationDuration = `${newsItems.length * 3.5}s`;

  return (
    <div className="glass-panel h-full fade-in" style={{ animationDelay: '0.1s' }}>
      <style>{`
        @keyframes continuousScroll {
          0% { transform: translateY(0); }
          100% { transform: translateY(calc(-50% - 4px)); }
        }
        .continuous-scroll {
          animation: continuousScroll ${animationDuration} linear infinite;
        }
        .continuous-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
      <div className="glass-content" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        
        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
          <div style={{ minWidth: 0, flexGrow: 1 }}>
            <div className="text-small opacity-50">02 // OTURUM</div>
            <h1 style={{ fontSize: 'clamp(1.4rem, 2.5vw, 2.4rem)', fontWeight: 800, lineHeight: 1.15, marginTop: '8px', letterSpacing: '-0.04em' }}>
              {getGreeting()}, <br />
              <span style={{ opacity: 0.35 }}>Rafet Öztürk.</span>
            </h1>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '8px', fontWeight: 600 }}>
              {dateStr} <span style={{ margin: '0 4px', opacity: 0.15 }}>·</span> Gün {dayOfYear}
            </div>
          </div>
          
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div className="text-small opacity-40" style={{ marginBottom: '4px' }}>YEREL SAAT</div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end' }}>
              <span style={{ fontSize: 'clamp(2.2rem, 4vw, 3.5rem)', fontWeight: 800, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                {formatBigTime(time)}
              </span>
              <span style={{ fontSize: 'clamp(0.8rem, 1.2vw, 1.2rem)', opacity: 0.15, fontWeight: 700, marginLeft: '6px', fontVariantNumeric: 'tabular-nums' }}>
                {time.getSeconds().toString().padStart(2, '0')}
              </span>
            </div>
            <div style={{ fontSize: '8px', fontWeight: 700, opacity: 0.2, textTransform: 'uppercase', letterSpacing: '0.15em', marginTop: '6px' }}>
              UTC+3 · GMT+3
            </div>
          </div>
        </div>

        {/* Continuous News Ticker */}
        <div style={{ 
          marginTop: 'auto', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', 
          padding: '10px 12px 0 12px', border: '1px solid rgba(255,255,255,0.05)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          height: '84px', position: 'relative'
        }}>
          <div style={{ 
            fontSize: '8px', fontWeight: 700, opacity: 0.3, textTransform: 'uppercase', 
            letterSpacing: '0.1em', marginBottom: '8px', flexShrink: 0,
            position: 'relative', zIndex: 2
          }}>
            SON DAKİKA · DÜNYA VE TÜRKİYE
          </div>
          
          <div style={{ 
            position: 'relative', flex: 1, overflow: 'hidden',
            maskImage: 'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)'
          }}>
            <div className="continuous-scroll" style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '8px' }}>
              {scrollingItems.map((item, idx) => (
                <a 
                  key={idx} 
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ 
                    display: 'flex', gap: '8px', alignItems: 'flex-start', 
                    textDecoration: 'none', cursor: 'pointer', transition: 'all 0.2s' 
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.opacity = 0.7;
                    e.currentTarget.querySelector('.news-title').style.color = '#4ade80';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.opacity = 1;
                    e.currentTarget.querySelector('.news-title').style.color = 'rgba(255,255,255,0.8)';
                  }}
                >
                  <span style={{ fontSize: '9px', fontWeight: 700, color: '#22d3ee', flexShrink: 0, marginTop: '2px', width: '30px' }}>
                    {formatNewsTime(item.pubDate)}
                  </span>
                  <span className="news-title" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.8)', lineHeight: '1.4', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', transition: 'color 0.2s' }}>
                    {item.title}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ClockCard;
