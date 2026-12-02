# Publicação no GitHub Pages

**Estado:** o titular autorizou o repositório público `brunoredir/dataguard` e a licença MIT. A versão final está na branch `main` do bundle `DataGuard-publicacao-MIT.bundle`. O repositório remoto e a publicação ainda precisam ser concluídos; nenhuma URL do aplicativo foi verificada.

## Antes de publicar

1. Abra o HTML autônomo no Chrome/Edge e execute o roteiro de homologação abaixo com dados fictícios.
2. Revise a árvore e o histórico antes do push. A análise de segredos é heurística. A autoria e as datas dos 21 commits originais foram preservadas. O commit adicional de preparação foi realizado pelo ChatGPT com identidade sintética de serviço.
3. Não inclua os documentos particulares de prompts, roteiro ou e-mail do processo seletivo.

## Preservar o histórico Git

No GitHub, crie um repositório público vazio chamado `dataguard` na conta `brunoredir`, sem README, sem .gitignore e sem licença automática (o arquivo LICENSE já está incluído). Descrição: “DataGuard — Plataforma de auditoria automatizada de dados temporais, com detecção de inconsistências, regras configuráveis, visualização de resultados e processamento local.”

Baixe o bundle, coloque-o em uma pasta vazia e abra o Git Bash nessa pasta. Execute:

```sh
git clone -b main DataGuard-publicacao-MIT.bundle dataguard
cd dataguard
git remote set-url origin https://github.com/brunoredir/dataguard.git
git push -u origin main
```

Autentique-se pelo Git Credential Manager ou navegador, se solicitado. Não utilize force push. A operação transfere os 21 commits originais e o commit adicional de preparação, com a licença MIT.


## Ativar Pages

Em Settings > Pages > Build and deployment, escolha Deploy from a branch, branch `main`, pasta `/(root)` e Save. A configuração é gratuita para repositórios públicos elegíveis no GitHub Free. Verifique o status e use a URL exibida pelo próprio GitHub (nenhuma URL foi verificada nesta entrega).

## Homologação antes do envio à recrutadora

- Abra a URL em janela anônima: sem login, sem erro de console ou recursos 404. Faça o mesmo no HTML autônomo local.
- Clique em Testar demonstração: confira 13 registros, 8 sinalizados, 5 sem ocorrências, 10 ocorrências e 1 crítica; confira a série temporal e os pontos destacados.
- Anomalias: filtre por crítica, confira linha 14 e detalhe; remova filtro.
- Nova auditoria: importe `demo/pesagens_demo.csv`; mapeie data, hora e peso; configure regras e rode. Teste um arquivo vazio e a importação por arrastar e soltar.
- Relatórios: exporte CSV, HTML, original; abra relatório HTML e salve PDF via impressão. Compare original com entrada.
- DevTools: em Network, confira que nenhum conteúdo dos arquivos é transmitido; recursos estáticos do próprio site são esperados. Confira Console e foco com Tab/Enter.
- Confira 1440, 1024, 768 e 390 px: menu, gráfico, tabelas, rolagem horizontal apenas nas regiões previstas; valide em Chrome/Edge. Registre data, navegador e resultado real.
- Só depois copie o link público de Pages e o link real do repositório para o e-mail de entrega.

Referências oficiais:
- https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
