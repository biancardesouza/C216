# Controle de Estoque

Projeto Final de C216 (Sistemas Distribuídos): aplicação web full-stack para
controle de estoque de um pequeno comércio.

## Objetivo e tema

Pequenos comércios costumam controlar o estoque em planilhas ou no papel, o que
facilita erros como vender um produto que já acabou ou só perceber tarde demais
que é hora de repor. O sistema resolve isso centralizando o cadastro de
produtos e registrando cada **entrada** e **saída** de mercadoria: o saldo de
cada produto é calculado pelas movimentações, saídas acima do saldo são
recusadas e os produtos que chegaram ao estoque mínimo ficam destacados.

## Vídeo demonstrativo

_Link do vídeo:_ https://youtu.be/iSI4HAxwVdY

## Funcionalidades

- **CRUD de produtos:** cadastrar, listar, consultar, editar e excluir produtos
  (SKU, nome, categoria, preço e estoque mínimo).
- **Movimentações de estoque:** registrar entradas e saídas com quantidade e
  observação opcional. A quantidade do produto só muda por movimentação.
- **Histórico:** lista das movimentações de cada produto, da mais recente para a
  mais antiga.
- **Resumo do estoque:** total de produtos, total de unidades, quantidade de
  produtos com estoque baixo e valor total em estoque.
- **Alerta de estoque baixo:** produtos com quantidade menor ou igual ao estoque
  mínimo aparecem destacados na tabela.
- **Interface com estados de carregamento, sucesso e erro**, validação dos
  formulários antes do envio e exibição das mensagens de erro da API.
- **Layout responsivo**, adaptado para celular, tablet e desktop.

### Regras de negócio

| Situação                                         | Resposta da API |
| ------------------------------------------------ | --------------- |
| Cadastrar ou editar um produto com SKU já usado  | **409**         |
| Registrar uma saída maior que o saldo atual      | **409**         |
| Excluir um produto que ainda tem saldo           | **409**         |
| Produto com id inexistente                       | **404**         |
| Dados inválidos (ex.: preço zero, SKU vazio)     | **422**         |

- O SKU é normalizado para maiúsculas e aceita letras, números e hífen.
- Todo produto começa com quantidade zero; o estoque é abastecido por entradas.

## Tecnologias

- **Backend:** Python 3.12, FastAPI, Pydantic, SQLAlchemy, Alembic, Poetry, Ruff, Pytest
- **Banco de dados:** PostgreSQL 16
- **Frontend:** React, Vite, Tailwind CSS, Biome, Vitest, Testing Library, Playwright
- **Infraestrutura:** Docker, Docker Compose, Nginx, Makefile, GitHub Actions

## Arquitetura

```
Navegador ──HTTP──▶ frontend (Nginx, porta 5173)   arquivos estáticos do React
    │
    └──HTTP/JSON──▶ api (FastAPI, porta 8000) ──SQL──▶ db (PostgreSQL, porta 5432)
```

- O **frontend** é gerado pelo Vite e servido pelo Nginx. Quem chama a API é o
  navegador, por isso a API libera a origem do frontend pelo **CORS** (métodos
  GET, POST, PUT e DELETE).
- A **API** segue a separação em camadas: rotas → serviços (regras de negócio)
  → repositórios (acesso ao banco), com schemas Pydantic para validação e
  models SQLAlchemy para as tabelas.
- O **banco** guarda as tabelas `produtos` e `movimentacoes`, criadas pelas
  migrações do Alembic. Os dados ficam no volume `dados_estoque`.

## Estrutura

```
backend/
  app/
    api/           rotas e tratamento de erros HTTP
    services/      regras de negócio
    repositories/  acesso ao banco
    models/        tabelas do SQLAlchemy
    schemas/       validação com Pydantic
    core/          configurações (variáveis de ambiente)
    database/      conexão e sessão do banco
  alembic/         migrações do banco
  tests/           unit/ e integration/
frontend/
  src/
    components/    componentes da interface
    hooks/         carregamento da lista de produtos
    services/      chamadas HTTP à API
    utils/         validação e cálculos do estoque
  tests/           unit/ e components/ (Vitest)
  e2e/             testes ponta a ponta (Playwright)
.github/workflows/ CI com GitHub Actions
compose.yml        banco, API e frontend integrados
Makefile           comandos do projeto
```

## Pré-requisitos

- **Para rodar a aplicação:** Docker com Docker Compose.
- **Para desenvolver e rodar os testes:** Python 3.12+, Poetry 2, Node.js 22+ e
  `make`.

## Variáveis de ambiente

Nenhum segredo real é versionado. Os valores padrão já funcionam com o Docker
Compose; os arquivos `.env.example` mostram o que pode ser configurado.

**Docker Compose** (podem ser definidas no terminal ou num `.env` na raiz):

| Variável        | Padrão                                         | Uso                                   |
| --------------- | ---------------------------------------------- | ------------------------------------- |
| `DB_PORT`       | `5432`                                         | Porta do PostgreSQL no host           |
| `API_PORT`      | `8000`                                         | Porta da API no host                  |
| `FRONTEND_PORT` | `5173`                                         | Porta do frontend no host             |
| `VITE_API_URL`  | `http://localhost:8000`                        | Endereço da API usado pelo navegador  |
| `CORS_ORIGINS`  | `http://localhost:5173,http://127.0.0.1:5173` | Origens autorizadas pelo CORS         |

**Backend** (`backend/.env`, ver `backend/.env.example`), para rodar fora do Docker:

| Variável            | Uso                                                        |
| ------------------- | ---------------------------------------------------------- |
| `DATABASE_URL`      | Conexão com o PostgreSQL                                   |
| `CORS_ORIGINS`      | Origens do frontend autorizadas, separadas por vírgula     |
| `TEST_DATABASE_URL` | Banco usado nos testes (padrão: `estoque_test` no local)   |

**Frontend** (`frontend/.env`, ver `frontend/.env.example`): `VITE_API_URL`,
endereço da API. Nos testes E2E, `E2E_BASE_URL` muda o endereço do frontend
(padrão `http://localhost:5173`).

## Como executar

```bash
make up      # constrói as imagens e sobe banco, API e frontend
make logs    # acompanha os logs
make down    # derruba os containers (os dados continuam no volume)
make clean   # derruba os containers e apaga os dados do banco
```

Ao subir, a API aplica as migrações pendentes automaticamente antes de iniciar.

### Acessando a aplicação

- **Frontend:** http://localhost:5173
- **API:** http://localhost:8000
- **Documentação interativa da API (Swagger):** http://localhost:8000/docs
- **Health check:** http://localhost:8000/health

## Migrações

As tabelas são criadas e alteradas apenas por migrações versionadas do Alembic,
em `backend/alembic/versions/`:

1. `cria_tabela_produtos`
2. `cria_tabela_movimentacoes`

```bash
make migrate                                   # aplica as pendentes no banco do Compose

# fora do Docker (com o banco no ar via make db):
cd backend
poetry run alembic upgrade head                # aplica as migrações
poetry run alembic revision --autogenerate -m "descricao"   # cria uma nova
poetry run alembic downgrade -1                # desfaz a última
```

## Desenvolvimento local

```bash
make install   # instala as dependências do backend e do frontend
make db        # sobe só o banco
```

Copie `backend/.env.example` para `backend/.env` e rode a API:

```bash
cd backend
poetry run alembic upgrade head
poetry run uvicorn app.main:app --reload
```

E o frontend, em outro terminal: `cd frontend && npm run dev`.

## Testes e qualidade

```bash
make lint            # Ruff (backend) + Biome (frontend)
make format          # formata o código
make test            # testes do backend e do frontend
make test-backend    # só o backend (sobe o banco automaticamente)
make test-frontend   # só o frontend
make e2e             # testes E2E (com o sistema no ar: make up)
```

- **Backend (Pytest):**
  - `tests/unit`: schemas e serviços, ou seja, validações e regras de negócio.
  - `tests/integration`: endpoints, repositórios, migrações e CORS, contra um
    PostgreSQL real (banco separado `estoque_test`).
  - Para rodar só um dos grupos: `poetry run pytest -m unit` ou `-m integration`.
- **Frontend (Vitest + Testing Library):** funções de validação e cálculo,
  camada HTTP e componentes (tabela, formulário e fluxos da tela principal).
- **E2E (Playwright):** abre o navegador contra o sistema completo e passa por
  frontend, API e banco. O teste cadastra um produto, registra entrada e saída,
  confere o saldo e o histórico e verifica as regras de saída acima do saldo e
  de exclusão com saldo. Roda em tela de desktop e de celular.

  Na primeira vez, instale o navegador com
  `cd frontend && npx playwright install chromium`.

### Integração contínua

O workflow `.github/workflows/ci.yml` roda a cada push nas branches `main` e
`projeto-final` e em Pull Requests:

- **backend:** Ruff (lint e formatação) e Pytest com um serviço PostgreSQL;
- **frontend:** Biome, Vitest e build de produção;
- **e2e:** sobe o Docker Compose completo e roda o Playwright.

## Endpoints

| Método | Rota                           | Descrição                     |
| ------ | ------------------------------ | ----------------------------- |
| GET    | `/health`                      | Verifica se a API está no ar  |
| GET    | `/produtos`                    | Lista os produtos             |
| POST   | `/produtos`                    | Cadastra um produto           |
| GET    | `/produtos/{id}`               | Consulta um produto           |
| PUT    | `/produtos/{id}`               | Atualiza um produto           |
| DELETE | `/produtos/{id}`               | Exclui um produto sem saldo   |
| GET    | `/produtos/{id}/movimentacoes` | Histórico de movimentações    |
| POST   | `/produtos/{id}/movimentacoes` | Registra uma entrada ou saída |
