# DataGuard

**Transforme dados em confiança.**

Auditoria local de séries temporais: importe registros de equipamentos, configure regras, investigue ocorrências e exporte relatórios. Protótipo para processo seletivo. A demonstração de pesagens é inteiramente fictícia. Nenhuma IA é usada durante o funcionamento.

**Versão 0.2.1 — correções de QA, núcleo e controlador testados; validação de navegador e publicação pendentes.** Consulte [TESTES.md](TESTES.md) e [SECURITY.md](SECURITY.md).

## Como usar

1. Abra a versão distribuída `DataGuard-v0.2.1.html` diretamente em um navegador moderno. Se estiver usando o código-fonte modular, execute o servidor local abaixo.
2. Na Visão geral, clique em **Testar demonstração** para auditar a amostra fictícia. Para um arquivo próprio, abra **Nova auditoria** e selecione/arraste um CSV, TXT ou LOG.
3. Confira o formato e mapeie as colunas de data, hora e valor. Escolha decimal e formato de data.
4. Habilite regras pertinentes, configure parâmetros e execute a auditoria.
5. Consulte indicadores e gráfico em **Visão geral**; investigue evidências e use os filtros em **Anomalias**. Os filtros afetam a apresentação, não o resultado integral.
6. Em **Relatórios**, exporte CSV (todas ou filtradas), HTML completo ou baixe o original. Para PDF, abra o relatório HTML baixado e use Ctrl+P → Salvar como PDF.

## Desenvolvimento e testes

Não há dependências de runtime, npm install, banco de dados, servidor de aplicação ou API. Para a edição modular, use Node 22+ e Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1
# abrir http://127.0.0.1:8000/ no navegador
# em outro terminal:
node --test tests/*.test.mjs
node tests/performance.mjs
# Verificação estática opcional (Python com bs4 e tinycss2 já instalados):
python tests/design-check.py
node scripts/standalone.mjs DataGuard-offline.html
```

O arquivo modular `index.html` requer HTTP por causa dos módulos ES; o HTML autônomo gerado incorpora os mesmos módulos, CSS e ícone, sem rede. Ele usa hashes CSP para permitir somente seu script e estilo incorporados. A versão autônoma foi validada sintaticamente e pelos hashes, não executada em navegador nesta sessão.

## Formatos e limites

Um arquivo/uma série por auditoria, UTF-8 (com ou sem BOM), até 5 MiB, 50 mil registros, 100 colunas. CSV/TXT/LOG delimitados por `;`, `,`, TAB ou `|`; cabeçalho opcional. Campos citados aceitam delimitadores, aspas escapadas e quebras de linha.

```csv
data;hora;valor
02/12/2026;08:00:00;0,25
02/12/2026;08:01:00;0,30
```

Timestamp combinado ISO ou brasileiro, sem fuso explícito:

```csv
timestamp,valor
2026-12-02T08:00:00,0.25
```

Log simples sem cabeçalho:

```text
2026-12-02 08:00:00 0.25
02/12/2026 08:01:00 0,30
```

Use um formato de data e decimal por arquivo. Sem separadores de milhares, notação científica, unidades no valor, JSON, logs livres ou XLSX. O parser conserva o número da linha física, inclusive registros com campos inválidos. Arquivos com aspas estruturalmente malformadas são rejeitados.

## Regras e demonstração

Regras configuráveis: mínimo, máximo, aumento e redução abruptos, duplicatas, campos vazios, valores/datas inválidos, lacunas, estagnação, ordem cronológica e valores estatisticamente atípicos. IQR: quartis Q1/Q3 por interpolação linear na posição `(n−1)p` entre valores de primeiros registros válidos de cada instante; sinaliza valores fora de `Q1−k×IQR` e `Q3+k×IQR`. Padrão sugerido k=1,5; requer cinco instantes e IQR positivo. A regra vem desabilitada no preset de demonstração para conservar o resultado aprovado; habilite em Editar regras para experimentar.

A amostra tem 13 registros, 8 sinalizados, 5 sem ocorrências detectadas (38,5%), 10 ocorrências e 1 crítica. Linhas esperadas: 4 e 13 aumento; 8 redução; 7 estagnação; 10 duplicata; 11 lacuna e ordem; 12 mínimo; 13 máximo; 14 valor inválido. Esses resultados são calculados, não fixados na interface.

## Privacidade e escopo

Sem uploads, telemetria, APIs, persistência ou IA integrada. Dados tratados como texto, renderização com DOM seguro e CSV com neutralização de fórmulas textuais. Os bytes originais não são modificados. Regras desabilitadas reduzem cobertura. Indícios não comprovam defeitos; pausas, resets ou distribuições assimétricas podem ser legítimos. Não use o sistema como certificação de integridade.

## Git e publicação

O histórico inclui o planejamento aprovado, commits de implementação, testes, correções e documentação. O trabalho está na branch `fix/qa-hardening`; `main` mantém o planejamento original. Para clonar o bundle distribuído:

```sh
git clone -b fix/qa-hardening dataguard-v0.2.1.bundle DataGuard
cd DataGuard
```

O remoto não foi encontrado pelo conector. Após revisão e autorização, crie um repositório vazio DataGuard, associe o remoto correto, envie `fix/qa-hardening`, revise e integre à main. No GitHub Pages, selecione Settings → Pages → Deploy from a branch → main / (root). O projeto usa caminhos relativos e `.nojekyll`. Nenhum dado real deve ser publicado. Não há URL de produção verificada.

## Documentação

- [SPEC.md](SPEC.md) — planejamento aprovado original.
- [PLAN.md](PLAN.md) — plano original e critérios.
- [DECISIONS.md](DECISIONS.md) — decisões e ajustes de implementação.
- [CHANGELOG.md](CHANGELOG.md) — histórico de entregas.
- [tests/evidence.md](tests/evidence.md) — verificação, pendências e limites.

- [TESTES.md](TESTES.md) — auditoria funcional, adversarial e visual.
- [SECURITY.md](SECURITY.md) — revisão de segurança e limitações.
