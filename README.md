# ApplyTrack

A personal MERN job application tracker for students juggling internship deadlines. Record each company and role, update the hiring stage, and use **Due only** to find follow-ups that need attention today.

![Dashboard with six fictional applications](docs/dashboard-v3.png)

## Quick start

Install Node.js 24 with npm. Open the folder containing package.json in VS Code. Run these commands in a terminal.

```sh
npm ci
npm run build
npm run demo
```

Open http://127.0.0.1:3000. The demo uses fictional data in memory. Stop it with Ctrl+C. Demo changes disappear on restart.

## Run with MongoDB

Start a local MongoDB server on port 27017. The default database is applytrack. Alternatively, copy .env.example to .env and set MONGODB_URI to a MongoDB Atlas connection string with a database name and authorized network access. Keep credentials out of Git and screenshots.

After installation and build, run `npm start`. Open the same URL. The database starts empty. Add an application, reload, edit its status and check that the record persists after restarting the server. After source edits, stop the server and run `npm run dev` to rebuild and start with MongoDB.

## How it works

- React (client/main.jsx) requests all applications on load. Search matches company or role, ignoring case. Filters combine with each other. Dashboard counts cover the entire collection.
- Editor.jsx gathers form data. Both the form and Express call client/shared.js to check required fields, length limits, valid stages and calendar dates.
- Express 5 (server/app.js) serves the Vite build and the JSON API from the same origin. It accepts only the expected fields.
- Mongoose (server/store.js) maps each application to a MongoDB document. server/start.js selects the store. A database connection failure stops startup.
- Next action is a calendar date, stored as YYYY-MM-DD to avoid timezone shifts. Applied, Shortlisted and Interview records are due when their date is today or earlier. Selected and Rejected are closed. Notes are visible through Edit.

| Method | Path | Success |
|---|---|---|
| GET | /api/applications | 200 with items and demo flag |
| POST | /api/applications | 201 with created document |
| PUT | /api/applications/:id | 200 with updated document |
| DELETE | /api/applications/:id | 204 with no body |

Send all five fields for POST and PUT. Use empty strings for optional values.

```json
{"company":"Example Labs","role":"Java Intern","status":"Applied","nextDate":"","notes":""}
```

Errors include 400 for invalid input or malformed IDs, 404 for missing records, 413 for oversized bodies and 500 for unexpected server failures.

## Testing

Run `npm test` for validation, due dates and the in-memory HTTP workflow. To include MongoDB, run in Windows PowerShell with a local test server.

```powershell
$env:TEST_MONGODB_URI="mongodb://127.0.0.1:27017"
npm test
```

The integration test creates and drops a unique applytrack_test database. Use a development account with those permissions.

Manual checks include adding a record, searching by role, combining filters, clearing empty results, changing a stage, cancelling a deletion, confirming a deletion and refreshing. Check narrow screens as well.

## Limitations

Single-user local app with no login or access control. Keep the server on loopback. The frontend loads the full collection and has no pagination. The due list provides in-app reminders only. Concurrent edits use the last saved version.

## AI development experience

ChatGPT/Codex assisted with the initial implementation, tests and documentation. Code0 activities are pending. Replace the rows below with your actual experience before submission.

| Code0 activity | How it helped | Independent verification | Final outcome |
|---|---|---|---|
| 1 | Pending | Pending | Pending |
| 2 | Pending | Pending | Pending |
| 3 | Pending | Pending | Pending |
