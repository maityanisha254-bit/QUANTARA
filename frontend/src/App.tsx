
import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowUpRight, Bell, BrainCircuit, ChartNoAxesCombined,
  ChevronDown, CircleHelp, LayoutDashboard, Menu, Search,
  Settings2, ShieldCheck, SlidersHorizontal, Sparkles, X,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'

import StockExplorer from './components/StockExplorer'

const API = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

type ApiHealth = { status: string; service?: string }
type Stock = { symbol: string; name: string; price: number; change_pct: number }

const chartData = [
  { time: '09:15', value: 21840 },
  { time: '10:00', value: 21910 },
  { time: '10:45', value: 21872 },
  { time: '11:30', value: 22005 },
  { time: '12:15', value: 21964 },
  { time: '13:00', value: 22088 },
  { time: '13:45', value: 22042 },
  { time: '14:30', value: 22134 },
  { time: '15:15', value: 22102 },
]

const fallbackStocks: Stock[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', price: 0, change_pct: 0 },
  { symbol: 'TCS', name: 'Tata Consultancy Services', price: 0, change_pct: 0 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', price: 0, change_pct: 0 },
  { symbol: 'INFY', name: 'Infosys', price: 0, change_pct: 0 },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', price: 0, change_pct: 0 },
]

function App() {
  const [health, setHealth] = useState<'checking' | 'online' | 'offline'>('checking')
  const [stocks, setStocks] = useState<Stock[]>(fallbackStocks)
  const [search, setSearch] = useState('')
  const [activeNav, setActiveNav] = useState('Overview')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    fetch(`${API}/api/health`)
      .then((r) => {
        if (!r.ok) throw new Error('API unavailable')
        return r.json() as Promise<ApiHealth>
      })
      .then(() => setHealth('online'))
      .catch(() => setHealth('offline'))

    fetch(`${API}/api/stocks`)
      .then((r) => {
        if (!r.ok) throw new Error('Stocks unavailable')
        return r.json()
      })
      .then((data: { items?: Stock[] }) => {
        if (data.items?.length) setStocks(data.items)
      })
      .catch(() => undefined)
  }, [])

  const filteredStocks = useMemo(
    () =>
      stocks.filter((s) =>
        `${s.symbol} ${s.name}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [stocks, search],
  )

  const navItems = [
    { label: 'Overview', icon: LayoutDashboard },
    { label: 'Stock Explorer', icon: Search },
    { label: 'Prediction Centre', icon: BrainCircuit },
    { label: 'Model Laboratory', icon: SlidersHorizontal },
    { label: 'Research & Risk', icon: ShieldCheck },
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <ChartNoAxesCombined size={21} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-name">QUANTARA<span>.</span></div>
            <div className="brand-sub">MARKET INTELLIGENCE</div>
          </div>
          <button
            className="mobile-close icon-button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="nav-list">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${activeNav === label ? 'active' : ''}`}
              onClick={() => {
                setActiveNav(label)
                setMobileOpen(false)
              }}
            >
              <Icon size={17} />
              <span>{label}</span>
              {label === 'Prediction Centre' && (
                <span className="nav-soon">SOON</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <div className="promo-icon"><Sparkles size={16} /></div>
            <div className="promo-title">Research without the noise.</div>
            <p>Build conviction with data, not hype.</p>
          </div>

          <button className="nav-item">
            <Settings2 size={17} />
            <span>Settings</span>
          </button>

          <div className="profile">
            <div className="avatar">A</div>
            <div className="profile-copy">
              <strong>Analyst Workspace</strong>
              <span>Personal account</span>
            </div>
            <ChevronDown size={15} className="muted" />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu icon-button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>

          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="crumb-slash">/</span>
            <strong>{activeNav}</strong>
          </div>

          <div className="top-actions">
            <div className={`api-status ${health}`}>
              <span className="status-dot" />
              {health === 'online'
                ? 'API connected'
                : health === 'offline'
                  ? 'API offline'
                  : 'Connecting API'}
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={18} />
              <i />
            </button>
            <div className="top-avatar">A</div>
          </div>
        </header>

        <div className="page-content">
          {activeNav === 'Stock Explorer' ? (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-line" />
                    MARKET RESEARCH
                  </div>
                  <h1>Explore stocks <em>deeply.</em></h1>
                  <p className="welcome-copy">
                    Historical market data for India's equity markets.
                  </p>
                </div>
              </section>

              <StockExplorer />

              <footer className="footer">
                <span>© 2026 QUANTARA RESEARCH</span>
                <span>
                  <CircleHelp size={13} />
                  Built for clarity. Designed for disciplined research.
                </span>
                <span className="footer-version">FOUNDATION BUILD · 0.1.0</span>
              </footer>
            </>
          ) : activeNav === 'Overview' ? (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-line" />
                    MARKET RESEARCH WORKSPACE
                  </div>
                  <h1>See the market <em>clearly.</em></h1>
                  <p className="welcome-copy">
                    Your research workspace for India's equity markets.
                  </p>
                </div>
                <button className="date-button">
                  <span className="date-dot" />
                  Research environment
                  <ChevronDown size={15} />
                </button>
              </section>

              <div className="demo-banner">
                <span className="demo-pulse" />
                DEMO ENVIRONMENT
                <span className="banner-divider" />
                Index figures below are illustrative, not live quotes or investment signals.
              </div>

              <section className="metric-grid">
                <MetricCard
                  label="NIFTY 50"
                  value="22,104.30"
                  change="+0.84%"
                  positive
                  detail="Illustrative index value"
                />
                <MetricCard
                  label="SENSEX"
                  value="72,831.94"
                  change="+0.62%"
                  positive
                  detail="Illustrative index value"
                />
                <MetricCard
                  label="MARKET BREADTH"
                  value="1,421 : 987"
                  change="Advances / declines"
                  detail="Illustrative breadth snapshot"
                />
                <MetricCard
                  label="MODEL STATUS"
                  value="Not trained"
                  change="Awaiting data pipeline"
                  detail="No forecasts generated"
                  neutral
                />
              </section>

              <section className="content-grid">
                <div className="panel performance-panel">
                  <div className="panel-header">
                    <div>
                      <div className="panel-kicker">
                        MARKET OVERVIEW <span className="live-label">DEMO</span>
                      </div>
                      <h2>Index performance</h2>
                    </div>
                    <button className="period-select">
                      Today <ChevronDown size={14} />
                    </button>
                  </div>

                  <div className="chart-value-row">
                    <div>
                      <strong>22,104.30</strong>
                      <span className="positive-text">
                        <ArrowUpRight size={15} /> +184.60 (0.84%)
                      </span>
                    </div>
                    <span className="chart-caption">Illustrative intraday series</span>
                  </div>

                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={chartData}
                        margin={{ top: 10, right: 4, left: -18, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="marketFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#9d8cff" stopOpacity={0.28} />
                            <stop offset="95%" stopColor="#9d8cff" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#242532" strokeDasharray="3 5" vertical={false} />
                        <XAxis
                          dataKey="time"
                          tick={{ fill: '#77798b', fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          domain={['dataMin - 100', 'dataMax + 100']}
                          tick={{ fill: '#77798b', fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            background: '#171824',
                            border: '1px solid #343548',
                            borderRadius: 10,
                            color: '#fff',
                          }}
                          labelStyle={{ color: '#aaaabd' }}
                        />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="#a696ff"
                          strokeWidth={2.5}
                          fill="url(#marketFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="chart-legend">
                    <span><i className="legend-dot violet" /> NIFTY 50 · illustrative</span>
                    <span>Source: demo dataset</span>
                  </div>
                </div>

                <div className="panel insight-panel">
                  <div className="panel-header">
                    <div>
                      <div className="panel-kicker">QUANTARA INTELLIGENCE</div>
                      <h2>Research pulse</h2>
                    </div>
                    <div className="pulse-icon"><Activity size={17} /></div>
                  </div>

                  <div className="insight-orb">
                    <div className="orb-core"><BrainCircuit size={29} /></div>
                    <div className="orb-ring ring-one" />
                    <div className="orb-ring ring-two" />
                  </div>

                  <div className="insight-state">ENGINE AWAITING DATA</div>
                  <h3>Your research engine<br />starts here.</h3>
                  <p>
                    Connect a licensed market-data source to begin analysing price action,
                    volatility and market structure.
                  </p>
                  <button
                    className="outline-button"
                    onClick={() => setActiveNav('Model Laboratory')}
                  >
                    Explore model lab <ArrowUpRight size={15} />
                  </button>
                </div>
              </section>

              <section className="panel watchlist-panel">
                <div className="panel-header watchlist-heading">
                  <div>
                    <div className="panel-kicker">YOUR UNIVERSE</div>
                    <h2>Market watchlist</h2>
                  </div>
                  <div className="watchlist-tools">
                    <div className="search-box">
                      <Search size={15} />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search symbol or company"
                      />
                    </div>
                    <button className="filter-button">
                      <SlidersHorizontal size={15} /> Filter
                    </button>
                  </div>
                </div>

                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>ASSET</th>
                        <th>LAST PRICE</th>
                        <th>DAY CHANGE</th>
                        <th>DATA STATUS</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStocks.map((stock) => (
                        <tr key={stock.symbol}>
                          <td>
                            <div className="asset-cell">
                              <div className="asset-logo">{stock.symbol.slice(0, 1)}</div>
                              <div>
                                <strong>{stock.symbol}</strong>
                                <span>{stock.name}</span>
                              </div>
                            </div>
                          </td>
                          <td className="price-cell">—</td>
                          <td><span className="neutral-change">Not available</span></td>
                          <td><span className="data-tag">Awaiting data</span></td>
                          <td>
                            <button
                              className="row-action"
                              aria-label={`Explore ${stock.symbol}`}
                              onClick={() => setActiveNav('Stock Explorer')}
                            >
                              <ArrowUpRight size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="table-footer">
                  <span>Showing {filteredStocks.length} tracked symbols</span>
                  <span>Historical data available in Stock Explorer</span>
                </div>
              </section>

              <footer className="footer">
                <span>© 2026 QUANTARA RESEARCH</span>
                <span>
                  <CircleHelp size={13} />
                  Built for clarity. Designed for disciplined research.
                </span>
                <span className="footer-version">FOUNDATION BUILD · 0.1.0</span>
              </footer>
            </>
          ) : (
            <section className="panel" style={{ padding: 28, marginTop: 28 }}>
              <div className="panel-kicker">QUANTARA WORKSPACE</div>
              <h2>{activeNav}</h2>
              <p style={{ color: '#9999ad' }}>
                This module is planned for a future development phase.
              </p>
              <button
                className="outline-button"
                onClick={() => setActiveNav('Overview')}
              >
                Return to overview <ArrowUpRight size={15} />
              </button>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}

function MetricCard({
  label,
  value,
  change,
  positive,
  detail,
  neutral,
}: {
  label: string
  value: string
  change: string
  positive?: boolean
  detail: string
  neutral?: boolean
}) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{label}</span>
        <span className="metric-symbol">
          {label === 'MODEL STATUS' ? <BrainCircuit size={16} /> : <Activity size={16} />}
        </span>
      </div>
      <div className="metric-value">{value}</div>
      <div className={`metric-change ${positive ? 'positive-text' : neutral ? 'neutral-text' : ''}`}>
        {positive && <ArrowUpRight size={14} />}
        {change}
      </div>
      <div className="metric-detail">{detail}</div>
    </div>
  )
}

export default App
