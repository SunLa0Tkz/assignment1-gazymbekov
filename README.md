# Assignment 1 — Contacts API in pure Node.js

| | |
|---|---|
| Full name | Rustem Gazymbekov |
| Group | SE-2535 |
| Last digit of student ID | 8 |
| Variant | 8 — Contacts, `/api/contacts`, filter by `group` |

A small REST-style JSON API built only with Node.js built-in modules (`http`, `fs/promises`, `path`, `url`, `crypto`). No Express, no runtime dependencies. Data is stored in `data/contacts.json`.

## Requirements

Node.js 22 or newer.

## Install and run

```bash
npm install      # there are no dependencies, this only checks package.json
npm start        # node src/server.js
npm run dev      # node --watch src/server.js, restarts on code changes
```

The server listens on `process.env.PORT`, or on `3000` if it is not set:

```bash
PORT=4000 npm start          # bash
$env:PORT=4000; npm start    # PowerShell
```

## Resource: Contact

| Field | Type | Rules |
|---|---|---|
| `name` | string | **required**, not empty |
| `email` | string | **required**, must contain `@` |
| `phone` | string | optional |
| `group` | string | optional, one of `family`, `friends`, `work` |
| `id` | string | set by the server, `crypto.randomUUID()` |
| `createdAt` | string | set by the server, ISO 8601 |
| `updatedAt` | string | set by the server, ISO 8601, refreshed on PUT and PATCH |

Values for `id`, `createdAt`, `updatedAt` sent by the client are ignored. Fields that are not listed above are not saved.

## Endpoints

| Method | Path | Action | Success | Errors | Example |
|---|---|---|---|---|---|
| GET | `/` | API info | 200 | — | `curl http://localhost:3000/` |
| GET | `/api/contacts` | List contacts, optional filter `?group=` (case-insensitive exact match) | 200 | — | `curl "http://localhost:3000/api/contacts?group=work"` |
| GET | `/api/contacts/:id` | Get one contact | 200 | 404 | `curl http://localhost:3000/api/contacts/b3f1c2a9-7e4d-4c1e-9a2f-5d8e6b7c0a11` |
| POST | `/api/contacts` | Create a contact | 201 + `Location` | 400 | `curl -i -X POST http://localhost:3000/api/contacts -H "Content-Type: application/json" -d '{"name":"Alibek Sultanov","email":"alibek@example.com","group":"work"}'` |
| PUT | `/api/contacts/:id` | Replace a contact (all required fields) | 200 | 400, 404 | `curl -X PUT http://localhost:3000/api/contacts/b3f1c2a9-7e4d-4c1e-9a2f-5d8e6b7c0a11 -H "Content-Type: application/json" -d '{"name":"Aruzhan Bekova","email":"aruzhan@example.com","group":"friends"}'` |
| PATCH | `/api/contacts/:id` | Update only the fields sent | 200 | 400, 404 | `curl -X PATCH http://localhost:3000/api/contacts/b3f1c2a9-7e4d-4c1e-9a2f-5d8e6b7c0a11 -H "Content-Type: application/json" -d '{"phone":"+7 700 000 0000"}'` |
| DELETE | `/api/contacts/:id` | Delete a contact | 204, empty body | 404 | `curl -i -X DELETE http://localhost:3000/api/contacts/b3f1c2a9-7e4d-4c1e-9a2f-5d8e6b7c0a11` |

Other cases:

- Unknown path → `404`.
- Known path with an unsupported method → `405` with an `Allow` header, for example `DELETE /api/contacts` → `Allow: GET, POST`.
- Unexpected server error → `500` with a generic message, no stack trace.

The curl examples use bash quoting. On Windows run them in Git Bash, or use the Postman collection.

## Response format

Every JSON response has the header `Content-Type: application/json; charset=utf-8`.

```json
{ "data": { "id": "...", "name": "...", "email": "..." } }
```

```json
{ "count": 2, "data": [ { "...": "..." }, { "...": "..." } ] }
```

```json
{
  "error": {
    "status": 400,
    "message": "Validation failed",
    "details": ["name is required", "email must contain \"@\""]
  }
}
```

`details` appears only for validation errors.

## Logging

Every request is logged when the response is finished:

```
[2026-12-16T10:15:30.000Z] POST /api/contacts 201 - 12ms
```

## Project structure

```
assignment1-gazymbekov/
├── src/
│   ├── server.js     # creates the server, request logger, top-level error handling
│   ├── router.js     # parses the URL, matches method + path to a handler, 404 / 405
│   ├── handlers.js   # one function per endpoint
│   ├── storage.js    # readAll() / writeAll() with fs/promises
│   ├── validate.js   # validation rules for variant 8 (Contacts)
│   ├── utils.js      # sendJson(), sendError(), parseBody(), HttpError
│   └── config.js     # port, resource name, filter field, student info
├── data/
│   └── contacts.json
├── postman/
│   └── assignment1.postman_collection.json
├── package.json
├── .gitignore
└── README.md
```

## Postman

Import `postman/assignment1.postman_collection.json` (Collection v2.1). It contains one request for each of the 7 endpoints and 4 error cases: invalid JSON, validation error, record not found (404) and unsupported method (405). The collection variable `baseUrl` is `http://localhost:3000`; `Create contact` saves the new id into `contactId`, which the next requests use.

## AI usage statement

Claude was used only for minor brainstorming and checking edge cases; the implementation, testing, and final structure of the project were done by me
