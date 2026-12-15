# Daily Tarot App
## Full Stack, Fully CRUD React App with Custom API
### > For V School // Full Stack JavaScript // January 2019 Cohort

> **There's a new version!** Daily Tarot has since been redesigned from the ground up.
> <a href="https://dailytarot.yummywakame.com" target="_blank">See the new version at dailytarot.yummywakame.com</a>.
> This folder keeps the original V School app.

#### Screenshot:
<a href="https://yummy-wakame.com/demos/daily-tarot" target="_blank"><img src="screenshot-new.png" width="75%" alt="Daily Tarot app screenshot"></a>

#### Launch:
- <a href="https://yummy-wakame.com/demos/daily-tarot" target="_blank">Full Stack Tarot App</a>

#### YouTube Demo:
<a href="https://youtu.be/m16gMcxs2N0" target="_blank"><img src="https://img.youtube.com/vi/m16gMcxs2N0/maxresdefault.jpg" width="75%" alt="Daily Tarot demo video"></a>

#### Completed according to assignment requirements:
- A passed-off proposal explaining the app
- Uses React on the front-end
- Is a single-page application (SPA)
- Is responsive
- Is well organized, using Context and Axios where applicable/useful.
- Uses Node.js/Express as the back-end server
- Shows a good understanding of module patterns by separating components, containers, etc. into their own folders and files
- Uses express routers
- Uses MongoDB for the database and Mongoose for schema creation and the ODM (Object-Document Mapper)
- Has user authentication using json web tokens, bcrypt, and dotenv.

#### Run it locally:
You need Node.js 20.19 or newer and a MongoDB database.

1. Copy `.env.example` to `.env` and fill in `MONGODB_URI` and `SECRET`.
2. Install and build:

```bash
npm install
cd client && npm install && npm run build:local && cd ..
npm start
```

3. Open http://localhost:7000

The app reads its 78 cards from a `cards` collection (schema in `models/Card.js`). To fill an empty database, or to refresh the card text, run `node scripts/update-card-text.js` for a dry run, then add `--write`. The text is in `scripts/card-text.json`.

#### Credits:
- Card images: the public-domain 1909 Rider-Waite deck by Pamela Colman Smith and A. E. Waite, restored by Steve P. ([steve-p.org](https://steve-p.org/cards/RWSa.html)), from [mixvlad/TarotCards](https://github.com/mixvlad/TarotCards).
- Card meanings and descriptions: written for Daily Tarot. The first version of the app used the Universal Fantasy Tarot deck and text from Biddy Tarot.
