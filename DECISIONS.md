# DataGuard — Registro de decisões (ADR)

02/12/2026 · As restrições da solicitação são aprovadas; as escolhas técnicas abaixo são propostas para aprovação conjunta. Não representam funcionalidades implementadas.

| ID | Decisão | Motivo / consequência |
|---|---|---|
| D01 | HTML, CSS, módulos JS nativos e SVG | Sem build ou runtime externo, GitHub Pages direto; mais responsabilidade em parser e gráficos. Framework foi descartado por complexidade. |
| D02 | Uma série e um arquivo por sessão | Evita mistura de equipamentos e regras; importações múltiplas ficam fora do MVP. |
| D03 | Estado em memória, origem em bytes somente leitura | Privacidade, ausência de persistência, rastreabilidade; recarregar página perde a análise. Exportar antes de sair. |
| D04 | UTF-8, 5 MiB, 50 mil registros, 100 colunas | Controle de memória e complexidade; sem Windows-1252 ou logs arbitrários nesta versão. |
| D05 | CSV delimitado com aspas e modo log simples explícito; confirmação de separador, decimal e data | Evita inferências erradas e formato livre. Valores com milhares/offset não aceitos. |
| D06 | Tempo civil calculado em UTC sem converter fuso | Reprodutibilidade em diferentes computadores; não suporta séries com fuso/horário de verão explícitos. |
| D07 | Motor determinístico configurável, 9 códigos de regras | Evidência e reprodução; sem estatística/IA. Regras estruturais sempre ativas; limites só por escolha. |
| D08 | Quatro gravidades e múltiplas ocorrências por registro | Priorizar revisão e não confundir ocorrências com quantidade de linhas. |
| D09 | Comparações cronológicas em cópia, duplicatas isoladas, barreiras inválidas e reset diário opcional | Evita falsos saltos entre duplicatas/reset; ainda exige interpretação humana. |
| D10 | Preset genérico sem limites comportamentais; preset pesagens explícito | Não impor kg a temperaturas etc.; demonstração tem limiares e fixture documentados. |
| D11 | SVG responsivo com amostragem visual de normais e evidências integrais | Sem biblioteca; preservar todos os resultados e oferecer zoom/filtro quando visualmente densos. |
| D12 | Exportar CSV seguro e HTML imprimível | Sem dependência PDF; o navegador pode salvar como PDF; exportação parcial exige escolha explícita. |
| D13 | Design funcional software: neutro, azul, tipografia local, sem marketing, fotos ou shaders | Aplica a exceção para dashboards da Design Taste Frontend; foco em dados e acessibilidade. Paleta e layout são propostas, não preferências previamente aprovadas. |
| D14 | TDD Node nativo e testes reais de navegador, revisão por tarefa | Reprodutibilidade e baixo custo; aprovação precede produção, nenhum teste fictício. |
| D15 | Git local e Pages main/root com .nojekyll | Conector GitHub retornou nenhum repo DataGuard acessível pela busca. Não há ação de criar repositório/configurar Pages no conector listado. Nenhuma publicação ou alteração remota nesta etapa; escolher/criar destino e autorizar visibilidade na publicação. |
| D16 | Documentos na raiz | Atende nomes solicitados; substitui caminhos padrão Superpowers de specs/plans. |

## Recursos verificados e limites metodológicos

- Design Taste Frontend 2.5.1: instalada; instruções originais adaptadas ao ChatGPT consultadas, incluindo exceção expressa para dashboards. Referências de sistema, layout, copy, copy voice, sections e gate consultadas nos trechos pertinentes ao planejamento. Referências completas necessárias ao build devem ser lidas antes dele; scripts não materializados/executados. Fonte do kit: https://github.com/Leonxlnx/taste-skill.
- Superpowers: não apareceu no catálogo de skills instaladas nem no filesystem de skills verificado; instruções originais de [brainstorming](https://github.com/obra/superpowers/blob/main/skills/brainstorming/SKILL.md) e [writing-plans](https://github.com/obra/superpowers/blob/main/skills/writing-plans/SKILL.md) recuperadas com o conector GitHub. Aplicação documental das instruções, sem fingir instalação, invocação nativa ou subagentes. A solicitação já aprova os requisitos e pede especificação + plano juntos antes da aprovação, portanto o plano é proposta, não autorização de build. Não houve entrevista repetida. As instruções de implementação serão consultadas se/quando aprovada a execução.
- GitHub: busca `DataGuard` em repositórios instalados retornou lista vazia; conexão de leitura confirmada pelo resultado e consulta às fontes públicas. Nenhuma escrita remota. Git local 2.47.3, Node v22.16.0 e Chromium `/usr/bin/chromium` identificados. Não há ferramenta de subagente independente identificada. Revisão de planejamento realizada localmente.
- Gate visual: **GATE: NOT RUN** (não existe app nesta etapa). Testes de produto, browser e Pages igualmente não executados. Não há validação de velocidade, acessibilidade ou eficácia ainda.

## Aprovação

A aprovação cobre SPEC.md e PLAN.md e as propostas acima. Publicação pública é uma ação separada. Mudanças futuras de escopo ou contrato entram aqui e no changelog antes de alterar produção.

## Ajustes autorizados pelo pedido de implementação (02/12/2026)

- D10 — O pedido mais recente acrescenta regra estatística e exige desativação individual. Mantidas as nove regras planejadas, separado campo vazio (`MISSING`) de inválido (`INVALID`) e acrescentado `OUTLIER` por IQR. Duplicata, ordem, vazio e inválido também podem ser desligados. Um registro inválido continua excluído das comparações mesmo com regra desativada. IQR desabilitado no preset original para preservar o teste golden; parâmetro sugerido 1,5. Natureza objetiva vs revisão humana informada por ocorrência. A regra estatística não é diagnóstico.
- D11 — HTML autônomo adicional para execução sem servidor, gerado do mesmo código; script e CSS com hashes CSP. Distribuição modular continua principal para GitHub Pages.
- D12 — Sem repositório DataGuard acessível pelo conector; mantida branch local `feat/mvp`, sem merge, push ou publicação. Sem subagente independente nem scripts Superpowers materializados; instruções originais consultadas, execução nativa. Design Taste Frontend consultada e adaptada a dashboard. Chromium instalado, mas política administrativa bloqueou navegação HTTP local e file://; gate original não executado.
- D13 — Para escala visual, pontos suspeitos são agrupados por célula de pixels acima de 500, seleção filtra todos os IDs do grupo; controles de intervalo permitem metade inicial/final. A tabela preserva todos os resultados. Amostragem de registros normais mantém primeiro/último. Não foi validado visualmente.

## Redesenho v0.2.0

- Aplicação operacional: menu lateral no desktop, navegação horizontal em grade nos dispositivos menores; sem landing page, fotos, shaders ou ornamentos.
- Estado inicial sem métricas fictícias; a demonstração é uma ação explícita. Resultados e anomalias compartilham a tabela e os filtros para manter uma única fonte de estado.
- Exportações centralizadas em Relatórios, preservando escopo CSV e original. Limpar sessão descarta dados do controlador e da interface.
- SVG adapta largura e reduz quantidade de rótulos em telas pequenas; sem alterar o modelo do gráfico ou os algoritmos.
- Revisão visual real pendente por política do Chromium; validação estática e DOM simulado são evidências complementares, não equivalentes.

## Auditoria QA 0.2.1

- Preservar contratos e arquitetura. Corrigir apenas defeitos reproduzidos.
- Escala gráfica usa domínio real e normalização por magnitude; diferenças acima do limite de Number são sinalizadas como salto, com evidência textual em vez de número infinito. IQR com amplitude não finita continua não aplicável.
- Sugestão decimal: amostra de até 20 registros da coluna numérica sugerida, sem converter valores; seleção manual continua obrigatória. Se ambos os formatos aparecerem, padrão vírgula, sujeito à confirmação.
- Invalidar token em qualquer alteração que invalida a auditoria; resultado agendado não pode reaparecer após edição.
- CSV: prefixar apóstrofo também quando espaços/controles/formatação Unicode precedem um marcador de fórmula ou tabulação/CR/LF. Original permanece intacto.
- Aplicar foco visível ao rótulo do seletor nativo recortado; checagem de CSS não substitui teclado real.
- Entrega na branch fix/qa-hardening, sem merge ou push. Gate visual não executado devido à indisponibilidade do kit executável e bloqueio do Chromium; revisão própria, não independente.

## Entrega do processo seletivo (2026-12-02)

- Manter versão funcional 0.2.1, criar branch `release/processo-seletivo` sem alterar o motor ou a interface. A nova verificação inclui teste de igualdade entre o CSV sintético distribuído e a base interna.
- Separar materiais privados de candidatura (apresentação, prompts, vídeo, e-mail) do código publicável. Não incluir temporários, caches nem `.git` no ZIP; preservar histórico por bundle Git separado.
- Preferir push do histórico existente para repositório vazio, em vez de enviar arquivos pela interface criando histórico novo. Publicação e licença MIT apenas após aprovação do titular. Nenhum URL público criado ou verificado.
- Homologação real pendente: erro administrativo do Chromium reproduzido; o finish gate não foi executado. Testes Node e revisão estática não substituem a homologação.
