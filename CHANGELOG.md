# Changelog — DataGuard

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


