# 漫画 Manga Reader

Leitor de mangás web feito com **React + TypeScript** que consome a API pública da
[MangaDex](https://api.mangadex.org/docs/). Permite explorar o catálogo, ver detalhes
das obras, ler capítulos no navegador e montar uma biblioteca pessoal.

## Funcionalidades

- **Início**: obra em destaque, mangás mais populares e atualizados recentemente
- **Explorar**: busca por título (com debounce), ordenação e paginação. O estado fica na URL, então dá pra compartilhar a busca
- **Detalhes**: capa, autor, status, gêneros, sinopse e lista de capítulos paginada, com filtro por idioma (PT-BR / EN) e ordenação
- **Leitor**:
  - rolagem contínua ou página única (com navegação por teclado ou clique)
  - ajuste à largura ou à altura
  - leitura da direita para a esquerda
  - modo economia de dados
  - navegação entre capítulos anterior e próximo
- **Biblioteca**: favoritos salvos no `localStorage`, com "continuar de onde parou"
- **Opções**: tema claro/escuro, idioma preferido e economia de dados (persistidos)
- Estados de carregamento (skeletons), erro com "tentar novamente" e layout responsivo

## Arquitetura

```
api/                      Funções serverless (Vercel)
  _lib/proxy.js           Lógica do proxy, compartilhada com o dev server
  md.js                   /api/md/*   → https://api.mangadex.org/* (via rewrite no vercel.json)
  image.js                /api/image  → capas e páginas (hosts da MangaDex permitidos)
src/
  services/mangaService.ts  Camada de acesso à API: tipagem, mapeamento e endpoints
  contexts/ThemeContext.tsx Preferências globais (tema, idioma, economia de dados)
  components/               Páginas e componentes de UI
  setupProxy.js             Reaproveita o proxy em `npm start`
```

### Por que um proxy próprio?

A MangaDex não aceita chamadas feitas direto do navegador a partir de outros domínios
(CORS), exige um `User-Agent` identificável e protege as capas contra *hotlink*. Por isso
o front-end nunca chama a MangaDex diretamente. Tudo passa por funções serverless que
definem os headers corretos, aplicam cache (`s-maxage`) e só repassam imagens de hosts
da MangaDex, para não virar um proxy aberto.

As páginas dos capítulos vêm dos servidores **MangaDex@Home**. O leitor tenta carregá-las
direto e, se falhar, usa o proxy de imagem como fallback.

## Rodando localmente

```bash
npm install
npm start
```

Acesse http://localhost:3000. O `src/setupProxy.js` faz o mesmo papel das funções
serverless durante o desenvolvimento, sem precisar de nenhuma configuração extra.

Outros comandos:

```bash
npm test     # testes (Jest + Testing Library)
npm run build
```

## Deploy

Pronto para a **Vercel**: importe o repositório e a pasta `api/` vira funções serverless
automaticamente. O `vercel.json` cuida do fallback de rotas do SPA.

## Tecnologias

React 18 · TypeScript · React Router 6 · Axios · CSS com variáveis (tema claro/escuro) · Vercel Serverless Functions

---

Dados e imagens fornecidos pela [MangaDex](https://mangadex.org). Projeto pessoal, sem fins lucrativos.
