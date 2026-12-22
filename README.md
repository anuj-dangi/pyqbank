# PYQBank

PYQBank helps students find previous years’ question papers by subject, course code, professor or exam year. A single search brings together the available Minor and Major PDFs for each course, batch, semester, professor and year. Students can see which exams are available and download the ones they need without signing in.

## Features

| Who | What they can do |
| --- | --- |
| Students | Combine search terms, filter by exam, sort by year, and open or download individual PDFs. |
| Contributors | Sign in and upload papers for their assigned department, programme and study year. |
| Admins | Create and revoke contributor accounts, upload papers for any batch and delete incorrect papers. |

The archive starts with up to ten groups. **Show more results** reveals the next ten without splitting a course’s exams across pages.

## Short demo

Try the read-only preview with 12 fictional papers. You only need Node.js 22.13 or later and npm. Run these commands from the project root.

```sh
npm --prefix frontend ci
npm --prefix frontend run build
```

Open `frontend/public/index.html` directly in your browser. Enter **CS201** and press **Enter**. You should see five Data Structures papers in two groups. The links below open the same sample files.

| Exam year | Professor | Available papers |
| --- | --- | --- |
| 2025 | A. Sharma | [Minor 1](frontend/public/samples/CS201-2025-1.pdf) · [Minor 2](frontend/public/samples/CS201-2025-2.pdf) · [Minor 3](frontend/public/samples/CS201-2025-3.pdf) · [Major](frontend/public/samples/CS201-2025-4.pdf) |
| 2022 | R. Kumar | [Major](frontend/public/samples/CS201-2022-4.pdf) |

1. Set **Exam** to **Major** and **Sort by** to **Oldest first**. R. Kumar’s 2022 paper should appear first.
2. Search for `CS201 Sharma`. A new search resets both controls, so all four of Sharma’s papers should appear together.
3. Select an exam name to open its PDF or the arrow beside it to download. Select **Clear** to return to the search page.

## Technologies and architecture

| Layer | Technologies | Responsibility |
| --- | --- | --- |
| [Frontend](frontend/src/) | React 19, JavaScript, CSS, Lucide React, esbuild | Render the search page and staff forms. Search, group, filter and sort paper metadata in the browser. |
| [API](backend/src/app.js) | Node.js, Express 5 | Serve the React build, handle uploads and downloads, and enforce [staff permissions](backend/src/accounts.js). |
| [Data](backend/src/models.js) | MongoDB, Mongoose | Store contributor records, paper metadata and PDF bytes. Validate fields and enforce unique entries. |

In the full app, React requests the paper list from `GET /api/papers`. When a student opens or downloads a paper, the browser requests that file from `GET /api/papers/:id/pdf`. The offline preview reads [sample data](frontend/src/samples.json) and local PDFs instead. Sign-in and uploads require the server.

## Setup and installation

Use Node.js 22.13 or later, npm and MongoDB. You can use the included Docker Compose configuration, a local MongoDB installation or MongoDB Atlas.

### 1. Install dependencies and build the frontend

Run from the project root. Skip the first two commands if you already built the demo.

```sh
npm --prefix frontend ci
npm --prefix frontend run build
npm --prefix backend ci
```

### 2. Configure the backend

If `backend/.env` does not exist, create it from the example.

```sh
cp -n backend/.env.example backend/.env
```

Edit `backend/.env` and keep it out of Git.

| Variable | Value |
| --- | --- |
| `ADMIN_PASSWORD` | Required. Choose a private password of at least eight characters. |
| `ADMIN_USERNAME` | Defaults to `admin`. |
| `MONGO_URI` | Defaults to `mongodb://127.0.0.1:27017/pyqbank`. Set your connection string here if using a different database. |
| `PORT` | Defaults to `5000`. |

### 3. Start MongoDB

If you’re using the included [Compose configuration](backend/compose.yaml), start Docker and run the following command from the project root. Skip this step if your database is already running.

```sh
docker compose -f backend/compose.yaml up -d --wait
```

## Run the application

To load the demo papers into an empty archive, run `npm --prefix backend run seed` once. The seed script skips an archive that already contains papers.

```sh
npm --prefix backend start
```

Open [http://localhost:5000](http://localhost:5000) or use your configured port. Express serves both the frontend and the API. If you see `ECONNREFUSED 127.0.0.1:27017`, check that MongoDB is running and that `MONGO_URI` points to it.

Press **Ctrl+C** to stop Express. If you used Docker, run `docker compose -f backend/compose.yaml stop` to stop MongoDB. The Docker volume retains the archive.

### Add a contributor and publish a paper

1. Select **Admin** in the footer and sign in with the configured admin credentials.
2. Add a contributor for a batch such as Computer Science, B.Tech, Year II. Share the credentials privately and sign out.
3. Sign in through **Contributor**. Choose semester 3 or 4 for Year II, enter the course details, select the exam and upload a PDF up to 10 MB.
4. Return to search and look up the course code. Uploaded papers are public immediately. Use consistent course and professor names so related papers appear together.

Revoking a contributor leaves their papers in the archive. Admins can delete individual papers separately.

## Development and testing

Run these checks from the project root. Both work without a running MongoDB server.

| Command | Coverage |
| --- | --- |
| `node --test frontend/src/paperSearch.test.js` | Search terms, grouping, exam order, filters and pagination |
| `npm --prefix backend test` | Mongoose validation, semester rules and sample PDF checks |

For development, run `npm --prefix frontend run dev` and `npm --prefix backend run dev` in separate terminals. The frontend rebuilds on changes. Refresh the browser to see edits. The backend restarts automatically.

### Known limitations

- The browser loads all paper metadata, so the current design suits a small archive.
- Staff sessions expire after eight hours or when the server restarts.
- PDF validation checks size and basic file markers. Only give upload access to trusted contributors.
- The automated tests above do not exercise browser interactions, HTTP requests or live MongoDB writes.

## AI development experience with Code0

I used Code0 to build and test the archive around a concrete example. Searching for `CS201 minor 2` should find the matching course and show its other exams too. Selecting **Minor 2** in the exam filter should show only that exam. Using the same sample papers for both cases helped me explain the difference and check the implementation.

1. **Page design.** I asked Code0 to give the homepage the look of an old book and keep the search form in focus. The design uses a book motif, serif type and a paper-coloured background.
2. **Search logic.** I used Code0 to group papers by course, batch, semester, professor and exam year, keeping Minor 1 through Major in order.
3. **Results controls.** Code0 helped me add exam filtering and year sorting, then reset both controls whenever a student starts a new search.
4. **Testing.** I used Code0 to write regression tests for missing exams, duplicate papers and pagination, run the tests and build the React app.
