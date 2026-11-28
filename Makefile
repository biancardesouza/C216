.PHONY: help install up down logs db migrate clean lint format test test-backend test-frontend e2e

help:
	@echo "make install        instala as dependencias do backend e do frontend"
	@echo "make up             sobe banco, API e frontend com Docker Compose"
	@echo "make down           derruba os containers"
	@echo "make logs           acompanha os logs dos containers"
	@echo "make db             sobe so o banco (para rodar os testes do backend)"
	@echo "make migrate        aplica as migracoes pendentes no banco do Compose"
	@echo "make clean          derruba os containers e apaga os dados do banco"
	@echo "make lint           verifica o codigo com Ruff e Biome"
	@echo "make format         formata o codigo com Ruff e Biome"
	@echo "make test           roda os testes do backend e do frontend"
	@echo "make e2e            roda os testes E2E com Playwright (precisa do make up)"

install:
	cd backend && poetry install
	cd frontend && npm ci

up:
	docker compose up -d --build

down:
	docker compose down

logs:
	docker compose logs -f

db:
	docker compose up -d --wait db

migrate:
	docker compose exec api alembic upgrade head

clean:
	docker compose down -v

lint:
	cd backend && poetry run ruff check . && poetry run ruff format --check .
	cd frontend && npm run check

format:
	cd backend && poetry run ruff check --fix . && poetry run ruff format .
	cd frontend && npm run format

test: test-backend test-frontend

test-backend: db
	cd backend && poetry run pytest

test-frontend:
	cd frontend && npm test

e2e:
	cd frontend && npm run test:e2e
