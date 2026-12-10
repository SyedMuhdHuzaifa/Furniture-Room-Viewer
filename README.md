# Furniture Room Viewer

A React and Three.js furniture browsing demo with a 3D room view and an Express/MySQL authentication API.

## Local setup

Install Node.js and MySQL. Create the `smart_furniture_store` database and run `server/schema.sql` against it. From the root, run `npm ci` and `npm start`. In `server/`, run `npm ci`, set `DB_PASSWORD` and `JWT_SECRET` in the process environment, and run `npm start` in a separate terminal.

## Architecture

The browser runs on `http://localhost:3000` and calls the API on port 3001. The API accepts `DB_HOST`, `DB_USER`, and `DB_NAME` as optional overrides. Use a dedicated MySQL user and at least 32 bytes for `JWT_SECRET`. `src/` holds the UI, `public/` holds the assets, and `server/` holds authentication and the database schema.

## Implementation notes

Authentication uses pooled MySQL connections, asynchronous bcrypt, input validation, and environment-based credentials. Existing bcrypt hashes remain usable. Duplicate email addresses and database failures return distinct responses.

## Verification checklist

Create an account, confirm duplicate signup returns HTTP 409, sign in with the original password, and open the 3D room. Rotate any credentials previously committed or reused before deployment. The demo has no production hosting configuration.

## Project report

[Editable report](docs/project-report.md) · [PDF report](docs/project-report.pdf)
