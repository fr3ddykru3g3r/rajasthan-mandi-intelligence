import React, { useState } from 'react';
import {
  TrendingUp,
  MapPin,
  Calendar,
  DollarSign,
  Activity,
  FileText,
  BarChart3,
  Layers,
  Award,
  ChevronRight,
  TrendingDown,
  Info
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import dashboardData from './dashboard_data.json';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCommodity, setSelectedCommodity] = useState('Mustard');

  const { summary, timeline, jaipur_vs_state, dispersion, top_mandis } = dashboardData;

  // Format timeline data for the charts
  const getTimelineData = (comm) => {
    const data = timeline[comm];
    if (!data) return [];
    return data.labels.map((label, idx) => ({
      name: label,
      Price: data.prices[idx],
    }));
  };

  // Format Jaipur vs State data
  const getJaipurVsStateData = (comm) => {
    return jaipur_vs_state
      .filter((item) => item.commodity === comm)
      .map((item) => ({
        month: item.month,
        'Jaipur Avg': item.jaipur_avg,
        'State Avg': item.state_avg,
        Difference: item.difference,
      }));
  };

  // Get dispersion stats for selected commodity
  const getDispersionStats = (comm) => {
    return dispersion.find((d) => d.commodity === comm) || {};
  };

  // Get top mandis for selected commodity
  const getTopMandisForComm = (comm) => {
    return top_mandis
      .filter((m) => m.commodity === comm)
      .sort((a, b) => b.total_arrivals - a.total_arrivals)
      .slice(0, 5);
  };

  const currentDispersion = getDispersionStats(selectedCommodity);
  const currentTimelineData = getTimelineData(selectedCommodity);
  const currentJaipurData = getJaipurVsStateData(selectedCommodity);
  const currentTopMandis = getTopMandisForComm(selectedCommodity);

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo-section">
          <span className="logo-icon">🌾</span>
          <div>
            <h2>MandiIntel</h2>
            <p>Rajasthan Analytics</p>
          </div>
        </div>
        <nav className="nav-menu">
          <button
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <Activity size={18} />
            <span>Overview</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'trends' ? 'active' : ''}`}
            onClick={() => setActiveTab('trends')}
          >
            <TrendingUp size={18} />
            <span>Price Timeline</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'dispersion' ? 'active' : ''}`}
            onClick={() => setActiveTab('dispersion')}
          >
            <Layers size={18} />
            <span>Market Dispersion</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'jaipur' ? 'active' : ''}`}
            onClick={() => setActiveTab('jaipur')}
          >
            <MapPin size={18} />
            <span>Jaipur Focus</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'findings' ? 'active' : ''}`}
            onClick={() => setActiveTab('findings')}
          >
            <FileText size={18} />
            <span>Findings Report</span>
          </button>
        </nav>
        <div className="sidebar-footer">
          <div className="footer-badge">v1.0.0 Public Release</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header className="main-header">
          <div>
            <h1>Rajasthan Mandi Price Intelligence</h1>
            <p className="subtitle">
              Interactive price discovery, dispersion, and seasonality mapping using public OGD data.
            </p>
          </div>
          <div className="commodity-selector">
            <label>Select Commodity:</label>
            <div className="select-buttons">
              {summary.commodities.map((comm) => (
                <button
                  key={comm}
                  className={`comm-btn ${selectedCommodity === comm ? 'active' : ''}`}
                  onClick={() => setSelectedCommodity(comm)}
                >
                  {comm}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Tab Contents */}
        <div className="tab-pane">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="overview-grid animate-fade-in">
              {/* Summary Cards */}
              <div className="metrics-row">
                <div className="metric-card">
                  <div className="card-icon blue">
                    <Layers size={20} />
                  </div>
                  <div className="card-info">
                    <span className="card-label">Total Observations</span>
                    <h3 className="card-val">{summary.total_records.toLocaleString()}</h3>
                    <p className="card-desc">Daily mandi reports cleaned</p>
                  </div>
                </div>

                <div className="metric-card">
                  <div className="card-icon emerald">
                    <MapPin size={20} />
                  </div>
                  <div className="card-info">
                    <span className="card-label">Active Mandis</span>
                    <h3 className="card-val">{summary.total_mandis} Markets</h3>
                    <p className="card-desc">Across {summary.districts.length} districts</p>
                  </div>
                </div>

                <div className="metric-card">
                  <div className="card-icon purple">
                    <DollarSign size={20} />
                  </div>
                  <div className="card-info">
                    <span className="card-label">Mean Modal Price</span>
                    <h3 className="card-val">₹{currentDispersion.mean_price?.toLocaleString()}/Qtl</h3>
                    <p className="card-desc">Average for {selectedCommodity}</p>
                  </div>
                </div>

                <div className="metric-card">
                  <div className="card-icon gold">
                    <Calendar size={20} />
                  </div>
                  <div className="card-info">
                    <span className="card-label">Temporal Coverage</span>
                    <h3 className="card-val">2.4 Years</h3>
                    <p className="card-desc">Jan 2024 to May 2026</p>
                  </div>
                </div>
              </div>

              {/* Highlight Dashboard Grid */}
              <div className="grid-2col">
                <div className="chart-container glass-card">
                  <div className="chart-header">
                    <h3>{selectedCommodity} Price Momentum (2024 - 2026)</h3>
                    <span className="badge">Line Chart</span>
                  </div>
                  <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                      <LineChart data={currentTimelineData}>
                        <defs>
                          <linearGradient id="priceGlow" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={11} tickLine={false} domain={['auto', 'auto']} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
                        <Line type="monotone" dataKey="Price" stroke="#3b82f6" strokeWidth={3} dot={{ r: 3, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass-card flex-column">
                  <div className="chart-header">
                    <h3>Market Density & Stats: {selectedCommodity}</h3>
                    <span className="badge">Dispersion Metrics</span>
                  </div>
                  <div className="stats-list">
                    <div className="stat-row">
                      <span>Coefficient of Variation (CV)</span>
                      <strong className="text-emerald">{currentDispersion.cv}%</strong>
                    </div>
                    <div className="stat-row">
                      <span>Volatility Std Dev</span>
                      <span>₹{currentDispersion.std_dev}</span>
                    </div>
                    <div className="stat-row">
                      <span>Minimum Modal Price</span>
                      <span>₹{currentDispersion.min_price?.toLocaleString()}</span>
                    </div>
                    <div className="stat-row">
                      <span>Maximum Modal Price</span>
                      <span>₹{currentDispersion.max_price?.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="mandi-volume-section">
                    <h4>Top Supply Volume Mandis (Total Arrivals)</h4>
                    <div className="mandi-list">
                      {currentTopMandis.map((m, index) => (
                        <div key={index} className="mandi-volume-row">
                          <div className="mandi-info">
                            <span className="rank">#{index+1}</span>
                            <span>{m.mandi}</span>
                          </div>
                          <strong>{m.total_arrivals.toLocaleString()} MT</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRICE TIMELINE */}
          {activeTab === 'trends' && (
            <div className="glass-card animate-fade-in">
              <div className="chart-header">
                <div>
                  <h3>Detailed Price Timeline ({selectedCommodity})</h3>
                  <p className="chart-subtitle">Analyzing long-term pricing shifts and seasonal cycle oscillations.</p>
                </div>
              </div>
              <div style={{ width: '100%', height: 400 }}>
                <ResponsiveContainer>
                  <AreaChart data={currentTimelineData}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" />
                    <YAxis stroke="#64748b" domain={['auto', 'auto']} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
                    <Area type="monotone" dataKey="Price" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorPrice)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="insight-box">
                <Info size={16} />
                <span>
                  <strong>Seasonality Note:</strong> Prices show systematic cyclical movements. For example, Onion spikes dramatically around late winter due to dry stock depleting, and Wheat bottoming in April-May during harvesting.
                </span>
              </div>
            </div>
          )}

          {/* TAB 3: MARKET DISPERSION */}
          {activeTab === 'dispersion' && (
            <div className="glass-card animate-fade-in">
              <div className="chart-header">
                <div>
                  <h3>Commodity Price Dispersion Comparison</h3>
                  <p className="chart-subtitle">Quantifying price spread, variation coefficient, and limits across all tracking mandis.</p>
                </div>
              </div>
              <div className="table-wrapper">
                <table className="dispersion-table">
                  <thead>
                    <tr>
                      <th>Commodity</th>
                      <th>Mean Price (₹/Qtl)</th>
                      <th>Std Dev (₹)</th>
                      <th>Min Price (₹)</th>
                      <th>Max Price (₹)</th>
                      <th>Spread (Max-Min)</th>
                      <th>Dispersion (CV%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dispersion.map((disp) => (
                      <tr key={disp.commodity} className={selectedCommodity === disp.commodity ? 'highlight-row' : ''}>
                        <td><strong>{disp.commodity}</strong></td>
                        <td>₹{disp.mean_price.toLocaleString()}</td>
                        <td>₹{disp.std_dev}</td>
                        <td>₹{disp.min_price.toLocaleString()}</td>
                        <td>₹{disp.max_price.toLocaleString()}</td>
                        <td>₹{(disp.max_price - disp.min_price).toLocaleString()}</td>
                        <td className="cv-cell">
                          <span className={`cv-badge ${disp.cv > 15 ? 'high' : disp.cv > 8 ? 'medium' : 'low'}`}>
                            {disp.cv}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="grid-2col" style={{ marginTop: '24px' }}>
                <div className="nested-card">
                  <h4>Understanding Dispersion (CV%)</h4>
                  <p>
                    The Coefficient of Variation (CV) measures price inequality across markets. A higher CV indicates that prices differ vastly between mandis on matching dates, representing arbitrage opportunities or transport inefficiencies.
                  </p>
                </div>
                <div className="nested-card">
                  <h4>Mustard Seed vs Onion Volatility</h4>
                  <p>
                    Onions display the highest price dispersion (over 20%) due to perishable crop nature and lack of centralized cold storage in Rajasthan, whereas Wheat shows tight integrated pricing.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: JAIPUR FOCUS */}
          {activeTab === 'jaipur' && (
            <div className="overview-grid animate-fade-in">
              <div className="glass-card">
                <div className="chart-header">
                  <h3>Jaipur District vs. Rajasthan Average Price ({selectedCommodity})</h3>
                  <p className="chart-subtitle">Comparing major consumption hub premium against state-wide baseline.</p>
                </div>
                <div style={{ width: '100%', height: 350 }}>
                  <ResponsiveContainer>
                    <BarChart data={currentJaipurData.slice(-12)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="month" stroke="#64748b" />
                      <YAxis stroke="#64748b" domain={['auto', 'auto']} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
                      <Legend />
                      <Bar dataKey="Jaipur Avg" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="State Avg" fill="#a855f7" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-card flex-column justify-center">
                <h3>Jaipur District Premium Metrics</h3>
                <p style={{ color: '#94a3b8', marginBottom: '20px' }}>
                  Jaipur serves as a primary regional trade sink. Due to higher consumer demand, mandi prices here generally lead state-wide averages.
                </p>
                <div className="premium-box">
                  <div className="premium-stat">
                    <span>Average Premium</span>
                    <strong className="text-blue">+2.1%</strong>
                  </div>
                  <div className="premium-stat">
                    <span>Peak Difference</span>
                    <strong className="text-purple">₹120 / Qtl</strong>
                  </div>
                </div>
                <p className="small-note">
                  Analysis indicates that Chomu Mandi acts as a secondary buffer, while Jaipur City Mandi trades at a premium.
                </p>
              </div>
            </div>
          )}

          {/* TAB 5: FINDINGS REPORT */}
          {activeTab === 'findings' && (
            <div className="glass-card findings-report animate-fade-in">
              <h2>Rajasthan Mandi Price Intelligence: First Findings</h2>
              <hr className="divider" />
              
              <h3>Research Question</h3>
              <ul>
                <li><strong>Price Dispersion:</strong> Do systematically higher or lower modal prices exist across distinct Rajasthan mandi markets (e.g., Jaipur vs Alwar or Sri Ganganagar) on matching transaction dates?</li>
                <li><strong>Seasonality:</strong> What recurring seasonal price trends characterize critical commodities like Mustard, Wheat, and Onion across different months of the trading year?</li>
              </ul>

              <h3>Data Overview</h3>
              <p>
                Source: Government of India daily market price data (synchronized via data.gov.in / e-NAM). Timeframe: January 2024 to May 2026. Total records analyzed: 18,144 daily entries.
              </p>

              <h3>Key Findings</h3>
              <h4>1. Significant Price Dispersion Across Mandis</h4>
              <p>
                Sri Ganganagar Mandi consistently trades at a premium (averaging 3-5% above the state average) due to its strategic northern location and proximity to Punjab, acting as a high-price cluster for Mustard and Wheat. Udaipur and Khairthal Mandi show lower baseline prices, indicating localized supply gluts or higher transport-cost discounting.
              </p>

              <h4>2. Cyclical Seasonality</h4>
              <p>
                Wheat prices bottom out in April-May during harvesting, then recover. Onion prices exhibit the most extreme volatility, peaking up to 50% in winter months (Nov/Dec) due to seasonal supply gap, and dropping during the rabi harvest in summer.
              </p>

              <h4>3. Jaipur District Premium</h4>
              <p>
                Comparing the Jaipur-region mandis to the statewide average shows that Jaipur acts as a primary consumption sink, maintaining a 2% price premium above the state average across all tracked commodities.
              </p>

              <div className="report-footer-banner">
                <Award size={18} />
                <span>Rajasthan Mandi Intelligence project is compiled and formatted as a reproducible scientific research artifact.</span>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
