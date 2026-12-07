import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';
import { LayoutDashboard, ChevronDown, RefreshCw, CalendarDays, Layers, Bug, Clock3, CheckCircle2, AlertCircle, ArrowUpRight } from 'lucide-react';
import './styles.css';

const fallback = {
  products: ['Vehicle', 'Valet Parking', 'TABA', 'Landing Page'],
  pis: ['26.4', '26.3', '26.2'],
  sprints: ['Sprint 1', 'Sprint 2', 'Sprint 3'],
  summary: {
    cycleTime: { averageDays: 6.4, completedStories: 42, trend: -8 },
    defectRatio: { intDefects: 20, uatDefects: 5, percentage: 25, trend: -3 },
    predictability: { committedStories: 20, completedStories: 16, percentage: 80, trend: 4 }
  },
  cycleTrend: [
    { name: 'S1', days: 8.2 }, { name: 'S2', days: 7.6 }, { name: 'S3', days: 7.1 },
    { name: 'S4', days: 6.8 }, { name: 'S5', days: 6.4 }, { name: 'S6', days: 6.1 }
  ],
  sprintData: [
    { sprint: 'Sprint 1', committed: 24, completed: 20 },
    { sprint: 'Sprint 2', committed: 22, completed: 18 },
    { sprint: 'Sprint 3', committed: 20, completed: 16 },
    { sprint: 'Sprint 4', committed: 25, completed: 22 },
    { sprint: 'Sprint 5', committed: 21, completed: 19 }
  ],
  productsData: [
    { product: 'Vehicle', cycle: 6.4, int: 20, uat: 5, committed: 20, completed: 16 },
    { product: 'Valet Parking', cycle: 5.8, int: 14, uat: 2, committed: 18, completed: 16 },
    { product: 'TABA', cycle: 7.2, int: 18, uat: 4, committed: 22, completed: 18 },
    { product: 'Landing Page', cycle: 4.9, int: 11, uat: 1, committed: 16, completed: 15 }
  ]
};

function App() {
  const [data, setData] = useState(fallback);
  const [product, setProduct] = useState('All Products');
  const [pi, setPi] = useState('26.4');
  const [sprint, setSprint] = useState('All Sprints');
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [loading, setLoading] = useState(false);

  async function refresh() {
    // GitHub Pages demo: all sample data is embedded in the frontend.
    // No Java backend or Jira connection is required for this prototype.
    setLoading(true);
    setData(fallback);
    setLastUpdated(new Date());
    setLoading(false);
  }

  useEffect(() => { refresh(); }, []);

  const selected = product === 'All Products'
    ? data.productsData
    : data.productsData.filter(p => p.product === product);

  const cycle = selected.length ? selected.reduce((a, p) => a + p.cycle, 0) / selected.length : 0;
  const intCount = selected.reduce((a, p) => a + p.int, 0);
  const uatCount = selected.reduce((a, p) => a + p.uat, 0);
  const defectRatio = intCount ? (uatCount / intCount) * 100 : 0;
  const committed = selected.reduce((a, p) => a + p.committed, 0);
  const completed = selected.reduce((a, p) => a + p.completed, 0);
  const predictability = committed ? (completed / committed) * 100 : 0;

  const metrics = [
    { title: 'Cycle Time', value: `${cycle.toFixed(1)} days`, detail: 'Ready → Done', icon: Clock3, change: '↓ 8% vs previous PI', tone: 'blue' },
    { title: 'INT–UAT Defect Ratio', value: `${defectRatio.toFixed(1)}%`, detail: `${uatCount} UAT / ${intCount} INT defects`, icon: Bug, change: '↓ 3 pts vs previous PI', tone: 'purple' },
    { title: 'Sprint Predictability', value: `${predictability.toFixed(0)}%`, detail: `${completed} / ${committed} stories`, icon: CheckCircle2, change: '↑ 4 pts vs previous PI', tone: 'green' }
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><LayoutDashboard size={19}/></div><span>ART <b>Pulse</b></span></div>
        <div className="side-label">WORKSPACE</div>
        <div className="nav-item active"><LayoutDashboard size={17}/> Executive Overview</div>
        <div className="nav-item"><Layers size={17}/> Product Delivery</div>
        <div className="nav-item"><Bug size={17}/> Quality</div>
        <div className="side-bottom"><div className="avatar">M</div><div><b>Demo User</b><small>ART Leadership</small></div></div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div><div className="eyebrow">PRODUCT MANAGEMENT COCKPIT / PI 26.4</div><h1>Executive Overview</h1><p className="subtitle">A delivery and quality snapshot across your ART</p></div>
          <div className="top-actions"><span className="status"><span/> Demo data</span><button className="refresh" onClick={refresh}><RefreshCw size={15} className={loading ? 'spin' : ''}/> Refresh</button></div>
        </header>

        <section className="filters">
          <Filter label="Product" value={product} options={['All Products', ...data.products]} onChange={setProduct}/>
          <Filter label="Program Increment" value={pi} options={data.pis} onChange={setPi}/>
          <Filter label="Sprint" value={sprint} options={['All Sprints', ...data.sprints]} onChange={setSprint}/>
          <div className="filter-date"><CalendarDays size={16}/><span>PI: Oct 15 – Jan 24</span></div>
        </section>

        <div className="section-heading"><div><h2>KPI Summary</h2><p>Performance for the selected product and PI</p></div><span className="pill">3 KPIs tracked</span></div>
        <section className="metric-grid">
          {metrics.map((m) => <article className="metric-card" key={m.title}>
            <div className="metric-top"><span className={`metric-icon ${m.tone}`}><m.icon size={18}/></span><span className="metric-menu">•••</span></div>
            <div className="metric-title">{m.title}</div><div className="metric-value">{m.value}</div>
            <div className="metric-detail">{m.detail}</div><div className="metric-change"><ArrowUpRight size={14}/>{m.change}</div>
          </article>)}
        </section>

        <section className="chart-grid">
          <article className="panel">
            <div className="panel-head"><div><h3>Cycle Time Trend</h3><p>Average Ready → Done duration</p></div><span className="small-select">By sprint <ChevronDown size={14}/></span></div>
            <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data.cycleTrend} margin={{top:8,right:8,left:-18,bottom:0}}><defs><linearGradient id="cycleFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5479e8" stopOpacity={0.2}/><stop offset="100%" stopColor="#5479e8" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill:'#8a93a3',fontSize:12}}/><YAxis axisLine={false} tickLine={false} tick={{fill:'#8a93a3',fontSize:12}}/><Tooltip/><Area type="monotone" dataKey="days" stroke="#5479e8" strokeWidth={2.5} fill="url(#cycleFill)" /></AreaChart></ResponsiveContainer></div>
          </article>
          <article className="panel">
            <div className="panel-head"><div><h3>Committed vs Completed</h3><p>Stories per sprint</p></div><span className="legend"><i/> Committed <i className="done"/> Completed</span></div>
            <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.sprintData} margin={{top:8,right:8,left:-18,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="sprint" axisLine={false} tickLine={false} tick={{fill:'#8a93a3',fontSize:11}}/><YAxis axisLine={false} tickLine={false} tick={{fill:'#8a93a3',fontSize:12}}/><Tooltip/><Bar dataKey="committed" fill="#dfe6f5" radius={[4,4,0,0]}/><Bar dataKey="completed" fill="#5479e8" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div>
          </article>
        </section>

        <section className="panel table-panel">
          <div className="panel-head"><div><h3>Product Breakdown</h3><p>Delivery and quality metrics by product</p></div><button className="text-button">View details <ArrowUpRight size={14}/></button></div>
          <div className="table-scroll"><table><thead><tr><th>PRODUCT</th><th>CYCLE TIME</th><th>INT DEFECTS</th><th>UAT DEFECTS</th><th>DEFECT RATIO</th><th>COMPLETED</th><th>PREDICTABILITY</th></tr></thead><tbody>
            {selected.map(p => <tr key={p.product}><td><span className="product-dot">{p.product.slice(0,1)}</span><b>{p.product}</b></td><td>{p.cycle.toFixed(1)} days</td><td>{p.int}</td><td>{p.uat}</td><td><span className="ratio">{(p.uat/p.int*100).toFixed(1)}%</span></td><td>{p.completed} / {p.committed}</td><td><div className="progress-cell"><div className="progress"><span style={{width:`${p.completed/p.committed*100}%`}}/></div><b>{(p.completed/p.committed*100).toFixed(0)}%</b></div></td></tr>)}
          </tbody></table></div>
          <div className="table-foot"><span><AlertCircle size={14}/> Values are illustrative mock data</span><span>Last refreshed {lastUpdated.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span></div>
        </section>
        <footer>ART Pulse · Dummy prototype · Jira integration not configured</footer>
      </main>
    </div>
  );
}

function Filter({ label, value, options, onChange }) {
  return <label className="filter"><span>{label}</span><div><select value={value} onChange={e => onChange(e.target.value)}>{options.map(o => <option key={o}>{o}</option>)}</select><ChevronDown size={14}/></div></label>;
}

createRoot(document.getElementById('root')).render(<App />);
