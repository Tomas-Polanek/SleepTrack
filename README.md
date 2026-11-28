<div align="center">

<img src="client/public/favicon.svg" alt="SleepTrack" width="112" />

# SleepTrack

**A web app for tracking your sleep.**
Log your nights, see them in a calendar and look at the statistics.

React · Vite · Tailwind CSS · Node.js · Express

</div>

## What it does

- **Sleep records:** create, view, edit and delete a record of one night.
- **Calendar:** all your records laid out by day.
- **Statistics:** an overview of your sleep over time.
- **Quality categories:** every record is rated with one of four categories (Výborný, Dobrý, Průměrný, Špatný).
- **Validation:** the server validates input with AJV.

## Tech

| Part | Used |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4 |
| Backend | Node.js, Express 4 |
| Validation | AJV |
| Storage | JSON files on the server's disk, one file per record |

Structure:
- `client/` the React app (pages, components, API client)
- `server/` the Express API with `controller/`, `abl/` (application logic) and `dao/` (file storage)

## Run it

Start each part in its own terminal. The server has to be running before the client.

**Server** (terminal 1, listens on `http://localhost:8888`):
```bash
cd server
npm install
npm run dev
```

**Client** (terminal 2):
```bash
cd client
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

## Author

Tomáš Polánek
