# PYQBank

A MERN archive for previous year question papers. Anyone can search and download PDFs. A class representative can upload for one department, programme and study year. Admins can add or revoke representatives, upload papers and delete incorrect entries.

## Run locally

Use Node.js 22.13+ and MongoDB. You can run MongoDB with Docker Compose, use an existing local installation or connect to MongoDB Atlas.

```sh
cd frontend
npm install
npm run build
cd ../backend
npm install
cp .env.example .env
```

Set `ADMIN_PASSWORD` in `backend/.env` to a private password of at least 8 characters. Change `MONGO_URI` if needed. Keep this file out of Git.

If you need a local MongoDB server, run this from `backend` with Docker running.

```sh
docker compose up -d --wait
```

This starts MongoDB on `127.0.0.1:27017` for local development. Run `docker compose stop` to stop it. Your data stays in a Docker volume. If you see `ECONNREFUSED 127.0.0.1:27017`, start the database again with the command above.

From `backend`, run the following commands. Skip the seed command for an empty archive.

```sh
npm run seed
npm start
```

Open [localhost:5000](http://localhost:5000). Express serves the React build and the API together. The seed command only adds fictional practice PDFs to an empty archive.

For a read-only preview after building, open `frontend/public/index.html` directly in a browser. It uses the sample papers. Search for `CS201` to compare two professors across exam years.

## Using the site

1. Sign in under **Admin** with the username from `.env` (default `admin`).
2. Add a contributor for a batch, for example Computer Science, B.Tech, Year II. Give the representative their credentials privately.
3. The representative signs in under **Contributor**. Year II has semesters 3 and 4. Each semester supports Minor 1, Minor 2, Minor 3 and Major.
4. Upload a PDF up to 10 MB. It becomes public immediately. Keep spelling consistent for department, programme, subject and professor so the filters group papers correctly.
5. Use **Browse papers** to search or filter. Click the subject to view the PDF. Use **Admin** to revoke access or delete a paper. Revoking a contributor keeps their papers.

## Development

- Run `npm run dev` inside `frontend` to rebuild JavaScript on changes. Refresh your browser after editing.
- Run `npm run dev` inside `backend` to restart Express on changes.
- Run `npm test` inside `backend` for model and sample checks. These work without MongoDB.

Files are stored in MongoDB. The browser loads the paper list and only requests a PDF when someone opens or downloads it. Sessions last up to eight hours and are cleared when the server restarts. This project assumes a small archive and trusted uploaders. The PDF checks cover size and basic format only.
