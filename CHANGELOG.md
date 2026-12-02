# Changelog — DataGuard

## [0.2.1] — preparação de entrega (2026-12-02)

- Amostra CSV fictícia distribuída e teste de igualdade com a base interna; guia de publicação e homologação.
- Verificação repetida: 49 testes aprovados; HTML autônomo idêntico ao anterior, sem mudanças de runtime.
- Evidências de entrega, documentação técnica e histórico preservados. Publicação, licença e homologação real pendentes.

## [0.2.1] — 2026-12-02 — auditoria QA

- Correções de escala SVG para valores constantes grandes e extremos opostos, e de detecção de saltos cuja diferença excede a faixa numérica.
- Neutralização CSV ampliada para caracteres de controle/formatação Unicode antes de fórmulas e tabulações/quebras.
- Sugestão decimal considera até 20 valores da coluna sugerida; edição de regras/mapeamento invalida processamento pendente.
- Foco do seletor de arquivos refletido no rótulo visível.
- 13 novos testes (48 no total); sete falhas reproduzidas antes das correções. Evidência em TESTES.md e tests/qa-evidence/.
- Sem homologação visual em navegador: Chromium bloqueado por política administrativa. Sem revisão independente ou publicação.

## [0.2.0] — 2026-12-02 — interface operacional SaaS

### Alterado
- Navegação em cinco áreas: Visão geral, Nova auditoria, Anomalias, Relatórios e Demonstração.
- Identidade azul-marinho, sistema de espaçamento e componentes, indicadores consolidados, distribuição por categoria, tabela e filtros.
- Fluxo de importação com etapas, estados vazios e exportações centralizadas. Gráfico SVG adapta a largura e a densidade dos rótulos.
- Controles com foco visível, navegação por teclado prevista e respeito a movimento reduzido.

### Corrigido
- Limpeza de sessão remove dados também do DOM, filtros e controles de mapeamento.
- Prévia disponível ao revisitar mapeamento da demonstração.
- Gerador offline aceita quebra de linha na tag de módulo, removendo a referência externa.

### Verificação
- 35 testes Node aprovados, incluindo integração do controlador em DOM simulado; 10 pares de cores com contraste >= 4,5:1; regras CSS conferidas em 1440, 1024, 768 e 390 px.
- Chromium bloqueado por política administrativa; sem verificação visual, teclado real ou downloads reais. GATE: NOT RUN.
- Branch local `feat/saas-interface`; sem publicação remota ou revisão independente.

## [0.1.0] — 2026-12-02 — implementação local

### Adicionado
- Parser CSV/TXT/LOG, normalização de datas e decimais, mapeamento de colunas e prévia.
- Onze códigos de ocorrência: regras planejadas, campos vazios separados e IQR configurável.
- Dashboard, gráfico SVG, filtros, paginação, evidência, demonstração determinística e relatórios CSV/HTML.
- Download do original, política CSP e proteção contra fórmulas no CSV.
- Distribuição HTML autônoma gerada a partir dos módulos, sem dependências externas.

### Corrigido
- Detecção de log simples com decimal em vírgula ou primeira linha malformada.
- Amostragem do gráfico preserva extremos; segmentos de ponto único renderizados.

### Verificação e pendências
- 29 testes Node aprovados; amostra golden 13/8/10/1.
- Processamento do núcleo em 50 mil registros medido em Node; tempo e ambiente em `tests/evidence.md`.
- Navegação Chromium bloqueada por política administrativa. Teste de interação, revisão visual e gate não executados até o fim.
- Branch `feat/mvp` local; sem publicação, merge ou revisão por subagente independente.

## [0.1.0-planejamento] — 2026-12-02

### Adicionado
- Especificação de produto, arquitetura, regras, formatos, gravidade, dados e aceitação.
- Plano de implementação com TDD, oito tarefas e rastreabilidade.
- Registro de decisões, limitações, estratégia de segurança e publicação.
- README e configuração inicial de Git para os documentos.

### Estado
- Planejamento preparado para aprovação. Nenhum código de produção, teste de produto, site publicado ou commit remoto nesta etapa.
- Superpowers consultado por fontes originais; Design Taste Frontend instalada e consultada. Gate visual não executado, pois ainda não há interface.


