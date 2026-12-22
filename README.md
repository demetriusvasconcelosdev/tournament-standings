# Tournament Standings

A daily tournament leaderboard with REST and GraphQL views, deterministic tie breaks and a UTC publication window.

## Run locally

Requires Node.js 26 and npm.

```sh
npm ci
npm test
npm start
```

Open `http://127.0.0.1:4100/standings` or append `?view=summary` to omit country, levels and timestamps. Query individual fields with this command.

```sh
curl -G http://127.0.0.1:4100/graphql --data-urlencode 'query={latest{player heroes{name level} points}}'
```

From midnight through 21:59 UTC the API shows the previous day's results. During the two-hour blackout REST returns 204 and GraphQL returns a null field. Scores descend by points, then favor the earliest timestamp and finally the player name.

The application injects a clock and a per-day score reader. Replace the synthetic reader in `src/main.ts` to connect a data store. Integration tests open an ephemeral loopback server and move the clock across the cutoff.

<!-- fluxo -->
## Classificação do torneio

Consulte o resumo da classificação e depois use GraphQL para obter apenas os nomes e pontos.

### Regras de negócio

- Antes das 22h UTC, a consulta usa o dia anterior. A partir das 22h UTC, a rota REST retorna 204 até a virada do dia.
- A ordenação prioriza maior pontuação. No empate, vence quem alcançou a marca primeiro. Persistindo o empate, vale a ordem do nome.
- O parâmetro `view=summary` reduz os dados dos heróis aos nomes. O serviço aceita apenas GET.

### Fluxo HTTP verificado

| Etapa | Ação | Requisição | HTTP |
| ---: | --- | --- | ---: |
| 1 | Consultar classificação | `GET /standings?view=summary` | 200 |
| 2 | Selecionar nome e pontos | `GET /graphql?query={latest{player points}}` | 200 |

### Swagger e exemplos

O [contrato OpenAPI](docs/fluxo/openapi.json) reúne as operações do exemplo e as respostas da execução local em `http://127.0.0.1:4100`.

<details>
<summary>Abrir o contrato no Swagger UI local</summary>

Na raiz do repositório, execute o comando abaixo e abra [o Swagger UI](http://127.0.0.1:8091). O contêiner serve a documentação. Inicie a aplicação separadamente para consultar as rotas. As chamadas pelo navegador dependem das permissões de origem da API.

```sh
docker run --rm -p 127.0.0.1:8091:8080 \
  -v "$PWD/docs/fluxo:/exemplos:ro" \
  -e SWAGGER_JSON=/exemplos/openapi.json swaggerapi/swagger-ui
```

</details>

**1. Swagger UI com as operações de classificação do torneio**

![Swagger UI com as operações de classificação do torneio](docs/fluxo/1.png)

**2. Consultar classificação no Swagger UI**

![Consultar classificação no Swagger UI](docs/fluxo/2.png)
<!-- /fluxo -->
