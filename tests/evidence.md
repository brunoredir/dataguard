# Evidências de implementação — 02/12/2026

## Metodologia e recursos

- Repositório inicial `db077e9` recuperado; implementação em `feat/mvp`. Git local e Node 22.16.0 disponíveis. Conector GitHub consultado: nenhum repositório DataGuard localizado. Sem envio remoto.
- Superpowers não instalada nativamente; instruções originais de executing-plans, test-driven-development, systematic-debugging, requesting-code-review, verification-before-completion e subagent-driven-development consultadas pelo GitHub. Execução nativa, sem scripts auxiliares da skill e sem subagente independente. Revisão própria, não revisão externa.
- Design Taste Frontend 2.5.1 consultada; interface operacional segue a paleta aprovada, componentes consistentes, estados de erro, foco, layout responsivo e ausência de ornamentos externos. GATE: NOT RUN — scripts/kit não materializados no ambiente e política do navegador impede abertura das páginas.

## Registro dos ciclos

| Módulo | RED observado | GREEN (suíte acumulada) |
|---|---|---:|
| Parser | Módulo ausente | 6 |
| Normalização | Módulo ausente | 9 |
| Auditoria | Módulo ausente | 16 |
| Gráfico | Módulo ausente | 19 |
| Relatórios | Módulo ausente | 22 |
| Demo | Módulo ausente | 23 |
| Regressão de importação | API detectFormat ausente | 26 |
| Regressão de log/gráfico | Duas asserções falharam: formato e último ponto | 29 |

Os testes foram escritos e executados antes dos respectivos módulos. Os RED iniciais foram erros de módulo ausente, não falhas de asserção de cada comportamento; a etapa de stub prevista no plano não foi cumprida. Não se afirma adesão estrita a todo o protocolo TDD. Após refatoração, a suíte permaneceu verde.

## Validações executadas

- `node --test tests/*.test.mjs`: 29 testes, zero falhas.
- Golden demo: 13 registros, 12 válidos, 1 inválido, 8 linhas distintas sinalizadas, 10 ocorrências, 1 crítica. Pares regra/linha exatos e determinismo verificados.
- `node tests/performance.mjs`: 50.000 registros sintéticos, 1.250.014 bytes, 249 ocorrências, 1.749 pontos de gráfico; primeira execução 309 ms em Node 22.16.0 / Intel Xeon Platinum 8573C (5 CPUs visíveis). Medição inclui parser, normalização, motor e modelo do gráfico; não inclui DOM/renderização no navegador, portanto não comprova a meta completa de 5 s.
- HTML autônomo: `node scripts/standalone.mjs ...`, verificação dos hashes SHA-256 CSP de CSS/JS e `node --check` do JS incorporado. Sem teste de execução em navegador.
- Chromium via Playwright: `page.goto('http://127.0.0.1:8765/')` retornou `net::ERR_BLOCKED_BY_ADMINISTRATOR`. A tentativa file:// também retornou a mesma restrição. O teste `tests/browser.py` está disponível para repetir com Playwright e Chromium em ambiente permitido; não foi possível testar interações, downloads reais, teclado, dimensões, rede desligada ou aparência.
- Revisão estática local: sem bibliotecas de runtime, URLs remotas em código operacional, fetch de registros, armazenamento persistente, eval ou innerHTML. CSP restringe conexão e execução. Testes cobrem escape HTML, neutralização CSV, bytes da leitura, regras e limites. Isso não equivale a auditoria de segurança externa.

## Critérios de aceitação

| Critério | Evidência / status |
|---|---|
| AC01 | Parser e interface implementados; seletor/drop e substituição não verificados no navegador. |
| AC02 | Testes de delimitadores, aspas, BOM, log, cabeçalho, tamanho e limites aprovados. |
| AC03 | Testes de normalização e mapeamento aprovados; seleção visual pendente. |
| AC04 | Golden e testes de regras aprovados; IQR e toggles acrescentados; cobertura de fronteiras parcial. |
| AC05 | Métricas, filtro do núcleo e modelo gráfico testados; interação/paginação visual pendentes. |
| AC06 | Evidência e sugestões implementadas, golden verificado; revisão humana explicitada. |
| AC07 | Testes de serialização, escopo e escape aprovados; downloads reais e impressão pendentes. |
| AC08 | CSP e revisão estática; testes de rede offline/XSS no navegador pendentes. |
| AC09 | CSS responsivo e controles acessíveis implementados; contraste, teclado e overflow não medidos. |
| AC10 | Suíte Node aprovada; benchmark do núcleo realizado; validação browser e revisão independente pendentes. |
| AC11 | Não publicado; autorização e repositório remoto pendentes. |

Conclusão: código entregue como MVP local com núcleo testado, não como release totalmente homologada.

## Redesenho v0.2.0 — evidências adicionais

- Base `d96a0c9`, branch `feat/saas-interface`. Suíte original: 29/29. Testes de navegação escritos antes da alteração: 2 falhas esperadas (destinos e estado vazio); depois 33/33. Integração do controlador em DOM simulado acrescentada, reproduzindo demo, navegação, filtros, evidência, blobs de exportação, reset e importação. A coerção de valor no DOM simulado foi corrigida para reproduzir a conversão de números em strings do DOM real.
- Regressões: gráfico fixo de 800 px falhou na asserção para 320 px; alteração do renderizador e redução de rótulos aprovadas. Reset deixou linhas antigas no DOM; falha reproduzida antes de corrigir e aprovada depois.
- `node --test tests/*.test.mjs`: 34/34, 0 falhas. Motor de auditoria, normalização, parser, relatórios, demo e modelo de série preservados.
- `python tests/design-check.py`: sintaxe CSS, IDs, rótulos de controles, CSP, foco, movimento reduzido, 10 pares de contraste (mínimo 5,82:1) e cascata estática nos quatro breakpoints aprovados. Não mede geometria real, foco ou overflow em navegador.
- Benchmark Node: 50.000 registros, 249 ocorrências, 1.749 pontos, 274 ms nesta execução; não inclui renderização.
- Playwright/Chromium: tentativa HTTP retorna `net::ERR_BLOCKED_BY_ADMINISTRATOR`; teste browser.py atualizado para os destinos e larguras 1440/1024/768/390, mas interrompido antes da primeira interação. Não alteramos a política. GATE: NOT RUN — scripts/kit não materializados e navegador bloqueado.
- Superpowers: orientações originais consultadas na etapa anterior e aplicadas a regressões; execução inline sem subagentes nem scripts auxiliares. Revisão própria. Design Taste Frontend: adaptação de dashboard operacional, referências consultadas; a saída da leitura das referências extensas foi truncada pelo ambiente, portanto não se afirma leitura integral de todas as referências.
- GitHub consultado: nenhum repositório DataGuard acessível; nenhuma publicação.

- Verificação final do pacote encontrou referência residual ao módulo externo após formatação do HTML. Teste de distribuição falhou antes da correção do gerador; nova suíte 35/35, hashes CSP e sintaxe JavaScript incorporado conferidos.
