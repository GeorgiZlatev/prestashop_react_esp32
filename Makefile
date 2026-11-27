.PHONY: up down build restart logs ps check reset

up:
	docker compose up -d --build

down:
	docker compose down

build:
	cd storefront && npm install && npm run build
	cd api && npm install

restart:
	docker compose restart

logs:
	docker compose logs -f --tail=100

ps:
	docker compose ps

check:
	curl -fsS http://localhost:5173 >/dev/null && echo "Storefront: OK"
	curl -fsS http://localhost:8081 >/dev/null && echo "Adminer: OK"
	curl -fsS http://localhost:8025 >/dev/null && echo "Mailpit: OK"
	curl -fsS http://localhost:5173/api/health >/dev/null && echo "API: OK"
	docker compose exec -T redis redis-cli ping

reset:
	docker compose down -v
