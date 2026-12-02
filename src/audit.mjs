export const GENERIC_CONFIG = Object.freeze({ min: null, max: null, jumpUp: null, jumpDown: null, gapSeconds: null, flatSeconds: null, flatTolerance: 0, resetDaily: false, invalid: true, missing: true, duplicate: true, order: true, outlierFactor: null });
export const RULES = { INVALID: 'Registro inválido', MISSING: 'Campo obrigatório vazio', RANGE_LOW: 'Abaixo do mínimo', RANGE_HIGH: 'Acima do máximo', DUPLICATE: 'Registro duplicado', OUT_OF_ORDER: 'Fora de ordem cronológica', JUMP_UP: 'Aumento abrupto', JUMP_DOWN: 'Redução abrupta', GAP: 'Possível lacuna temporal', FLAT: 'Valor estagnado', OUTLIER: 'Valor estatisticamente atípico' };
export const SEVERITIES = { critical: 'Crítica', high: 'Alta', medium: 'Média', low: 'Baixa' };
const rank = Object.keys(SEVERITIES), eps = (a, b) => 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)), gt = (a, b) => a === Infinity && Number.isFinite(b) || (Number.isFinite(a) && Number.isFinite(b) && a - b > eps(a, b)), valid = r => r.errors.length === 0 && Number.isFinite(r.value) && Number.isFinite(r.timestampMs), day = t => Math.floor(t / 86400000);
export function validateConfig(c) { let e = []; for (const k of ['min', 'max', 'jumpUp', 'jumpDown', 'gapSeconds', 'flatSeconds', 'outlierFactor'])
    if (c[k] != null && (!Number.isFinite(c[k]) || (!['min', 'max'].includes(k) && c[k] <= 0)))
        e.push(`Parâmetro inválido: ${k}`); if (c.min != null && c.max != null && c.min > c.max)
    e.push('Mínimo maior que máximo.'); if (!Number.isFinite(c.flatTolerance) || c.flatTolerance < 0)
    e.push('Tolerância inválida.'); return e; }
export function summarize(records, findings) { const total = records.length, flagged = new Set(findings.map(f => f.recordId)).size, invalid = records.filter(r => !valid(r)).length, bySeverity = Object.fromEntries(rank.map(s => [s, 0])), byRule = {}; for (const f of findings) {
    bySeverity[f.severity]++;
    byRule[f.rule] = (byRule[f.rule] || 0) + 1;
} return { total, valid: total - invalid, invalid, flagged, clean: total - flagged, cleanPercent: total ? 100 * (total - flagged) / total : null, findings: findings.length, critical: bySeverity.critical, bySeverity, byRule }; }
export function audit(records, config) {
    const c = { ...GENERIC_CONFIG, ...config }, errors = validateConfig(c);
    if (errors.length)
        throw Error(errors.join(' '));
    const findings = [], seen = new Map(), temporal = [];
    let max = -Infinity;
    const add = (r, rule, severity, message, suggestion, threshold = null, related = null, observed = r.value, kind = 'objective') => findings.push({ id: `${rule}:${r.id}`, rule, severity, kind, recordId: r.id, line: r.line, relatedId: related?.id ?? null, timestampMs: r.timestampMs, observed, threshold, message, suggestion });
    for (const r of records) {
        if (!valid(r)) {
            if (c.missing && r.missing?.length)
                add(r, 'MISSING', 'critical', `Campos vazios: ${r.missing.join(', ')}.`, 'Conferir preenchimento na origem.');
            const invalid = r.invalidErrors ?? r.errors;
            if (c.invalid && invalid.length)
                add(r, 'INVALID', 'critical', invalid.join('; '), 'Conferir formato e registro original.');
            continue;
        }
        if (c.min != null && gt(c.min, r.value))
            add(r, 'RANGE_LOW', 'high', `Valor ${r.value} abaixo de ${c.min}.`, 'Conferir calibração e limite.', c.min);
        if (c.max != null && gt(r.value, c.max))
            add(r, 'RANGE_HIGH', 'high', `Valor ${r.value} acima de ${c.max}.`, 'Conferir capacidade e limite.', c.max);
        if (c.order && r.timestampMs < max)
            add(r, 'OUT_OF_ORDER', 'low', 'Horário anterior ao maior horário já registrado.', 'Conferir relógio e ordem da exportação.');
        max = Math.max(max, r.timestampMs);
        let first = seen.get(r.timestampMs);
        if (first) {
            if (c.duplicate)
                add(r, 'DUPLICATE', gt(Math.abs(r.value - first.value), 0) ? 'high' : 'medium', `Mesmo horário da linha ${first.line}; valores ${first.value} e ${r.value}.`, 'Conferir duplicação ou conflito de leituras.', null, first);
        }
        else {
            seen.set(r.timestampMs, r);
            temporal.push(r);
        }
    }
    temporal.sort((a, b) => a.timestampMs - b.timestampMs || a.id - b.id);
    const barriers = records.filter(r => !valid(r) && Number.isFinite(r.timestampMs)).map(r => r.timestampMs).sort((a, b) => a - b);
    let bi = 0, prev = null, flat = null, flatReported = false;
    for (const r of temporal) {
        while (prev && bi < barriers.length && barriers[bi] < prev.timestampMs)
            bi++;
        const blocked = prev && (barriers[bi] <= r.timestampMs || (c.resetDaily && day(prev.timestampMs) !== day(r.timestampMs)));
        if (!prev || blocked) {
            flat = r;
            flatReported = false;
            prev = r;
            continue;
        }
        let dt = (r.timestampMs - prev.timestampMs) / 1000, delta = r.value - prev.value, magnitude = Number.isFinite(delta) ? Math.abs(delta) : 'Acima da faixa numérica representável', gap = c.gapSeconds != null && dt > c.gapSeconds;
        if (gap)
            add(r, 'GAP', 'medium', `Intervalo de ${dt} s, acima de ${c.gapSeconds} s.`, 'Verificar conectividade ou pausa planejada.', c.gapSeconds, prev, dt, 'review');
        if (c.jumpUp != null && gt(delta, c.jumpUp))
            add(r, 'JUMP_UP', 'high', `Aumento de ${Number.isFinite(delta) ? Number(delta.toPrecision(10)) : magnitude} em ${dt} s.`, 'Conferir evento, instrumento e limite.', c.jumpUp, prev, magnitude, 'review');
        if (c.jumpDown != null && gt(-delta, c.jumpDown))
            add(r, 'JUMP_DOWN', 'high', `Redução de ${Number.isFinite(delta) ? Number((-delta).toPrecision(10)) : magnitude} em ${dt} s.`, 'Conferir reset, retirada ou falha.', c.jumpDown, prev, magnitude, 'review');
        if (gap || gt(Math.abs(r.value - flat.value), c.flatTolerance)) {
            flat = r;
            flatReported = false;
        }
        if (c.flatSeconds != null && !flatReported && (r.timestampMs - flat.timestampMs) / 1000 >= c.flatSeconds) {
            add(r, 'FLAT', 'medium', `Valores estáveis por ${(r.timestampMs - flat.timestampMs) / 1000} s.`, 'Conferir sensor ou ausência de atividade.', c.flatSeconds, flat, r.value, 'review');
            flatReported = true;
        }
        prev = r;
    }
    if (c.outlierFactor != null && temporal.length >= 5) {
        const values = temporal.map(r => r.value).sort((a, b) => a - b), q = p => { let i = (values.length - 1) * p, j = Math.floor(i); return values[j] + (values[Math.min(j + 1, values.length - 1)] - values[j]) * (i - j); }, q1 = q(.25), q3 = q(.75), iqr = q3 - q1;
        if (iqr > 0 && Number.isFinite(iqr)) {
            let lo = q1 - c.outlierFactor * iqr, hi = q3 + c.outlierFactor * iqr;
            for (const r of records)
                if (valid(r) && (gt(lo, r.value) || gt(r.value, hi)))
                    add(r, 'OUTLIER', 'medium', `Valor fora do intervalo IQR [${lo.toPrecision(5)}, ${hi.toPrecision(5)}].`, 'Revisar distribuição e contexto; não é prova de erro.', `${lo} a ${hi}`, null, r.value, 'review');
        }
    }
    findings.sort((a, b) => rank.indexOf(a.severity) - rank.indexOf(b.severity) || a.line - b.line || a.rule.localeCompare(b.rule));
    return { findings, stats: summarize(records, findings), period: temporal.length ? { start: temporal[0].timestampMs, end: temporal.at(-1).timestampMs } : null, config: c };
}
export function filterFindings(fs, { rule = '', severity = '', query = '', kind = '', recordId = null } = {}) { const q = query.trim().toLowerCase(); return fs.filter(f => (!rule || rule === f.rule) && (!severity || severity === f.severity) && (!kind || kind === f.kind) && (recordId == null || recordId === f.recordId) && (!q || [f.line, RULES[f.rule], f.message, f.suggestion, f.observed].some(v => String(v).toLowerCase().includes(q)))); }
