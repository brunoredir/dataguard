# Publicação no GitHub Pages

**Estado:** candidato à entrega local; publicação e licença aguardam aprovação. A conta detectada pelo conector deve ser confirmada pelo titular. Nome proposto: `dataguard`. Descrição: “Auditoria local de dados temporais: regras configuráveis, detecção de inconsistências e relatórios, sem upload ou IA em runtime.” Visibilidade proposta: pública, para uso gratuito do Pages; nenhuma mudança remota foi feita.

## Antes de publicar

1. Abra o HTML autônomo no Chrome/Edge e execute o roteiro de homologação abaixo. Não envie arquivos reais. Se houver falhas, interrompa a publicação e corrija.
2. Revise a árvore e o histórico do bundle antes do push. Os scans de padrões são heurísticos. O bundle preserva o nome e e-mail de serviço sintéticos que constam nos commits; não altera autoria nem datas. O GitHub poderá associar o push à sua conta pública.
3. Confirme a conta, nome `dataguard`, visibilidade pública e autorização. Recomenda-se licença MIT por simplicidade, somente se o titular tiver direito de licenciar o código e aprovar a licença. Nenhum LICENSE foi aplicado. Não inclua a documentação privada de prompts, roteiro ou e-mail no repositório.

## Opção recomendada: preservar o histórico Git

Baixe o bundle final, coloque-o em uma pasta vazia e instale o Git se necessário. Abra o Git Bash nessa pasta.

```sh
git clone -b release/processo-seletivo dataguard-final.bundle dataguard
cd dataguard
git log --oneline
```

No GitHub, crie um repositório vazio chamado `dataguard` na conta aprovada (sem README, sem .gitignore, sem licença automática; decida a visibilidade). Copie a URL HTTPS real em Code. Se o clone do bundle tiver criado um remoto `origin` apontando para o bundle, substitua-o:

```sh
git remote set-url origin <URL-HTTPS-COPIADA-DO-GITHUB>
git push -u origin HEAD:main
```

Se não existir origin, use `git remote add origin <URL-HTTPS-COPIADA-DO-GITHUB>` antes do push. Não use force push. O push para main transfere os ancestrais reais do candidato à entrega. Se a licença MIT for aprovada, adicione o arquivo LICENSE com o titular e ano corretos e registre um commit; não invente titular.

## Opção simples: ZIP

Extraia `dataguard-final.zip`. Crie o repositório aprovado e faça upload do conteúdo da pasta `dataguard/` pela interface (inclua `index.html`, `assets/`, `src/`, `.nojekyll`, `demo/` e documentação). Esta opção cria um novo histórico remoto e **não preserva os commits locais**; prefira o bundle. Não envie o ZIP ou bundle como substituto de arquivos de código na raiz.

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
