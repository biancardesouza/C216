# Controle de Estoque

Projeto Final de C216: um sistema simples de controle de estoque. Permite
cadastrar produtos, registrar entradas e saídas e acompanhar o saldo e o
histórico de movimentações de cada um.

## Tecnologias

- **Backend:** Python 3.12, FastAPI, SQLAlchemy, Alembic, PostgreSQL, Poetry, Ruff, Pytest
- **Frontend:** React, Vite, Tailwind CSS, Biome, Vitest, Testing Library, Playwright
- **Infra:** Docker Compose, Makefile

## Regras de negócio

- O SKU de um produto é único: cadastrar outro com o mesmo SKU retorna **409**.
- Uma saída maior que o saldo atual é recusada com **409**.
- Um produto que ainda tem saldo não pode ser excluído (**409**).
- O produto aparece como **estoque baixo** quando a quantidade é menor ou igual
  ao estoque mínimo.

## Como rodar

Pré-requisitos: Docker. Para desenvolver e rodar os testes também são
necessários Python 3.12+, Poetry, Node 22+ e `make`.

```bash
make up      # sobe banco, API e frontend
make down    # derruba tudo
```

- Frontend: http://localhost:5173
- API: http://localhost:8000 (documentação em http://localhost:8000/docs)

As portas podem ser trocadas pelas variáveis `DB_PORT`, `API_PORT` e
`FRONTEND_PORT`.

## Desenvolvimento

```bash
make install   # instala as dependências do backend e do frontend
make lint      # Ruff + Biome
make format    # formata o código
make test      # testes do backend (sobe o banco) e do frontend
make e2e       # testes E2E com Playwright (com o sistema no ar: make up)
```

Na primeira vez, instale o navegador do Playwright com
`cd frontend && npx playwright install chromium`.

Para rodar a API fora do Docker, copie `backend/.env.example` para
`backend/.env`, suba o banco com `make db` e rode:

```bash
cd backend
poetry run alembic upgrade head
poetry run uvicorn app.main:app --reload
```

E o frontend com `cd frontend && npm run dev`.

## Endpoints

| Método | Rota                                   | Descrição                       |
| ------ | -------------------------------------- | ------------------------------- |
| GET    | `/health`                              | Verifica se a API está no ar    |
| GET    | `/produtos`                            | Lista os produtos               |
| POST   | `/produtos`                            | Cadastra um produto             |
| GET    | `/produtos/{id}`                       | Busca um produto                |
| PUT    | `/produtos/{id}`                       | Atualiza um produto             |
| DELETE | `/produtos/{id}`                       | Exclui um produto sem saldo     |
| GET    | `/produtos/{id}/movimentacoes`         | Histórico de movimentações      |
| POST   | `/produtos/{id}/movimentacoes`         | Registra uma entrada ou saída   |

## Estrutura

```
backend/
  app/
    api/           rotas e tratamento de erros HTTP
    services/      regras de negócio
    repositories/  acesso ao banco
    models/        tabelas do SQLAlchemy
    schemas/       validação com Pydantic
  alembic/         migrações do banco
  tests/           unit/ e integration/
frontend/
  src/             componentes React e serviço HTTP
  tests/           unit/ e components/
  e2e/             testes ponta a ponta com Playwright
```
