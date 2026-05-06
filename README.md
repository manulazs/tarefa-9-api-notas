# Tarefa 9 - API de Notas

API desenvolvida com Node.js e Express para realizar operacoes CRUD de notas usando um arquivo JSON como persistencia simples.

## Tecnologias

- Node.js
- Express
- CORS
- Arquivo JSON como persistencia simples
- Render para deploy

## Scripts

```bash
npm install
npm run dev
npm start
```

Por padrao, a API local fica em:

```text
http://localhost:3000
```

## Rotas

- `GET /` - informacoes da API.
- `GET /health` - verificacao de status para deploy.
- `GET /notas` - lista todas as notas.
- `GET /notas/:id` - busca uma nota por ID.
- `POST /notas` - cria uma nota.
- `PUT /notas/:id` - atualiza uma nota.
- `DELETE /notas/:id` - exclui uma nota.

## Modelo de nota

```json
{
  "id": "uuid",
  "titulo": "Titulo da nota",
  "conteudo": "Conteudo da nota",
  "criadoEm": "2026-05-06T00:00:00.000Z",
  "atualizadoEm": "2026-05-06T00:00:00.000Z"
}
```

## Deploy no Render

Configuracao sugerida:

- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/health`
- Runtime: Node

O arquivo `render.yaml` tambem documenta essa configuracao.

## Observacao sobre persistencia no Render

A atividade exige que as operacoes CRUD interajam com um arquivo JSON. A API cumpre esse requisito usando `data/notas.json`.

No plano gratuito do Render, o filesystem do servico e efemero por padrao. As alteracoes no JSON funcionam durante a execucao da aplicacao, mas podem ser perdidas em reinicios ou novos deploys. Para uma aplicacao real, o ideal seria usar banco de dados ou disco persistente; para a tarefa academica, o JSON foi mantido conforme solicitado.

## Postman

A colecao importavel esta em:

```text
postman/Tarefa9_API_Notas.postman_collection.json
```

Depois do deploy, atualize a variavel `baseUrl` da colecao para a URL publica do Render.
