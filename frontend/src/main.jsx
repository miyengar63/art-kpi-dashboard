import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';
import { LayoutDashboard, RefreshCw, CalendarDays, Bug, Clock3, CheckCircle2, AlertCircle, CalendarClock, BarChart3, ShieldCheck, Sun, Moon } from 'lucide-react';
import './styles.css';

const USE_CASES = ['Shift Planning', 'FEPLAS KPI Dashboard', 'Validation Portal'];
const USE_CASE_ICONS = { 'Shift Planning': CalendarClock, 'FEPLAS KPI Dashboard': BarChart3, 'Validation Portal': ShieldCheck };
const SPRINTS = ['All Sprints', 'Sprint 1', 'Sprint 2', 'Sprint 3', 'Sprint 4'];
const PI = '26.4';

// ---- Translations -------------------------------------------------------
const I18N = {
  en: {
    locale: 'en-US', useCases: 'USE CASES', eyebrow: 'PRODUCT DELIVERY / PI',
    subtitle: 'Delivery and quality metrics by use case and sprint',
    dummy: 'Dummy data', refresh: 'Refresh', sprintFilter: 'Sprint', allSprints: 'All Sprints', allSprintsLower: 'All sprints',
    kpiSummary: 'KPI Summary', aggregateNote: 'All-sprint aggregate; chart shows sprint trend', kpiCount: '3 KPIs',
    cycleTime: 'Cycle Time', days: 'days', cycleDetail: 'Average story duration · Ready for Dev → Done',
    defectRatio: 'INT–UAT Defect Ratio', predictability: 'Sprint Predictability',
    defectDetail: (u, i) => `${u} UAT / ${i} INT defects · aggregated counts`,
    predDetail: (c, m) => `${c} completed / ${m} committed stories`,
    cycleChartSub: 'Average story Ready for Dev → Done (days)', bySprint: 'By sprint', avgCycle: 'Average cycle time',
    commitVsDone: 'Committed vs Completed', commitSub: 'Sprint commitment and delivery', committed: 'Committed', completed: 'Completed',
    tableTitle: 'Sprint / Release Details', currentUseCase: 'Current use case',
    tableSub: (n) => `All ${n} sprints of PI ${PI}`, highlighted: (s) => ` · ${s} highlighted`,
    thSprint: 'SPRINT', thRelease: 'RELEASE', thCycle: 'CYCLE TIME', thInt: 'INT DEFECTS', thUat: 'UAT DEFECTS',
    thRatio: 'UAT / INT DEFECT RATIO', thPred: 'SPRINT PREDICTABILITY', piTotal: `PI ${PI} Total`, noRelease: 'No release',
    foot: 'Dummy data · cycle time is story-weighted; ratios and predictability use summed counts', updated: 'Updated',
    footer: 'ART Pulse · Interactive dummy prototype · Jira integration to be added',
    toDark: 'Switch to dark theme', toLight: 'Switch to light theme', language: 'Language'
  },
  de: {
    locale: 'de-DE', useCases: 'ANWENDUNGSFÄLLE', eyebrow: 'PRODUKTLIEFERUNG / PI',
    subtitle: 'Liefer- und Qualitätskennzahlen nach Anwendungsfall und Sprint',
    dummy: 'Dummy-Daten', refresh: 'Aktualisieren', sprintFilter: 'Sprint', allSprints: 'Alle Sprints', allSprintsLower: 'Alle Sprints',
    kpiSummary: 'KPI-Übersicht', aggregateNote: 'Aggregat aller Sprints; Diagramm zeigt den Sprint-Verlauf', kpiCount: '3 KPIs',
    cycleTime: 'Zykluszeit', days: 'Tage', cycleDetail: 'Durchschnittliche Story-Dauer · Ready for Dev → Done',
    defectRatio: 'INT-UAT-Fehlerquote', predictability: 'Sprint-Vorhersagbarkeit',
    defectDetail: (u, i) => `${u} UAT- / ${i} INT-Fehler · aggregierte Summen`,
    predDetail: (c, m) => `${c} abgeschlossen / ${m} zugesagte Stories`,
    cycleChartSub: 'Durchschnittliche Story-Dauer Ready for Dev → Done (Tage)', bySprint: 'Nach Sprint', avgCycle: 'Ø Zykluszeit',
    commitVsDone: 'Zugesagt vs. Abgeschlossen', commitSub: 'Sprint-Zusage und Lieferung', committed: 'Zugesagt', completed: 'Abgeschlossen',
    tableTitle: 'Sprint- / Release-Details', currentUseCase: 'Aktueller Anwendungsfall',
    tableSub: (n) => `Alle ${n} Sprints der PI ${PI}`, highlighted: (s) => ` · ${s} hervorgehoben`,
    thSprint: 'SPRINT', thRelease: 'RELEASE', thCycle: 'ZYKLUSZEIT', thInt: 'INT-FEHLER', thUat: 'UAT-FEHLER',
    thRatio: 'UAT-/INT-FEHLERQUOTE', thPred: 'SPRINT-VORHERSAGBARKEIT', piTotal: `PI ${PI} Gesamt`, noRelease: 'Kein Release',
    foot: 'Dummy-Daten · Zykluszeit ist Story-gewichtet; Quoten und Vorhersagbarkeit nutzen summierte Zählwerte', updated: 'Aktualisiert',
    footer: 'ART Pulse · Interaktiver Dummy-Prototyp · Jira-Integration folgt',
    toDark: 'Zum dunklen Design wechseln', toLight: 'Zum hellen Design wechseln', language: 'Sprache'
  }
};

// ---- Chart colours per theme (recharts takes inline colours) -------------
const CHART = {
  light: { grid: '#edf0f5', tick: '#8a93a3', accent: '#5479e8', soft: '#dfe6f5', tipBg: '#ffffff', tipBorder: '#e9edf4', tipText: '#202a3b' },
  dark: { grid: '#262e40', tick: '#8893a8', accent: '#7d9bff', soft: '#34405e', tipBg: '#161c2b', tipBorder: '#2b3550', tipText: '#e4e9f2' }
};

function load(key, fallback) {
  try { return window.localStorage.getItem(key) || fallback; } catch { return fallback; }
}
function save(key, value) {
  try { window.localStorage.setItem(key, value); } catch { /* storage unavailable */ }
}

// Story-level mock records let cycle time be calculated as the average of each story's Ready for Dev → Done duration.
// Every PI has 4 sprints; keep all 4 entries per use case (use empty stories / zeros for sprints not yet started).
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
  const [theme, setTheme] = useState(() => load('art-theme', window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const [lang, setLang] = useState(() => load('art-lang', (navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en'));

  const t = I18N[lang];
  const c = CHART[theme];

  useEffect(() => { document.documentElement.setAttribute('data-theme', theme); save('art-theme', theme); }, [theme]);
  useEffect(() => { document.documentElement.setAttribute('lang', lang); save('art-lang', lang); }, [lang]);

  // Number / label helpers that follow the selected language.
  const num = (n, d = 0) => n.toLocaleString(t.locale, { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (n, d = 0) => `${num(n, d)}${lang === 'de' ? ' %' : '%'}`;
  const sprintLabel = (s) => (s === 'All Sprints' ? t.allSprints : s);

  // All 4 sprints of the current PI for the selected use case.
  const rows = useMemo(() => {
    return Object.entries(MOCK[useCase]).map(([name, row]) => ({
      sprint: name,
      release: row.release,
      cycle: row.stories.length ? row.stories.reduce((sum, days) => sum + days, 0) / row.stories.length : 0,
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

  // Details table always shows every sprint of the current PI (4 per PI).
  // The Sprint filter only highlights the matching row; it never removes rows.
  const detailsRows = rows;
  const piTotal = {
    int: rows.reduce((s, r) => s + r.int, 0),
    uat: rows.reduce((s, r) => s + r.uat, 0),
    committed: rows.reduce((s, r) => s + r.committed, 0),
    completed: rows.reduce((s, r) => s + r.completed, 0),
    storyCount: rows.reduce((s, r) => s + r.storyCount, 0),
    storyDays: rows.reduce((s, r) => s + r.cycle * r.storyCount, 0)
  };
  const allReleaseNames = [...new Set(rows.map(r => r.release))].join(', ');

  function refresh() {
    setLoading(true);
    setLastUpdated(new Date());
    window.setTimeout(() => setLoading(false), 450);
  }

  const metrics = [
    { title: t.cycleTime, value: `${num(cycle, 1)} ${t.days}`, detail: t.cycleDetail, icon: Clock3, tone: 'blue' },
    { title: t.defectRatio, value: pct(defectRatio, 1), detail: t.defectDetail(uatCount, intCount), icon: Bug, tone: 'purple' },
    { title: t.predictability, value: pct(completion), detail: t.predDetail(completed, committed), icon: CheckCircle2, tone: 'green' }
  ];

  const tooltipStyle = { background: c.tipBg, border: `1px solid ${c.tipBorder}`, borderRadius: 8, color: c.tipText, fontSize: 12 };
  const tooltipLabel = { color: c.tipText };
  const axisTick = { fill: c.tick, fontSize: 11 };

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><LayoutDashboard size={19}/></div><span>ART <b>Pulse</b></span></div>
      <div className="side-label">{t.useCases}</div>
      {USE_CASES.map(uc => { const Icon = USE_CASE_ICONS[uc]; return <button key={uc} type="button" title={uc} aria-current={useCase === uc ? 'page' : undefined}
        className={`nav-item nav-btn${useCase === uc ? ' active' : ''}`} onClick={() => { setUseCase(uc); setSprint('All Sprints'); }}><Icon size={17}/> <span>{uc}</span></button>; })}
      <div className="side-bottom"><div className="avatar">D</div><div><b>Demo User</b><small>ART Leadership</small></div></div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div><div className="eyebrow">{t.eyebrow} {PI}</div><h1>ART KPI Dashboard</h1><p className="subtitle">{t.subtitle}</p></div>
        <div className="top-actions">
          <span className="status"><span/> {t.dummy}</span>
          <div className="segmented seg-sm" role="group" aria-label={t.language}>
            {['en', 'de'].map(l => <button key={l} type="button" className={lang === l ? 'on' : ''} aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}
          </div>
          <button type="button" className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title={theme === 'dark' ? t.toLight : t.toDark} aria-label={theme === 'dark' ? t.toLight : t.toDark}>
            {theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}
          </button>
          <button className="refresh" onClick={refresh}><RefreshCw size={15} className={loading ? 'spin' : ''}/> {t.refresh}</button>
        </div>
      </header>

      <section className="filters">
        <div className="filter-group"><span className="filter-label">{t.sprintFilter}</span>
          <div className="segmented" role="tablist" aria-label={t.sprintFilter}>{SPRINTS.map(sp => <button key={sp} type="button" role="tab" aria-selected={sprint === sp}
            className={sprint === sp ? 'on' : ''} onClick={() => setSprint(sp)}>{sprintLabel(sp)}</button>)}</div>
        </div>
        <div className="filter-date"><CalendarDays size={16}/><span>PI {PI} · {sprint === 'All Sprints' ? t.allSprintsLower : sprint}</span></div>
      </section>

      <div className="section-heading"><div><h2>{t.kpiSummary}</h2><p>{useCase} · {sprint === 'All Sprints' ? t.aggregateNote : sprint}</p></div><span className="pill">{t.kpiCount}</span></div>
      <section className="metric-grid">{metrics.map(m => <article className="metric-card" key={m.title}>
        <div className="metric-top"><span className={`metric-icon ${m.tone}`}><m.icon size={18}/></span><span className="metric-menu">•••</span></div>
        <div className="metric-title">{m.title}</div><div className="metric-value">{m.value}</div><div className="metric-detail">{m.detail}</div>
      </article>)}</section>

      <section className="chart-grid">
        <article className="panel"><div className="panel-head"><div><h3>{t.cycleTime}</h3><p>{t.cycleChartSub}</p></div><span className="small-select">{sprint === 'All Sprints' ? t.bySprint : sprint}</span></div>
          <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={filtered} margin={{top:8,right:8,left:-18,bottom:0}}><defs><linearGradient id="cycleFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c.accent} stopOpacity={0.25}/><stop offset="100%" stopColor={c.accent} stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={c.grid}/><XAxis dataKey="sprint" axisLine={false} tickLine={false} tick={axisTick}/><YAxis axisLine={false} tickLine={false} tick={{fill:c.tick,fontSize:12}} tickFormatter={v => num(v)}/><Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabel} itemStyle={tooltipLabel} formatter={(v) => [`${num(Number(v), 1)} ${t.days}`, t.avgCycle]}/><Area type="monotone" dataKey="cycle" name={t.cycleTime} stroke={c.accent} strokeWidth={2.5} fill="url(#cycleFill)"/></AreaChart></ResponsiveContainer></div>
        </article>
        <article className="panel"><div className="panel-head"><div><h3>{t.commitVsDone}</h3><p>{t.commitSub}</p></div><span className="legend"><i/> {t.committed} <i className="done"/> {t.completed}</span></div>
          <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={filtered} margin={{top:8,right:8,left:-18,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={c.grid}/><XAxis dataKey="sprint" axisLine={false} tickLine={false} tick={axisTick}/><YAxis axisLine={false} tickLine={false} tick={{fill:c.tick,fontSize:12}}/><Tooltip contentStyle={tooltipStyle} labelStyle={tooltipLabel} itemStyle={tooltipLabel} cursor={{fill: theme === 'dark' ? 'rgba(125,155,255,.08)' : 'rgba(84,121,232,.06)'}}/><Bar dataKey="committed" name={t.committed} fill={c.soft} radius={[4,4,0,0]}/><Bar dataKey="completed" name={t.completed} fill={c.accent} radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div>
        </article>
      </section>

      <section className="panel table-panel"><div className="panel-head"><div><h3>{t.tableTitle}</h3><p>{t.currentUseCase}: {useCase} · {t.tableSub(rows.length)}{sprint !== 'All Sprints' ? t.highlighted(sprint) : ''}</p></div><span className="small-select">{allReleaseNames || t.noRelease}</span></div>
        <div className="table-scroll"><table><thead><tr><th>{t.thSprint}</th><th>{t.thRelease}</th><th>{t.thCycle}</th><th>{t.thInt}</th><th>{t.thUat}</th><th>{t.thRatio}</th><th>{t.thPred}</th></tr></thead><tbody>
          {detailsRows.map(row => <tr key={row.sprint} className={sprint === row.sprint ? 'selected' : ''}>
            <td><b>{row.sprint}</b></td>
            <td>{row.release}</td>
            <td>{num(row.cycle, 1)} {t.days}</td>
            <td>{row.int}</td>
            <td>{row.uat}</td>
            <td><span className="ratio">{pct(row.int ? row.uat / row.int * 100 : 0, 1)}</span></td>
            <td>{row.completed} / {row.committed} ({pct(row.committed ? row.completed / row.committed * 100 : 0)})</td>
          </tr>)}
          <tr className="total-row">
            <td><b>{t.piTotal}</b></td>
            <td>{allReleaseNames}</td>
            <td>{num(piTotal.storyCount ? piTotal.storyDays / piTotal.storyCount : 0, 1)} {t.days}</td>
            <td>{piTotal.int}</td>
            <td>{piTotal.uat}</td>
            <td><span className="ratio">{pct(piTotal.int ? piTotal.uat / piTotal.int * 100 : 0, 1)}</span></td>
            <td>{piTotal.completed} / {piTotal.committed} ({pct(piTotal.committed ? piTotal.completed / piTotal.committed * 100 : 0)})</td>
          </tr>
        </tbody></table></div>
        <div className="table-foot"><span><AlertCircle size={14}/> {t.foot}</span><span>{t.updated} {lastUpdated.toLocaleTimeString(t.locale, {hour:'2-digit',minute:'2-digit'})}</span></div>
      </section>
      <footer>{t.footer}</footer>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
