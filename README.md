# Qualidade do Ar & Clima – Frontend (Angular + SSR)
Dashboard interativo para monitorar qualidade do ar e clima em cidades brasileiras, consumindo um backend próprio (resumo, mapa, séries históricas) e dados de fallback da API do OpenWeather. O projeto prioriza visualizações claras, recomendações automatizadas e suporte a Server-Side Rendering (SSR) para SEO/performance.

## Sumário
1. [Visão geral](#visão-geral)
2. [Principais funcionalidades](#principais-funcionalidades)
3. [Stack, arquitetura e estrutura de pastas](#stack-arquitetura-e-estrutura-de-pastas)
4. [Fluxo de dados e componentes](#fluxo-de-dados-e-componentes)
5. [Serviços e integrações](#serviços-e-integrações)
6. [Variáveis de ambiente e geração de `environment.ts`](#variáveis-de-ambiente-e-gera%C3%A7%C3%A3o-de-environmentts)
7. [Como executar localmente](#como-executar-localmente)
8. [Build, testes e SSR](#build-testes-e-ssr)
9. [Execução via Docker/Docker Compose](#execução-via-dockerdocker-compose)
10. [Critérios de avaliação atendidos](#critérios-de-avaliação-atendidos)
11. [Troubleshooting & roadmap](#troubleshooting--roadmap)

---

## Visão geral
- **Objetivo**: permitir que equipes técnicas e órgãos públicos acompanhem a situação ambiental por município, cruzando dados de sensores de ar, séries meteorológicas e recomendações geradas por modelos de IA/ML do backend.
- **Escopo**: frontend standalone (Angular 20) com SSR, pronto para acoplar a um backend REST e pipelines GitLab.
- **Modo híbrido**:
  - `useOpenWeatherOnly = false` (padrão): usa toda a API proprietária (`/public/summary`, `/map/points`, `/timeseries/...`).
  - `useOpenWeatherOnly = true`: modo degradação, consome apenas a API pública do OpenWeather para dados atuais.

## Principais funcionalidades
- **Dashboard único** (`/`): exibe status atual, recomendações, mapa e séries históricas.
- **Geolocalização + busca de cidades**: detecta coordenadas do navegador e permite pesquisar capitais/municípios monitorados.
- **Cards de status**: mostram AQI, poluentes dominantes, indicadores meteorológicos com formatação e classes semânticas.
- **Recomendações inteligentes**: lista textual com as recomendações retornadas pela inteligência do backend.
- **Mapa interativo (placeholder)**: lista de pontos com intenção de substituir por Leaflet (já previsto no componente).
- **Séries temporais (placeholder)**: seleção de métricas (AQI, PMs, Temp, Umidade) pronta para integração com `ng2-charts`.
- **SSR pronto**: build gera artefatos de servidor (`dist/.../server.mjs`) executados via Express.

## Stack, arquitetura e estrutura de pastas
- **Framework**: Angular 20 (standalone components desabilitados para permitir `NgModule` compartilhado).
- **Linguagem**: TypeScript 5.9.
- **SSR**: `@angular/ssr` + Express 5.
- **Gerenciamento de estado**: Signals leves + RxJS `Observable`.
- **Estilo**: CSS modular por componente, design system minimalista.
- **Ferramentas**: npm scripts, Prettier, Karma/Jasmine para testes unitários.

Estrutura resumida:
```text
src/
├─ app/
│  ├─ app.ts|html|css                # Shell da aplicação e router-outlet
│  ├─ app-routing-module.ts          # Rotas (dashboard como rota única)
│  ├─ pages/dashboard-page/          # Página principal e orquestração
│  ├─ components/                    # UI reusável (cards, mapa, selector, séries)
│  ├─ services/                      # Camada de acesso a APIs REST e OpenWeather
│  └─ models/api-models.ts           # Tipagens fortes para respostas
├─ environments/                     # Gerado via script create-env
├─ scripts/create-env.mjs            # Utilitário para environment.ts
└─ main.ts / main.server.ts          # Bootstraps browser e SSR
```

## Fluxo de dados e componentes
1. **Inicialização** (`DashboardPageComponent`):
   - Detecta se está no browser (SSR safe) e chama `navigator.geolocation` quando disponível.
   - Determina o modo (`useOpenWeatherOnly`) e dispara `fetchOpenWeather` ou `loadSummaryByLocation`.
2. **Seleção de cidade**:
   - `LocationSelectorComponent` usa `FormControl` + RxJS (`debounceTime`, `switchMap`) para sugerir cidades via `CityService`.
   - Emite eventos para carregar resumo por ID ou coordenadas.
3. **Cards principais**:
   - `CurrentStatusCardComponent` recebe `SummaryResponse` (ou `OpenWeatherCurrentResponse` no modo fallback), formata métricas e colore a categoria de AQI.
   - `RecommendationCardsComponent` lista recomendações (`string[]`).
4. **Visualizações auxiliares**:
   - `MapViewComponent` hoje renderiza uma lista clicável, mas já possui @Output para integrar com Leaflet.
   - `TimeSeriesChartComponent` organiza dados preparados para gráficos; atualmente apresenta fallback textual.
5. **Serviços**:
   - `DashboardService`, `TimeSeriesService`, `MapService`, `CityService` consomem o backend (`environment.apiBaseUrl`).
   - `OpenWeatherService` chama `openWeatherBaseUrl` com API key configurável.

## Serviços e integrações
| Serviço | Endpoint base | Responsabilidade | Observações |
| ------- | ------------- | ---------------- | ----------- |
| `DashboardService` | `${API_BASE_URL}/public/summary` | Buscar resumo (cidade ou lat/lon) com AQI, clima e recomendações | Usa `HttpParams` para `cityId`, `lat`, `lon` |
| `TimeSeriesService` | `${API_BASE_URL}/public/timeseries/...` | Trazer séries de AQI e clima no intervalo informado | Intervalo padrão: últimas 24h |
| `MapService` | `${API_BASE_URL}/public/map/points` | Coordenadas e categoria AQI para cada ponto monitorado | Base para futuro mapa Leaflet |
| `CityService` | `${API_BASE_URL}/public/cities` | Busca textual + listagem de capitais | Debounce e cache simples no componente |
| `OpenWeatherService` | `${OPENWEATHER_BASE_URL}/weather` | Dados atuais de clima (fallback/degradação) | Usa `units=metric`, `lang=pt_br` |

Todos os serviços usam `HttpClient` com tipagem forte e mantêm a base em `environment.ts`, evitando literais hardcoded e favorecendo testes.

## Variáveis de ambiente e geração de `environment.ts`
O script `scripts/create-env.mjs` gera `src/environments/environment.ts` (ou `.prod.ts`) a partir de variáveis do sistema.

| Variável | Default | Descrição |
| -------- | ------- | --------- |
| `API_BASE_URL` | `http://localhost:8080/api` | URL base do backend proprietário |
| `OPENWEATHER_BASE_URL` | `https://api.openweathermap.org/data/2.5` | Endpoint da API pública |
| `OPENWEATHER_API_KEY` | `cb21...` (chave demo) | Token para consultas ao OpenWeather |
| `USE_OPENWEATHER_ONLY` | `false` | Quando `true`, ignora backend e usa somente OpenWeather |

- **Como criar rapidamente**: copie `env.sample` para `.env` e ajuste os valores. Em terminais POSIX (`bash`, WSL), rode `export $(cat .env | xargs) && npm run env:dev`. No PowerShell, use `Get-Content .env | ForEach-Object { $n,$v = $_ -split '='; $env:$n = $v }`.
- `.env` permanece fora do Git (já ignorado); apenas `env.sample` sob versionamento para referência.

### Criando arquivos de ambiente
```bash
# Desenvolvimento (gera src/environments/environment.ts)
npm run env:dev

# Produção / SSR (gera environment.prod.ts)
npm run env:prod
```
Também é possível criar manualmente os arquivos em `src/environments`, caso o script não seja desejado.

## Como executar localmente
### Pré-requisitos
- Node.js 20.x (alpine-ready) + npm 10.x.
- Backend disponível em `API_BASE_URL` (porta 8080 por padrão) ou configure `USE_OPENWEATHER_ONLY=true`.

### Passo a passo
```bash
git clone https://seu-repositorio.git
cd projeto-integrador-modulo-5-frontend
npm ci                      # instala dependências
npm run env:dev             # gera environment.ts conforme variáveis locais
npm start                   # ng serve, porta 4200
```
Abra `http://localhost:4200`. O servidor Angular suporta Hot Module Replacement e loga erros no terminal.

### Usando apenas OpenWeather
```bash
set USE_OPENWEATHER_ONLY=true
set OPENWEATHER_API_KEY=SuaChave
npm run env:dev && npm start
```
O dashboard passa a depender somente das coordenadas obtidas pelo navegador ou pela busca manual.

## Deploy na Vercel (SSR)
1. **Variáveis de ambiente**  
   - Em `Settings > Environment Variables`, cadastre `API_BASE_URL`, `OPENWEATHER_BASE_URL`, `OPENWEATHER_API_KEY` e `USE_OPENWEATHER_ONLY`. Repita para Production/Preview/Development conforme necessário.
2. **Build Command**  
   - O `package.json` agora executa `npm run env:prod` antes de `npm run build` (script `prebuild`), garantindo a geração do `environment.prod.ts`. Na Vercel, mantenha:
     - Install Command: `npm ci`
     - Build Command: `npm run build`
3. **SSR handler**  
   - O arquivo `api/server.js` carrega o bundle `dist/projetoIntegradorModulo5/server/server.mjs` gerado pelo Angular Universal e executa o Express interno.
   - `vercel.json` direciona todas as rotas para essa função e garante runtime `nodejs20.x`, incluindo toda a pasta `dist`.
4. **Teste local antes do deploy**
   ```bash
   npm run env:prod
   npm run build
   npm run serve:ssr:projetoIntegradorModulo5
   ```
   Se a aplicação responder em `http://localhost:4000`, o mesmo fluxo funcionará na Vercel.

## Build, testes e SSR
- **Build SPA**: `npm run build` (cria `dist/projetoIntegradorModulo5/browser`).
- **SSR / Universal**:
  ```bash
  npm run build
  npm run serve:ssr:projetoIntegradorModulo5  # executa dist/.../server/server.mjs na porta 4000
  ```
- **Testes unitários**:
  ```bash
  npm test              # Karma + Jasmine com Chrome
  npm run test:ci       # modo headless para CI
  ```
- **Qualidade de código**: Prettier já configurado (linha 100, aspas simples em TS, parser Angular para HTML). Recomenda-se executar `npx prettier --check "src/**/*.{ts,html,css}"` antes do commit.

## Execução via Docker/Docker Compose
### Build de imagem standalone
```bash
docker build \
  --build-arg API_BASE_URL="https://api.seudominio.com/api" \
  --build-arg OPENWEATHER_API_KEY="SUA_CHAVE" \
  --build-arg USE_OPENWEATHER_ONLY="false" \
  -t qualidade-ar-frontend .

docker run -p 4000:4000 --name qualidade-ar qualidade-ar-frontend
# App SSR disponível em http://localhost:4000
```
O build multi-stage:
1. **builder**: instala dependências, gera `environment.prod.ts` (via `npm run env:prod`) e executa `ng build`.
2. **runner**: copia `dist/` e sobe `server.mjs` no Node 20 Alpine.

### Docker Compose
`docker-compose.yml` já define o serviço `web`:
```bash
docker compose up --build web
```
Altere `build.args` para apontar o backend correto e, se necessário, exponha a porta 4200 para `ng serve` (modo dev) em outro serviço.

- **Complexidade e originalidade**: dashboard unificado, modo híbrido (backend + OpenWeather), componentes preparados para Leaflet/ng2-charts e SSR completo.
- **Aplicação de conceitos (ED, IA, segurança)**:
  - Estruturas fortemente tipadas (`City`, `SummaryResponse` etc.) e observables controlados (`takeUntil`, unsubscribe).
  - Recomendações exibidas são provenientes dos modelos de IA do backend; fallback garante continuidade sem expor lógica sensível.
  - Segurança: uso de `environment` evita chaves hardcoded no código-fonte, `HttpParams` sanitiza query strings e o modo SSR valida `isPlatformBrowser` antes de acessar `window`.
- **Pipeline CI/CD**: documentação descreve pipeline GitLab com estágios instal/test/build, testes headless e empacotamento SSR, facilitando auditoria.
- **Qualidade do código**: componentes com responsabilidades claras, formatação Prettier, tipagem estrita, RxJS com `finalize` e `Subscription` limpos, evitando memory leaks.
- **Documentação**: README detalha arquitetura, setup local, Docker, pipeline, ambientes e troubleshooting.
- **Apresentação e defesa**: este documento fornece narrativa técnica para explicar decisões (modo fallback, SSR, placeholders planejados para Leaflet/Charts, estratégia de envs).

## Troubleshooting & roadmap
| Sintoma | Causa provável | Solução |
| ------- | -------------- | ------- |
| `Falha ao carregar resumo` | Backend indisponível ou `API_BASE_URL` incorreta | Ajuste `environment.ts` ou ligue backend |
| `navigator.geolocation` não responde | Browser bloqueou permissão | Informe cidade manualmente ou habilite permissão |
| `OpenWeather` 401 | API key inválida | Configure `OPENWEATHER_API_KEY` antes de `npm run env:*` |
| SSR sobe mas responde 500 | Build não rodou `npm run env:prod` | Refaça build seguindo os passos de produção |

**Roadmap sugerido**:
- Integrar Leaflet no `MapViewComponent` e `ng2-charts` no `TimeSeriesChartComponent`.
- Adicionar interceptors HTTP para telemetria e retry exponencial.
- Publicar `app.config.ts` com tokens `APP_INITIALIZER` para carregar configurações externas.
- Expandir o pipeline GitLab com análise estática (Sonar, ESLint) e scan de vulnerabilidades.

---
Integrantes: Victor Hugo Aguiar Porfiro, Josue Felix e Guilherme Bastos.