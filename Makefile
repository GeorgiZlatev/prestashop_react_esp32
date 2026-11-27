.DEFAULT_GOAL := help
.PHONY: help up down build rebuild restart logs logs-api logs-storefront logs-prestashop ps check api-check test config db-shell redis-cli prestashop-shell reset

help:
	@echo "BYTEBOARD Make команди:"
	@echo "  make up                 Стартира всички услуги"
	@echo "  make down               Спира всички услуги"
	@echo "  make build              Build на React и API зависимостите"
	@echo "  make rebuild            Чист Docker rebuild без cache"
	@echo "  make restart            Рестартира всички услуги"
	@echo "  make logs               Показва всички логове"
	@echo "  make logs-api           Логове само на API gateway-а"
	@echo "  make logs-storefront    Логове само на storefront-а"
	@echo "  make logs-prestashop    Логове само на PrestaShop"
	@echo "  make ps                 Статус на контейнерите"
	@echo "  make check              Smoke test на всички услуги"
	@echo "  make api-check          Проверка на API и Webservice връзката"
	@echo "  make test               Syntax и production build проверки"
	@echo "  make config             Проверка на Docker Compose конфигурацията"
	@echo "  make db-shell           MySQL shell"
	@echo "  make redis-cli          Redis shell"
	@echo "  make prestashop-shell   Shell в PrestaShop контейнера"
	@echo "  make reset              Изтрива локалните volumes и данни"

up:
	docker compose up -d --build

down:
	docker compose down

build:
	cd storefront && npm install && npm run build
	cd api && npm install

rebuild:
	docker compose build --no-cache
	docker compose up -d

restart:
	docker compose restart

logs:
	docker compose logs -f --tail=100

logs-api:
	docker compose logs -f --tail=100 api

logs-storefront:
	docker compose logs -f --tail=100 storefront

logs-prestashop:
	docker compose logs -f --tail=100 prestashop

ps:
	docker compose ps

check:
	curl -fsS http://localhost:5173 >/dev/null && echo "Storefront: OK"
	curl -fsS http://localhost:8081 >/dev/null && echo "Adminer: OK"
	curl -fsS http://localhost:8025 >/dev/null && echo "Mailpit: OK"
	curl -fsS http://localhost:5173/api/health >/dev/null && echo "API: OK"
	docker compose exec -T redis redis-cli ping

api-check:
	curl -fsS http://localhost:5173/api/health
	curl -fsS http://localhost:5173/api/products >/dev/null && echo "PrestaShop products API: OK"

test:
	node --check api/src/server.js
	cd storefront && npm run build

config:
	docker compose config >/dev/null && echo "Docker Compose: OK"

db-shell:
	docker compose exec mysql mysql -u prestashop -pprestashop prestashop

redis-cli:
	docker compose exec redis redis-cli

prestashop-shell:
	docker compose exec prestashop bash

reset:
	docker compose down -v
