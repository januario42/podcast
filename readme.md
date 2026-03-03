# Podcast Manager API

API em Node.js + TypeScript para listar e filtrar episodios de podcasts.

## Endpoints

- `GET /api/list`
  - Lista todos os episodios.
  - Suporta filtros opcionais: `category`, `search`, `limit`, `page`.
- `GET /api/podcasts`
  - Lista episodios com filtros por query string.
  - Queries suportadas:
    - `podcastName` (ou alias `p`)
    - `category`
    - `search`
    - `limit`
    - `page`
- `GET /api/health`
  - Retorna status da API e uptime.

## Exemplos

```http
GET /api/list?category=esporte&limit=2
GET /api/list?limit=2&page=2
GET /api/podcasts?podcastName=flow&search=CBUM
GET /api/podcasts?podcastName=flow&limit=1&page=2
GET /api/podcasts?p=venus
GET /api/health
```

## Paginacao

- `limit`: quantidade de itens por pagina.
- `page`: pagina (comeca em `1`).
- Se `page` for enviado sem `limit`, a API usa `limit=10`.

## Regras de resposta

- `200 OK`: quando ha conteudo.
- `204 No Content`: quando nao ha resultados para o filtro.
- `404 Not Found`: rota inexistente.
- `405 Method Not Allowed`: metodo diferente de `GET` em rota existente.

## Scripts

- `npm run start:dev`: executa em modo desenvolvimento.
- `npm run start:watch`: executa com hot reload.
- `npm run dist`: gera build com `tsup`.
- `npm run start:dist`: gera build e inicia versao compilada.
