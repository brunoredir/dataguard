# DataGuard

**Transforme dados em confiança.**

Ferramenta de auditoria de dados temporais concebida para localizar inconsistências em registros numéricos de equipamentos, explicar evidências e exportar relatórios. O caso demonstrativo será de pesagens inteiramente fictícias, aplicável a outros tipos de séries temporais.

**Estado atual: planejamento para aprovação.** Este repositório contém somente documentação. Ainda não há aplicativo executável nem endereço publicado.

## Documentação

- [SPEC.md](SPEC.md) — requisitos, arquitetura, interface, regras, formatos e critérios de aceitação.
- [PLAN.md](PLAN.md) — implementação em oito tarefas, interfaces, testes e critérios de conclusão.
- [DECISIONS.md](DECISIONS.md) — decisões técnicas, justificativas, ferramentas verificadas e limitações.
- [CHANGELOG.md](CHANGELOG.md) — histórico real de entregas.

## Uso previsto após implementação

Importar CSV, TXT ou LOG compatível (ou testar demo), confirmar mapeamento de data/hora/valor, configurar regras, executar auditoria, investigar ocorrências no gráfico e tabela e exportar CSV/HTML. Os arquivos serão processados no navegador, preservando os bytes originais. Uma ocorrência é um alerta para revisão, não uma comprovação de falha.

## Desenvolvimento previsto

HTML/CSS/JS nativo, sem build e sem dependências de runtime. Node 22+ para testes, Python 3 para servidor local e navegador moderno. Somente depois de existir `index.html` e os testes:

```sh
python -m http.server 8000 --bind 127.0.0.1
# abrir http://127.0.0.1:8000/ no navegador
# em outro terminal:
node --test tests/*.test.mjs
```

Em sistemas com `python3`, substituir `python` por `python3`. Não abrir via `file://`: módulos ES requerem origem HTTP. Não é preciso instalar npm packages.

## Git e publicação (após aprovação)

Os documentos podem ser extraídos do ZIP. Para preservar o histórico do Git local, usar o bundle entregue separadamente:

```sh
git clone dataguard-planejamento.bundle DataGuard
cd DataGuard
git switch -c feat/mvp
```

Se usar somente ZIP, inicializar `git init -b main` e fazer commit dos documentos antes de criar `feat/mvp`. O repositório remoto ainda não foi identificado/criado. Criar um repositório vazio DataGuard no GitHub (sem README automático), selecionar visibilidade conforme autorização e conceder acesso ao conector, ou usar Git local autenticado. Vincular o remoto correto, sem sobrescrever conteúdo existente:

```sh
git remote remove origin  # somente se origin apontar para o bundle local
git remote add origin https://github.com/SEU-USUARIO/DataGuard.git
git push -u origin main
```

Substituir `SEU-USUARIO` pelo login real. Se não existir origin, pular o primeiro comando. Após implementar/testar e revisar `feat/mvp`, integrar a main. Para publicar sem custo adicional, usar um repositório público autorizado em conta GitHub Free, Settings → Pages → Deploy from a branch → main / (root) → Save. A raiz terá `index.html` e `.nojekyll`. O endereço esperado segue o padrão `https://SEU-USUARIO.github.io/DataGuard/`; não é um link ativo. Verificar URL efetiva, assets relativos, demo, downloads e console. Repositório público deixa código/documentos visíveis; não publicar dados reais. Não alterar visibilidade nem publicar sem autorização específica.

## Privacidade e limites previstos

Sem APIs, IA em runtime, login, uploads externos, telemetria ou banco de dados. Sessão em memória, um arquivo/uma série, até 5 MiB/50 mil linhas/100 colunas, formatos documentados. O relatório não altera registros originais. O projeto não certifica a integridade dos dados nem detecta todo tipo de falha.
