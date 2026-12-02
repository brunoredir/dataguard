# DataGuard — Especificação funcional e técnica

**Transforme dados em confiança.**  
Versão da especificação: 0.1 · 02/12/2026 · **Proposta para aprovação; implementação não iniciada.**

## 1. Produto e escopo

DataGuard é uma ferramenta de auditoria de séries temporais para profissionais que recebem registros de equipamentos e precisam localizar inconsistências, entender evidências e emitir relatórios sem examinar cada linha manualmente. O caso demonstrativo é pesagem fictícia; o núcleo é genérico para leituras numéricas temporais (temperatura, pressão, consumo etc.). Não é um sistema de diagnóstico, certificação ou correção automática. Uma ocorrência é um indício a investigar, não prova de defeito. IA é usada no desenvolvimento, nunca na execução.

**Objetivos:** importar, mapear, validar, configurar, auditar, visualizar, explicar, exportar e demonstrar. **Fora do MVP:** login, banco de dados, backend, APIs, telemetria, uploads remotos, edição de origem, comparação simultânea de arquivos, previsão, aprendizado de máquina, logs arbitrários, XLSX, PDF gerado por biblioteca. Um arquivo e uma série por sessão. Relatório imprimível pode ser salvo em PDF pelo navegador.

## 2. Abordagens e arquitetura

| Alternativa | Benefício | Custo/risco | Proposta |
|---|---|---|---|
| HTML/CSS/JS modular, sem build | implantação estática, auditável, custo zero | implementar parser e gráfico com cuidado | Escolhida |
| Framework + biblioteca de gráficos | componentes e gráficos prontos | dependências, build e maior superfície de manutenção | Não usar no MVP |
| Backend/API | persistência e colaboração | privacidade, infraestrutura, custo | Incompatível com restrições |

Aplicação de página única, sem roteador. Módulos ES nativos `.mjs` com funções puras no núcleo e DOM isolado na interface. Estado em memória, fluxo unidirecional: File/Blob → decodificação → parser → mapeamento → normalização → motor de regras → agregação → interface/exportação. O estado contém a origem somente para leitura, prévia, mapeamento, configuração, registros, ocorrências e filtros. Resultados anteriores são invalidados quando arquivo, mapeamento ou regras mudam. Filtros alteram apresentação, não a auditoria. Caminhos relativos suportam publicação em subdiretório GitHub Pages. Ambiente de desenvolvimento: Node 22+ para testes nativos; Python 3 ou servidor estático equivalente para servir localmente. Nenhuma dependência de runtime.

## 3. Fluxo e interface (software / dashboard)

1. **Importar dados:** seletor e arrastar/soltar um arquivo; botão secundário “Testar demonstração”. Explicar formatos e processamento local. Mostrar nome, tamanho, quantidade de linhas, erros de leitura e opção de substituir/limpar (confirmação quando houver resultado).
2. **Mapear colunas:** prévia das primeiras 10 linhas; cabeçalho opcional, separador e decimal configuráveis, seleção de data+hora separadas ou timestamp único, coluna numérica, unidade opcional e formato temporal. Sugestões nunca dispensam confirmação. Mostrar linhas inválidas sem descartá-las silenciosamente.
3. **Configurar regras:** habilitar/desabilitar as regras comportamentais; informar limites e unidade, com preset de pesagens (apenas na demo ou por escolha explícita). Validação de parâmetros antes da execução. Botão “Executar auditoria”.
4. **Resultados:** título, arquivo, período e origem (demonstração ou importação); 4 indicadores (registros, registros sinalizados, ocorrências, críticas); gráfico temporal; distribuição por gravidade; tabela com filtro por regra/gravidade, busca por linha ou texto, paginação de 50 e painel de evidência. Clicar em ocorrência destaca registro no gráfico se plotável; seleção no gráfico revela evidências. Mostrar ocorrências sem timestamp em lista, nunca inventar coordenadas.
5. **Exportar:** CSV das ocorrências filtradas ou todas (escolha explícita, todas por padrão); relatório HTML de toda a auditoria e impressão via navegador. Informar escopo e configuração. Download do original opcional mantém bytes e nome originais; nenhuma regravação. Nova auditoria restaura estado inicial após confirmação.

### Direção visual (Design Taste Frontend)

Tipo `software`, site-kind `software`, aplicação funcional. Uma única linguagem visual: fundo #F5F7FA, superfície #FFFFFF, texto #15243A, secundário #475569, borda #D9E1EA, ação #145B9D; cores semânticas separadas #A61B29 (crítica), #9A3412 (alta), #805400 (média), #34566F (baixa). Validar contraste no navegador; não usar cor isoladamente (rótulo e marcador). Tipografia system-ui local, tabular-nums para números, 16px corpo, 14px dados, 13px metadados; títulos 24–32px. Escala de espaço 4/8/12/16/24/32/48; raio 6–8px; bordas finas, um botão primário por etapa, foco visível, controles de ação 44px. Navegação lateral compacta no desktop e etapas horizontais/verticais no mobile. Sem hero de marketing, fotos decorativas, efeitos WebGL, métricas fictícias não rotuladas, animações invasivas ou cartões excessivos; a própria interface real é o produto. Microinterações discretas, respeitando `prefers-reduced-motion`. Texto objetivo: “Auditoria de dados temporais”, “Importar arquivo”, “Nenhuma ocorrência encontrada com as regras atuais”, “Ver evidência”, “Exportar relatório”.

Esboço desktop:

```
DataGuard                      Processamento local    [Nova auditoria]
Importação | Mapeamento | Regras | Resultados
Arquivo: pesagens_demo.csv      Demonstração          [Exportar relatório]
[Registros] [Sinalizados] [Ocorrências] [Críticas]
[Série temporal com marcas de anomalia          ] [Gravidade]
[Ocorrências: filtros, busca, tabela paginada                   ]
[Detalhe: linha, valor anterior/atual, regra, limite, ação      ]
```

Mobile: empilhar métricas em 2 colunas (1 quando necessário), gráfico em largura disponível, tabela com scroll próprio ou lista sem esconder dados essenciais, detalhe abaixo. Validar 320, 390, 768, 820, 1024, 1440 px. Sem overflow global, foco preservado, labels reais, cabeçalhos semânticos, status `aria-live`, navegação por teclado e alternativas textuais aos gráficos.

## 4. Contrato de importação

- Um arquivo `.csv`, `.txt` ou `.log` (extensão case-insensitive), até 5 MiB e 50.000 registros de dados; até 100 colunas. Recusar excedentes explicitamente, sem resultado parcial. UTF-8 com/sem BOM (erro de decodificação visível); LF/CRLF. Linhas completamente vazias ignoradas com contagem; espaços nos valores externos aparados para análise, origem intocada.
- Formato tabular delimitado por `;`, `,`, TAB ou `|`. Campos entre aspas duplas, escape `""`, separador e quebras de linha dentro de aspas; rastrear linha física inicial. Aspas não fechadas/fora de posição são erro estrutural que bloqueia importação; divergência de quantidade de campos torna aquela linha inválida, preservada. Autodetectar pelo primeiro bloco de até 20 registros lógicos não vazios, respeitando aspas; selecionar largura modal consistente >1; desempate por proporção de linhas consistentes e largura modal, em empate real exigir escolha manual. Prévia e seletor manual obrigatórios antes de auditar. Cabeçalho padrão sim, opção sem cabeçalho; identificar colunas por índice, inclusive nomes duplicados ou vazios. Não inferir colunas por nome como verdade.
- TXT/LOG também aceitam linhas estritamente no padrão `YYYY-MM-DD HH:mm:ss[.SSS] <espaço(s)> valor` ou `DD/MM/YYYY HH:mm:ss[.SSS] <espaço(s)> valor`, sem cabeçalho, com valor assinado opcional; modo log simples selecionável. Linhas fora do padrão são inválidas; formato de log livre, JSON e logs com prefixos/níveis não são suportados. Não usar dados reais para demonstração.
- Exemplo CSV: `data;hora;peso` / `02/12/2026;08:00:00;0,25`. Exemplo timestamp: `timestamp,valor` / `2026-12-02T08:00:00,0.25`. Decimal: modo explícito vírgula ou ponto (sugestão por amostra; ambiguidade exige confirmação). Número com sinal opcional, dígitos e parte fracionária opcional; aceitar somente finitos; sem separador de milhares, notação científica, moeda ou unidades no campo. Vírgula decimal em CSV de vírgula deve vir entre aspas. Nunca transformar vazio em zero.
- Tempo: `YYYY-MM-DD` ou `DD/MM/YYYY`, hora `HH:mm[:ss[.SSS]]`; timestamp combinado com `T` ou espaço e mesmos formatos. Data/hora sem fuso é interpretada como tempo civil da série, representado em milissegundos usando UTC apenas para cálculo estável, sem conversão local; exportar data/hora sem `Z`. Rejeitar offset/Z, ano 0000, datas impossíveis, 24:00, ambiguidades de formato e hora ausente. Validar componentes após conversão. Um arquivo pode cruzar dias; modo por dia opcional nas regras comportamentais (padrão desligado; ligado no preset pesagens). Não misturar equipamentos em uma série.

## 5. Modelo de dados e interfaces

Contratos JS (estruturas, não código de produção):

- `Source`: `{name, size, bytes:ArrayBuffer, text, format, delimiter, hasHeader, blankCount, headers:string[], rows:RawRow[]}`; bytes preservados, funções nunca mutam a origem. `RawRow`: `{id:number, line:number, cells:string[], raw:string, issue:string|null}`. `id` estável sequencial de 1 a N, excluindo cabeçalho e linhas vazias; `line` é a linha física de início (1-based).
- `Mapping`: `{mode:'split'|'combined', dateCol:number|null, timeCol:number|null, timestampCol:number|null, valueCol:number, dateFormat:'iso'|'br', decimal:'.'|',', unit:string}`. Índices distintos e existentes; unidade até 24 caracteres. Em log simples, colunas virtuais data/hora/valor.
- `Record`: `{id,line,raw, timestampMs:number|null,value:number|null,errors:string[]}`. Válido se não há erros e timestamp/valor são finitos; não excluir inválidos do total. Não substituir registro bruto por normalizado.
- `Config`: `{min:number|null,max:number|null,jumpUp:number|null,jumpDown:number|null,gapSeconds:number|null,flatSeconds:number|null,flatTolerance:number,resetDaily:boolean}`; `null` desabilita regra correspondente. `min<=max`, saltos, lacuna e duração >0, tolerância >=0, todos finitos; parâmetros inválidos bloqueiam execução. Preset genérico: todos null, tolerância 0, resetDaily false. Preset demo: min 0, max 20, jumpUp 1, jumpDown 1, gapSeconds 120, flatSeconds 180, flatTolerance 0.01, resetDaily true.
- `Finding`: `{id:string,rule:string,severity:'critical'|'high'|'medium'|'low',recordId:number,line:number,relatedId:number|null,timestampMs:number|null,observed:number|string|null,threshold:number|string|null,message:string,suggestion:string}`. ID determinístico `${rule}:${recordId}`; no máximo uma ocorrência por regra por registro; evidência original via recordId/relatedId. `AuditResult`: `{findings:Finding[],stats:{total,valid,invalid,flagged,findings,critical,bySeverity},period:{start,end}|null,config:Config}`.
- `parseSource(text, options)`, `normalizeRows(source,mapping)`, `validateConfig(config)`, `audit(records,config)`, `summarize(records,findings)`, `filterFindings(findings,filters)`, `buildChartSeries(records,findings,limit=1500,config={})`, `toCsv(result, records, scopeIds=null)`, `toReportHtml(result, records, meta)`; contratos mais detalhados em PLAN.md.

## 6. Regras determinísticas e gravidade

Regras estruturais sempre ativas; comparações numéricas com tolerância de arredondamento `1e-9 * max(1, abs(a), abs(b))` para limites inclusivos; tempo em ms inteiro. Um registro pode disparar mais de uma regra. Ordem final por gravidade (crítica, alta, média, baixa), linha e código da regra. Comparações temporais usam cópia ordenada por timestamp e id, sem modificar arquivo. Para intervalos e saltos usar primeiro registro válido de cada timestamp; timestamp duplicado não cria intervalo zero nem sequência artificial. Não comparar através de registro inválido com timestamp conhecido entre extremos; se houver inválido sem timestamp, informar que a cobertura temporal pode ser incompleta. Reset diário opcional impede comparações entre datas civis; duplicatas/ordem/limites continuam globais. Sem inferir dados faltantes.

| Código | Condição | Gravidade | Sugestão |
|---|---|---|---|
| INVALID | linha malformada ou timestamp/valor inválido; uma ocorrência com todos os erros | crítica | Conferir linha, formato e origem |
| RANGE_LOW | valor válido abaixo do mínimo habilitado | alta | Conferir tara/calibração ou limite |
| RANGE_HIGH | valor válido acima do máximo | alta | Conferir escala e capacidade |
| DUPLICATE | timestamp repetido; a partir do segundo válido no arquivo | média se valor igual ao primeiro; alta se diferente | Conferir duplicação ou conflito de leituras |
| OUT_OF_ORDER | timestamp válido menor que o máximo anterior dos registros válidos na ordem física | baixa | Conferir relógio ou ordem de exportação |
| JUMP_UP | diferença atual − anterior > jumpUp | alta | Conferir evento, instrumento e limite |
| JUMP_DOWN | diferença anterior − atual > jumpDown | alta | Conferir reset, retirada de material ou falha |
| GAP | intervalo > gapSeconds, entre instantes válidos adjacentes | média | Conferir conectividade ou pausa planejada |
| FLAT | duração >= flatSeconds de valores dentro da tolerância em relação ao primeiro valor do trecho | média | Conferir sensor parado ou período sem atividade |

FLAT: iniciar no primeiro instante; reiniciar ao sair da tolerância, após lacuna (se GAP habilitada), barreira de inválido ou mudança de dia quando resetDaily ligado; emitir apenas no primeiro registro que completa o intervalo e suprimir até reinício. Lacuna detectada também reinicia FLAT. Saltos ainda podem ser calculados após lacuna, se não existir barreira por inválido/dia, com intervalo na evidência. No MVP, todos os limiares são definidos pelo usuário, não estatísticos. Sem promessa de detectar todos os erros; pausas e resets legítimos podem gerar falsos positivos.

### Indicadores e visualização

`total=records.length`, `valid=total-invalid`, `flagged` = quantidade de recordId distintos em findings, `findings` = total de ocorrências; crítica = ocorrências críticas. Período = min/max timestamp de registros válidos, nulo sem válidos. Distribuição soma ocorrências, não linhas. Taxa sinalizada, quando exibida, é flagged/total (sem denominador zero). Gráfico SVG nativo com eixos tempo/valor, linha temporal e símbolos por gravidade máxima em cada ponto; sem interpolar trechos atravessando barreira inválida, lacuna configurada ou mudança de dia configurada. Duplicatas aparecem como pontos/evidências sem conectar valores conflitantes. Para volume elevado, reduzir apenas amostra de pontos normais a até 1500, preservar todos os suspeitos em camada agregada por faixa de pixels quando necessário, com contagem explícita, acesso a registro via tabela e zoom/seleção de intervalo; métricas e exportação sempre integrais. Sem gráfico quando nenhum valor válido; explicar motivo.

## 7. Demonstração e relatórios

Fixture inteiramente sintética e rotulada, data 02/12/2026: 08:00 0; 08:01 0.3; 08:02 2.0; 08:03 2.0; 08:04 2.0; 08:05 2.0; 08:06 0.5; 08:10 0.6; 08:10 0.6; 08:09 0.6; 08:11 -0.2; 08:12 21; 08:13 `erro`. Cabeçalho `data;hora;peso`, formato BR, unidade kg. Com preset demo: 13 registros, 12 válidos, 1 inválido. Matriz de resultados esperados abaixo. Ordem cronológica: 08:00, 01, 02, 03, 04, 05, 06, 09, 10, 11, 12. Esperados: JUMP_UP linhas 4 e 13; JUMP_DOWN linha 8; FLAT linha 7; GAP linha 11 (08:09); DUPLICATE linha 10; OUT_OF_ORDER linha 11; RANGE_LOW linha 12; RANGE_HIGH linha 13; INVALID linha 14. Total **10 ocorrências, 8 registros sinalizados, 1 crítica** (linhas 4,7,8,10,11,12,13,14). Linha 13 também JUMP_UP, linha 11 também GAP. Usar fixture e testes com valores exatos.

CSV UTF-8 BOM, separador `;`, CRLF, todos os campos entre aspas e aspas internas duplicadas; colunas: regra, gravidade, linha, linha relacionada, data/hora, observado, limite, explicação, recomendação, registro original. Neutralizar strings de origem que possam ser interpretadas como fórmulas em planilhas (prefixar apóstrofo quando começam, após espaços/controles, por =,+,-,@ ou tab/CR/LF); números internos confiáveis podem sair como números textuais; não modificar original, informar neutralização no relatório. HTML autônomo com escape de dados, sem scripts externos, incluindo nome, modo, data da auditoria, período, configuração, resumo, ocorrências completas, limitações e ações. Imprimir via CSS print. Download via Blob e URL temporária revogada. Exportar sem ocorrências gera cabeçalho/relatório de zero resultados.

## 8. Segurança e desempenho

Nenhum upload, fetch de dados, CDN, analytics, localStorage ou IndexedDB; não persistir conteúdo. File API apenas após ação explícita; não usar `eval`, `new Function`, innerHTML com entradas, execução de macros ou interpretação de HTML. `textContent` e escape contextual para relatório; nomes de download gerados pela aplicação, original só via download explícito. CSP por meta compatível com estático: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'` (validar no browser; nenhum inline script/style no app). Não prometer offline em primeiro acesso; após carregar assets, processamento independe da rede. Limites de tamanho/linhas/colunas, validação de tipo e formatos, tratamento de erros e limitação de DOM via paginação. Auditoria O(n log n) por ordenação; parser e regras O(n) sobre dados (linear em caracteres para parser). Usar indicador de processamento e renderizar após yield ao navegador; medir desempenho antes de afirmar. Meta: 50 mil registros dentro de 5 s no ambiente de teste desktop, documentando hardware, sem travar indefinidamente; se não atingir, otimizar ou propor limite revisado. Não publicar logs reais ou credenciais.

## 9. Critérios de aceitação (AC)

| ID | Critério verificável |
|---|---|
| AC01 | Seletor e drag/drop aceitam os 3 tipos compatíveis, prévia e substituição funcionam; rejeitam arquivos vazios, inválidos ou acima dos limites sem alterar auditoria válida anterior. |
| AC02 | Fixtures de CSV com ponto e vírgula, vírgula, TAB e barra vertical, BOM, aspas, CRLF/LF, cabeçalho opcional e log simples produzem linhas/valores corretos; separador ambíguo exige escolha. |
| AC03 | Mapeamento em ambos modos e decimal ponto/vírgula; datas impossíveis, vazio, valores não finitos e colunas inválidas são rejeitados/sinalizados conforme contrato, sem descarte silencioso. |
| AC04 | Cada regra e fronteira testada, configuração inválida bloqueia auditoria; preset demo produz 13/12/1/8/10/1 (total/válidos/inválidos/sinalizados/ocorrências/críticas). |
| AC05 | Métricas, gráfico e tabela coerentes com resultados; filtros, busca, paginação e seleção de evidência funcionam; pontos sem timestamp não plotados. |
| AC06 | Toda ocorrência tem regra, gravidade, linha, evidência e sugestão; nenhuma afirmação causal sem prova. |
| AC07 | CSV completo/filtrado e HTML completo exportáveis, zero ocorrências suportado, conteúdo escapado e fórmula neutralizada; original permanece byte a byte igual. |
| AC08 | Nenhum envio externo de dados, nenhum armazenamento persistente, nenhuma dependência externa/runtime; testar com rede desligada após carregar assets e entradas XSS. |
| AC09 | Fluxo completo navegável por teclado, foco visível, labels, status, contraste WCAG AA (objetivo), sem overflow global em 320/390/768/820/1024/1440; testar estados vazios, erro, sucesso e volume alto. |
| AC10 | `node --test tests/*.test.mjs` passa, teste browser real registrado, desempenho medido, nenhuma falha crítica aberta; Git limpo e documentação reproduzível. |
| AC11 | Após aprovação para publicar, GitHub Pages serve app em subdiretório sem erro de assets; executar demo, exportar e checar console no endereço publicado. Sem custos extras, repo público só mediante autorização. |

## 10. Publicação e revisão

Branch `main` estável, branch `feat/mvp` após aprovação; commits pequenos por tarefa, revisão e merge somente após testes. GitHub Pages com Deploy from a branch, `main` / root, `.nojekyll`, caminhos relativos; sem build nem dependência de Actions adicional. Publicação pública depende de confirmação do usuário e repositório com permissão. Planejamento em SPEC.md, PLAN.md, DECISIONS.md, CHANGELOG.md e README.md na raiz conforme solicitado. Nenhum código nesta etapa. A aprovação deste conjunto autoriza começar a implementação, não implica publicação pública automática.
