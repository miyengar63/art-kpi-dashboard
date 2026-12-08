import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, BarChart, Bar, Cell, LabelList, CartesianGrid, ReferenceLine } from 'recharts';
import { LayoutDashboard, LayoutGrid, RefreshCw, CalendarClock, BarChart3, ShieldCheck, Sun, Moon } from 'lucide-react';
import './styles.css';

const OVERVIEW = '__overview';
const USE_CASES = ['Shift Planning', 'FEPLAS KPI Dashboard', 'Validation Portal'];
const USE_CASE_ICONS = { 'Shift Planning': CalendarClock, 'FEPLAS KPI Dashboard': BarChart3, 'Validation Portal': ShieldCheck };
const SPRINTS = ['Sprint 1', 'Sprint 2', 'Sprint 3', 'Sprint 4']; // every PI has 4 sprints
const ALL = 'All Sprints';
const PI = '26.4';

// KPI targets. Adjust here once the real thresholds are agreed.
const TARGETS = { cycle: 6.0, ratio: 20, pred: 85 };

// ---- Translations -------------------------------------------------------
const I18N = {
  en: {
    locale: 'en-US', overview: 'ART NERD Overview', overviewLabel: 'OVERVIEW', useCases: 'USE CASES',
    eyebrow: 'PRODUCT DELIVERY',
    dummy: 'Dummy data', updated: 'Updated', refresh: 'Refresh', sprintFilter: 'Sprint', allSprints: 'All Sprints',
    cycleTime: 'Cycle time', defectRatio: 'UAT / INT defect ratio', predictability: 'Sprint predictability',
    days: 'days', dayShort: 'd',
    onTarget: 'On target', offTarget: 'Off target', target: 'Target', firstSprint: 'First sprint of the PI',
    sprintAverage: 'PI aggregate', summaryTitle: 'Delivery summary', allOnTarget: 'All KPIs are meeting their targets.', needsAttention: 'Requires attention',
    vs: 'vs', kpisOnTarget: (n) => `${n} of 3 KPIs on target`,
    cycleChartSub: 'Avg. days, Ready for Dev → Done', targetDays: (v) => `Target ${v} days`,
    defects: 'Defects', defectsSub: 'INT (left) vs UAT (right), per sprint', int: 'INT', uat: 'UAT', uatWithin: (v) => `UAT ≤ ${v}% of INT`, uatAbove: (v) => `UAT > ${v}% of INT`,
    commitVsDone: 'Committed vs completed', commitSub: 'Stories · committed (left), completed (right)', committed: 'Committed', completed: 'Completed', met: 'Met', short: 'Short',
    tableTitle: 'Sprint details',
    thSprint: 'SPRINT', thCycle: 'CYCLE TIME', thInt: 'INT DEFECTS', thUat: 'UAT DEFECTS', thRatio: 'UAT / INT RATIO', thPred: 'PREDICTABILITY',
    piTotal: `PI ${PI}`,
    toDark: 'Switch to dark theme', toLight: 'Switch to light theme', language: 'Language'
  },
  de: {
    locale: 'de-DE', overview: 'ART-Übersicht', overviewLabel: 'ÜBERSICHT', useCases: 'ANWENDUNGSFÄLLE',
    eyebrow: 'PRODUKTLIEFERUNG',
    dummy: 'Dummy-Daten', updated: 'Aktualisiert', refresh: 'Aktualisieren', sprintFilter: 'Sprint', allSprints: 'Alle Sprints',
    cycleTime: 'Zykluszeit', defectRatio: 'UAT-/INT-Fehlerquote', predictability: 'Sprint-Vorhersagbarkeit',
    days: 'Tage', dayShort: 'T',
    onTarget: 'Im Ziel', offTarget: 'Außerhalb Ziel', target: 'Ziel', firstSprint: 'Erster Sprint der PI',
    sprintAverage: 'PI-Gesamtwert', summaryTitle: 'Lieferübersicht', allOnTarget: 'Alle KPIs erfüllen ihre Zielwerte.', needsAttention: 'Handlungsbedarf',
    vs: 'ggü.', kpisOnTarget: (n) => `${n} von 3 KPIs im Ziel`,
    cycleChartSub: 'Ø Tage, Ready for Dev → Done', targetDays: (v) => `Ziel ${v} Tage`,
    defects: 'Fehler', defectsSub: 'INT (links) vs. UAT (rechts) je Sprint', int: 'INT', uat: 'UAT', uatWithin: (v) => `UAT ≤ ${v} % von INT`, uatAbove: (v) => `UAT > ${v} % von INT`,
    commitVsDone: 'Zugesagt vs. abgeschlossen', commitSub: 'Stories · zugesagt (links), abgeschlossen (rechts)', committed: 'Zugesagt', completed: 'Abgeschlossen', met: 'Erreicht', short: 'Verfehlt',
    tableTitle: 'Sprint-Details',
    thSprint: 'SPRINT', thCycle: 'ZYKLUSZEIT', thInt: 'INT-FEHLER', thUat: 'UAT-FEHLER', thRatio: 'UAT-/INT-QUOTE', thPred: 'VORHERSAGBARKEIT',
    piTotal: `PI ${PI} gesamt`,
    toDark: 'Zum dunklen Design wechseln', toLight: 'Zum hellen Design wechseln', language: 'Sprache'
  }
};

// ---- Chart colours per theme (recharts takes inline colours) -------------
const CHART = {
  light: { grid: '#e9edf4', tick: '#7d889b', text: '#1c2536', accent: '#4f73e6', soft: '#d3dcf3', neutral: '#aebff0', panel: '#ffffff', tipBg: '#ffffff', tipBorder: '#e6eaf2' },
  dark: { grid: '#262e40', tick: '#7f8a9f', text: '#e8ecf5', accent: '#86a3ff', soft: '#34405e', neutral: '#4a5a85', panel: '#161c2b', tipBg: '#161c2b', tipBorder: '#2b3550' }
};

function load(key, fallback) {
  try { return window.localStorage.getItem(key) || fallback; } catch { return fallback; }
}
function save(key, value) {
  try { window.localStorage.setItem(key, value); } catch { /* storage unavailable */ }
}

// Story-level mock records let cycle time be calculated as the average of each story's Ready for Dev → Done duration.
// Keep all 4 sprints per use case (use empty stories / zeros for sprints not yet started).
const MOCK = {
  'Shift Planning': {
    'Sprint 1': { stories: [5, 7, 6, 4, 8, 6], committed: 24, completed: 20, int: 18, uat: 4 },
    'Sprint 2': { stories: [6, 5, 9, 7, 6, 5], committed: 22, completed: 25, int: 8, uat: 13 },
    'Sprint 3': { stories: [4, 6, 5, 7, 8, 6], committed: 20, completed: 20, int: 14, uat: 4 },
    'Sprint 4': { stories: [5, 4, 6, 7, 5, 8], committed: 25, completed: 22, int: 6, uat: 10 }
  },
  'FEPLAS KPI Dashboard': {
    'Sprint 1': { stories: [4, 5, 7, 6, 5], committed: 18, completed: 16, int: 12, uat: 2 },
    'Sprint 2': { stories: [5, 6, 4, 8, 5], committed: 20, completed: 23, int: 5, uat: 9 },
    'Sprint 3': { stories: [3, 5, 6, 5, 7], committed: 21, completed: 19, int: 13, uat: 2 },
    'Sprint 4': { stories: [4, 5, 5, 6, 4], committed: 22, completed: 24, int: 4, uat: 8 }
  },
  'Validation Portal': {
    'Sprint 1': { stories: [7, 8, 6, 9, 7], committed: 16, completed: 13, int: 15, uat: 5 },
    'Sprint 2': { stories: [6, 7, 8, 5, 6], committed: 18, completed: 21, int: 6, uat: 11 },
    'Sprint 3': { stories: [5, 6, 7, 8, 6], committed: 19, completed: 19, int: 12, uat: 3 },
    'Sprint 4': { stories: [6, 5, 7, 6, 8], committed: 20, completed: 18, int: 5, uat: 9 }
  }
};

const sumBy = (arr, fn) => arr.reduce((total, item) => total + fn(item), 0);

// One row per sprint. The overview totals every use case; story-level data is pooled so cycle time stays story-weighted.
function rowsFor(uc) {
  const names = uc === OVERVIEW ? USE_CASES : [uc];
  return SPRINTS.map(name => {
    const parts = names.map(n => MOCK[n][name]);
    const stories = parts.flatMap(p => p.stories);
    return {
      sprint: name,
      cycle: stories.length ? sumBy(stories, d => d) / stories.length : 0,
      storyCount: stories.length,
      committed: sumBy(parts, p => p.committed),
      completed: sumBy(parts, p => p.completed),
      int: sumBy(parts, p => p.int),
      uat: sumBy(parts, p => p.uat)
    };
  });
}

const KPI_DEFS = [
  { key: 'cycle', better: 'lower', target: TARGETS.cycle, dec: 1, unit: 'days',
    per: r => r.cycle, agg: rs => (sumBy(rs, r => r.storyCount) ? sumBy(rs, r => r.cycle * r.storyCount) / sumBy(rs, r => r.storyCount) : 0) },
  { key: 'ratio', better: 'lower', target: TARGETS.ratio, dec: 1, unit: '%',
    per: r => (r.int ? (r.uat / r.int) * 100 : 0), agg: rs => (sumBy(rs, r => r.int) ? (sumBy(rs, r => r.uat) / sumBy(rs, r => r.int)) * 100 : 0) },
  { key: 'pred', better: 'higher', target: TARGETS.pred, dec: 0, unit: '%',
    per: r => (r.committed ? (r.completed / r.committed) * 100 : 0), agg: rs => (sumBy(rs, r => r.committed) ? (sumBy(rs, r => r.completed) / sumBy(rs, r => r.committed)) * 100 : 0) }
];

// Compare at the precision that is displayed, so "20.0 %" never shows as off target.
const meets = (k, v) => {
  const shown = Number(v.toFixed(k.dec));
  return k.better === 'lower' ? shown <= k.target : shown >= k.target;
};

function Spark({ vals, hi }) {
  const w = 96, h = 34;
  const min = Math.min(...vals), max = Math.max(...vals), range = max - min || 1;
  const pts = vals.map((v, i) => [4 + (i * (w - 8)) / (vals.length - 1), h - 5 - ((v - min) / range) * (h - 10)]);
  return <svg className="spark" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
    <polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity=".55"/>
    {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i === hi ? 3.6 : 2} fill={i === hi ? 'var(--accent)' : 'var(--panel)'} stroke="var(--accent)" strokeWidth="1.5"/>)}
  </svg>;
}

function App() {
  const [uc, setUc] = useState(OVERVIEW);
  const [sprint, setSprint] = useState(ALL);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [theme, setTheme] = useState(() => load('art-theme', window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const [lang, setLang] = useState(() => load('art-lang', (navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en'));

  const t = I18N[lang];
  const c = CHART[theme];
  const barGreen = theme === 'dark' ? '#4fcf9f' : '#2fb47f';
  const barAmber = theme === 'dark' ? '#f0b35a' : '#e8a33a';
  const barNeutral = c.neutral;

  useEffect(() => { document.documentElement.setAttribute('data-theme', theme); save('art-theme', theme); }, [theme]);
  useEffect(() => { document.documentElement.setAttribute('lang', lang); save('art-lang', lang); }, [lang]);

  // Number / label helpers that follow the selected language.
  const num = (n, d = 0) => n.toLocaleString(t.locale, { minimumFractionDigits: d, maximumFractionDigits: d });
  const pctSign = lang === 'de' ? ' %' : '%';
  const pct = (n, d = 0) => `${num(n, d)}${pctSign}`;
  const sprintLabel = (s) => (s === ALL ? t.allSprints : s);
  const updatedAt = lastUpdated.toLocaleTimeString(t.locale, { hour: '2-digit', minute: '2-digit', hour12: false });
  const kpiLabel = { cycle: t.cycleTime, ratio: t.defectRatio, pred: t.predictability };

  const rows = useMemo(() => rowsFor(uc), [uc]);
  const idx = sprint === ALL ? -1 : SPRINTS.indexOf(sprint);
  const scope = idx < 0 ? rows : [rows[idx]];

  // Details table always shows every sprint of the current PI; the Sprint filter only highlights its row.
  const piTotal = {
    storyCount: sumBy(rows, r => r.storyCount), storyDays: sumBy(rows, r => r.cycle * r.storyCount),
    int: sumBy(rows, r => r.int), uat: sumBy(rows, r => r.uat),
    committed: sumBy(rows, r => r.committed), completed: sumBy(rows, r => r.completed)
  };

  function status(u) {
    const rs = rowsFor(u);
    const n = KPI_DEFS.filter(k => meets(k, k.agg(rs))).length;
    return { tone: n === 3 ? 'g' : n === 2 ? 'a' : 'r', text: t.kpisOnTarget(n) };
  }

  function refresh() {
    setLoading(true);
    setLastUpdated(new Date());
    window.setTimeout(() => setLoading(false), 450);
  }

  const navBtn = (key, label, Icon, dot) => <button key={key} type="button" title={label} aria-current={uc === key ? 'page' : undefined}
    className={`nav${uc === key ? ' on' : ''}`} onClick={() => setUc(key)}>
    <Icon size={17}/><span className="t">{label}</span>
    {dot && <span className={`dot ${dot.tone}`} role="img" aria-label={dot.text} title={dot.text}/>}
  </button>;

  const axisTick = { fill: c.tick, fontSize: 11 };
  const shortSprint = (s) => s.replace('Sprint ', 'S');
  const dim = (i) => (idx < 0 || idx === i ? 1 : 0.3);

  // Bar colours. Series identity never changes (INT / committed are always the neutral bar);
  // only the second bar carries status, judged against the KPI target, not against the other bar's height.
  const ratioOf = (r) => (r.int ? (r.uat / r.int) * 100 : r.uat > 0 ? Infinity : 0);
  const uatWithinTarget = (r) => Number(ratioOf(r).toFixed(1)) <= TARGETS.ratio;
  const barLabel = ({ x, y, width, value, index }) => <text key={index} x={x + width / 2} y={y - 5} textAnchor="middle" fontSize={11} fontWeight={600} fill={c.text} opacity={dim(index)}>{value}</text>;

  const onTargetKPIs = KPI_DEFS.filter(k => meets(k, k.agg(scope)));
  const offTargetKPIs = KPI_DEFS.filter(k => !meets(k, k.agg(scope)));
  const summaryText = offTargetKPIs.length === 0 ? t.allOnTarget : [
    onTargetKPIs.length ? `${t.onTarget}: ${onTargetKPIs.map(k => kpiLabel[k.key]).join(', ')}.` : '',
    `${t.needsAttention}: ${offTargetKPIs.map(k => kpiLabel[k.key]).join(', ')}.`
  ].filter(Boolean).join(' ');

  const kpiCards = KPI_DEFS.map(k => {
    const value = k.agg(scope), ok = meets(k, value), series = rows.map(k.per), ref = idx < 0 ? SPRINTS.length - 1 : idx;
    const unitText = k.unit === '%' ? '%' : t.days;
    let delta;

if (idx < 0) {
  delta = <span>{t.sprintAverage}</span>;
} else if (ref === 0) {
  delta = <span>{t.firstSprint}</span>;
}
    else {
      const dv = series[ref] - series[ref - 1];
      const good = k.better === 'lower' ? dv <= 0 : dv >= 0;
      const arrow = dv === 0 ? '•' : dv < 0 ? '▼' : '▲';
      const amount = num(Math.abs(dv), k.dec);
      const unit = k.unit === '%' ? '%' : t.dayShort;
      delta = <span><span className={`d ${good ? 'good' : 'bad'}`}>{arrow} {amount} {unit}</span> {idx < 0 ? `${SPRINTS[ref]} ` : ''}{t.vs} {SPRINTS[ref - 1]}</span>;
    }
    const targetText = `${k.better === 'lower' ? '≤' : '≥'} ${num(k.target, k.unit === '%' ? 0 : k.dec)}${k.unit === '%' ? pctSign : ` ${t.days}`}`;
    return <article className="card kpi" key={k.key}>
      <div className="kh"><span className="kt">{kpiLabel[k.key]}</span><span className={`badge ${ok ? 'ok' : 'no'}`}>{ok ? `✓ ${t.onTarget}` : `▲ ${t.offTarget}`}</span></div>
      <div className="kv"><div className="kn">{num(value, k.dec)}<small>{unitText}</small></div><Spark vals={series} hi={ref}/></div>
      <div className="kf">{delta}<span>{t.target} {targetText}</span></div>
    </article>;
  });

  const ratioClass = (r) => (r <= TARGETS.ratio ? 'ok' : 'no');
  const tableRow = (label, r, cls, key) => {
    const cycle = r.storyCount ? (r.storyDays !== undefined ? r.storyDays / r.storyCount : r.cycle) : 0;
    const ratio = r.int ? (r.uat / r.int) * 100 : 0;
    const pred = r.committed ? (r.completed / r.committed) * 100 : 0;
    return <tr key={key} className={cls}>
      <td>{label}</td>
      <td>{num(cycle, 1)} {t.days}</td>
      <td>{r.int}</td>
      <td>{r.uat}</td>
      <td><span className={`rt ${ratioClass(Number(ratio.toFixed(1)))}`}>{pct(ratio, 1)}</span></td>
      <td><span className="pg"><span>{r.completed} / {r.committed}</span><span className="track"><i style={{ width: `${Math.min(pred, 100)}%` }}/></span><span className="pg-n">{pct(pred)}</span></span></td>
    </tr>;
  };

  return <div className="app">
    <aside className="side" aria-label={t.useCases}>
      <div className="brand"><div className="brand-mark"><LayoutDashboard size={19}/></div><span>ART <b>Pulse</b></span></div>
      <div className="lbl">{t.overviewLabel}</div>
      <div className="nav-group">{navBtn(OVERVIEW, t.overview, LayoutGrid, null)}</div>
      <div className="sep"/>
      <div className="lbl">{t.useCases}</div>
      <div className="nav-group">{USE_CASES.map(u => navBtn(u, u, USE_CASE_ICONS[u], status(u)))}</div>
    </aside>

    <main className="main">
      <header className="top">
        <div><div className="eyebrow">{t.eyebrow}</div><h1>ART KPI Dashboard</h1></div>
        <div className="toolbar" role="toolbar" aria-label="Dashboard controls">
          <div className="seg sm" role="group" aria-label={t.language}>
            {['en', 'de'].map(l => <button key={l} type="button" className={lang === l ? 'on' : ''} aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}
          </div>
          <span className="tb-sep"/>
          <button type="button" className="tb-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title={theme === 'dark' ? t.toLight : t.toDark} aria-label={theme === 'dark' ? t.toLight : t.toDark}>
            {theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}
          </button>
          <span className="tb-sep"/>
          <button type="button" className="tb-btn" onClick={refresh} title={`${t.refresh} · ${t.updated} ${updatedAt}`} aria-label={`${t.refresh} · ${t.updated} ${updatedAt}`}>
            <RefreshCw size={15} className={loading ? 'spin' : ''}/><span className="tb-time">{updatedAt}</span>
          </button>
        </div>
      </header>

      <section className="bar">
        <span className="pi-chip">PI {PI}</span>
        <div className="seg" role="radiogroup" aria-label={t.sprintFilter}>{[ALL, ...SPRINTS].map(sp => <button key={sp} type="button" role="radio" aria-checked={sprint === sp}
          className={sprint === sp ? 'on' : ''} onClick={() => setSprint(sp)}>{sprintLabel(sp)}</button>)}</div>
        <div className="grow"/>
      </section>

      <section className="card panel" style={{ marginBottom: 16, padding: '14px 20px' }}>
        <div className="ph">
          <div><h3>{t.summaryTitle} · PI {PI}{idx >= 0 ? ` · ${SPRINTS[idx]}` : ''}</h3>
            <p style={{ marginTop: 6 }}>{summaryText}</p></div>
          <span className={`badge ${offTargetKPIs.length === 0 ? 'ok' : 'no'}`}>{t.kpisOnTarget(onTargetKPIs.length)}</span>
        </div>
      </section>

      <section className="kpis">{kpiCards}</section>

      <section className="charts">
        <article className="card panel"><div className="ph"><div><h3>{t.cycleTime}</h3><p>{t.cycleChartSub}</p></div></div>
          <div className="lg"><span><i style={{ background: c.accent }}/>{t.cycleTime}</span><span><span className="tl"/>{t.targetDays(num(TARGETS.cycle, 1))}</span></div>
          <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={rows} margin={{ top: 18, right: 8, left: -14, bottom: 0 }}>
            <defs><linearGradient id="cycleFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c.accent} stopOpacity={0.22}/><stop offset="100%" stopColor={c.accent} stopOpacity={0}/></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={c.grid}/>
            <XAxis dataKey="sprint" axisLine={false} tickLine={false} tick={axisTick} tickFormatter={shortSprint} padding={{ left: 22, right: 22 }}/>
            <YAxis axisLine={false} tickLine={false} tick={axisTick} tickFormatter={v => num(v, 1)}
              domain={[dataMin => Math.floor((Math.min(dataMin, TARGETS.cycle) - 0.3) * 2) / 2, dataMax => Math.ceil((Math.max(dataMax, TARGETS.cycle) + 0.3) * 2) / 2]}/>
            <ReferenceLine y={TARGETS.cycle} stroke={c.tick} strokeDasharray="4 4"/>
            <Area type="monotone" dataKey="cycle" name={t.cycleTime} stroke={c.accent} strokeWidth={2.5} fill="url(#cycleFill)" activeDot={false}
              dot={({ cx, cy, index, payload }) => <g key={index}>
                <circle cx={cx} cy={cy} r={idx === index ? 6 : 3.5} fill={idx === index ? c.accent : c.panel} stroke={c.accent} strokeWidth={2}/>
                {(idx < 0 || idx === index) && <text x={cx} y={cy - 12} textAnchor="middle" fontSize={11} fontWeight={600} fill={c.text} stroke={c.panel} strokeWidth={4} paintOrder="stroke" strokeLinejoin="round">{num(payload.cycle, 1)}</text>}
              </g>}/>
          </AreaChart></ResponsiveContainer></div>
        </article>

        <article className="card panel"><div className="ph"><div><h3>{t.defects}</h3><p>{t.defectsSub}</p></div></div>
          <div className="lg"><span><i style={{ background: barNeutral }}/>{t.int}</span><span><i style={{ background: barGreen }}/>{t.uatWithin(TARGETS.ratio)}</span><span><i style={{ background: barAmber }}/>{t.uatAbove(TARGETS.ratio)}</span></div>
          <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={rows} margin={{ top: 18, right: 8, left: -14, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={c.grid}/>
            <XAxis dataKey="sprint" axisLine={false} tickLine={false} tick={axisTick} tickFormatter={shortSprint}/>
            <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false}/>
            <Bar dataKey="int" name={t.int} fill={barNeutral} radius={[4, 4, 0, 0]}>{rows.map((r, i) => <Cell key={r.sprint} fill={barNeutral} fillOpacity={dim(i)}/>)}<LabelList dataKey="int" content={barLabel}/></Bar>
            <Bar dataKey="uat" name={t.uat} fill={barGreen} radius={[4, 4, 0, 0]}>{rows.map((r, i) => <Cell key={r.sprint} fill={uatWithinTarget(r) ? barGreen : barAmber} fillOpacity={dim(i)}/>)}<LabelList dataKey="uat" content={barLabel}/></Bar>
          </BarChart></ResponsiveContainer></div>
        </article>

        <article className="card panel"><div className="ph"><div><h3>{t.commitVsDone}</h3><p>{t.commitSub}</p></div></div>
          <div className="lg"><span><i style={{ background: barNeutral }}/>{t.committed}</span><span><i style={{ background: barGreen }}/>{t.met}</span><span><i style={{ background: barAmber }}/>{t.short}</span></div>
          <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={rows} margin={{ top: 18, right: 8, left: -14, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={c.grid}/>
            <XAxis dataKey="sprint" axisLine={false} tickLine={false} tick={axisTick} tickFormatter={shortSprint}/>
            <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false}/>
            <Bar dataKey="committed" name={t.committed} fill={barNeutral} radius={[4, 4, 0, 0]}>{rows.map((r, i) => <Cell key={r.sprint} fill={barNeutral} fillOpacity={dim(i)}/>)}<LabelList dataKey="committed" content={barLabel}/></Bar>
            <Bar dataKey="completed" name={t.completed} fill={barGreen} radius={[4, 4, 0, 0]}>{rows.map((r, i) => <Cell key={r.sprint} fill={r.completed >= r.committed ? barGreen : barAmber} fillOpacity={dim(i)}/>)}<LabelList dataKey="completed" content={barLabel}/></Bar>
          </BarChart></ResponsiveContainer></div>
        </article>
      </section>

      <section className="card tbl">
        <div className="ph"><div><h3>{t.tableTitle}</h3></div></div>
        <div className="tw"><table>
          <thead><tr><th>{t.thSprint}</th><th>{t.thCycle}</th><th>{t.thInt}</th><th>{t.thUat}</th><th>{t.thRatio}</th><th>{t.thPred}</th></tr></thead>
          <tbody>
            {rows.map((r, i) => tableRow(r.sprint, r, i === idx ? 'sel' : '', r.sprint))}
            {tableRow(t.piTotal, piTotal, 'tot', 'total')}
          </tbody>
        </table></div>
      </section>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
