# Attaché Portfolio Builder
## Full Stack Group Project
### > For V School // Full Stack JavaScript // January 2019 Cohort

Built by [Ani Turner](https://github.com/AniTurner), [Olivia Meiring](https://github.com/yummywakame) and [Ahmad Rasoulpour](https://github.com/ahmad1598). The original repository is [AniTurner/full-stack-group-project](https://github.com/AniTurner/full-stack-group-project).

#### Demo:
- <a href="https://yummy-wakame.com/demos/attache/" target="_blank">Attaché Admin Login</a>: the demo login for Jay Bloggs (username `jaybloggs`, password `attache-demo`) is filled in for you. It's read-only, so look around as much as you like: changes aren't saved.
- <a href="https://yummy-wakame.com/demos/attache/jaybloggs" target="_blank">Demo Portfolio Site</a>

Jay Bloggs is made up, and so are his contact details.

#### Completed according to assignment instructions:
- https://coursework.vschool.io/full-stack-group-project/

#### Features:
- Token-based user authentication
- Custom API with Express routes and Mongoose models
- Full back-end using Express and Mongoose
- Full React front-end using Axios and React Router
- Each user gets a public portfolio site with their own categories, featured items and contact page

<hr />

## Screenshots:
### Admin System:
<a href="https://yummy-wakame.com/demos/attache/" target="_blank"><img src="screenshot-1.png"></a>

<a href="https://yummy-wakame.com/demos/attache/" target="_blank"><img src="screenshot-2.png"></a>

<hr />

### Portfolio Site:
<a href="https://yummy-wakame.com/demos/attache/jaybloggs" target="_blank"><img src="screenshot-3.png"></a>

<a href="https://yummy-wakame.com/demos/attache/jaybloggs" target="_blank"><img src="screenshot-4.png"></a>

<hr />

## 2026 revival

The 2019 app ran on Heroku, which has gone. In 2026 it was brought back as a live demo, with the same look and features and the tools underneath updated.

### What changed
- **Stack:** Node 22 or later, Express 5, Mongoose 9 and MongoDB Atlas on the server. React 19 and React Router built with Vite (in place of Create React App) on the client.
- **Passwords:** bcryptjs, so nothing has to compile on the server. Passwords are hashed whenever they change and never sent back by the API.
- **Logins:** the token holds only the user's id and expires after 7 days.
- **Own data only:** users can read and change only their own account, categories and portfolio items. Admins have full access. Tests prove one user can't change another's data.
- **Public portfolios:** logged-out visitors read portfolios through read-only routes that leave out private fields.
- **Input:** routes accept only the expected fields, with length limits, and links and image addresses are checked before they're saved or shown.
- **Protection:** Helmet security headers, and rate limits on the API, login and signup.
- **Photos:** the 2019 demo loaded random photos from source.unsplash.com, which no longer works. The photos are now stored with the app. Credits are in [client/public/images/demo/CREDITS.md](client/public/images/demo/CREDITS.md).
- **Demo:** signup is turned off and the demo login is read-only, so visitors can't add content.

### Run it on your computer
You need Node 22 or later and a MongoDB database (a free MongoDB Atlas cluster works).

1. Copy `.env.example` to `.env` and fill in the settings it lists. Never commit `.env`.
2. Install and load the demo data:
   ```
   npm ci
   npm run seed
   ```
3. Build the client and start the server:
   ```
   cd client
   npm ci
   npm run build:local
   cd ..
   npm start
   ```
4. Open http://localhost:7000 (or the `PORT` you set).

For live reloading while you work on the client, run the server on port 7000 and `npm run dev` in `client`, then open http://localhost:3000.

Run the tests with `npm test`. They use an in-memory MongoDB, so they don't touch your database.

### Settings
Set these in `.env` locally, or in cPanel > Setup Node.js App on the live server. `.env.example` explains each one.

`MONGODB_URI`, `SECRET`, `PORT`, `NODE_ENV`, `APP_BASE`, `ALLOW_SIGNUP`, `DEMO_USERNAME`, `DEMO_PASSWORD`, `SEED_ADMIN_USERNAME`, `SEED_ADMIN_PASSWORD`

The client's `VITE_BASE_PATH` (in `client/.env.development` and `client/.env.production`) must match `APP_BASE`.

### Deploying
The live demo is served from `/demos/attache` as a Node.js app on cPanel hosting. Build the client on your computer with `npm run build` in `client`, upload the app outside the web folder, and on the server install with `npm ci --omit=dev --ignore-scripts`.
