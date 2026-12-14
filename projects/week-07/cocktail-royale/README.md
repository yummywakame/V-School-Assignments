# CockTail Royale - React App featuring Axios and React Router
### > For V School // Full Stack JavaScript // January 2019 Cohort

> **There's a new version!** Cocktail Royale is now [Mix What You Have](https://mixwhatyouhave.com): tell it which bottles you have, and it finds the cocktails you can make.
> This folder keeps the original V School app, and its demo shows first-time visitors a notice about the new site.

The original Cocktail Royale, using drinks from [TheCocktailDB](https://www.thecocktaildb.com/). Same look as 2019, with the tools underneath updated in 2026.

#### Live Site:
- [Cocktail Royale](https://yummy-wakame.com/demos/cocktail-royale-vschool/)

#### Features:
- Theme chooser
- Fully responsive on any device
- Discover cocktails by ingredient
- Autocomplete on both the ingredient and the cocktail name search
- Cocktail Roulette randomly selects a cocktail for you
- Non-Alcoholic cocktail options
- Most recently added cocktails
- Most popular cocktails
- High res images of cocktails and ingredients

#### Screenshots:
- LEFT: Desktop - pink color scheme
- RIGHT: Responsive - blue color scheme

<a href="https://yummy-wakame.com/demos/cocktail-royale-vschool/"><img src="screenshot.png" alt="Cocktail Royale on desktop in pink and on a phone in blue"></a>

#### Built with
React 18, React Router 5, Axios, Vite, Materialize CSS, and one small PHP script on the server.

#### The API key
The app never contains the TheCocktailDB key. The browser only talks to `api/index.php`, a small PHP script that adds the key on the server, allows only the requests this app needs, and caches the answers.

The script reads the key from either:
- an environment variable named `COCKTAILDB_API_KEY`, or
- a file named `cocktail-royale-secrets.php` in the folder **above** the website's public folder, containing `<?php return ['COCKTAILDB_API_KEY' => 'your key'];`

The popular, latest and full ingredient lists need a premium TheCocktailDB key. Never commit the key.

#### Run it locally
Needs Node and PHP, with `COCKTAILDB_API_KEY` set in the terminal.

```
npm install
npm run build
npm run preview
```

Then open http://127.0.0.1:8090. For live reloading, leave `npm run preview` running and start `npm start` in a second terminal.

`npm run refresh-names` updates the cocktail names used by the autocomplete.

#### Put it online
`npm run build` makes a `dist` folder for the root of a domain. `npm run build:demo` makes one for `/demos/cocktail-royale-vschool/`. Upload the contents of `dist` to an Apache host with PHP.
