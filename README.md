# goalitics

## Setup

Requires MySQL (local, user `root`, no password) and Node.

### 1. Create the database

Run in your normal terminal (not the `mysql>` prompt), from the repo root:

```bash
mysql -u root < server/db/schema.sql   # creates sports_app + tables
mysql -u root < server/db/data.sql     # loads the rows
```

Check it worked:

```bash
mysql -u root sports_app -e "SHOW TABLES; SELECT * FROM sport;"
```

Already inside `mysql>`? Use `SOURCE` with the full path instead:

```sql
SOURCE /path/to/dbProj/server/db/schema.sql;
SOURCE /path/to/dbProj/server/db/data.sql;
```

> `schema.sql` starts with `DROP DATABASE`, so re-running it wipes all data. Always re-run `data.sql` after it.

If your MySQL root user has a password, add `-p` to the commands above and set the password in `server/src/server.ts`.

### 2. Run the app

```bash
cd server && npm install && npm run dev   # API
cd client && npm install && npm run dev   # frontend (second terminal)
```

After editing `server/db/data.sql`, run `npm run gen:seed` in `client/` to regenerate the client seed data.
