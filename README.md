# Furniture Room Viewer

A React and Three.js furniture browsing demo with a 3D room view and an Express/MySQL authentication API.

## Run the showroom

Copy `.env.example` to `.env`. Choose separate strong values for `DB_PASSWORD` and `MYSQL_ROOT_PASSWORD`, and set `JWT_SECRET` to a random string of at least 32 bytes.

```sh
docker compose up --build -d
```

Open http://localhost:3000. Search or filter the catalog, open a 3D preview, then save furniture and download the shortlist. The shortlist is stored in this browser. Create an account to verify sign-in, session restore, and sign-out. The Express service serves both the React build and API. MySQL creates the user table on first startup and preserves it in the `showroom_db` volume.

For remote hosting, terminate HTTPS at your proxy, set `COOKIE_SECURE=1`, and keep MySQL private. The account API uses an HTTP-only cookie. The showroom prices are sample PKR prices and the shortlist download is a planning feature.

## Local setup

Install Node.js and MySQL. Create the `smart_furniture_store` database and run `server/schema.sql` against it. From the root, run `npm ci` and `npm start`. In `server/`, run `npm ci`, set `DB_PASSWORD` and `JWT_SECRET` in the process environment, and run `npm start` in a separate terminal.

## Architecture

The browser runs on `http://localhost:3000` and calls the API on port 3001. The API accepts `DB_HOST`, `DB_USER`, and `DB_NAME` as optional overrides. Use a dedicated MySQL user and at least 32 bytes for `JWT_SECRET`. `src/` holds the UI, `public/` holds the assets, and `server/` holds authentication and the database schema.

## Implementation notes

Authentication uses pooled MySQL connections, asynchronous bcrypt, input validation, and environment-based credentials. Existing bcrypt hashes remain usable. Duplicate email addresses and database failures return distinct responses.

## Verification checklist

Create an account, confirm duplicate signup returns HTTP 409, sign in with the original password, and open the 3D room. Rotate any credentials previously committed or reused before deployment. The deployment uses a named MySQL volume.

## Project report

[Editable report](docs/project-report.md) · [PDF report](docs/project-report.pdf)
