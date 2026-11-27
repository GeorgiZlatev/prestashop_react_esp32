# BYTEBOARD — ESP32 магазин

Модерен български storefront за ESP32 платки, сензори и starter kits. Проектът използва React за клиентската част, PrestaShop за e-commerce backend и MySQL за база данни.

## Визуален преглед

<p align="center">
  <img src="docs/screenshots/byteboard-dark.png" alt="BYTEBOARD в тъмна тема" width="49%" />
  <img src="docs/screenshots/byteboard-light.png" alt="BYTEBOARD в светла тема" width="49%" />
</p>

BYTEBOARD поддържа светла и тъмна тема, responsive layout и автоматично обновяване на storefront-а след нов frontend build.

## Стартиране

Изисквания: Docker Desktop с включен Docker Compose и Node.js 20+ за локален frontend build.

```bash
make up
```

След първото стартиране PrestaShop може да инсталира схемата няколко минути.

### Локални адреси

| Услуга | Адрес |
|---|---|
| Магазин | http://localhost:5173 |
| Магазин през Docker Proxy | http://byteboard.localhost:8080 |
| PrestaShop admin | http://admin.byteboard.localhost:8080/admin-dev |
| Adminer | http://localhost:8081 |
| Mailpit inbox | http://localhost:8025 |
| Mailpit SMTP | `localhost:1025` |

PrestaShop demo администратор:

- Email: `demo@prestashop.com`
- Парола: `prestashop_demo`

## Архитектура

- **React + Vite** — бърз и responsive storefront, с български интерфейс, светла/тъмна тема, търсене, филтри, wishlist и количка.
- **PrestaShop 8.1** — каталог, поръчки и e-commerce логика.
- **MySQL 8** — постоянна база данни във volume `mysql_data`.
- **Redis 7** — готов за кеширане и background задачи; данните се пазят във `redis_data`.
- **Adminer** — лека web администрация на MySQL.
- **Mailpit** — прихваща локалните email-и, без да изпраща реални съобщения.
- **Docker Proxy / Traefik** — storefront и PrestaShop admin са свързани към споделената външна мрежа `proxy`.
- **BYTEBOARD API** — защитен server-side proxy към PrestaShop Webservice; ключът не се изпраща към браузъра.

## PrestaShop Webservice интеграция

API контейнерът поддържа директни заявки към PrestaShop за:

- четене на продукти (`GET /api/products` и `GET /api/products/:id`);
- създаване на клиенти (`POST /api/customers`);
- създаване и попълване на колички (`POST /api/carts`);
- запис на поръчки при checkout (`POST /api/checkout`).

За да се включи live каталогът:

1. В PrestaShop отвори **Advanced Parameters → Webservice**.
2. Създай активен Webservice key с права за `products`, `customers`, `carts` и `orders`.
3. Копирай `.env.example` към `.env` и попълни `PRESTASHOP_WS_KEY`.
4. Рестартирай API контейнера: `docker compose up -d --build api storefront`.

Без ключ storefront-ът използва безопасен demo fallback каталог, а API връща ясен `PRESTASHOP_WS_KEY_MISSING` отговор.

## Make команди

```bash
make up       # build и стартиране на всички услуги
make down     # спиране на услугите
make build    # локален React production build
make rebuild  # чист Docker rebuild без cache
make restart  # рестартиране
make logs     # live логове
make logs-api # логове само на API gateway-а
make ps       # статус на контейнерите
make check    # smoke test на услугите
make api-check # проверка на API и PrestaShop Webservice
make test     # syntax и production build проверки
make config   # проверка на Docker Compose конфигурацията
make db-shell # MySQL shell
make redis-cli # Redis shell
make help     # списък с всички команди
make reset    # спиране и изтриване на volumes/данни
```

`make reset` е разрушителна команда за локалните данни — използвай я само когато искаш чиста инсталация.

## Docker Proxy

Проектът използва външната Docker network `proxy`, която се управлява от `docker-proxy`. Traefik labels са добавени директно към storefront и PrestaShop услугите. Ако network-ът не съществува:

```bash
docker network create proxy
```

За proxy routing е нужно `docker-proxy` да работи и Traefik да слуша на host port `8080`.

## GitHub

```bash
git remote add origin git@github.com:GeorgiZlatev/prestashop_react_esp32.git
git branch -M main
git add .
git commit -m "Изгражда български ESP32 магазин с Docker инфраструктура"
git push -u origin main
```

