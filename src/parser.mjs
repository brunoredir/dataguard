export const MAX_BYTES = 5 * 1024 * 1024, MAX_ROWS = 50000, MAX_COLS = 100;
export async function decodeFile(file) { if (!file.size || file.size > MAX_BYTES)
    throw Error('Arquivo vazio ou acima de 5 MiB.'); const bytes = await file.arrayBuffer(); let text; try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}
catch {
    throw Error('O arquivo precisa estar em UTF-8.');
} return { bytes, text }; }
function scan(text, d, limit = Infinity) {
    text = text.replace(/^\uFEFF/, '');
    let rows = [], blankCount = 0, cells = [], cell = '', state = 0, line = 1, start = 1, offset = 0;
    function finish(end) { const raw = text.slice(offset, end); cells.push(cell); if (!raw.trim())
        blankCount++;
    else
        rows.push({ line: start, cells, raw }); cells = []; cell = ''; state = 0; }
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (state === 1) {
            if (c === '"') {
                if (text[i + 1] === '"') {
                    cell += '"';
                    i++;
                }
                else
                    state = 2;
            }
            else {
                cell += c;
                if (c === '\n' || (c === '\r' && text[i + 1] !== '\n'))
                    line++;
            }
            continue;
        }
        if (c === '\n' || c === '\r') {
            finish(i);
            if (c === '\r' && text[i + 1] === '\n')
                i++;
            line++;
            start = line;
            offset = i + 1;
            if (rows.length >= limit)
                return { rows, blankCount };
            continue;
        }
        if (c === d) {
            cells.push(cell);
            cell = '';
            state = 0;
            continue;
        }
        if (state === 2)
            throw Error(`Aspas inválidas na linha ${line}.`);
        if (c === '"') {
            if (cell)
                throw Error(`Aspas inválidas na linha ${line}.`);
            state = 1;
        }
        else
            cell += c;
    }
    if (state === 1)
        throw Error(`Aspas não fechadas na linha ${start}.`);
    if (offset < text.length)
        finish(text.length);
    return { rows, blankCount };
}
export function detectDelimiter(text) { let scores = []; for (const d of [';', ',', '\t', '|']) {
    try {
        const { rows } = scan(text, d, 20);
        let counts = new Map();
        for (const r of rows)
            counts.set(r.cells.length, (counts.get(r.cells.length) || 0) + 1);
        let [width, n] = [...counts].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0] || [0, 0];
        if (width > 1)
            scores.push({ d, width, n, ratio: n / rows.length });
    }
    catch { }
} scores.sort((a, b) => b.ratio - a.ratio || b.width - a.width); let best = scores[0], candidates = best ? scores.filter(s => s.ratio === best.ratio && s.width === best.width).map(s => s.d) : []; return { delimiter: candidates.length === 1 ? candidates[0] : null, candidates }; }
export function parseSource(text, { name = 'arquivo', bytes = new TextEncoder().encode(text).buffer, format = 'delimited', delimiter = null, hasHeader = true } = {}) {
    if (bytes.byteLength > MAX_BYTES)
        throw Error('Arquivo acima de 5 MiB.');
    let rows, blankCount = 0, headers;
    if (format === 'simple-log') {
        hasHeader = false;
        delimiter = null;
        headers = ['data', 'hora', 'valor'];
        rows = [];
        text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/).forEach((raw, i, a) => { if (!raw.trim()) {
            if (i !== a.length - 1 || raw)
                blankCount++;
            return;
        } let m = raw.trim().match(/^(\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})\s+(\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?)\s+(\S+)$/); rows.push({ line: i + 1, raw, cells: m ? m.slice(1) : [], issue: m ? null : 'Linha fora do formato de log simples' }); });
    }
    else {
        if (![';', ',', '\t', '|'].includes(delimiter))
            throw Error('Selecione o separador.');
        ({ rows, blankCount } = scan(text, delimiter));
        if (!rows.length)
            throw Error('Arquivo sem registros.');
        headers = hasHeader ? rows.shift().cells : rows[0].cells.map((_, i) => `Coluna ${i + 1}`);
    }
    if (!rows.length || rows.length > MAX_ROWS)
        throw Error('O arquivo deve conter entre 1 e 50.000 registros.');
    if (headers.length > MAX_COLS || rows.some(r => r.cells.length > MAX_COLS))
        throw Error('Máximo de 100 colunas.');
    return { name, size: bytes.byteLength, bytes, text, format, delimiter, hasHeader, blankCount, headers, rows: rows.map((r, i) => ({ ...r, id: i + 1, issue: r.issue || (r.cells.length !== headers.length ? 'Quantidade de campos diferente do cabeçalho' : null) })) };
}
export function detectFormat(text) { const sample = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/).filter(x => x.trim()).slice(0, 20); if (sample.some(first => /^(?:\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})\s+\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?\s+\S+$/.test(first.trim())))
    return { format: 'simple-log', delimiter: null, candidates: [] }; return { format: 'delimited', ...detectDelimiter(text) }; }
