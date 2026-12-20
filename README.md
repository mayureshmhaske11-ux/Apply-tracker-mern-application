# ApplyTrack

A MERN job application tracker for students managing several internship applications at once. Keep the role, hiring stage, next action and interview notes together. Select **Due only** to see which open applications need attention today or are overdue.

![ApplyTrack dashboard](docs/dashboard-v3.png)

## Try the demo

Use Node.js 24 and npm. From the directory containing `package.json`, run the following commands.

```sh
npm ci
npm run build
npm run demo
```

Open [ApplyTrack](http://127.0.0.1:3000). The demo uses fictional records in memory and resets when you restart the server. Press **Ctrl+C** to stop it before switching to MongoDB. In Windows PowerShell, use `npm.cmd` in place of `npm` if script execution is restricted.

## Track an application

1. Select **Add application**, enter a company and role, and choose a stage. Add a follow-up date and notes if needed.
2. Search for a company or role. Combine the search with a stage filter or **Due only**. Dashboard totals still cover all applications.
3. Sort results by recent updates, company name or next action date. Date sorting keeps undated applications at the end.
4. Use **Edit** to update the stage or review notes. Applied, Shortlisted and Interview are open stages. Selected and Rejected close the application and remove it from the due list.
5. Use **Delete** to remove a record after confirmation.

## Run with persistent storage

After installing dependencies and building the frontend, start a local MongoDB service on port 27017. The default connection is `mongodb://127.0.0.1:27017/applytrack`.

For MongoDB Atlas, copy `.env.example` to `.env`, set `MONGODB_URI` to your connection string with a database name, and allow your development machine's IP address. Keep credentials out of Git and screenshots.

```sh
npm start
```

Open [the local dashboard](http://127.0.0.1:3000). A new database starts empty. Add a record, restart the server and check that the record remains. After frontend edits, stop the server and run `npm run dev` to rebuild and start with MongoDB.

## Architecture

| Component | Responsibility |
| --- | --- |
| React, CSS and Vite | `client/main.jsx` renders the dashboard and uses Fetch for API calls. `client/Editor.jsx` handles form input. |
| Shared JavaScript | `client/shared.js` defines validation and follow-up rules. Calendar dates use YYYY-MM-DD to avoid timezone shifts. |
| Node.js and Express 5 | `server/app.js` serves the built frontend and REST API from the same origin. The server validates input independently of the browser. |
| MongoDB and Mongoose | `server/start.js` connects to MongoDB or selects demo mode. `server/store.js` implements storage operations. |

When a user saves a form, React sends a POST for a new application or a PUT for an existing ID. Express validates the request and calls the store. React updates the list with the saved record returned by the API.

## REST API

| Method | Endpoint | Successful response |
| --- | --- | --- |
| GET | `/api/applications` | 200 with the items and demo flag |
| POST | `/api/applications` | 201 with the created application |
| PUT | `/api/applications/:id` | 200 with the updated application |
| DELETE | `/api/applications/:id` | 204 with no response body |

Send all five fields for POST and PUT. Use empty strings for optional values.

```json
{
  "company": "Example Labs",
  "role": "Java Intern",
  "status": "Applied",
  "nextDate": "",
  "notes": "Follow up with the recruiter"
}
```

The API returns 400 for invalid input or malformed IDs, 404 for missing records, 413 for oversized requests and 500 for unexpected server errors.

## Testing

**Latest local verification** — 6 passed, 0 failed, 0 skipped. The Vite production build also succeeded.

Run `npm test` for the standard suite. The MongoDB test is skipped unless `TEST_MONGODB_URI` is set. To reproduce the full run on Windows PowerShell with a local development database, use the following commands.

```powershell
$env:TEST_MONGODB_URI = "mongodb://127.0.0.1:27017"
npm.cmd test
```

The MongoDB test creates and drops a uniquely named test database. Use a development account with those permissions.

| Test area | Passed | Coverage |
| --- | ---: | --- |
| Sorting | 2 | Ties, undated records, original recency order, filtered lists and empty results |
| Validation and follow-ups | 2 | Required fields, dates, allowed stages, due today and closed applications |
| HTTP workflows | 2 | Create, update, list and delete through the demo store and MongoDB |

## AI-assisted development

ChatGPT and Codex assisted with the initial implementation, tests and documentation. I used the Code0 VS Code extension for three activities.

| Code0 activity | How it helped | My verification | Outcome |
| --- | --- | --- | --- |
| Understanding the application | Code0 explained the React, Express and MongoDB data flow. | I ran the app locally with MongoDB and checked the HTTP workflow test result. | I could trace a save from the editor through the API to the database. |
| Adding sorting | Code0 helped implement sorting alongside search and filters. | I ran the production build and checked the sorting tests for ties, undated records and filtered results. | The build succeeded and both sorting tests passed. |
| Testing sorting edge cases | Code0 helped cover empty lists and preservation of the original order. | I ran the suite separately in PowerShell. The first run skipped MongoDB, so I set the test URI and reran it. | All six tests passed, including the MongoDB workflow. |

## Known limitations

- Designed for one local user. There is no login or access control. Keep the server on loopback.
- The browser loads all records at once. Large collections would benefit from pagination.
- Follow-ups appear in the dashboard only. There are no email notifications.
- Concurrent edits use the last saved version.

## Author

[Mayuresh Balasaheb Mhaske](https://github.com/mayureshmhaske11-ux)
