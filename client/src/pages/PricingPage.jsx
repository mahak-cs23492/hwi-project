import { useState, useEffect, useRef } from 'react';
import { getPricing, getSurge, getLoyalty } from '../services/api';

export default function PricingPage() {
  const [pricing, setPricing] = useState(null);
  const [surge, setSurge] = useState(null);
  const [loyalty, setLoyalty] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (surge && activeTab === 'overview') {
      renderChart();
    }
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [surge, activeTab]);

  const loadData = async () => {
    try {
      const [pricingData, surgeData, loyaltyData] = await Promise.all([
        getPricing(),
        getSurge(),
        getLoyalty()
      ]);
      setPricing(pricingData);
      setSurge(surgeData);
      setLoyalty(loyaltyData);
    } catch (err) {
      console.error('Failed to load pricing:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderChart = () => {
    if (!chartRef.current || !surge?.hourlyRates) return;
    if (chartInstance.current) chartInstance.current.destroy();

    const ctx = chartRef.current.getContext('2d');
    
    // Check if Chart.js is loaded
    if (typeof Chart === 'undefined') return;

    chartInstance.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: surge.hourlyRates.map(r => r.hour),
        datasets: [{
          label: 'Price (₹/hr)',
          data: surge.hourlyRates.map(r => r.rate),
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: surge.hourlyRates.map(r =>
            r.demand === 'surge' ? '#f43f5e' :
            r.demand === 'high' ? '#f59e0b' :
            r.demand === 'moderate' ? '#6366f1' : '#10b981'
          ),
          pointRadius: 6,
          pointHoverRadius: 8,
          borderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1e293b',
            titleColor: '#f1f5f9',
            bodyColor: '#94a3b8',
            borderColor: '#334155',
            borderWidth: 1,
            cornerRadius: 8
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: '#64748b', font: { size: 11 } }
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: '#64748b', font: { size: 11 }, callback: v => '₹' + v }
          }
        }
      }
    });
  };

  if (loading) {
    return <div className="page-content"><div className="skeleton" style={{ height: 400 }} /></div>;
  }

  const surgeColor = surge?.currentMultiplier > 1.5 ? 'var(--accent-rose)' :
    surge?.currentMultiplier > 1.0 ? 'var(--accent-amber)' : 'var(--accent-emerald)';

  return (
    <div className="page-content fade-in">
      <div className="tab-bar" style={{ maxWidth: 500 }}>
        <button className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
          📈 Pricing Overview
        </button>
        <button className={`tab-btn ${activeTab === 'subscriptions' ? 'active' : ''}`} onClick={() => setActiveTab('subscriptions')}>
          💳 Subscriptions
        </button>
        <button className={`tab-btn ${activeTab === 'loyalty' ? 'active' : ''}`} onClick={() => setActiveTab('loyalty')}>
          🎯 Loyalty
        </button>
      </div>

      {activeTab === 'overview' && (
        <>
          {/* Surge KPIs */}
          <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <div className="glass-card kpi-card" style={{ borderTop: `3px solid ${surgeColor}` }}>
              <div className="kpi-header">
                <div className="kpi-icon amber">⚡</div>
                <span className={`kpi-trend ${surge?.currentMultiplier > 1 ? 'down' : 'up'}`}>
                  {surge?.level}
                </span>
              </div>
              <div className="kpi-value" style={{ color: surgeColor }}>{surge?.currentMultiplier?.toFixed(1)}x</div>
              <div className="kpi-label">Current Surge</div>
            </div>
            <div className="glass-card kpi-card cyan">
              <div className="kpi-header"><div className="kpi-icon cyan">🌤️</div></div>
              <div className="kpi-value">{surge?.factors?.weather?.toFixed(1)}x</div>
              <div className="kpi-label">Weather Factor</div>
            </div>
            <div className="glass-card kpi-card purple">
              <div className="kpi-header"><div className="kpi-icon purple">🚦</div></div>
              <div className="kpi-value">{surge?.factors?.traffic?.toFixed(1)}x</div>
              <div className="kpi-label">Traffic Factor</div>
            </div>
            <div className="glass-card kpi-card emerald">
              <div className="kpi-header"><div className="kpi-icon emerald">🅿️</div></div>
              <div className="kpi-value">{surge?.factors?.occupancy}%</div>
              <div className="kpi-label">Lot Occupancy</div>
            </div>
          </div>

          <div className="grid-2">
            {/* Price Chart */}
            <div className="glass-card">
              <div className="section-title">
                <span className="icon">📊</span> Hourly Price Trend
              </div>
              <div className="chart-container">
                <canvas ref={chartRef}></canvas>
              </div>
            </div>

            {/* Hour Heatmap */}
            <div className="glass-card">
              <div className="section-title">
                <span className="icon">🗓️</span> Peak Hours Heatmap
              </div>
              <div style={{ marginBottom: 12 }}>
                <div className="flex justify-between text-xs text-muted mb-8">
                  <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                </div>
                {['6am', '9am', '12pm', '3pm', '6pm', '9pm'].map((time, row) => (
                  <div key={time} className="flex items-center gap-8 mb-8">
                    <span className="text-xs text-muted" style={{ width: 40 }}>{time}</span>
                    <div className="heatmap" style={{ flex: 1 }}>
                      {[0, 1, 2, 3, 4, 5, 6].map(day => {
                        const demands = ['low', 'moderate', 'high', 'surge'];
                        const peak = (row === 1 || row === 4) && day < 5;
                        const moderate = (row === 2 || row === 3) && day < 5;
                        const level = peak ? 'surge' : moderate ? 'moderate' : day >= 5 ? 'low' : 'moderate';
                        return (
                          <div key={day} className={`heatmap-cell ${level}`}>
                            {level === 'surge' ? '🔥' : ''}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-16 justify-center text-xs text-muted">
                <span>🟢 Low</span><span>🟡 Moderate</span><span>🔴 High</span><span>🔥 Surge</span>
              </div>
            </div>
          </div>

          {/* AI Pricing Factors */}
          <div className="glass-card">
            <div className="section-title">
              <span className="icon">🤖</span> AI Pricing Factors Breakdown
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              {[
                { factor: 'Time of Day', weight: 35, icon: '🕐', desc: 'Peak/off-peak hours' },
                { factor: 'Occupancy', weight: 30, icon: '🅿️', desc: 'Current lot fill rate' },
                { factor: 'Traffic', weight: 20, icon: '🚦', desc: 'Surrounding road traffic' },
                { factor: 'Weather & Events', weight: 15, icon: '🌤️', desc: 'Rain, concerts, festivals' }
              ].map((item, i) => (
                <div key={i} style={{ textAlign: 'center', padding: 20, background: 'var(--bg-glass)', borderRadius: 12 }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{item.icon}</div>
                  <div className="font-semibold text-sm mb-8">{item.factor}</div>
                  <div className="progress-bar mb-8">
                    <div className="progress-bar-fill purple" style={{ width: `${item.weight}%` }} />
                  </div>
                  <div className="text-xs text-muted">{item.weight}% weight · {item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'subscriptions' && (
        <>
          <div className="sub-cards">
            {pricing?.subscriptions?.map((sub, i) => (
              <div key={i} className={`sub-card ${sub.isPopular ? 'popular' : ''}`}>
                <div className="sub-card-tier">{sub.tier}</div>
                <div className="sub-card-name">{sub.name}</div>
                <div className="sub-card-price">
                  ₹{sub.price.toLocaleString()}<span>/mo</span>
                </div>
                <p className="text-xs text-muted">Save {sub.discountPercent}% vs pay-as-you-go</p>
                <ul className="sub-card-features">
                  {sub.features.map((f, j) => (
                    <li key={j}>{f}</li>
                  ))}
                </ul>
                <button className={`btn ${sub.isPopular ? 'btn-primary' : 'btn-outline'} w-full`}>
                  {sub.isPopular ? '🚀 Get Started' : 'Choose Plan'}
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'loyalty' && loyalty && (
        <div className="grid-2">
          {/* Loyalty Card */}
          <div className="loyalty-card">
            <div className="flex items-center justify-between mb-24" style={{ position: 'relative', zIndex: 1 }}>
              <div>
                <div className="text-xs text-muted" style={{ letterSpacing: 1 }}>LOYALTY TIER</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent-amber)' }}>
                  {loyalty.tier} ⭐
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="text-xs text-muted">Total Points</div>
                <div style={{ fontSize: 36, fontWeight: 800 }}>{loyalty.current.toLocaleString()}</div>
              </div>
            </div>

            <div className="progress-bar mb-8" style={{ height: 12 }}>
              <div className="progress-bar-fill amber" style={{
                width: `${(loyalty.current / (loyalty.current + loyalty.pointsToNext)) * 100}%`
              }} />
            </div>
            <div className="flex justify-between text-xs text-muted" style={{ position: 'relative', zIndex: 1 }}>
              <span>{loyalty.tier}</span>
              <span>{loyalty.pointsToNext} points to {loyalty.nextTier}</span>
            </div>

            <div className="divider" />

            <div style={{ position: 'relative', zIndex: 1 }}>
              <div className="text-sm font-semibold mb-16">Reward Tiers</div>
              {[
                { tier: 'Silver', points: '0 - 999', perks: 'Basic discounts', color: '#94a3b8' },
                { tier: 'Gold', points: '1,000 - 2,999', perks: '10% off + priority', color: '#f59e0b' },
                { tier: 'Platinum', points: '3,000+', perks: '20% off + VIP + free rides', color: '#a78bfa' }
              ].map((t, i) => (
                <div key={i} className="flex items-center gap-12 mb-8" style={{
                  padding: '10px 14px', borderRadius: 8,
                  background: loyalty.tier === t.tier ? 'rgba(255,255,255,0.05)' : 'transparent',
                  border: loyalty.tier === t.tier ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent'
                }}>
                  <span style={{ fontSize: 20 }}>
                    {t.tier === 'Silver' ? '🥈' : t.tier === 'Gold' ? '🥇' : '💎'}
                  </span>
                  <div className="flex-1">
                    <div className="text-sm font-semibold" style={{ color: t.color }}>{t.tier}</div>
                    <div className="text-xs text-muted">{t.points} pts · {t.perks}</div>
                  </div>
                  {loyalty.tier === t.tier && <span className="status-badge active">Current</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Points History */}
          <div className="glass-card">
            <div className="section-title">
              <span className="icon">📋</span> Points History
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {loyalty.history.map((item, i) => (
                <div key={i} className="flex items-center justify-between" style={{
                  padding: 14, borderRadius: 10, background: 'var(--bg-glass)',
                  border: '1px solid var(--border-subtle)'
                }}>
                  <div>
                    <div className="text-sm font-semibold">{item.action}</div>
                    <div className="text-xs text-muted">{item.date}</div>
                  </div>
                  <div className="font-bold" style={{ color: 'var(--accent-emerald)' }}>
                    +{item.points} pts
                  </div>
                </div>
              ))}
            </div>

            <div className="divider" />

            <div className="section-title" style={{ fontSize: 14 }}>
              <span className="icon">🎁</span> Redeem Points
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              {[
                { name: '1 Hour Free Parking', cost: 200, icon: '🅿️' },
                { name: 'Free Shuttle Ride', cost: 150, icon: '🚌' },
                { name: '₹100 Cab Credit', cost: 300, icon: '🚕' },
                { name: 'Monthly Plan Discount', cost: 500, icon: '💳' }
              ].map((reward, i) => (
                <div key={i} style={{
                  padding: 16, borderRadius: 12, textAlign: 'center',
                  background: 'var(--bg-glass)', border: '1px solid var(--border-subtle)',
                  cursor: 'pointer', transition: 'all 0.2s'
                }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{reward.icon}</div>
                  <div className="text-sm font-semibold mb-8">{reward.name}</div>
                  <div className="text-xs" style={{ color: 'var(--accent-amber)' }}>{reward.cost} pts</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
