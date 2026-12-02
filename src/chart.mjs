import { formatTimestamp } from './normalize.mjs';
const rank = ['critical', 'high', 'medium', 'low'], colors = { critical: '#a61b29', high: '#9a3412', medium: '#805400', low: '#34566f' };
export function buildChartSeries(records, findings, limit = 1500, config = {}) { const sev = new Map(); for (const f of findings)
    if (!sev.has(f.recordId) || rank.indexOf(f.severity) < rank.indexOf(sev.get(f.recordId)))
        sev.set(f.recordId, f.severity); const valid = records.filter(r => !r.errors.length && Number.isFinite(r.value) && Number.isFinite(r.timestampMs)).sort((a, b) => a.timestampMs - b.timestampMs || a.id - b.id); const all = valid.map(r => ({ id: r.id, line: r.line, timestampMs: r.timestampMs, value: r.value, severity: sev.get(r.id) || null })); const anomalies = all.filter(p => p.severity), unplottable = sev.size - anomalies.length; if (!all.length)
    return { points: [], segments: [], anomalies, unplottable, domain: null }; let min = Infinity, max = -Infinity; for (const p of all) {
    min = Math.min(min, p.value);
    max = Math.max(max, p.value);
} if (min === max) {
    const padding = Math.max(1, Math.abs(min) * 0.01);
    min = Math.max(-Number.MAX_VALUE, min - padding);
    max = Math.min(Number.MAX_VALUE, max + padding);
} const start = all[0].timestampMs, end = all.at(-1).timestampMs; const barriers = records.filter(r => r.errors.length && Number.isFinite(r.timestampMs)).map(r => r.timestampMs).sort((a, b) => a - b); let bi = 0, prev = null, segments = [], segment = []; const norm = all.filter(p => !p.severity), count = Math.min(norm.length, Math.max(1, limit)), keep = new Set(Array.from({ length: count }, (_, i) => norm[Math.round(i * (norm.length - 1) / Math.max(1, count - 1))].id)); for (const p of anomalies)
    keep.add(p.id); for (const p of all) {
    if (prev && p.timestampMs === prev.timestampMs)
        continue;
    while (prev && barriers[bi] < prev.timestampMs)
        bi++;
    if (prev && (barriers[bi] <= p.timestampMs || (config.gapSeconds != null && p.timestampMs - prev.timestampMs > config.gapSeconds * 1000) || (config.resetDaily && Math.floor(p.timestampMs / 86400000) !== Math.floor(prev.timestampMs / 86400000)))) {
        if (segment.length)
            segments.push(segment);
        segment = [];
    }
    if (keep.has(p.id))
        segment.push(p.id);
    prev = p;
} if (segment.length)
    segments.push(segment); return { points: all.filter(p => keep.has(p.id)), segments, anomalies, unplottable, domain: { start, end, min, max } }; }
const NS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs = {}, content) { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs))
    e.setAttribute(k, v); if (content != null)
    e.textContent = content; return e; }
export function renderChart(container, series, { onSelect = () => { }, range = null } = {}) { container.replaceChildren(); if (!series.domain) {
    container.textContent = 'Nenhum registro válido para exibir no gráfico.';
    return;
} const d = series.domain, w = Math.max(300, Math.min(800, container.clientWidth || 800)), h = 260, l = w < 500 ? 52 : 65, r = 16, t = 16, b = 43, start = range?.start ?? d.start, end = range?.end ?? d.end, x = v => l + (v - start) / Math.max(1, end - start) * (w - l - r), scale = Math.max(Math.abs(d.min), Math.abs(d.max), 1), y = v => t + (d.max / scale - v / scale) / (d.max / scale - d.min / scale) * (h - t - b), svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, role: 'group', 'aria-label': 'Série temporal de valores, pontos suspeitos selecionáveis' }); let clip = svgEl('clipPath', { id: 'plotclip' }); clip.append(svgEl('rect', { x: l, y: t, width: w - l - r, height: h - t - b })); svg.append(clip); for (let i = 0; i <= 4; i++) {
    let fraction = i / 4, v = d.min * (1 - fraction) + d.max * fraction, yy = y(v);
    svg.append(svgEl('line', { x1: l, x2: w - r, y1: yy, y2: yy, stroke: '#d9e1ea', 'stroke-dasharray': '3 4' }), svgEl('text', { x: l - 9, y: yy + 4, 'text-anchor': 'end', fill: '#475569', 'font-size': 12 }, Number(v.toPrecision(4)).toLocaleString('pt-BR')));
} const ticks = w < 500 ? 2 : 4; for (let i = 0; i <= ticks; i++) {
    let v = start + (end - start) * i / ticks;
    svg.append(svgEl('text', { x: x(v), y: h - 14, 'text-anchor': i === 0 ? 'start' : i === ticks ? 'end' : 'middle', fill: '#475569', 'font-size': 12 }, (end - start >= 86400000 ? formatTimestamp(v).slice(5, 10) + ' ' + formatTimestamp(v).slice(11, 16) : formatTimestamp(v).slice(11, 19))));
} const plot = svgEl('g', { 'clip-path': 'url(#plotclip)' }), map = new Map(series.points.map(p => [p.id, p])); for (const segment of series.segments) {
    let ps = segment.map(id => map.get(id)).filter(Boolean);
    if (ps.length === 1) {
        const p = ps[0];
        plot.append(svgEl('circle', { cx: x(p.timestampMs), cy: y(p.value), r: 3, fill: '#145b9d' }));
    }
    else if (ps.length)
        plot.append(svgEl('polyline', { points: ps.map(p => `${x(p.timestampMs)},${y(p.value)}`).join(' '), fill: 'none', stroke: '#145b9d', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
} const groups = new Map(); for (const p of series.anomalies) {
    if (p.timestampMs < start || p.timestampMs > end)
        continue;
    let k = series.anomalies.length > 500 ? `${Math.floor(x(p.timestampMs) / 8)}:${Math.floor(y(p.value) / 8)}` : p.id;
    if (!groups.has(k))
        groups.set(k, []);
    groups.get(k).push(p);
} for (const ps of groups.values()) {
    const p = ps[0], g = svgEl('g', { tabindex: 0, role: 'button', 'aria-label': ps.length === 1 ? `Ver linha ${p.line}` : `${ps.length} registros agrupados; ver ocorrências` });
    g.append(svgEl('circle', { cx: x(p.timestampMs), cy: y(p.value), r: ps.length > 1 ? 7 : 5, fill: colors[p.severity], stroke: 'white', 'stroke-width': 1.5 }), svgEl('title', {}, ps.map(v => `Linha ${v.line}: ${v.value}`).slice(0, 10).join('\n')));
    const activate = () => onSelect(p.id, ps.map(v => v.id));
    g.addEventListener('click', activate);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
    } });
    plot.append(g);
} if (!series.anomalies.length && series.points.length === 1) {
    let p = series.points[0];
    plot.append(svgEl('circle', { cx: x(p.timestampMs), cy: y(p.value), r: 4, fill: '#145b9d' }));
} svg.append(plot); container.append(svg); }
