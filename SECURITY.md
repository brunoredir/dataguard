# DataGuard 0.2.1 — segurança e privacidade

## Modelo de ameaça e limites

Aplicativo estático para auditoria de dados locais. Entradas não confiáveis: conteúdo e nome do arquivo, cabeçalhos, unidades, parâmetros, texto exibido e exportações. Não existe autenticação, servidor de aplicação, armazenamento externo nem segregação multiusuário. A análise não é uma certificação de segurança.

| Controle | Verificação realizada | Resultado/limite |
|---|---|---|
| Processamento local | Inspeção de src/, assets/, index.html | File API, memória, Blob e URL temporária; nenhuma API, upload, telemetria ou persistência encontrados |
| Conexões externas | Busca estática por fetch, XMLHttpRequest, WebSocket, sendBeacon, URLs | Nenhuma chamada operacional identificada; namespace SVG não é conexão. Captura de rede real não executada |
| Credenciais | Busca por padrões de chaves AWS/GitHub, chaves privadas, api_key/password em código operacional | Nenhuma correspondência; busca heurística não certifica ausência de todos os segredos |
| XSS | Inspeção de sinks DOM, teste com `<svg onload="alert(1)">` em relatório | textContent/createTextNode, escape de HTML; payload convertido em texto. Execução de payload em browser não testada |
| CSV | Testes de aspas, `=`, `+`, `-`, `@`, tabulação, controles e Unicode | QA04 corrigido: apóstrofo antes de textos perigosos; valores internos numéricos preservados. Sem teste em planilhas reais |
| CSP | Meta tag conferida e hashes SHA-256 do HTML autônomo validados | connect-src none, object-src none, base-uri none, form-action none; carregamento real da política não testado |
| Dependências | Revisão de imports e recursos | Zero bibliotecas externas em runtime. Playwright/bs4/tinycss2 são ferramentas de QA, não do aplicativo |
| Integridade do original | Comparação do ArrayBuffer e download simulado incluindo BOM/CRLF | Bytes idênticos após importação/auditoria; arquivo original nunca sobrescrito |
| Recursos | Limites 5 MiB, 50 mil registros e 100 colunas; benchmark | Testes de limites aprovados. Ainda há alocação antes de validar todos os limites; arquivos hostis podem causar lentidão local |

## Correções

QA04: o prefixo textual de neutralização CSV agora considera controles e caracteres de formatação Unicode antes de indicadores de fórmulas ou quebras. QA06: alteração de regras/mapeamento invalida a operação agendada, evitando resultado de configuração antiga. QA07: diferenças não representáveis numericamente são identificadas, sem exportar Infinity como evidência de salto.

## Uso seguro

- Não publique arquivos reais, relatórios contendo dados sensíveis nem credenciais no GitHub. Não há upload por padrão, mas exportações são arquivos locais que podem ser compartilhados por terceiros.
- Abra apenas distribuição de origem confiável; extensões do navegador, dispositivo comprometido e acesso de outras pessoas ao sistema estão fora do modelo.
- CSV neutraliza padrões conhecidos; não há garantia universal para todas as planilhas, configurações ou reexportações. Ao abrir dados não confiáveis, importe como texto e não habilite macros ou conteúdo externo.
- Resultados são sinais de revisão humana, não confirmação de falha do equipamento ou certificação da qualidade do arquivo.
- Não há auditoria independente, pentest, testes de rede em navegador ou publicação. O Chromium bloqueou navegação local por política administrativa. Ver TESTES.md.

Para relatar falhas, descreva passos de reprodução usando somente dados sintéticos e indique a versão/commit, sem anexar logs confidenciais.

## Revisão de entrega — 02/12/2026

Busca heurística nos arquivos rastreados e em 95 blobs históricos únicos dos 20 commits da base: nenhuma correspondência para padrões de chaves GitHub/AWS, chave privada, endereços Gmail e nomes/identificadores de empresas reais pesquisados. Os commits utilizam exclusivamente identidade de serviço sintética `DataGuard Planning <planning@dataguard.invalid>`. Não há credenciais nem dados demonstrativos reais identificados na revisão; isso não é certificação de ausência de segredos. O CSV distribuído foi comparado com a constante sintética de demonstração. Sem alteração do código operacional nesta etapa; o HTML autônomo é idêntico ao anterior. Materiais do processo seletivo ficam fora do repositório publicável. Nenhuma publicação, transferência remota ou licença concedida. A homologação de segurança em navegador permanece necessária.
