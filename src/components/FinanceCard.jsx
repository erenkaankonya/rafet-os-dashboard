import React, { useState, useEffect } from 'react';
import { ChevronRight, DollarSign, Coins, Bitcoin } from 'lucide-react';

const FinanceCard = () => {
  const [assets, setAssets] = useState([
    { label: 'ALTIN (GR)', alis: 0, satis: 0, icon: <Coins size={10} />, color: '#fbbf24', symbol: '₺' },
    { label: 'DOLAR (USD)', alis: 0, satis: 0, icon: <DollarSign size={10} />, color: '#4ade80', symbol: '₺' },
    { label: 'GÜMÜŞ', alis: 0, satis: 0, icon: <Coins size={10} />, color: '#cbd5e1', symbol: '₺' },
    { label: 'BITCOIN', alis: 0, satis: 0, icon: <Bitcoin size={10} />, color: '#f97316', symbol: '$' },
  ]);

  const parseValue = (str) => {
    if (!str) return 0;
    const cleaned = str.replace(/\./g, '').replace(',', '.');
    return parseFloat(cleaned);
  };

  useEffect(() => {
    const fetchFinance = async () => {
      try {
        const [currencyRes, goldRes, btcRes] = await Promise.all([
          fetch('https://static.altinkaynak.com/public/Currency').catch(() => null),
          fetch('https://static.altinkaynak.com/public/Gold').catch(() => null),
          fetch('https://api.binance.com/api/v3/ticker/bookTicker?symbol=BTCUSDT').catch(() => null)
        ]);

        let currencyData = [];
        let goldData = [];
        let btcData = null;

        if (currencyRes && currencyRes.ok) currencyData = await currencyRes.json();
        if (goldRes && goldRes.ok) goldData = await goldRes.json();
        if (btcRes && btcRes.ok) btcData = await btcRes.json();

        const usd = currencyData.find(c => c.Kod === 'USD');
        const gramGold = goldData.find(g => g.Kod === 'GAT');
        const silver = goldData.find(g => g.Kod === 'AG_T');

        setAssets(prev => [
          { ...prev[0], alis: gramGold ? parseValue(gramGold.Alis) : prev[0].alis, satis: gramGold ? parseValue(gramGold.Satis) : prev[0].satis },
          { ...prev[1], alis: usd ? parseValue(usd.Alis) : prev[1].alis, satis: usd ? parseValue(usd.Satis) : prev[1].satis },
          { ...prev[2], alis: silver ? parseValue(silver.Alis) : prev[2].alis, satis: silver ? parseValue(silver.Satis) : prev[2].satis },
          { ...prev[3], alis: btcData ? parseFloat(btcData.bidPrice) : prev[3].alis, satis: btcData ? parseFloat(btcData.askPrice) : prev[3].satis },
        ]);
      } catch (e) {
        console.error("Finance fetch error", e);
      }
    };

    fetchFinance();
    const interval = setInterval(fetchFinance, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const formatValue = (val) => {
    if (val === 0) return '---';
    return val.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="glass-panel h-full fade-in" style={{ animationDelay: '0.45s' }}>
      <div className="glass-content" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div className="text-small opacity-50">06 // FİNANS (CANLI)</div>
          <ChevronRight size={12} style={{ opacity: 0.25 }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', flexGrow: 1 }}>
          {assets.map((item, i) => (
            <div key={i} className="micro-card" style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: 'rgba(255,255,255,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <div style={{ padding: '3px', borderRadius: '6px', background: `rgba(255,255,255,0.08)`, color: item.color, display: 'flex', boxShadow: `0 0 10px ${item.color}40` }}>
                  {item.icon}
                </div>
                <span style={{ fontSize: '9px', fontWeight: 800, color: item.color, textTransform: 'uppercase', letterSpacing: '0.05em', textShadow: `0 0 8px ${item.color}60` }}>
                  {item.label}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '3px 6px', borderRadius: '4px' }}>
                  <span style={{ fontSize: '8px', opacity: 0.6, fontWeight: 700, color: '#fff' }}>ALIŞ</span>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#ffffff', fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em' }}>
                    {formatValue(item.alis)} <span style={{ fontSize: '9px', opacity: 0.6 }}>{item.symbol}</span>
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '3px 6px', borderRadius: '4px' }}>
                  <span style={{ fontSize: '8px', opacity: 0.6, fontWeight: 700, color: '#fff' }}>SATIŞ</span>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#4ade80', fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em', textShadow: '0 0 10px rgba(74,222,128,0.4)' }}>
                    {formatValue(item.satis)} <span style={{ fontSize: '9px', opacity: 0.6 }}>{item.symbol}</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="micro-card" style={{ marginTop: 'auto', background: 'rgba(34,211,238,0.06)', borderColor: 'rgba(34,211,238,0.12)', padding: '8px 10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '8px', fontWeight: 700, color: '#22d3ee', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Altınkaynak & Binance</span>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px rgba(34,197,94,0.6)' }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceCard;
