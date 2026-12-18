<div align="center">

<a href="https://hexlet.io/?utm_source=github&utm_medium=link&utm_campaign=nest-js-example">
    <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Hexlet/brand-assets/master/images/svg/hexlet_wordmark_white_rus.svg">
        <img src="https://raw.githubusercontent.com/Hexlet/brand-assets/master/images/svg/hexlet_wordmark_primary_rus.svg" alt="Хекслет" height="64">
    </picture>
</a>

# Менеджер проектов и задач на NestJS

[![Check](https://github.com/hexlet-components/nest-js-example/actions/workflows/check.yml/badge.svg)](https://github.com/hexlet-components/nest-js-example/actions/workflows/check.yml)

</div>

Проект создаёт и поддерживает команда [Хекслета](https://hexlet.io/?utm_source=github&utm_medium=link&utm_campaign=nest-js-example), образовательного проекта.

Менеджер проектов и задач показывает разработку REST API на NestJS. Приложение сохраняет данные в PostgreSQL через Drizzle, регистрирует пользователей, выдаёт JWT и ограничивает доступ владельцем проекта. Входные и выходные контракты описаны схемами Zod, из них Nest формирует OpenAPI.

Пример используется в [курсе NestJS Хекслета](https://ru.hexlet.io/courses/js-nest).

## Запуск

Для запуска нужны [mise](https://mise.jdx.dev/getting-started.html) и [Docker с Compose](https://docs.docker.com/compose/install/). mise устанавливает Node.js 26, pnpm 12 и инструменты линтинга. Точную версию pnpm задаёт поле `packageManager` в _package.json_.

```bash
git clone https://github.com/hexlet-components/nest-js-example.git
cd nest-js-example
mise install
make setup
make dev
```

Команда `make setup` устанавливает зависимости, создаёт _.env_ из шаблона, поднимает PostgreSQL и применяет миграции к рабочей и тестовой БД. Существующий _.env_ сохраняется. `make dev` запускает Nest CLI в режиме наблюдения и пересобирает приложение при изменении исходников.

Приложение отвечает по адресу `http://localhost:3000`, состояние доступно через `GET /health`. Swagger UI находится по адресу `http://localhost:3000/api`, JSON-документ доступен по адресу `http://localhost:3000/api-json`. Сервер завершается сочетанием Ctrl+C.

## API

Сначала пользователь регистрируется через `POST /users` и входит через `POST /auth/login`. Вход возвращает `accessToken`. Остальные маршруты используют заголовок `Authorization` со значением `Bearer <токен>`. Пароль при регистрации содержит не менее 12 символов.

| Метод и маршрут | Назначение |
| --- | --- |
| `POST /users` | Зарегистрировать пользователя по email и паролю |
| `POST /auth/login` | Получить JWT по email и паролю |
| `GET /users/me` | Получить свой профиль |
| `POST /projects` | Создать проект с названием `name` и необязательным `description` |
| `GET /projects`, `GET /projects/:id` | Получить свои проекты или один проект |
| `PATCH /projects/:id`, `DELETE /projects/:id` | Изменить или удалить свой проект |
| `POST /tasks` | Создать задачу с полями `title` и `projectId` |
| `GET /tasks`, `GET /tasks/:id` | Получить свои задачи или одну задачу |
| `PATCH /tasks/:id`, `DELETE /tasks/:id` | Изменить или удалить свою задачу |
| `POST /projects/:projectId/tasks` | Создать задачу в указанном проекте |
| `GET /projects/:projectId/tasks` | Получить задачи указанного проекта |

У задачи есть описание `description` и статус `todo` или `done`. Создание задаёт пустое описание и статус `todo` по умолчанию. Частичное обновление сохраняет отсутствующие поля. Список задач поддерживает параметры `q`, `status`, `limit` и `offset`; результаты упорядочены по названию и UUID.

Проекты с задачами при удалении возвращают `409`. Перед удалением проекта его задачи удаляются отдельно. Запрос чужого проекта или задачи возвращает `404`, запрос без токена возвращает `401`. Ошибки имеют формат Problem Details и идентификатор запроса в поле `requestId` и заголовке `X-Request-Id`.

## Проверки и сборка

Локальные проверки используют отдельную БД `nest_test`. Тесты очищают её таблицы перед сценариями, поэтому `TEST_DATABASE_URL` должен указывать на БД, предназначенную для тестов.

```bash
make check
```

Эта команда проверяет линтинг, форматирование, типы, сборку и тесты. Интеграционные тесты используют настоящий PostgreSQL и тот же `NodeAdapter`, что приложение. Отдельный тест запускает собранный ESM через HTTP, проверяет сохранность задачи после перезапуска и завершение по `SIGTERM`. Миграционный тест применяет все миграции к пустой БД и проверяет обязательные связи и ограничение статуса задачи.

Для запуска собранного приложения используются отдельные команды.

```bash
make build
make start
```

В этом случае Node.js исполняет код из _dist/_. TypeScript компилирует декораторы и сохраняет метаданные, поэтому запуск исходников через снятие типов Node.js для этого приложения не используется. Vitest преобразует TypeScript через SWC, проверка типов выполняется отдельно.

GitHub Actions поднимает PostgreSQL и выполняет `make ci`. Эта цель устанавливает зависимости по лок-файлу, готовит тестовую БД и запускает тот же набор проверок.

## Конфигурация и данные

`PORT`, `DATABASE_URL` и `JWT_SECRET` проверяются перед запуском. Учебный секрет из _.env.example_ подходит для локального примера. Для отдельного окружения используется собственный случайный секрет. PostgreSQL слушает порт `55432`; рабочая БД называется `nest`, тестовая называется `nest_test`.

| Команда | Действие |
| --- | --- |
| `make install` | Установить зависимости по лок-файлу |
| `make db-up`, `make db-down` | Запустить или остановить PostgreSQL |
| `make db-migrate` | Применить миграции к рабочей БД |
| `make db-migrate-test` | Применить миграции к тестовой БД |
| `make test` | Собрать приложение и запустить тесты |
| `make lint`, `make typecheck` | Проверить стиль или типы |
| `make lint-fix` | Применить исправления линтера и форматтера |

Данные PostgreSQL хранятся в именованном томе Compose и сохраняются после `make db-down`.

## Миграции

Схему БД описывает _src/database/schema.ts_, а миграции ведёт [Drizzle Kit](https://orm.drizzle.team/docs/kit-overview) по настройкам из _drizzle.config.ts_. После изменения схемы команда `generate` записывает в _migrations/_ SQL-файл с разницей между схемой и предыдущим снимком из _migrations/meta/_.

```bash
pnpm exec drizzle-kit generate --name=add-labels
```

`make db-migrate` вызывает `drizzle-kit migrate`. Команда читает `DATABASE_URL` из окружения или из _.env_, применяет в одной транзакции все миграции, которых ещё нет в журнале `drizzle.__drizzle_migrations`, и записывает их туда. `make db-migrate-test` использует _drizzle.test.config.ts_ с адресом из `TEST_DATABASE_URL`. Приложение при старте миграции не применяет, поэтому несколько экземпляров сервера не меняют схему одновременно.
