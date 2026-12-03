# TaskLite

A small task manager: Express API, static HTML/JS client, and a JSON file for storage.

## Run

```
npm install
npm start
```

Open http://localhost:3001 (set `PORT` to change it).

## Test

```
npm test
```

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create a task from `{ "title": "..." }` (400 if blank) |
| PUT | `/api/tasks/:id/complete` | Mark a task complete (404 if unknown) |
| DELETE | `/api/tasks/:id` | Delete a task (404 if unknown) |

## Storage

Tasks live in `tasks.json` next to the server. This replaces `better-sqlite3`, which needs a native build that fails on some Windows setups. Writes go to a temp file and are renamed into place so a crash can't leave a half-written file.
