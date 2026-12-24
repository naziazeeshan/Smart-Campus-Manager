# Deployment guide (Render + MongoDB Atlas)

This puts Smart Campus Manager online at one public link. The backend serves the built React app, so there is a single service to run.

## 1. MongoDB Atlas (database)
1. Create a free account at mongodb.com/atlas and create a free **M0** cluster.
2. **Database Access:** create a user (for example `campususer`) with a password made of letters and numbers only.
3. **Network Access:** add `0.0.0.0/0` (Render's free plan has no fixed IP).
4. **Connect > Drivers:** copy the connection string and add a database name at the end:
   `mongodb+srv://campususer:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/smartcampus`

## 2. Demo data (optional, once)
Run this on your own computer, pointing `server/.env` at the Atlas string:
```bash
cd server
npm run seed
```
Random passwords for the demo accounts are printed **once**. Save them, or set `SEED_ADMIN_PASSWORD` in `.env` first.
Afterwards, put your local `MONGO_URI` back so a local `seed:fresh` can never wipe the online database.

## 3. Render (hosting)
1. Push the project to GitHub.
2. On render.com: **New > Blueprint**, choose the repository. Render reads `render.yaml`.
3. When asked, paste the Atlas string as `MONGO_URI`. `JWT_SECRET` is generated automatically.
4. Deploy. Your link will look like `https://smart-campus-manager.onrender.com`.

| Variable | Purpose |
|---|---|
| `NODE_ENV` | `production` (set by `render.yaml`) |
| `MONGO_URI` | Atlas connection string (secret) |
| `JWT_SECRET` | Long random string, at least 32 characters (generated) |
| `APP_URL` | Optional. Public address, used in password-reset emails and link previews |
| `SMTP_*`, `MAIL_FROM` | Optional. Only needed for "Forgot password" emails |

## 4. After the first deploy
- Open the link once (the free plan sleeps after about 15 minutes without visits, and the first request after that takes around a minute).
- Log in as admin and change the password in **Settings**. Set your **institution name** in Settings too.
- Pasting the link into LinkedIn shows a preview card with the title and picture (`client/public/og-image.png`).
- Every `git push` to `main` redeploys automatically.

## 5. Updating and backups
- Update: commit and push. The GitHub Action runs the tests and a build first.
- Backups: Atlas free clusters do not include automatic backups. Export regularly with `mongodump --uri "<your Atlas string>"` (MongoDB Database Tools) and keep the files somewhere safe.
- Free hosting is fine for a demo or portfolio. For a real institution use a paid plan so the service never sleeps, and keep regular backups.
