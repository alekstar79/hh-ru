# HH.ru Clone

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=111111)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat&logo=typescript&logoColor=ffffff)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat&logo=vite&logoColor=ffffff)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat&logo=tailwindcss&logoColor=ffffff)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat&logo=nodedotjs&logoColor=ffffff)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?style=flat&logo=express&logoColor=ffffff)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6+-47A248?style=flat&logo=mongodb&logoColor=ffffff)](https://www.mongodb.com/)
[![Mongoose](https://img.shields.io/badge/Mongoose-9-880000?style=flat&logo=mongoose&logoColor=ffffff)](https://mongoosejs.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154?style=flat&logo=reactquery&logoColor=ffffff)](https://tanstack.com/query/latest)
[![HeadHunter API](https://img.shields.io/badge/HeadHunter_API-hh.ru-E1011C?style=flat)](https://api.hh.ru/openapi/redoc)

Полноценный fullstack-клон сервиса поиска работы hh.ru: поиск вакансий через публичное API HeadHunter, расширенные фильтры, карточки и детальные страницы вакансий, регистрация пользователей, избранное, отклики, история просмотров и персональные рекомендации на основе локального профиля/резюме.

Проект не является официальным продуктом HeadHunter и не аффилирован с hh.ru. Интеграция построена поверх публичного HeadHunter API.

## Возможности

- Поиск вакансий через `GET /vacancies` HeadHunter API.
- Дебаунс поисковой строки и infinite scroll.
- Расширенные фильтры: регион, зарплата, опыт, занятость, график, отрасль, профессиональная роль, поиск по полям, исключающие слова.
- Получение справочников hh.ru: `/dictionaries`, `/areas`, `/professional_roles`, `/industries`.
- Детальная страница вакансии с описанием, ключевыми навыками, работодателем, похожими вакансиями и ссылкой на hh.ru.
- Локальная регистрация и вход по JWT.
- Избранные вакансии пользователя.
- Локальные отклики на вакансии и история взаимодействий.
- Профиль пользователя с редактируемым резюме и рекомендациями.
- Health check endpoint для backend.

## Архитектура

```text
client/ React + Vite + TanStack Query
  |
  | HTTP JSON, Bearer JWT
  v
server/ Express API
  |
  | Mongoose
  v
MongoDB

server/HHService
  |
  | HTTPS JSON + User-Agent / HH-User-Agent
  v
https://api.hh.ru
```

Приложение разделено на два независимых Node.js-пакета:

- `client` - SPA на React 19, Vite, TypeScript, Tailwind CSS 4.
- `server` - REST API на Express 5, TypeScript, Mongoose, JWT, bcrypt, Zod.

В корне нет общего `package.json`, поэтому зависимости ставятся и команды запускаются отдельно в `client/` и `server/`.

## Технологический стек

### Frontend

- React `19.x`
- TypeScript `6.x`
- Vite `8.x`
- React Router `7.x`
- TanStack Query `5.x`
- Axios
- Tailwind CSS `4.x`
- Lucide React
- React Intersection Observer

### Backend

- Node.js 20+
- TypeScript `6.x`
- Express `5.x`
- MongoDB + Mongoose `9.x`
- JWT (`jsonwebtoken`)
- bcryptjs
- Zod
- Helmet
- CORS
- Axios
- dotenv

## Структура проекта

```text
.
├── client/
│   ├── src/
│   │   ├── components/        # Layout, VacancyCard, AdvancedFilters
│   │   ├── context/           # AuthContext, localStorage JWT/user state
│   │   ├── hooks/             # useDebounce
│   │   ├── pages/             # Home, VacancyDetails, Login, Register, Profile, Favorites
│   │   ├── services/          # Axios API client
│   │   ├── types/             # Frontend DTO/interfaces
│   │   └── utils/             # fallback справочники
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── server/
│   ├── src/
│   │   ├── config/            # MongoDB connection
│   │   ├── controllers/       # auth, vacancies, applications
│   │   ├── middleware/        # JWT protect middleware
│   │   ├── models/            # User, Application, Interaction
│   │   ├── routes/            # /api/auth, /api/vacancies
│   │   ├── services/          # HHService adapter
│   │   ├── app.ts             # Express app
│   │   └── server.ts          # process entrypoint
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── hh-api-links.txt           # Ссылки на документацию HeadHunter API
├── openapi.yml                # Локальная OpenAPI-спецификация HeadHunter API
└── README.md
```

## Интеграция с HeadHunter API

Проект использует официальный JSON API HeadHunter:

- базовый URL: `https://api.hh.ru/`;
- поиск вакансий: `GET /vacancies`;
- детальная вакансия: `GET /vacancies/{vacancy_id}`;
- похожие вакансии: `GET /vacancies/{vacancy_id}/similar_vacancies`;
- рекомендации: `GET /vacancies/recommended`;
- справочники: `GET /dictionaries`, `GET /areas`, `GET /professional_roles`, `GET /industries`;
- OAuth2 для методов, требующих авторизации.

По документации hh.ru каждый запрос должен содержать `User-Agent` или `HH-User-Agent` с названием приложения и контактной почтой разработчика. Backend задаёт оба заголовка в `HHService`.

Основные источники:

- [HeadHunter API Redoc](https://api.hh.ru/openapi/redoc)
- [Поиск вакансий: GET /vacancies](https://api.hh.ru/openapi/redoc#tag/Poisk-vakansij/operation/get-vacancies)
- [Справочники](https://api.hh.ru/openapi/redoc#tag/Spravochniki)
- [Авторизация пользователя](https://api.hh.ru/openapi/redoc#section/Avtorizaciya/Avtorizaciya-polzovatelya)
- [Репозиторий hhru/api](https://github.com/hhru/api)
- [Портал dev.hh.ru](https://dev.hh.ru/)

### Режимы работы с hh.ru

Текущая реализация поддерживает практический anonymous-first сценарий:

- если `HH_CLIENT_ID` и `HH_CLIENT_SECRET` не заданы, backend делает анонимные запросы к публичным методам hh.ru;
- если credentials заданы, `HHService` пытается получить application access token через `client_credentials` и использовать его в запросах;
- поля `hhAccessToken`, `hhRefreshToken`, `hhTokenExpiresAt` в модели пользователя и endpoint `POST /api/auth/sync-resume` подготовлены под пользовательский OAuth, но полноценный OAuth callback/link-account flow в текущем коде не реализован.

Перед production-запуском OAuth-часть нужно сверить с актуальной спецификацией. В OpenAPI hh.ru token endpoint указан как `https://api.hh.ru/token`.

## Backend API

Базовый URL локально: `http://localhost:5000`.

### Auth

| Method | Path                            | Auth                  | Назначение                             |
|--------|---------------------------------|-----------------------|----------------------------------------|
| `POST` | `/api/auth/register`            | public                | Регистрация пользователя               |
| `POST` | `/api/auth/login`               | public                | Вход и получение JWT                   |
| `GET`  | `/api/auth/profile`             | Bearer JWT            | Профиль текущего пользователя          |
| `POST` | `/api/auth/saved-vacancies/:id` | Bearer JWT            | Добавить/убрать вакансию из избранного |
| `PUT`  | `/api/auth/interests`           | Bearer JWT            | Обновить поисковые интересы            |
| `PUT`  | `/api/auth/resume`              | Bearer JWT            | Обновить локальное резюме              |
| `POST` | `/api/auth/sync-resume`         | Bearer JWT + hh token | Синхронизировать резюме из hh.ru       |

### Vacancies

| Method | Path                             | Auth       | Назначение                                        |
|--------|----------------------------------|------------|---------------------------------------------------|
| `GET`  | `/api/vacancies`                 | public     | Поиск вакансий, проксируется в hh.ru `/vacancies` |
| `GET`  | `/api/vacancies/dictionaries`    | public     | Справочники для фильтров                          |
| `GET`  | `/api/vacancies/recommended`     | Bearer JWT | Рекомендации для пользователя                     |
| `GET`  | `/api/vacancies/my-applications` | Bearer JWT | Список локальных откликов                         |
| `GET`  | `/api/vacancies/history`         | Bearer JWT | История просмотров/откликов                       |
| `GET`  | `/api/vacancies/:id`             | public     | Детали вакансии                                   |
| `GET`  | `/api/vacancies/:id/similar`     | public     | Похожие вакансии                                  |
| `POST` | `/api/vacancies/:id/apply`       | Bearer JWT | Создать локальный отклик                          |
| `POST` | `/api/vacancies/:id/view`        | Bearer JWT | Записать просмотр вакансии                        |

### Health check

```http
GET /health
```

Ответ:

```json
{
  "status": "ok",
  "uptime": 123.45,
  "timestamp": "2026-05-24T00:00:00.000Z"
}
```

## Модель данных

### User

Хранит локального пользователя:

- `email`, `password`, `name`;
- `savedVacancies: string[]` - ID вакансий hh.ru;
- `searchInterests: string[]`;
- `resume` - локальный профиль для рекомендаций;
- `hhAccessToken`, `hhRefreshToken`, `hhTokenExpiresAt` - задел под OAuth-интеграцию hh.ru.

Пароль хешируется в `pre('save')` hook через bcrypt. Поля пароля и hh-токенов исключены из выборок по умолчанию через `select: false`.

### Application

Локальный отклик пользователя:

- ссылка на `user`;
- `vacancyId`, `vacancyName`, `employerName`;
- `status`: `sent | viewed | rejected | invitation`;
- `coverLetter`;
- `appliedAt`.

Есть уникальный индекс `{ user: 1, vacancyId: 1 }`, чтобы один пользователь не мог откликнуться на одну вакансию дважды.

### Interaction

История взаимодействий:

- ссылка на `user`;
- `vacancyId`;
- `type`: `view | favorite | application`;
- `vacancyName`, `employerName`;
- `timestamp`.

Индекс `{ user: 1, timestamp: -1 }` оптимизирует выдачу истории.

## Frontend flow

### Поиск

1. `Home.tsx` хранит поисковую строку и фильтры.
2. `useDebounce` задерживает текстовый запрос на 600 мс.
3. `useInfiniteQuery` отправляет `GET /api/vacancies`.
4. Backend проксирует параметры в hh.ru API.
5. `useInView` догружает следующую страницу при прокрутке.

Если `text` пустой, backend возвращает пустой список без запроса к hh.ru. Это снижает лишний трафик и предотвращает неявные массовые выдачи.

### Фильтры

1. `AdvancedFilters.tsx` запрашивает `/api/vacancies/dictionaries`.
2. Backend параллельно получает справочники hh.ru.
3. Если часть справочников недоступна, frontend использует fallback из `utils/fallbacks.ts`.
4. Значения фильтров превращаются в query params для `/api/vacancies`.

### Auth

1. `Login.tsx` и `Register.tsx` вызывают `/api/auth/login` и `/api/auth/register`.
2. Backend валидирует входные данные через Zod.
3. JWT возвращается клиенту.
4. `AuthContext` сохраняет `user` и `token` в `localStorage`.
5. Axios interceptor добавляет `Authorization: Bearer <token>` ко всем дальнейшим запросам.

### Детали вакансии и отклик

1. `VacancyDetails.tsx` загружает `/api/vacancies/:id`.
2. Для авторизованного пользователя отправляет `/api/vacancies/:id/view`.
3. Параллельно загружает похожие вакансии и текущие отклики.
4. `POST /api/vacancies/:id/apply` создаёт локальный отклик и запись interaction.

Важно: текущий отклик сохраняется в локальной MongoDB. Он не отправляет реальный отклик работодателю на hh.ru.

### Рекомендации

1. `Profile.tsx` вызывает `/api/vacancies/recommended`.
2. Backend пытается использовать hh.ru recommendations при наличии user token.
3. Без user token строится fallback-запрос к `/vacancies` по данным локального резюме:
   - желаемая должность;
   - навыки;
   - опыт;
   - регион;
   - зарплата.
4. Если резюме пустое, используется `searchInterests`, затем дефолтный запрос `разработчик`.

## Переменные окружения

Файл с локальными секретами находится в `server/.env`. Не публикуйте его содержимое и не коммитьте реальные секреты.

Для публичного репозитория используйте `server/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hh-ru
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=development
HH_CLIENT_ID=your_hh_client_id
HH_CLIENT_SECRET=your_hh_client_secret
HH_USER_AGENT=HH-RU-App/1.0.0 (contact@example.com)
# HH_API_MODE: anonymous | oauth
HH_API_MODE=anonymous
```

| Variable           | Required                 | Назначение                                                                      |
|--------------------|--------------------------|---------------------------------------------------------------------------------|
| `PORT`             | no                       | Порт Express API. По умолчанию `5000`.                                          |
| `MONGODB_URI`      | yes                      | MongoDB connection string.                                                      |
| `JWT_SECRET`       | yes                      | Секрет подписи JWT. В production должен быть длинным случайным значением.       |
| `NODE_ENV`         | no                       | `development` или `production`; влияет на детализацию ошибок.                   |
| `HH_CLIENT_ID`     | для non-anonymous режима | Client ID приложения hh.ru для OAuth/application token.                         |
| `HH_CLIENT_SECRET` | для non-anonymous режима | Client Secret приложения hh.ru.                                                 |
| `HH_USER_AGENT`    | yes для hh.ru            | Идентификатор приложения и контакт разработчика для HeadHunter API.             |
| `HH_API_MODE`      | no                       | Документируемый режим `anonymous \| oauth`; сейчас напрямую в коде не ветвится. |

### Важные замечания по env

- Для anonymous-режима достаточно `HH_USER_AGENT`: поиск вакансий и публичные справочники будут работать без OAuth credentials.
- Для реальной интеграции с hh.ru не в anonymous-режиме нужно получить `HH_CLIENT_ID` и `HH_CLIENT_SECRET` после регистрации приложения в кабинете разработчика.
- В текущем коде `JWT_SECRET` имеет fallback `'secret'`. Для production это небезопасно: обязательно задайте реальный `JWT_SECRET`.
- `client/src/services/api.ts` сейчас использует hardcoded API URL `http://localhost:5000/api`.
- `server/src/app.ts` сейчас разрешает CORS только для `http://localhost:5173`.

### Получение HH_CLIENT_ID и HH_CLIENT_SECRET

Credentials выдаются не автоматически. Нужно зарегистрировать приложение в кабинете разработчика hh.ru:

```text
https://dev.hh.ru/admin
```

Регистрация проходит через заявку на приложение. В заявке hh.ru просит подробно описать приложение и его возможности. Чем точнее заполнены поля, тем выше шанс положительного решения.

Что потребуется указать:

- название приложения;
- `Redirect URI` - адрес, на который hh.ru перенаправит пользователя после разрешения или запрета доступа, например `https://example.com/oauth/callback` или deep link вида `myapp://auth`;
- контактное лицо: фамилия, имя, отчество;
- кто будет пользоваться приложением: сотрудники одного работодателя или сотрудники нескольких работодателей;
- описание приложения;
- информация о создателе приложения;
- кто будет использовать приложение;
- какие задачи должно решать приложение;
- функциональные возможности приложения;
- используемые методы API.

Если финальный `Redirect URI` пока не определён, можно указать ориентировочный адрес: после утверждения заявки его можно отредактировать.

Рассмотрение обычно занимает несколько рабочих дней, но в редких случаях может длиться до 15 рабочих дней. Это важно учитывать в плане запуска: без утверждённого приложения и выданных `HH_CLIENT_ID`/`HH_CLIENT_SECRET` доступны только anonymous-сценарии, а OAuth-зависимые функции работать не будут.

Отдельное ограничение платформы: поддержка API для соискателей прекращена 15 декабря 2025 года. Поэтому новые production-сценарии следует проектировать вокруг доступных работодателю API-методов и актуальных прав приложения.

## Локальный запуск

### 1. Предварительные требования

- Node.js 20+
- npm
- MongoDB 6+ или 7+
- Доступ в интернет к `https://api.hh.ru`

Проверка:

```bash
node --version
npm --version
mongod --version
```

### 2. Запуск MongoDB

Если MongoDB установлена локально:

```bash
mongod --dbpath /path/to/data/db
```

Или через Docker:

```bash
docker run --name hh-ru-mongo -p 27017:27017 -d mongo:7
```

### 3. Настройка backend

```bash
cd server
npm install
cp .env.example .env
```

Отредактируйте `server/.env`:

- задайте `MONGODB_URI`;
- задайте сильный `JWT_SECRET`;
- задайте корректный `HH_USER_AGENT`, например `MyHHClone/1.0 (dev@example.com)`;
- для anonymous-режима можно оставить `HH_CLIENT_ID` и `HH_CLIENT_SECRET` placeholder-значениями.

Запуск backend:

```bash
npm run dev
```

Backend должен быть доступен на:

```text
http://localhost:5000
```

Health check:

```bash
curl http://localhost:5000/health
```

### 4. Настройка frontend

Во втором терминале:

```bash
cd client
npm install
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Frontend должен быть доступен на:

```text
http://localhost:5173
```

Почему важен именно `5173`: backend CORS сейчас жёстко настроен на `http://localhost:5173`. Если Vite автоматически переключится на `5174`, браузерные запросы к API могут быть заблокированы CORS.

## Production build

### Backend

```bash
cd server
npm ci
npm run build
NODE_ENV=production npm start
```

Сборка компилирует TypeScript в `server/dist`, entrypoint: `dist/server.js`.

### Frontend

```bash
cd client
npm ci
npm run build
```

Результат сборки: `client/dist`.

Для локальной проверки production bundle:

```bash
npm run preview -- --host 127.0.0.1 --port 4173
```

### Рекомендуемый production flow

1. Поднять MongoDB как managed service или отдельный сервис.
2. Задать production `server/.env` через secrets manager/CI/CD, не через committed файл.
3. Собрать backend: `npm run build`.
4. Запустить backend через process manager:
   - PM2;
   - systemd;
   - Docker/Kubernetes;
   - PaaS runtime.
5. Собрать frontend: `npm run build`.
6. Раздавать `client/dist` через Nginx/CDN/static hosting.
7. Настроить reverse proxy:
   - `/api/*` -> Express backend;
   - `/health` -> Express backend;
   - SPA fallback -> `client/dist/index.html`.
8. Обновить CORS origin на production-домен.
9. Вынести API base URL из frontend-кода в env-переменную Vite, например `VITE_API_BASE_URL`.

Пример Nginx-концепции:

```nginx
server {
  server_name example.com;

  root /var/www/hh-ru/client/dist;
  index index.html;

  location /api/ {
    proxy_pass http://127.0.0.1:5000/api/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  location /health {
    proxy_pass http://127.0.0.1:5000/health;
  }

  location / {
    try_files $uri /index.html;
  }
}
```

## Проверка качества

### Backend

```bash
cd server
npm run build
```

`server/package.json` содержит script `test`, но тестовая инфраструктура/тесты в репозитории сейчас не настроены.

### Frontend

```bash
cd client
npm run build
npm run lint
```

На текущем состоянии проекта `npm run lint` может падать на существующих проблемах:

- неиспользуемый `_setLoading` в `AuthContext.tsx`;
- правило Fast Refresh для файла с `AuthContext`;
- `any` в обработчиках ошибок `Login.tsx` и `Register.tsx`.

Эти проблемы не блокируют production build, но их стоит закрыть перед публичным релизом.

## Безопасность

Текущие меры:

- `helmet()` на backend;
- CORS с явным origin;
- JWT для приватных API;
- bcrypt-хеширование паролей;
- `select: false` для password и hh-токенов;
- Zod-валидация для регистрации и входа;
- Mongoose-схемы и индексы;
- централизованный error middleware.

Что нужно усилить перед production:

- убрать fallback `JWT_SECRET || 'secret'`;
- добавить валидацию всех env-переменных при старте;
- добавить rate limiting для auth и публичных endpoints;
- заменить `console.error` на структурированный logger без sensitive data;
- типизировать `Request` вместо `any`;
- расширить Zod-валидацию для resume/interests/apply/view;
- добавить refresh-token/session strategy или более короткий JWT TTL;
- хранить frontend JWT не в `localStorage`, если модель угроз включает XSS;
- настроить CSP с учётом внешних логотипов работодателей;
- реализовать graceful shutdown MongoDB/HTTP server;
- добавить интеграционные тесты на auth, вакансии, избранное, отклики.

## Текущие ограничения

- Реальный отклик на hh.ru не выполняется; отклик сохраняется только локально в MongoDB.
- Пользовательский OAuth flow с hh.ru не завершён: нет callback route и UI для привязки аккаунта.
- `HH_API_MODE` задокументирован в env, но текущий код не использует его как явный switch.
- API URL frontend и CORS origin backend захардкожены под локальную разработку.
- Поиск с пустым текстом возвращает пустой список.
- Локальный фильтр `exclude_words` применяется только к текущей странице результатов, а не ко всей выдаче hh.ru.
- Вакансии в избранном загружаются по одной через `GET /api/vacancies/:id`; bulk endpoint отсутствует.
- В описании вакансий используется HTML из hh.ru через `dangerouslySetInnerHTML`; источник доверенный относительно проекта, но перед production стоит добавить sanitization/CSP.

## Полезные команды

```bash
# Backend dev
cd server && npm run dev

# Backend build
cd server && npm run build

# Frontend dev на CORS-совместимом порту
cd client && npm run dev -- --host 127.0.0.1 --port 5173 --strictPort

# Frontend build
cd client && npm run build

# Frontend lint
cd client && npm run lint
```

## Roadmap

- Полный OAuth2 authorization code + PKCE flow для hh.ru.
- Реальный apply flow через hh.ru API, если выбранная модель доступа и права API это позволяют.
- Env-driven frontend API base URL.
- Configurable CORS whitelist.
- Rate limiting и request logging.
- OpenAPI-документация собственного backend API.
- Unit/integration tests.
- Dockerfile и docker-compose для полного локального стенда.
- CI pipeline: install, lint, typecheck, build.
