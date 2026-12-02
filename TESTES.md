# DataGuard 0.2.1 — relatório de QA

**Data:** 02/12/2026. **Base:** `1e1d9f9` (v0.2.0). **Branch:** `fix/qa-hardening`. **Resultado:** aprovado nos testes automatizados executados; homologação em navegador e publicação não aprovadas/não verificadas.

## Metodologia e ambiente

Node.js 22.16.0, Git 2.47.3, Python com Playwright, BeautifulSoup e tinycss2. Instruções originais do Superpowers (systematic-debugging, TDD, requesting-code-review, receiving-code-review e verification-before-completion) consultadas via GitHub; execução local, sem plugin Superpowers instalado, sem subagente ou revisão independente. Design Taste Frontend 2.5.1 consultada; foco na adaptação para aplicações operacionais. Nenhum repositório DataGuard remoto foi retornado pela busca do conector. Nenhuma publicação realizada.

Suíte inicial: 35 testes aprovados. Foram escritos 13 testes novos, sete dos quais reproduziram defeitos por asserções falhas (RED), seguidos de correção, execução da suíte (GREEN) e revisão do diff. Os seis restantes são verificações adicionais de comportamentos existentes, não ciclos RED. Os arquivos de evidência registram saídas reais, inclusive os erros.

## Defeitos reproduzidos e corrigidos

| ID | Gravidade de QA | Reproduzir e resultado anterior | Causa raiz | Correção e resultado observado |
|---|---|---|---|---|
| QA02 | Média | Um valor 1e20; domínio min=max | Somar/subtrair 1 não altera valor nessa magnitude | Margem relativa limitada a Number.MAX_VALUE; domínio não nulo |
| QA03 | Média | Valores -1e308 e 1e308; atributos SVG NaN/Infinity | Diferença max-min excede capacidade de Number | Escala normalizada e interpolação ponderada; geometria finita no DOM simulado |
| QA04 | Alta | Controles Unicode antes de tab/CR/LF ou `=1+1`; campo não neutralizado | Expressões regulares não cobriam esses prefixos | Classes Unicode de controle/formatação; apóstrofo verificado |
| QA05 | Alta | Primeira leitura inteira, segunda 0.5; decimal sugerido vírgula | Heurística inspecionava apenas primeira linha, em qualquer coluna | Até 20 valores da coluna numérica sugerida; ponto escolhido e 0 ocorrências |
| QA06 | Alta | Agendar auditoria, editar regra, liberar execução; resultado antigo reaparece | Invalidação não incrementava token da operação | Incrementar token, impedir resultado obsoleto; sem relatório antigo |
| QA07 | Média | Saltar de -1e308 a 1e308 com limite 1; nenhum JUMP_UP | Delta Infinity e epsilon Infinity tornam comparação falsa | Comparação explícita de overflow e evidência textual; JUMP_UP sinalizado |
| QA08 | Média | Inspeção de CSS: foco no input de arquivo recortado não realça rótulo | Seletor visível é label separado do input | `#drop:focus-within .file-label` mostra outline; regra CSS verificada, interação real pendente |

## Matriz de cobertura funcional e adversarial

| Área/cenário | Esperado | Evidência observada |
|---|---|---|
| CSV, TXT, LOG, `;`, vírgula, TAB e barra | Separador correto, aspas, BOM, linhas físicas | Testes parser/import-regression/QA01 aprovados |
| Vazio, só espaços, apenas cabeçalho, UTF-8 inválido | Rejeição explícita | parser e QA adversarial aprovados |
| Aspas inválidas, linhas com campos divergentes, 100 colunas/50 mil linhas | Rejeição estrutural ou preservação da linha inválida | parser.test aprovado |
| Data BR, ISO, combinada/separada, ano bissexto | Datas válidas interpretadas; impossíveis rejeitadas | normalize e QA aprovados |
| Horas inválidas, negativos, decimais, NaN, Infinity, notação científica | Número finito estrito; campos inválidos sinalizados | normalize e QA aprovados |
| Colunas repetidas/vazias e mapeamento inválido | Índices distintos, rejeição quando repetidos | normalize; preview/controlador simulados |
| Limites mínimos/máximos, saltos positivos/negativos | Limites inclusivos, achados exatos | audit.test e QA07 aprovados |
| Duplicatas iguais/conflitantes e fora de ordem | Gravidade média/alta e linha original preservada | audit e QA aprovados |
| Campos vazios, valor/data inválidos | Regras independentes, contagem preservada | audit, normalize e QA aprovados |
| Lacunas irregulares, estagnação, reset diário, barreira inválida | Regra temporal conforme configuração | audit e chart aprovados |
| IQR | Fora de quartis sinalizado; IQR zero não aplicável | audit.test aprovado |
| Configuração inválida | Min > max, limites não positivos e tolerância negativa rejeitados | audit e QA aprovados |
| Uma linha, sem ocorrências, múltiplos achados na mesma linha | Contagem distinta, indicadores corretos | QA e audit aprovados |
| Demonstração | 13 registros, 8 sinalizados, 5 sem achados, 10 ocorrências, 1 crítica | demo.test e controlador aprovados |
| Gráfico | Amostragem, extremos, lacunas e pontos suspeitos | chart, review e QA02/03 aprovados; sem renderização real |
| Filtros, evidências, navegação, reset | Estado coerente, filtro de crítica, dados removidos | ui-flow e navigation aprovados em DOM simulado |
| Seleção/drag and drop, falha na substituição | Importar bytes e manter auditoria anterior em falha | ui-flow aprovado em DOM simulado |
| CSV/HTML, escopo, escape, fórmula | CSV filtrado e HTML completo, texto não executável | report e QA aprovados; bytes de Blob simulados |
| Original | Bytes, BOM e CRLF idênticos | QA e ui-flow aprovados, comparação byte a byte |
| 50.000 registros / arquivo 1.250.014 bytes | Processamento sem perda | benchmark Node: 50.000 registros, 249 ocorrências, 1.749 pontos; ver JSON |

## Segurança e revisão visual

`python tests/design-check.py`: sintaxe CSS, IDs únicos, rótulos, CSP, ausência de referências remotas, foco/movimento reduzido, 10 pares de cores (mínimo 5,82:1) e cascata CSS em 1440/1024/768/390 px aprovados. A análise é estática: não mede dimensões reais, recortes, ordem efetiva de foco, leitor de tela ou aparência. Nenhuma captura real.

`python tests/browser.py`: executado com servidor HTTP local; interrompido em `Page.goto` com `net::ERR_BLOCKED_BY_ADMINISTRATOR`. Nenhum cenário E2E real rodou. Não alteramos a política. **GATE: NOT RUN** — kit de scripts não disponível no filesystem e navegação bloqueada. A revisão manual do código não substitui revisão independente.

## Riscos residuais e homologação

- Testar navegador Chrome/Edge real: demo, importação por seletor/arrasto, arquivos inválidos, filtros, teclado/Tab/Enter, foco do seletor, gráficos, exportações, impressão/PDF, ausência de requisições de dados e overflow nas quatro larguras.
- Testes de segurança são unitários e estáticos, sem pentest externo, sem execução em Excel/LibreOffice, sem validação real de CSP ou interceptação de rede.
- Heurísticas de mapeamento/decimal/separador são sugestões; arquivos heterogêneos requerem confirmação. IQR com faixa não finita é não aplicável; valores extremos e regras de tolerância seguem limites de precisão do JavaScript. Não é auditoria certificada.
- Benchmark é somente núcleo Node, não inclui navegador, DOM, impressão ou exportação em volume extremo. A meta completa de 5 s em desktop não foi comprovada.
- GitHub Pages, compatibilidade entre browsers, revisão independente e gate visual não executados. Não aprovar release comercial ou envio definitivo antes de homologar.

## Reprodução

```sh
node --test tests/*.test.mjs
node tests/performance.mjs
python tests/design-check.py
node scripts/standalone.mjs ../DataGuard-v0.2.1.html
# Em dois terminais, com navegador permitido:
python -m http.server 8765 --bind 127.0.0.1
python tests/browser.py
```

Saídas completas: `tests/qa-evidence/`. A suíte final deve ser conferida em `suite-final.txt` (48 testes, 0 falhas nesta execução).

## Verificação de entrega — 02/12/2026

Branch `release/processo-seletivo`, baseada em `16b57e4`. Nova execução do comando `node --test tests/*.test.mjs`: **49 testes aprovados, zero falhas**, incluindo a comparação byte a byte da amostra CSV distribuída com `DEMO_TEXT`. O código operacional não foi modificado nesta etapa. `node scripts/standalone.mjs` gerou HTML idêntico (cmp) ao de 0.2.1. Benchmark desta etapa: 50.000 registros, 249 ocorrências, 1.749 pontos e 313 ms (Node, não navegador). `python tests/design-check.py`: OK estático, 10 pares de contraste e quatro larguras. `python tests/browser.py`: falhou em Page.goto com ERR_BLOCKED_BY_ADMINISTRATOR; tentativa HTTP por curl falhou com código 7. Não se confirmou rede, renderização, navegação real, downloads reais nem Pages. GATE: NOT RUN. Saídas em `tests/release-evidence/`. Checklist de homologação: [PUBLICACAO.md](PUBLICACAO.md).
