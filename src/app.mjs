import { decodeFile, detectFormat, parseSource } from './parser.mjs';
import { normalizeRows, formatTimestamp, validateMapping } from './normalize.mjs';
import { audit, GENERIC_CONFIG, RULES, SEVERITIES, filterFindings, validateConfig } from './audit.mjs';
import { buildChartSeries, renderChart } from './chart.mjs';
import { toCsv, toReportHtml, downloadBlob } from './report.mjs';
import { DEMO_MAPPING, DEMO_CONFIG, createDemoFile } from './demo.mjs';
const $ = id => document.getElementById(id), el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null)
    e.textContent = text; if (cls)
    e.className = cls; return e; }, num = n => n == null ? '—' : Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 6 }), time = t => formatTimestamp(t).replace('T', ' ').replace(/\.000$/, '') || '—';
const defs = [['min', 'Valor abaixo do mínimo', 'Limite inferior permitido', 0], ['max', 'Valor acima do máximo', 'Limite superior permitido', 20], ['jumpUp', 'Aumento abrupto', 'Variação positiva máxima', 1], ['jumpDown', 'Redução abrupta', 'Variação negativa máxima', 1], ['gapSeconds', 'Possível lacuna temporal', 'Intervalo máximo esperado (segundos)', 120], ['flatSeconds', 'Valor estagnado', 'Duração mínima (segundos)', 180], ['outlierFactor', 'Valor estatisticamente atípico', 'Fator IQR (mínimo de 5 instantes; IQR > 0)', 1.5], ['duplicate', 'Registros duplicados', 'Mesmo instante, com valores iguais ou conflitantes', null], ['missing', 'Campos obrigatórios vazios', 'Data, horário ou valor não preenchido', null], ['invalid', 'Valores ou datas inválidos', 'Formato, data, número ou estrutura incompatível', null], ['order', 'Fora de ordem cronológica', 'Horário anterior a uma leitura anterior', null]];
export function createApp() {
    let file = null, source = null, mapping = null, records = [], config = { ...GENERIC_CONFIG }, result = null, series = null, isDemo = false, stage = 'overview', token = 0, page = 0, filtered = [], selectedIds = null, auditedAt = '';
    function notice(s = '', error = false) { $('notice').textContent = s; $('notice').classList.toggle('error', error); if (error) { $('notice').setAttribute('tabindex','-1'); $('notice').focus({preventScroll:true}); $('notice').scrollIntoView({block:'nearest'}); } }
    function show(s) {
        if (s === 'overview' && result) s = 'results';
        if (s === 'anomalies' && !result) s = 'empty-results';
        if (s === 'results' && !result) s = 'overview';
        stage = s;
        const section = s === 'anomalies' ? 'results' : s === 'demo' ? 'demo-view' : s;
        for (const k of ['overview','import','mapping','rules','results','empty-results','reports','demo-view']) $(k).hidden = k !== section;
        const wizard = ['import','mapping','rules'].includes(s);
        $('workflow').hidden = !wizard;
        $('result-summary').hidden = s === 'anomalies';
        $('inspect-all').hidden = s === 'anomalies';
        $('result-title').textContent = s === 'anomalies' ? 'Anomalias' : 'Visão geral';
        $('report-empty').hidden = Boolean(result);
        $('report-content').hidden = !result;
        if (result) {
            $('report-meta').textContent = $('result-meta').textContent;
            $('report-stats').textContent = `${result.stats.total} registros · ${result.stats.flagged} sinalizados · ${result.stats.findings} ocorrências`;
        }
        const view = wizard ? 'new' : s === 'results' ? 'overview' : s === 'empty-results' ? 'anomalies' : s;
        const titles = {overview:'Visão geral',new:'Nova auditoria',anomalies:'Anomalias',reports:'Relatórios',demo:'Demonstração'};
        $('crumb').textContent = titles[view];
        for (const b of document.querySelectorAll('[data-view]')) {
            if (b.dataset.view === view) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
        }
        for (const b of document.querySelectorAll('[data-step]')) {
            const k = b.dataset.step;
            b.disabled = k === 'mapping' ? !file : k === 'rules' ? !mapping : k === 'results' ? !result : false;
            if (k === s) b.setAttribute('aria-current','step'); else b.removeAttribute('aria-current');
        }
        $('reset').disabled = !file;
        if (s === 'results' && series) draw();
        const heading = document.querySelector(`#${section} h1`);
        heading.setAttribute('tabindex','-1'); heading.focus({preventScroll:true}); window.scrollTo(0,0);
    }
    function invalidate() { token++; result = null; series = null; selectedIds = null; for (const b of document.querySelectorAll('[data-step="results"]'))
        b.disabled = true; }
    function setupRules(c) { config = { ...c }; const list = $('rule-list'); list.replaceChildren(); for (const [key, title, desc, defaultValue] of defs) {
        const row = el('div', null, 'rule-row'), label = el('label', null, 'check'), check = el('input');
        check.type = 'checkbox';
        check.id = `enable-${key}`;
        check.checked = defaultValue === null ? Boolean(c[key]) : c[key] != null;
        const text = el('span', title);
        text.append(el('small', desc));
        label.append(check, text);
        row.append(label);
        if (defaultValue !== null) {
            const values = el('div', null, 'rule-values'), input = el('input');
            input.type = 'number';
            input.step = 'any';
            input.id = `value-${key}`;
            input.value = c[key] ?? defaultValue;
            input.disabled = !check.checked;
            input.setAttribute('aria-label', title + ' — limite');
            values.append(input);
            if (key === 'flatSeconds') {
                const l = el('label', 'Tolerância'), v = el('input');
                v.type = 'number';
                v.step = 'any';
                v.id = 'flat-tolerance';
                v.value = c.flatTolerance;
                v.setAttribute('aria-label', 'Tolerância de estagnação');
                l.append(v);
                values.append(l);
                v.disabled = !check.checked;
            }
            row.append(values);
            check.addEventListener('change', () => { input.disabled = !check.checked; if (key === 'flatSeconds')
                $('flat-tolerance').disabled = !check.checked; });
        }
        list.append(row);
    } $('daily').checked = c.resetDaily; }
    function readConfig() { let c = { ...GENERIC_CONFIG }; for (const [k, , , d] of defs) {
        const enabled = $(`enable-${k}`).checked;
        c[k] = d === null ? enabled : enabled ? ($(`value-${k}`).value.trim() === '' ? NaN : Number($(`value-${k}`).value)) : null;
    } c.flatTolerance = $('flat-tolerance').disabled ? 0 : ($('flat-tolerance').value.trim() === '' ? NaN : Number($('flat-tolerance').value)); c.resetDaily = $('daily').checked; return c; }
    function populateColumns() { let headers = source?.headers ?? []; for (const id of ['date-col', 'time-col', 'timestamp-col', 'value-col']) {
        let e = $(id);
        e.replaceChildren(new Option('Selecione', ''));
        headers.forEach((h, i) => e.add(new Option(`${i + 1}. ${h || '(sem nome)'}`, String(i))));
    } let normalized = headers.map(x => x.trim().toLowerCase()); const pick = (id, names, fallback) => { let i = normalized.findIndex(n => names.includes(n)); $(id).value = String(i >= 0 ? i : Math.min(fallback, headers.length - 1)); }; pick('date-col', ['data', 'date'], 0); pick('time-col', ['hora', 'time', 'horario', 'horário'], 1); pick('timestamp-col', ['timestamp', 'datetime', 'data/hora'], 0); pick('value-col', ['peso', 'valor', 'value', 'weight'], headers.length - 1); $('mode').value = headers.length === 2 ? 'combined' : 'split'; let sample = source?.rows[0]?.cells ?? []; $('date-format').value = sample.some(x => /\d{4}-\d{2}-\d{2}/.test(x)) ? 'iso' : 'br'; const values = (source?.rows ?? []).slice(0, 20).map(r => String(r.cells[Number($('value-col').value)] ?? '').trim()); $('decimal').value = values.some(x => /^[+-]?\d+\.\d+$/.test(x)) && !values.some(x => /^[+-]?\d+,\d+$/.test(x)) ? '.' : ','; syncMode(); }
    function syncMode() { let split = $('mode').value === 'split'; $('date-label').hidden = !split; $('time-label').hidden = !split; $('timestamp-label').hidden = split; }
    function preview() { let t = $('preview'); t.replaceChildren(); if (!source) {
        $('preview-info').textContent = 'Selecione uma estrutura válida.';
        return;
    } let head = el('thead'), tr = el('tr'); tr.append(el('th', 'Linha')); for (const h of source.headers)
        tr.append(el('th', h || '(sem nome)')); tr.append(el('th', 'Validação estrutural')); head.append(tr); let body = el('tbody'); for (const r of source.rows.slice(0, 10)) {
        let tr = el('tr');
        tr.append(el('td', r.line));
        for (let i = 0; i < source.headers.length; i++)
            tr.append(el('td', r.cells[i] ?? ''));
        tr.append(el('td', r.issue || '—'));
        body.append(tr);
    } t.append(head, body); $('preview-info').textContent = `${source.name} · ${source.rows.length.toLocaleString('pt-BR')} registros · ${source.blankCount} linhas vazias ignoradas. Prévia de até 10 registros.`; }
    function reparse() { if (!file)
        return; invalidate(); mapping = null; records = []; let format = $('format').value, delimiter = $('delimiter').value; delimiter = delimiter === 'tab' ? '\t' : delimiter; $('header').disabled = format === 'simple-log'; $('delimiter').disabled = format === 'simple-log'; try {
        source = parseSource(file.text, { ...file, format, delimiter, hasHeader: $('header').checked });
        populateColumns();
        notice('Confira a prévia e confirme as colunas.');
    }
    catch (e) {
        source = null;
        notice(e.message, true);
    } preview(); $('map-next').disabled = !source; show('mapping'); }
    async function load(f, demo = false) { const ticket = ++token; try {
        if (!f || !/\.(csv|txt|log)$/i.test(f.name))
            throw Error('Selecione um arquivo CSV, TXT ou LOG.');
        if (result && !confirm('Substituir a auditoria atual?'))
            return;
        notice('Lendo arquivo local…');
        const decoded = await decodeFile(f);
        if (ticket !== token)
            return;
        const detected = detectFormat(decoded.text), { format, delimiter } = detected;
        let newFile = { ...decoded, name: f.name }, parsed = null, hasHeader = format !== 'simple-log';
        if (format === 'simple-log' || delimiter) {
            try {
                parsed = parseSource(decoded.text, { ...newFile, format, delimiter, hasHeader });
            }
            catch (e) {
                if (format === 'delimited' && e.message === 'O arquivo deve conter entre 1 e 50.000 registros.' && !decoded.text.trim().includes('\n') && !decoded.text.trim().includes('\r') && /(?:\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})/.test(decoded.text)) {
                    hasHeader = false;
                    parsed = parseSource(decoded.text, { ...newFile, format, delimiter, hasHeader });
                }
                else
                    throw e;
            }
        }
        else if (!detected.candidates.length)
            throw Error('Não foi possível reconhecer a estrutura. Confira os formatos compatíveis.');
        file = newFile;
        source = parsed;
        isDemo = demo;
        mapping = null;
        records = [];
        invalidate();
        $('format').value = format;
        $('delimiter').value = delimiter === '\t' ? 'tab' : delimiter ?? '';
        $('header').checked = hasHeader;
        $('header').disabled = format === 'simple-log';
        $('delimiter').disabled = format === 'simple-log';
        $('unit').value = '';
        $('source-info').textContent = f.name;
        setupRules(demo ? DEMO_CONFIG : GENERIC_CONFIG);
        if (demo) {
            mapping = { ...DEMO_MAPPING };
            populateColumns();
            $('unit').value = 'kg';
            preview(); $('map-next').disabled = !source;
            records = normalizeRows(source, mapping);
            await runAudit();
            return;
        }
        populateColumns();
        preview();
        $('map-next').disabled = !source;
        show('mapping');
        notice(source ? 'Confira a prévia e confirme as colunas.' : 'Separador ambíguo. Selecione manualmente.');
    }
    catch (e) {
        if (ticket === token)
            notice(e.message, true);
    }
    finally {
        $('file').value = '';
    } }
    function getMapping() { const col = id => $(id).value === '' ? null : Number($(id).value); return { mode: $('mode').value, dateCol: col('date-col'), timeCol: col('time-col'), timestampCol: col('timestamp-col'), valueCol: col('value-col'), dateFormat: $('date-format').value, decimal: $('decimal').value, unit: $('unit').value.trim() }; }
    function confirmMapping() { try {
        if (!source)
            throw Error('Importe um arquivo válido.');
        let m = getMapping(), errors = validateMapping(source, m);
        if (errors.length)
            throw Error(errors.join(' '));
        records = normalizeRows(source, m);
        mapping = m;
        invalidate();
        notice();
        show('rules');
    }
    catch (e) {
        notice(e.message, true);
    } }
    async function runAudit() { try {
        if (!mapping)
            throw Error('Confirme o mapeamento.');
        const c = readConfig(), errors = validateConfig(c);
        if (errors.length)
            throw Error(errors.join(' '));
        let ticket = ++token;
        notice('Auditando registros localmente…');
        $('run').disabled = true;
        await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
        if (ticket !== token)
            return;
        config = c;
        result = audit(records, c);
        series = buildChartSeries(records, result.findings, 1500, c);
        auditedAt = new Date().toISOString();
        resetFilters();
        $('range').value = 'all';
        renderResults();
        show('results');
        notice('Auditoria concluída. Revise as ocorrências e suas evidências.');
    }
    catch (e) {
        notice(e.message, true);
    }
    finally {
        $('run').disabled = false;
    } }
    function bars(id, entries) { let box = $(id); box.replaceChildren(); for (const [key, label, count] of entries) {
        let row = el('div', null, 'bar-row ' + key), p = el('progress');
        p.max = Math.max(1, result.stats.findings);
        p.value = count;
        p.setAttribute('aria-label', `${label}: ${count}`);
        row.append(el('span', label), el('strong', count), p);
        box.append(row);
    } }
    function draw() { if (!series)
        return; let d = series.domain, range = null; if (d && $('range').value !== 'all') {
        let mid = (d.start + d.end) / 2;
        range = $('range').value === 'first' ? { start: d.start, end: mid } : { start: mid, end: d.end };
    } renderChart($('chart'), series, { range, onSelect: (id, ids) => { selectedIds = new Set(ids); $('filter-severity').value = ''; $('filter-rule').value = ''; $('filter-kind').value = ''; $('search').value = ''; page = 0; renderTable(); if (filtered.length)
            detail(filtered[0]); } }); }
    function renderResults() { let s = result.stats; for (const [id, v] of [['total', s.total], ['flagged', s.flagged], ['clean', s.clean], ['occurrences', s.findings], ['critical', s.critical]])
        $(`metric-${id}`).textContent = num(v); $('metric-percent').textContent = s.cleanPercent === null ? '—' : `${s.cleanPercent.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% dos registros`; $('result-state').textContent = isDemo ? 'Auditoria concluída · dados fictícios' : 'Auditoria concluída'; $('result-meta').textContent = `${source.name} · ${isDemo ? 'Demonstração — dados fictícios' : 'Arquivo importado'}${result.period ? ' · ' + time(result.period.start) + ' a ' + time(result.period.end) : ''}`; $('coverage').textContent = `${s.valid} registros válidos estruturalmente · ${s.invalid} inválidos ou incompletos. ${records.some(r => r.timestampMs === null) ? 'Há registros sem horário válido; a cobertura temporal pode ser incompleta. ' : ''}Os indicadores consideram as regras habilitadas.`; $('chart-meta').textContent = `${mapping.unit || 'Unidade não definida'} · ${series.unplottable} registros sinalizados sem ponto válido. Pontos agrupados quando necessário.`; bars('severity-bars', Object.entries(SEVERITIES).map(([k, v]) => [k, v, s.bySeverity[k]])); bars('rule-bars', Object.entries(s.byRule).map(([k, v]) => [k, RULES[k], v])); if (!Object.keys(s.byRule).length)
        $('rule-bars').textContent = 'Nenhuma ocorrência.'; draw(); renderTable(); }
    function resetFilters() { for (const id of ['filter-severity', 'filter-rule', 'filter-kind', 'search'])
        $(id).value = ''; selectedIds = null; page = 0; }
    function renderTable() { if (!result)
        return; filtered = filterFindings(result.findings, { severity: $('filter-severity').value, rule: $('filter-rule').value, kind: $('filter-kind').value, query: $('search').value }); if (selectedIds)
        filtered = filtered.filter(f => selectedIds.has(f.recordId)); let pages = Math.max(1, Math.ceil(filtered.length / 50)); page = Math.max(0, Math.min(page, pages - 1)); $('filter-count').textContent = `${filtered.length} de ${result.findings.length} ocorrências${selectedIds ? ' · seleção do gráfico' : ''}`; $('page-info').textContent = `Página ${page + 1} de ${pages}`; $('prev').disabled = page === 0; $('next').disabled = page >= pages - 1; $('detail').hidden = true; let body = $('occ-body'); body.replaceChildren(); let map = new Map(records.map(r => [r.id, r])); for (const f of filtered.slice(page * 50, page * 50 + 50)) {
        let r = map.get(f.recordId), tr = el('tr');
        for (const v of [f.line, time(f.timestampMs), r.value === null ? r.rawValue || '—' : num(r.value), RULES[f.rule]])
            tr.append(el('td', v));
        let td = el('td');
        td.append(el('span', SEVERITIES[f.severity], 'tag ' + f.severity));
        tr.append(td, el('td', f.kind === 'review' ? 'Revisão humana' : 'Objetiva'));
        let cell = el('td'), b = el('button', 'Ver evidência', 'secondary');
        b.addEventListener('click', () => detail(f));
        cell.append(b);
        tr.append(cell);
        body.append(tr);
    } if (!filtered.length) {
        let tr = el('tr'), td = el('td', result.findings.length ? 'Nenhuma ocorrência corresponde aos filtros.' : 'Nenhuma ocorrência encontrada com as regras atuais.');
        td.colSpan = 7;
        tr.append(td);
        body.append(tr);
    } }
    function detail(f) { let r = records.find(r => r.id === f.recordId), related = records.find(r => r.id === f.relatedId), box = $('detail'); box.replaceChildren(el('h2', `Linha ${f.line} · ${RULES[f.rule]}`)); for (const [key, v] of [['Gravidade', SEVERITIES[f.severity]], ['Natureza', f.kind === 'review' ? 'Indício para revisão humana' : 'Violação objetiva da regra'], ['Data/hora', time(f.timestampMs)], ['Valor registrado', r.value ?? r.rawValue ?? '—'], ['Regra', f.rule], ['Limite', f.threshold ?? '—'], ['Explicação', f.message], ['Ação sugerida', f.suggestion], ['Linha relacionada', related?.line ?? '—']]) {
        let p = el('p');
        p.append(el('strong', key + ': '), document.createTextNode(String(v)));
        box.append(p);
    } box.append(el('h3', 'Registro original'), el('pre', r.raw)); if (related)
        box.append(el('h3', 'Registro relacionado'), el('pre', related.raw)); box.hidden = false; box.focus(); }
    for (const [k, v] of Object.entries(SEVERITIES))
        $('filter-severity').add(new Option(v, k));
    for (const [k, v] of Object.entries(RULES))
        $('filter-rule').add(new Option(v, k));
    $('file').addEventListener('change', e => { if (e.target.files[0])
        load(e.target.files[0]); });
    for (const n of ['dragover', 'dragenter'])
        $('drop').addEventListener(n, e => { e.preventDefault(); $('drop').classList.add('drag'); });
    for (const n of ['dragleave', 'drop'])
        $('drop').addEventListener(n, e => { e.preventDefault(); $('drop').classList.remove('drag'); if (n === 'drop') {
            if (e.dataTransfer.files.length !== 1)
                notice('Importe um arquivo por vez.', true);
            else
                load(e.dataTransfer.files[0]);
        } });
    for (const b of document.querySelectorAll('#demo,[data-demo]')) b.addEventListener('click', () => load(createDemoFile(), true));
    for (const b of document.querySelectorAll('[data-view]')) b.addEventListener('click', () => { notice(); show(b.dataset.view === 'new' ? 'import' : b.dataset.view); });
    for (const id of ['format', 'delimiter', 'header'])
        $(id).addEventListener('change', reparse);
    $('mode').addEventListener('change', syncMode);
    for (const id of ['mode', 'date-col', 'time-col', 'timestamp-col', 'value-col', 'date-format', 'decimal', 'unit'])
        $(id).addEventListener('change', () => { mapping = null; invalidate(); show('mapping'); });
    $('map-next').addEventListener('click', confirmMapping);
    $('preset').addEventListener('click', () => { setupRules(DEMO_CONFIG); invalidate(); notice('Preset de pesagens aplicado.'); });
    $('rules').addEventListener('input', invalidate);
    $('run').addEventListener('click', runAudit);
    for (const b of document.querySelectorAll('[data-step],[data-go]'))
        b.addEventListener('click', () => { let s = b.dataset.step || b.dataset.go; if (s === 'results' && !result)
            return; notice(); show(s); });
    $('reset').addEventListener('click', () => { if (result && !confirm('Limpar a auditoria atual?'))
        return; token++; file = source = mapping = null; records = []; filtered = []; isDemo = false; auditedAt = ''; invalidate(); resetFilters();
        for (const id of ['occ-body','preview','chart','detail','severity-bars','rule-bars']) $(id).replaceChildren();
        for (const id of ['source-info','preview-info','result-meta','chart-meta','coverage','report-meta','report-stats','filter-count','page-info']) $(id).textContent = '';
        for (const id of ['metric-total','metric-flagged','metric-clean','metric-occurrences','metric-critical','metric-percent']) $(id).textContent = '—';
        $('detail').hidden = true; $('file').value = ''; $('unit').value = ''; $('map-next').disabled = true;
        for (const id of ['date-col','time-col','timestamp-col','value-col']) $(id).replaceChildren();
        setupRules(GENERIC_CONFIG); notice(); show('overview'); });
    for (const id of ['filter-severity', 'filter-rule', 'filter-kind', 'search'])
        $(id).addEventListener(id === 'search' ? 'input' : 'change', () => { selectedIds = null; page = 0; renderTable(); });
    $('clear-filter').addEventListener('click', () => { resetFilters(); renderTable(); });
    $('prev').addEventListener('click', () => { page--; renderTable(); });
    $('next').addEventListener('click', () => { page++; renderTable(); });
    $('range').addEventListener('change', draw);
    $('export-csv').addEventListener('click', () => { if (result)
        downloadBlob(new Blob([toCsv(result, records, $('csv-scope').value === 'filtered' ? filtered.map(f => f.id) : null)], { type: 'text/csv;charset=utf-8' }), 'dataguard-ocorrencias.csv'); });
    $('export-html').addEventListener('click', () => { if (result)
        downloadBlob(new Blob([toReportHtml(result, records, { sourceName: source.name, unit: mapping.unit, isDemo, auditedAt })], { type: 'text/html;charset=utf-8' }), 'dataguard-relatorio.html'); });
    $('original').addEventListener('click', () => { if (source)
        downloadBlob(new Blob([source.bytes]), source.name); });
    if (typeof ResizeObserver !== 'undefined') {
        let lastWidth = 0;
        new ResizeObserver(() => { const w = $('chart').clientWidth; if (w && w !== lastWidth) { lastWidth = w; draw(); } }).observe($('chart'));
    }
    setupRules(GENERIC_CONFIG);
    show('overview');
}
createApp();
