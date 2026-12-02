export function parseNumber(text, decimal) { const s = String(text ?? '').trim(); if (!(['.', ','].includes(decimal)) || !(decimal === ',' ? /^[+-]?\d+(,\d+)?$/ : /^[+-]?\d+(\.\d+)?$/).test(s))
    return null; const n = Number(s.replace(',', '.')); return Number.isFinite(n) ? n : null; }
export function parseTimestamp(date, time, dateFormat) { let d = String(date ?? '').trim().match(dateFormat === 'br' ? /^(\d{2})\/(\d{2})\/(\d{4})$/ : /^(\d{4})-(\d{2})-(\d{2})$/), t = String(time ?? '').trim().match(/^(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/); if (!d || !t)
    return null; let [y, m, day] = (dateFormat === 'br' ? [d[3], d[2], d[1]] : d.slice(1)).map(Number), h = +t[1], min = +t[2], sec = +(t[3] || 0), ms = +(t[4] || '').padEnd(3, '0'); if (y < 1 || m < 1 || m > 12 || day < 1 || h > 23 || min > 59 || sec > 59)
    return null; const dt = new Date(0); dt.setUTCFullYear(y, m - 1, day); dt.setUTCHours(h, min, sec, ms); return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === day ? dt.getTime() : null; }
export function formatTimestamp(t) { return t == null ? '' : new Date(t).toISOString().slice(0, -1); }
export function validateMapping(s, m) { const cols = m.mode === 'split' ? [m.dateCol, m.timeCol, m.valueCol] : [m.timestampCol, m.valueCol]; let e = []; if (!['split', 'combined'].includes(m.mode) || cols.some(c => !Number.isInteger(c) || c < 0 || c >= s.headers.length) || new Set(cols).size !== cols.length)
    e.push('Selecione colunas distintas e existentes.'); if (!['br', 'iso'].includes(m.dateFormat) || !['.', ','].includes(m.decimal) || String(m.unit ?? '').length > 24)
    e.push('Formato ou unidade inválidos.'); return e; }
export function normalizeRows(s, m) { let e = validateMapping(s, m); if (e.length)
    throw Error(e.join(' ')); return s.rows.map(r => { let errors = [], missing = [], get = i => String(r.cells[i] ?? '').trim(); let date, time; if (m.mode === 'combined') {
    let v = get(m.timestampCol);
    if (!v)
        missing.push('data/hora');
    [date, time] = v.split(/[T ]/);
    if (v.split(/[T ]/).length !== 2)
        time = '';
}
else {
    date = get(m.dateCol);
    time = get(m.timeCol);
    if (!date)
        missing.push('data');
    if (!time)
        missing.push('hora');
} let rawValue = get(m.valueCol); if (!rawValue)
    missing.push('valor'); const timestampMs = parseTimestamp(date, time, m.dateFormat), value = parseNumber(rawValue, m.decimal); if (r.issue)
    errors.push(r.issue); if (timestampMs === null && !missing.some(x => x !== 'valor'))
    errors.push('Data ou hora inválida'); if (value === null && rawValue)
    errors.push('Valor inválido'); return { id: r.id, line: r.line, raw: r.raw, rawValue, timestampMs, value, missing, errors: [...errors, ...missing.map(x => `Campo vazio: ${x}`)], invalidErrors: errors }; }); }
