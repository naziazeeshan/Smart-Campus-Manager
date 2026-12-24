# Smart Campus Manager - School & College Management System

Stack: React + Vite (JavaScript) · React Router DOM · Lucide React · Recharts · Node.js · Express · MongoDB · Mongoose · JWT · bcryptjs

## Features
- **Roles:** Admin, Teacher, Student, each with their own login and permissions
- **Students & staff:** profiles with photos, auto admission numbers, CSV bulk import, search and filters
- **Academics:** departments, courses, classes, subjects, enrollment with seat limits, timetable with clash detection
- **Attendance:** class sheets, history and percentage reports (CSV export)
- **Fees:** fee structures, assign to a class, partial payments, printable receipts, defaulters report
- **Exams:** marks entry, automatic grades and GPA, printable result cards
- **Communication:** announcements, notifications, student-teacher messages
- **Reports & settings:** charts, institution settings, user management, open/close public registration
- **Account recovery:** "Forgot password" by email (optional, needs SMTP settings)

## Setup
1. **MongoDB:** local MongoDB or MongoDB Atlas (both work).
2. **Install**
   ```bash
   npm run install:all
   ```
3. **Backend config:** copy `server/.env.example` to `server/.env` and set `MONGO_URI` and `JWT_SECRET`.
   Optionally set `SEED_ADMIN_PASSWORD` (and teacher/student) to choose the demo passwords.
4. **Demo data**
   ```bash
   npm run seed
   ```
   This creates the demo accounts `admin@campus.com`, `teacher@campus.com` and `student@campus.com`.
   If you did not set `SEED_*_PASSWORD`, random passwords are printed **once** in the terminal. Save them.
   `npm run seed:fresh` deletes ALL data first (demo databases only!).
5. **Run** (two terminals)
   ```bash
   npm run server    # http://localhost:5000
   npm run client    # http://localhost:5173
   ```

Production: `npm run build`, then start the server with `NODE_ENV=production`; it serves `client/dist` itself.

## Deployment
See [DEPLOYMENT.md](DEPLOYMENT.md). A `render.yaml` blueprint is included for one-click setup on Render with MongoDB Atlas.

## Project structure
```
client/   React + Vite app (pages, components, context, utils)
server/   Express API (routes, models, middleware, utils, seed script)
render.yaml, DEPLOYMENT.md, .github/workflows/ci.yml
```

## Tests
```bash
cd server && npm test     # grading / GPA logic
cd client && npm test     # CSV import parser
```

## Notes
- A student's or teacher's login is linked to their record by **the same email address**.
- Public registration only creates **student** accounts. Admins can close it in Settings.
- Student photos are resized in the browser and stored in the database (no external storage needed).
- Forgot password works only when `SMTP_*` and `APP_URL` are set in `server/.env`; otherwise the link is hidden.
- Grades: A+ ≥90 (4.0), A ≥80 (3.5), B ≥70 (3.0), C ≥60 (2.0), D ≥50 (1.0), F <50 (0). GPA is weighted by credit hours.
- Passwords must have at least 8 characters.
- Lists are paginated (25/50/100/200 per page). Print prints the rows shown on the current page.
- In production the server refuses to start with a weak `JWT_SECRET`.
- Never commit `.env` files or real passwords to a public repository.
