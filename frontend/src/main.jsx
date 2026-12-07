import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';
import { LayoutDashboard, RefreshCw, CalendarDays, Layers, Bug, Clock3, CheckCircle2, AlertCircle, ArrowUpRight, ChevronDown } from 'lucide-react';
import './styles.css';

const USE_CASES = ['Shift Planning', 'FEPLAS KPI Dashboard', 'Validation Portal'];
const SPRINTS = ['All Sprints', 'Sprint 1', 'Sprint 2', 'Sprint 3', 'Sprint 4'];
const PI = '26.4';
const RELEASES = ['26.4-R1', '26.4-R2'];

// Story-level mock records let cycle time be calculated as the average of each story's Ready for Dev → Done duration.
const MOCK = {
  'Shift Planning': {
    'Sprint 1': { release: '26.4-R1', stories: [5, 7, 6, 4, 8, 6], committed: 24, completed: 20, int: 18, uat: 4 },
    'Sprint 2': { release: '26.4-R1', stories: [6, 5, 9, 7, 6, 5], committed: 22, completed: 19, int: 16, uat: 3 },
    'Sprint 3': { release: '26.4-R1', stories: [4, 6, 5, 7, 8, 6], committed: 20, completed: 17, int: 14, uat: 4 },
    'Sprint 4': { release: '26.4-R2', stories: [5, 4, 6, 7, 5, 8], committed: 25, completed: 22, int: 17, uat: 2 }
  },
  'FEPLAS KPI Dashboard': {
    'Sprint 1': { release: '26.4-R1', stories: [4, 5, 7, 6, 5], committed: 18, completed: 16, int: 12, uat: 2 },
    'Sprint 2': { release: '26.4-R1', stories: [5, 6, 4, 8, 5], committed: 20, completed: 18, int: 10, uat: 3 },
    'Sprint 3': { release: '26.4-R1', stories: [3, 5, 6, 5, 7], committed: 21, completed: 19, int: 13, uat: 2 },
    'Sprint 4': { release: '26.4-R2', stories: [4, 5, 5, 6, 4], committed: 22, completed: 20, int: 11, uat: 1 }
  },
  'Validation Portal': {
    'Sprint 1': { release: '26.4-R1', stories: [7, 8, 6, 9, 7], committed: 16, completed: 13, int: 15, uat: 5 },
    'Sprint 2': { release: '26.4-R1', stories: [6, 7, 8, 5, 6], committed: 18, completed: 15, int: 14, uat: 4 },
    'Sprint 3': { release: '26.4-R1', stories: [5, 6, 7, 8, 6], committed: 19, completed: 17, int: 12, uat: 3 },
    'Sprint 4': { release: '26.4-R2', stories: [6, 5, 7, 6, 8], committed: 20, completed: 18, int: 13, uat: 3 }
  }
};

function App() {
  const [useCase, setUseCase] = useState(USE_CASES[0]);
  const [sprint, setSprint] = useState('All Sprints');
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const rows = useMemo(() => {
    const sprints = Object.entries(MOCK[useCase]);
    return sprints.map(([name, row]) => ({
      sprint: name,
      release: row.release,
      cycle: row.stories.reduce((sum, days) => sum + days, 0) / row.stories.length,
      storyCount: row.stories.length,
      committed: row.committed,
      completed: row.completed,
      int: row.int,
      uat: row.uat
    }));
  }, [useCase]);

  const filtered = sprint === 'All Sprints' ? rows : rows.filter(r => r.sprint === sprint);
  const storyDays = filtered.reduce((sum, row) => sum + row.cycle * row.storyCount, 0);
  const storyCount = filtered.reduce((sum, row) => sum + row.storyCount, 0);
  const cycle = storyCount ? storyDays / storyCount : 0;
  const intCount = filtered.reduce((sum, row) => sum + row.int, 0);
  const uatCount = filtered.reduce((sum, row) => sum + row.uat, 0);
  const defectRatio = intCount ? (uatCount / intCount) * 100 : 0;
  const committed = filtered.reduce((sum, row) => sum + row.committed, 0);
  const completed = filtered.reduce((sum, row) => sum + row.completed, 0);
  const completion = committed ? (completed / committed) * 100 : 0;
  const releaseNames = [...new Set(filtered.map(r => r.release))].join(', ');
  // In All Sprints mode, the details table rolls records up by release so the
  // quality ratio is visible per release. Selecting one sprint shows that sprint only.
  const detailsRows = sprint === 'All Sprints'
    ? Object.values(filtered.reduce((groups, row) => {
        const g = groups[row.release] || (groups[row.release] = {
          sprint: 'All Sprints', release: row.release, weightedCycle: 0, storyCount: 0,
          committed: 0, completed: 0, int: 0, uat: 0
        });
        g.weightedCycle += row.cycle * row.storyCount;
        g.storyCount += row.storyCount;
        g.committed += row.committed;
        g.completed += row.completed;
        g.int += row.int;
        g.uat += row.uat;
        return groups;
      }, {})).map(g => ({ ...g, cycle: g.storyCount ? g.weightedCycle / g.storyCount : 0 }))
    : filtered;

  function refresh() {
    setLoading(true);
    setLastUpdated(new Date());
    window.setTimeout(() => setLoading(false), 450);
  }

  const metrics = [
    { title: 'Cycle Time', value: `${cycle.toFixed(1)} days`, detail: 'Average story duration · Ready for Dev → Done', icon: Clock3, tone: 'blue' },
    { title: 'INT–UAT Defect Ratio', value: `${defectRatio.toFixed(1)}%`, detail: `${uatCount} UAT / ${intCount} INT defects · aggregated counts`, icon: Bug, tone: 'purple' },
    { title: 'Sprint Predictability', value: `${completion.toFixed(0)}%`, detail: `${completed} completed / ${committed} committed stories`, icon: CheckCircle2, tone: 'green' }
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><LayoutDashboard size={19}/></div><span>ART <b>Pulse</b></span></div>
      <div className="side-label">WORKSPACE</div>
      <div className="nav-item active"><LayoutDashboard size={17}/> KPI Overview</div>
      <div className="nav-item"><Layers size={17}/> Use Case Delivery</div>
      <div className="nav-item"><Bug size={17}/> Quality</div>
      <div className="side-bottom"><div className="avatar">D</div><div><b>Demo User</b><small>ART Leadership</small></div></div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div><div className="eyebrow">PRODUCT DELIVERY / PI {PI}</div><h1>ART KPI Dashboard</h1><p className="subtitle">Delivery and quality metrics by use case and sprint</p></div>
        <div className="top-actions"><span className="status"><span/> Dummy data</span><button className="refresh" onClick={refresh}><RefreshCw size={15} className={loading ? 'spin' : ''}/> Refresh</button></div>
      </header>

      <section className="filters">
        <Filter label="Use Case" value={useCase} options={USE_CASES} onChange={v => { setUseCase(v); setSprint('All Sprints'); }}/>
        <Filter label="Sprint" value={sprint} options={SPRINTS} onChange={setSprint}/>
        <div className="filter-date"><CalendarDays size={16}/><span>PI {PI} · {sprint === 'All Sprints' ? 'All sprints' : sprint}</span></div>
      </section>

      <div className="section-heading"><div><h2>KPI Summary</h2><p>{useCase} · {sprint === 'All Sprints' ? 'All-sprint aggregate; chart shows sprint trend' : sprint}</p></div><span className="pill">3 KPIs</span></div>
      <section className="metric-grid">{metrics.map(m => <article className="metric-card" key={m.title}>
        <div className="metric-top"><span className={`metric-icon ${m.tone}`}><m.icon size={18}/></span><span className="metric-menu">•••</span></div>
        <div className="metric-title">{m.title}</div><div className="metric-value">{m.value}</div><div className="metric-detail">{m.detail}</div>
      </article>)}</section>

      <section className="chart-grid">
        <article className="panel"><div className="panel-head"><div><h3>Cycle Time</h3><p>Average story Ready for Dev → Done (days)</p></div><span className="small-select">{sprint === 'All Sprints' ? 'By sprint' : sprint}</span></div>
          <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={filtered} margin={{top:8,right:8,left:-18,bottom:0}}><defs><linearGradient id="cycleFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5479e8" stopOpacity={0.2}/><stop offset="100%" stopColor="#5479e8" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="sprint" axisLine={false} tickLine={false} tick={{fill:'#8a93a3',fontSize:11}}/><YAxis axisLine={false} tickLine={false} tick={{fill:'#8a93a3',fontSize:12}}/><Tooltip formatter={(v) => [`${Number(v).toFixed(1)} days`, 'Average cycle time']}/><Area type="monotone" dataKey="cycle" name="Cycle time" stroke="#5479e8" strokeWidth={2.5} fill="url(#cycleFill)"/></AreaChart></ResponsiveContainer></div>
        </article>
        <article className="panel"><div className="panel-head"><div><h3>Committed vs Completed</h3><p>Sprint commitment and delivery</p></div><span className="legend"><i/> Committed <i className="done"/> Completed</span></div>
          <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={filtered} margin={{top:8,right:8,left:-18,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="sprint" axisLine={false} tickLine={false} tick={{fill:'#8a93a3',fontSize:11}}/><YAxis axisLine={false} tickLine={false} tick={{fill:'#8a93a3',fontSize:12}}/><Tooltip/><Bar dataKey="committed" name="Committed" fill="#dfe6f5" radius={[4,4,0,0]}/><Bar dataKey="completed" name="Completed" fill="#5479e8" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div>
        </article>
      </section>

      <section className="panel table-panel"><div className="panel-head"><div><h3>Sprint / Release Details</h3><p>Current use case: {useCase} · {sprint === 'All Sprints' ? 'All sprint rows; summary KPIs aggregate the full selection' : 'Selected sprint only'}</p></div><span className="small-select">{releaseNames || 'No release'}</span></div>
        <div className="table-scroll"><table><thead><tr><th>SPRINT</th><th>RELEASE</th><th>CYCLE TIME</th><th>INT DEFECTS</th><th>UAT DEFECTS</th><th>UAT / INT DEFECT RATIO</th><th>SPRINT PREDICTABILITY</th></tr></thead><tbody>
          {detailsRows.map(row => <tr key={`${row.release}-${row.sprint}`}><td><b>{sprint === 'All Sprints' ? 'All Sprints' : row.sprint}</b></td><td>{row.release}</td><td>{row.cycle.toFixed(1)} days</td><td>{row.int}</td><td>{row.uat}</td><td><span className="ratio">{row.int ? (row.uat / row.int * 100).toFixed(1) : '0.0'}%</span></td><td>{row.completed} / {row.committed} ({row.committed ? (row.completed / row.committed * 100).toFixed(0) : 0}%)</td></tr>)}
        </tbody></table></div>
        <div className="table-foot"><span><AlertCircle size={14}/> Dummy data · cycle time is story-weighted; ratios and predictability use summed counts</span><span>Updated {lastUpdated.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span></div>
      </section>
      <footer>ART Pulse · Interactive dummy prototype · Jira integration to be added</footer>
    </main>
  </div>;
}

function Filter({ label, value, options, onChange }) {
  return <label className="filter"><span>{label}</span><div><select value={value} onChange={e => onChange(e.target.value)}>{options.map(o => <option key={o} value={o}>{o}</option>)}</select><ChevronDown size={14}/></div></label>;
}

createRoot(document.getElementById('root')).render(<App />);
