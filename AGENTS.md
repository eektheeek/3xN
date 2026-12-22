# AGENTS.md — 3xN

Перед каждой задачей прочитай этот файл и, если он есть, [`.codex/personal.md`](.codex/personal.md). Применяй оба набора правил.

Compact map for AI agents. Read this first; dig into code only for the task at hand.
Do **not** load all of `VISION.md` unless the task is product/vision related.

## Product

**3xN** — mobile training diary (PWA).

Preferred gym flow: pick a **cycle** → current **step** (session template) → log sets → finish → advance cycle cursor.

| Layer | Meaning |
|-------|---------|
| Exercise | Catalog item; kind `reps` \| `hold` + optional target / tabata protocol |
| Workout plan | Saved session template (ordered exercises) |
| Cycle | Named ordered steps of plans + cursor; home shows current step |
| Workout session | One performed visit (facts: sets, duration) |
| Interval protocol | Reusable tabata-like work/rest attached per exercise |

Product detail / backlog: [`VISION.md`](VISION.md).

## Stack

| Path | Role |
|------|------|
| [`diary-api/`](diary-api/) | Go + SQLite HTTP API (`:8080`) |
| [`diary-web/`](diary-web/) | Preact PWA + Vite (`:5173`), IndexedDB offline sync |

Email + password auth (`Bearer` session). Same-origin API via Vite proxy (`/v1`, `/healthz` → `127.0.0.1:8080`). Prefer empty `VITE_API_URL`.
All catalog/session rows are scoped by `user_id`. Offline IndexedDB is per user (`diary-offline-<userId>`).

## Layout (where to look)

### API (`diary-api/`)

- `cmd/server` — entry
- `internal/handlers` — HTTP (`router.go` = route list)
- `internal/repository` — SQLite
- `internal/models` — domain structs
- `migrations/` — SQL schema
- `data/diary.db` — local DB (do not commit secrets; backups under `data/backups/`)

### Web (`diary-web/`)

- `src/pages/` — screens (Router in `app.tsx`)
- `src/components/` — UI pieces (`BottomTabBar`, timers, banners)
- `src/api/client.ts` — fetch wrapper (+ ngrok skip header, Bearer token)
- `src/auth/session.ts` — localStorage token + user
- `src/sync/` — offline: IndexedDB, local workout, SyncWorker, catalog cache
- `src/types.ts` — shared TS types
- `public/` — manifest, icons, `tunnel-unlock.html`
- Dev footer: `DevLinksBar` (sync debug / tunnel / force update)

## Offline / sync (critical)

- Session id is always **client UUID** (`src/utils/id.ts`).
- Local-first workout → IndexedDB `workout_sessions` + ordered `sync_ops`.
- SyncWorker replays `start` → `saveExercise` → `finish` when online.
- `POST /v1/workout-sessions/start` requires `id`, idempotent.
- Catalog: **cache-first** (`sync/catalog.ts`), refresh in background.
- PWA: `vite-plugin-pwa`; phone updates need rebuild + SW refresh.

## Run locally

```bash
# API
cd diary-api && DIARY_BOOTSTRAP_PASSWORD='your-password' go run ./cmd/server

# Web (day-to-day HMR)
cd diary-web && npm run dev

# Web for iPhone / offline PWA (rebuilds each run)
cd diary-web && npm run start:pwa
# then: ngrok http 5173  → open https://….ngrok… on phone
```

Tests: `diary-web` → `npm test` (Vitest); API → Go tests under `internal/repository`.

### iPhone / ngrok notes

- Free ngrok may show **Visit Site**; unlock via footer «Подтвердить туннель» → `/tunnel-unlock.html` (PWA cookie jar).
- Stale UI: footer «Обновить приложение» or clear Safari site data for the ngrok host.
- Prefer `start:pwa` over `dev` for Home Screen icon testing.

## Agent conventions

- Communicate with the user in **Russian**; code comments / commits in **English**.
- Follow existing patterns (handlers ↔ repository; pages ↔ `api` + `sync`). Strict TypeScript; avoid `any`.
- Auth: `POST /v1/auth/register|login` public; everything else under `/v1` needs `Authorization: Bearer`.
- Do not invent magic-link/OAuth unless asked. Do not put passwords in git.
- After API contract changes, provide a short Frontend Integration Card (method, path, types, sample `curl`).
- Do **not** commit unless the user asks. Do not invent calendars or math-engine HTTP.
- Prefer small diffs; no drive-by refactors or unsolicited markdown dumps.

## Порядок работы

1. Перед проектированием новой функции или изменением поведения используй `superpowers:brainstorming`. Изучи текущий сценарий, задавай по одному вопросу, предложи варианты с рекомендацией и согласуй решение.
2. Запиши согласованное решение в `docs/plans/YYYY-MM-DD-<topic>-design.md`. Для каждого плана с правками используй `superpowers:writing-plans`. Сохрани план в `docs/plans/YYYY-MM-DD-<topic>.md`.
3. Первым шагом плана укажи обновление `origin/main` и создание от него отдельной ветки с точным именем `feature/<topic>`. Укажи границы задачи, файлы, шаги с чекбоксами, команды проверки и ожидаемые результаты.
4. Сверь план с запросом, дай ссылку и дождись явного разрешения на реализацию. Согласование решения разрешает подготовить план. При пошаговой работе останавливайся после каждого согласованного шага.

## Git и проверки

- Создавай ветку при начале реализации. Сохраняй незавершённые изменения пользователя отдельно от новой задачи.
- Подготовь описание PR в `main` с изменениями и проверками. Заголовок PR пиши на английском. Коммит, публикация ветки и открытие PR требуют разрешения пользователя. Мерж и деплой — только по отдельной просьбе.
- Для изменений API запускай `cd diary-api && go test ./...`, для веб-приложения — `cd diary-web && npm test && npm run build`.
- При изменении тренировки проверь на мобильном экране старт из цикла, запись подходов и завершение. Повтори офлайн, восстанови сеть и проверь отсутствие дублей и однократное продвижение цикла. При изменениях авторизации или хранения проверь изоляцию данных пользователей.
- При изменении структуры, окружения или интеграций обновляй эту карту. Подробности оставляй в планах.

## Docs

| File | Use when |
|------|----------|
| [`README.md`](README.md) | Quick start |
| [`diary-api/README.md`](diary-api/README.md) | API endpoints / curl |
| [`diary-web/README.md`](diary-web/README.md) | PWA / ngrok |
| [`VISION.md`](VISION.md) | Product decisions & backlog |
