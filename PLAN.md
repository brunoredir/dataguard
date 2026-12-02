# DataGuard — Plano de implementação

> **Para agentes de desenvolvimento:** consultar as instruções originais de `superpowers:subagent-driven-development` (se houver subagentes reais) ou `superpowers:executing-plans`. Usar TDD, RED → GREEN → REFACTOR e commits pequenos. Não executar antes da aprovação deste plano. A skill não está instalada nesta sessão; as fontes originais foram consultadas via GitHub.

**Objetivo:** construir o MVP de auditoria temporal local descrito em [SPEC.md](SPEC.md).

**Arquitetura:** uma SPA estática, módulos ES puros para parser, normalização, regras e exportação; controlador DOM centralizado, SVG nativo e estado efêmero.

**Stack:** HTML5, CSS, JavaScript `.mjs`, Node 22+ (`node:test`, `node:assert/strict`), servidor estático e Chromium/Chrome para verificação. Zero dependências de runtime.

**Estado:** proposta; todas as tarefas abaixo estão pendentes. As etapas RED/GREEN são instruções futuras, não testes já executados.

## Restrições globais

Português brasileiro; uma série/arquivo por vez; 5 MiB, 50.000 registros, 100 colunas; UTF-8; nenhum dado real, envio externo, IA em runtime, banco de dados, autenticação ou persistência. Caminhos relativos; nenhuma dependência de runtime; manter origem intocada; acessibilidade e responsividade. GitHub Pages somente após autorização de publicação.

## Estrutura prevista após implementação

```
DataGuard/
  README.md
  SPEC.md
  PLAN.md
  DECISIONS.md
  CHANGELOG.md
  .gitignore
  .nojekyll
  index.html
  assets/
    styles.css
    favicon.svg
  src/
    parser.mjs       # decodificação, delimitadores, log simples
    normalize.mjs    # mapeamento, datas, decimais
    audit.mjs        # validação, regras, métricas, filtros
    chart.mjs        # modelo de pontos e render SVG
    report.mjs       # serialização e downloads
    demo.mjs         # fixture e preset
    app.mjs          # estado, eventos, render DOM
  tests/
    parser.test.mjs
    normalize.test.mjs
    audit.test.mjs
    chart.test.mjs
    report.test.mjs
    demo.test.mjs
    fixtures/        # apenas casos sintéticos adicionais
    browser-checklist.md
    evidence.md     # evidência real, não pré-preenchida
```

## Review focus

- CSV com aspas multilinha/decimal citado, BOM e delimitador ambíguo: T1.
- Data impossível, valor vazio e colunas com nomes iguais: T2.
- Duplicata conflitante, ordem errada, limiares exatos e barreiras inválidas: T3.
- XSS em nome/conteúdo e fórmula CSV: T5 e T7.
- Resultado antigo após mudar arquivo/regra, rede desligada e uso por teclado em 320px: T7–T8.

## Protocolo por tarefa

Cada arquivo de teste importa o módulo de produção ainda inexistente ou incompleto. Usar `node:test` e `assert/strict`. RED deve falhar pelo comportamento pretendido (um módulo inexistente é aceitável apenas no bootstrap inicial; reexecutar com stub mínimo para verificar falha de asserção). GREEN: menor implementação suficiente. REFACTOR: melhorar sem mudar contrato, rodar toda a suíte. Commit após testes. Registrar comando, quantidade e resultado observados; não declarar testes de browser sem execução. Se houver falha inesperada, reproduzir e investigar causa antes de corrigir. Nenhuma tarefa inicia em paralelo se depende do contrato anterior. Não instalar ferramentas sem permissão.

### T1 — Parser e contratos de arquivo (AC01–02)

**Arquivos:** `src/parser.mjs`, `tests/parser.test.mjs`.

**Interfaces:** `decodeFile(file:Blob):Promise<{bytes:ArrayBuffer,text:string}>` (verifica tamanho antes de ler e UTF-8 fatal); `detectDelimiter(text:string):{delimiter:string|null,candidates:string[]}`; `parseSource(text:string, options:{name:string,bytes:ArrayBuffer,format:'delimited'|'simple-log',delimiter:string|null,hasHeader:boolean}):Source`. Erros estruturais lançam `Error` com mensagem em pt-BR; erros de linha retornam `RawRow.issue`. `Source.size=bytes.byteLength`.

- [ ] RED: teste `delimitedQuotedRows` com `data;hora;valor;nota\r\n02/12/2026;08:00;"0,25";"a; b\nlinha"` → uma linha, `cells[2]==='0,25'`, `cells[3]==='a; b\nlinha'`, `line===2`; próxima linha começa em 4. Cobrir escape `""`, delimitadores restantes e BOM.
- [ ] RED: `ambiguousDelimiter` com `a;b,c\n1;2,3` → `delimiter===null`; `noHeader` → colunas geradas e primeira linha incluída; log `2026-12-02 08:00:00 -0.25` → 3 células; linha ruim → issue. Testar aspas abertas, linha com largura divergente, vazio, UTF-8 inválido, limites de 50.001 registros/101 colunas/5 MiB+1 e contagem de linhas vazias. Comparar bytes antes/depois.
- [ ] Executar `node --test tests/parser.test.mjs` e registrar RED.
- [ ] GREEN: implementar scanner de estados (fora/aspas/após aspas), detecção pelo contrato, parser log simples e limites; não usar `split` por delimitador em campos citados. Validação da extensão na interface T7.
- [ ] Rodar teste alvo e suíte; REFACTOR; `git add src/parser.mjs tests/parser.test.mjs && git commit -m "feat: parse local temporal files"`.

### T2 — Normalização (AC03)

**Arquivos:** `src/normalize.mjs`, `tests/normalize.test.mjs`.

**Interfaces:** `parseNumber(text:string,decimal:'.'|','):number|null`; `parseTimestamp(date:string,time:string,dateFormat:'iso'|'br'):number|null`; `validateMapping(source:Source,mapping:Mapping):string[]`; `normalizeRows(source:Source,mapping:Mapping):Record[]`; `formatTimestamp(timestampMs:number|null):string` (ISO civil sem Z; vazio para null).

- [ ] RED: `numberStrict` → `parseNumber('0,25',',')===0.25`, `parseNumber('-1.5','.')===-1.5`; `''`, `'1.000,25'`, `'Infinity'`, `'1e3'`, `'1,5'` em modo ponto → null. `calendarStrict` → 29/02/2024 válido, 29/02/2026 e 31/04/2026 inválidos, `24:00` inválida, `02/12/2026 08:00` → `Date.UTC(2026,11,2,8)`; rejeitar Z/offset.
- [ ] RED: `mappingByIndex` → nomes duplicados mapeáveis por índice, mas mesmo índice para dois papéis rejeitado; modos split/combined e formatos BR/ISO; `normalizePreservesRow` → erro e `value===null` no vazio, id/line/raw preservados, sem mutação da origem. Teste `formatTimestamp` em data conhecida retorna `2026-12-02T08:00:00.000`.
- [ ] Rodar `node --test tests/normalize.test.mjs`; confirmar RED.
- [ ] GREEN: validações estritas, montar tempo civil em UTC verificando componentes (inclusive anos 0000–0099, rejeitar ano 0000); normalizar todas as linhas com arrays de erros. Se mapeamento inválido, lançar erro sem normalizar.
- [ ] Rodar alvo e suíte; REFACTOR; `git add src/normalize.mjs tests/normalize.test.mjs && git commit -m "feat: normalize and validate temporal records"`.

### T3 — Motor e métricas (AC04, AC06)

**Arquivos:** `src/audit.mjs`, `tests/audit.test.mjs`.

**Interfaces:** `validateConfig(config:Config):string[]`; `audit(records:Record[],config:Config):AuditResult`; `summarize(records:Record[],findings:Finding[]):AuditResult['stats']`; `filterFindings(findings:Finding[],filters:{severity?:string,rule?:string,query?:string}):Finding[]` (query substring insensível a caixa/acentos sobre linha, regra, mensagem e sugestão). `audit` rejeita configuração inválida, não muta argumentos; ordenação, severidade e comparação conforme SPEC.

- [ ] RED: `thresholdBoundaries`: valores 0 e 20 dentro de min/max, -0.01 e 20.01 fora; diferença exatamente 1 não dispara, 1.01 dispara; intervalo 120s não dispara, 121s dispara; tolerância 0.01 inclusiva; min>max, jump=0 e NaN rejeitados. Teste precisão 0.3−0.2 vs 0.1.
- [ ] RED: `sequenceRules`: [0, 1.1, -0.1] em instantes distintos, jumpUp/Down=1 → JUMP_UP id2 e JUMP_DOWN id3; duplicata igual média e diferente alta; ordem física [t2,t1,t3] → OUT_OF_ORDER id2; lacuna entre t0 e t121 → GAP id2; patamar t0,t60,t180,t240 → FLAT id3 apenas, reinício ao sair tolerância/lacuna/dia.
- [ ] RED: `invalidBarrier`: inválido entre dois pontos com timestamp conhecido bloqueia regras de vizinhança; inválido sem timestamp produz INVALID e aviso de cobertura na UI (inferido dos records); resetDaily evita comparar meia-noite; duplicatas não criam saltos fictícios; `metrics` → três findings em dois ids dão flagged=2/findings=3; lista vazia → zeros; filtros não mudam métricas e determinismo em execução dupla.
- [ ] Rodar `node --test tests/audit.test.mjs`; confirmar RED.
- [ ] GREEN: implementar validação, regras estruturais na ordem física, limites, ordenar cópia, índice de barreiras inválidas e varredura linear; IDs determinísticos; mensagens contêm evidência e limites, recomendações não afirmam causalidade. `period` apenas válidos; sumarizar e filtrar.
- [ ] Rodar alvo e suíte; REFACTOR; `git add src/audit.mjs tests/audit.test.mjs && git commit -m "feat: audit temporal anomalies and aggregate findings"`.

### T4 — Série e gráfico (AC05)

**Arquivos:** `src/chart.mjs`, `tests/chart.test.mjs`.

**Interfaces:** `buildChartSeries(records,findings,limit=1500,config={}):{points:object[],segments:number[][],anomalies:object[],unplottable:number,domain:object|null}`. Cada point contém `{id,timestampMs,value,severity:null|string}`; segments são listas de ids em ordem temporal, anomalies são todos os registros sinalizados plotáveis (independentemente de amostragem); `renderChart(container,series,{onSelect,range=null}):void`. Range é `{start,end}` ou null; seleção usa id, e agrupamento de pixel exibe contagem e intervalo para filtrar/inspecionar.

- [ ] RED: `chartEmpty`, `chartRetainsAnomalies`: sem válidos → domain null; 2.000 pontos com limite 100 → no máximo 100 normais, todos suspeitos em anomalies; timestamp ausente → unplottable count; `chartSegments` → não unir através de barreira, dia (resetDaily) ou gap configurado; duplicata conflitante não forma segmento extra. Testar domínio constante e ponto único.
- [ ] Rodar `node --test tests/chart.test.mjs`; RED.
- [ ] GREEN: modelar domínio e segmentos, amostrar pontos normais deterministicamente preservando extremidades dos segmentos quando couber; manter quebras; construir SVG com `createElementNS`, eixos, símbolos, legenda e seleção/zoom por controles; alternativa textual/tabela sempre disponível. Eventos e acessibilidade validados em T8.
- [ ] Rodar alvo e suíte; REFACTOR; `git add src/chart.mjs tests/chart.test.mjs && git commit -m "feat: visualize auditable time series"`.

### T5 — Relatórios (AC06–08)

**Arquivos:** `src/report.mjs`, `tests/report.test.mjs`.

**Interfaces:** `toCsv(result,records,scopeIds=null):string` (scopeIds array de IDs de ocorrência, null=todas; []=nenhuma); `toReportHtml(result,records,meta:{sourceName:string,unit:string,isDemo:boolean,auditedAt:string}):string`; `downloadBlob(blob:Blob,filename:string):void`; `escapeHtml(text:string):string`; `safeCsvCell(value:string|number|null):string`.

- [ ] RED: `csvScopeAndEscape`: 2 findings, null → 2 linhas, [] → só cabeçalho; filtrar id → 1; BOM, CRLF, aspas duplas escapadas. `formulaInjection` → `=1+1`, `  @SUM(1)`, tab e `-cmd` como strings de origem neutralizadas; número interno -2 não recebe apóstrofo. `htmlInjection` → `<img src=x onerror=alert(1)>` escapado no nome e raw; nenhum script externo. `reportZero` contém zero, configuração e aviso; bytes de origem permanecem iguais.
- [ ] Rodar `node --test tests/report.test.mjs`; RED.
- [ ] GREEN: serializar segundo SPEC, com linha relacionada obtida por id; escapar todo texto interpolado; relatório standalone com CSS inline apenas dentro do arquivo baixado (sem scripts), impressão legível; Blob e revogação URL após clique.
- [ ] Rodar alvo e suíte; REFACTOR; `git add src/report.mjs tests/report.test.mjs && git commit -m "feat: export safe audit reports"`.

### T6 — Demonstração integrada (AC02–04)

**Arquivos:** `src/demo.mjs`, `tests/demo.test.mjs`.

**Interfaces:** exportar `DEMO_TEXT`, `DEMO_MAPPING`, `DEMO_CONFIG`, `GENERIC_CONFIG`; `createDemoFile():File` com nome `pesagens_demo.csv`; datas e valores de SPEC §7, modo BR/decimal vírgula, unidade kg; cópias de configuração por sessão.

- [ ] RED: `demoGolden` importa fixture por parser e normalizador, chama audit e verifica `{total:13,valid:12,invalid:1,flagged:8,findings:10,critical:1}`, contagem por código e pares `(rule,line)` exatos de SPEC; executar novamente e obter findings idênticos. Nenhum nome de empresa real.
- [ ] Rodar `node --test tests/demo.test.mjs`; RED.
- [ ] GREEN: criar fixture sintética determinística, preset e preset genérico (não aplicar limites de pesagem silenciosamente a arquivos genéricos).
- [ ] Rodar alvo e suíte; REFACTOR; `git add src/demo.mjs tests/demo.test.mjs && git commit -m "feat: include reproducible weighing demo"`.

### T7 — Aplicação e visual (AC01, AC03, AC05–09)

**Arquivos:** `index.html`, `assets/styles.css`, `assets/favicon.svg`, `src/app.mjs`, `.nojekyll`, `tests/browser-checklist.md`. Criar todos os assets locais, sem kit de marketing e sem dependências externas. Antes de implementar, ler referências completas relevantes da Design Taste e, se scripts materializados e compatíveis, armar gate; senão registrar limitação.

**Interfaces:** controlador `createApp(root:HTMLElement)` gerencia `{source,mapping,records,config,result,filters,stage,isDemo}`; app inicializa ao carregar módulo. `renderChart`, `toCsv`, `toReportHtml`, `decodeFile` e demais contratos anteriores; `downloadBlob` para original com bytes exatos. Usar token de leitura para ignorar conclusão atrasada de arquivo substituído. Substituição só efetiva após leitura/parse válido; cancelamento ou falha preserva a sessão anterior. Mudança de mapeamento/regra invalida resultado e exportação; filtros mantêm resultados integrais.

- [ ] RED: registrar checklist browser antes de implementar: carregar / → seletor e drop, rejeitar extensão/tamanho/vazio, confirmar separador/mapeamento, ajustar regras, auditar; tentar demo e verificar 13/8/10/1 nos cartões; clicar filtro, paginação, detalhe e gráfico; exportar, verificar escopo; mudar regra, confirmar que resultado antigo some; substituir por inválido, manter sessão anterior; clique duplo, cancelar e corrida de leituras; entrada maliciosa em raw/nome não executa; teclado e status. Executar checklist contra página ainda incompleta e registrar falhas de cada interação (sem afirmar RED se browser indisponível).
- [ ] GREEN: implementar shell e fluxo, textos e design tokens SPEC §3, CSP, render por `textContent`, labels, `aria-live`, foco, mensagens de estado e visual responsivo; validação estrita de config e preview; ações de exportação só após resultado válido. Nenhuma métrica exibida antes da auditoria, demo rotulada.
- [ ] Servir: `python3 -m http.server 8000 --bind 127.0.0.1` a partir da raiz, abrir `http://127.0.0.1:8000/`; executar checklist completo; verificar console e rede, downloads e hash do original. Rodar suíte; REFACTOR; commit `feat: build responsive local audit workspace` após validar.

### T8 — Verificação final e documentação (AC08–11)

**Arquivos:** `tests/evidence.md`, `README.md`, `CHANGELOG.md`, ajustes específicos de bugs. Nenhum código novo fora de correções.

- [ ] Rodar `node --test tests/*.test.mjs`; registrar contagem, zero falhas. Reexecutar demo golden, fluxo com arquivo genérico e zero ocorrências, totalmente inválido, aspas malformadas, 50 mil registros gerados sinteticamente (medir duração, hardware e browser). Sem alegar meta cumprida sem medição.
- [ ] Verificar browser real em 1440,1024,820,768,390,320px, ao menos Chromium, e outro navegador se disponível; verificar ausência de overflow global, navegação por teclado, foco, contraste, erro/vazio/sucesso, exportação e rede desligada após carregar assets. Registrar screenshots quando possível. Para gate original: executar apenas se kit/scripts acessíveis e inspecionados; se não, `GATE: NOT RUN` e checklist substitutivo, sem simular PASS. Regras de marketing incompatíveis não se aplicam ao dashboard; justificar eventuais waivers se gate executado.
- [ ] Revisão de código e segurança: procurar chamadas de rede e sinks de HTML, revisar fórmula CSV, bytes originais, casos temporais, métricas, performance. Subagente independente se realmente disponível; caso contrário revisão local explicitamente identificada. Corrigir via teste de regressão e reexecutar. Matriz AC01–11 com evidência/pendência; sem falha crítica aberta. Atualizar README com instruções reais e limites e CHANGELOG com o que foi efetivamente entregue; commit `docs: record verified MVP and release instructions`.
- [ ] Verificar `git status --short`, `git log --oneline`, comparar branch e aprovar merge para main. Publicação somente após autorização separada; obter repo correto e permissão push; configurar Pages conforme README e verificar URL em subdiretório, demo, console e exportação. Registrar URL real apenas após confirmar. Se publicação não autorizada/indisponível, marcar AC11 pendente sem declarar entrega publicada.

## Matriz de rastreabilidade

| AC | Tarefa(s) |
|---|---|
| 01 | T1, T7 |
| 02 | T1, T6 |
| 03 | T2, T6, T7 |
| 04 | T3, T6 |
| 05 | T4, T7 |
| 06 | T3, T5, T7 |
| 07 | T5, T7, T8 |
| 08 | T5, T7, T8 |
| 09 | T7, T8 |
| 10 | T8 |
| 11 | T8 (após autorização) |

**Revisão do planejamento:** contratos e rastreabilidade conferidos por revisão local; nenhum subagente independente disponível nesta sessão. Nenhum teste de produto foi executado porque ainda não há produto. Após aprovação, execução nativa sequencial é a opção recomendada; usar subagentes somente se forem efetivamente disponibilizados.
