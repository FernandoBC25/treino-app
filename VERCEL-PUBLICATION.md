# Preparação para Vercel — Etapa 7.5

Projeto preparado em `outputs/treino-app`. Nenhuma publicação foi feita.

## Configuração

| Campo | Valor |
| --- | --- |
| Framework Preset | Vite |
| Root Directory | `outputs/treino-app` se o repositório começar na pasta desta conversa; `.` se contiver somente a aplicação |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Node.js Version | `24.x` |
| Variáveis de ambiente | Nenhuma necessária |

Selecione a pasta que contém `package.json`, `package-lock.json`, `vite.config.ts` e
`vercel.json`. Não selecione a pasta superior por engano. O projeto usa BrowserRouter.
O rewrite de `vercel.json` entrega `index.html` para que o React resolva as rotas ao
abrir uma URL diretamente ou atualizar. Assets existentes continuam sendo servidos
como arquivos. Configuração conforme a [documentação oficial da Vercel](https://vercel.com/docs/frameworks/frontend/vite#using-vite-to-make-spas).
Node 24.x é suportado na Vercel e satisfaz os requisitos das dependências instaladas.

## Verificações realizadas

- `npm test`: 97 testes aprovados, incluindo persistência, snapshots, simulador,
  calendário e regressão do card de descanso.
- `npm run build`: type-check aprovado e build aprovado. `dist` e base `/`
  confirmados pela configuração resolvida do Vite.
- Assets referenciados pelo HTML produzido existem no diretório de saída.
- Fontes da aplicação sem caminhos absolutos do computador, `file://`, URLs de
  localhost ou chamadas para serviços locais. Imports de imagens são processados
  pelo Vite. Dependências do lockfile usam o registro npm, sem dependências de pastas locais.
- Bundle verificado sem os textos de controles DEV, URLs locais ou caminho pessoal
  pesquisados. Simulador e reset ficam condicionados a `import.meta.env.DEV`.
- Não foram encontrados arquivos `.env`, `.npmrc`, chaves privadas ou credenciais
  pelos padrões examinados nos arquivos textuais do projeto. Nome do usuário mock
  (`Fernando`) e fuso continuam no código; não há dados reais de execução embutidos.
  Capturas e relatórios de QA existentes não são copiados pelo build para `dist`.
- `.gitignore` ampliado para `.env`, `.env.*`, credenciais npm, chaves, logs e `.vercel`,
  mantendo `node_modules` e `dist`. Ignore não remove arquivos já rastreados; não há
  repositório Git nesta pasta para auditar um histórico de commits.
- Descansos usam apenas a lua, mesmo se o item carregar um template associado.
  Nenhum CSS da Home foi alterado. Testado com quarta e sábado, usando o mesmo
  calendário consumido pelo simulador.

## Persistência e Android

O armazenamento continua em localStorage com as mesmas chaves e validações.
Funciona sob HTTPS e preserva dados entre acessos no mesmo navegador e origem.
Dados de localhost não aparecem automaticamente na Vercel, nem são sincronizados
entre computador e Android. Domínios de preview, domínio definitivo e domínio
personalizado têm armazenamentos separados. Limpar os dados do site ou usar modo
anônimo pode descartar dados. Não houve migração, limpeza ou alteração de dados atuais.
Veja a [documentação de localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).

Revisão técnica para Chrome Android atual: viewport mobile configurada, interface
mobile-first, assets relativos ao domínio, APIs padrão (`localStorage`,
`structuredClone`, `crypto.randomUUID`) compatíveis com Chrome atual. HTTPS fornece
o contexto seguro necessário a `crypto.randomUUID`. Não foi realizado teste em
dispositivo Android real nesta etapa; imagens existentes podem pesar na primeira
carga em conexão móvel. Nenhum redesenho ou otimização extra foi realizado.

## Limites da validação e conferência após publicação autorizada

A tentativa de smoke test HTTP com Vite Preview foi impedida pelo ambiente:
`connect EACCES 127.0.0.1`. Foram verificadas configuração, rotas no código,
artefatos e testes automatizados; não houve validação da infraestrutura da Vercel
nem teste de navegação/refresh no domínio publicado.

Após publicar, abrir `/rotina` e `/historico` diretamente, atualizar e conferir assets.
Rotas de sessões e detalhes exigem registros locais existentes nesse navegador;
um ID de outra origem não transporta a sessão. No Android, criar uma rotina de teste,
registrar valores, atualizar/reabrir e conferir recuperação no mesmo domínio HTTPS.
Confirmar que os controles de desenvolvimento não aparecem.

## Arquivos desta etapa

- `.gitignore`
- `vercel.json` (novo)
- `src/pages/home/components/WorkoutDayCard.tsx`
- `tests/home-markup.test.ts`
- `VERCEL-PUBLICATION.md` (novo)

Sem dependências novas, backend, autenticação ou alterações nas regras de treino.
