/**
 * Rebuilds public/data/cocktail-names.json, the list behind the cocktail name
 * autocomplete. Run it now and then: npm run refresh-names
 *
 * Needs COCKTAILDB_API_KEY in the terminal. The key is never written to the file.
 */
const fs = require("fs")
const path = require("path")

const target = path.join(__dirname, "..", "public", "data", "cocktail-names.json")
const key = String(process.env.COCKTAILDB_API_KEY || "").trim()

async function main() {
  if (!key) throw new Error("Set COCKTAILDB_API_KEY first.")
  const names = new Set()
  for (const letter of "0123456789abcdefghijklmnopqrstuvwxyz") {
    const res = await fetch(`https://www.thecocktaildb.com/api/json/v2/${encodeURIComponent(key)}/search.php?f=${letter}`)
    if (!res.ok) throw new Error(`TheCocktailDB answered ${res.status} for "${letter}"`)
    const { drinks } = await res.json()
    for (const drink of Array.isArray(drinks) ? drinks : []) {
      if (drink.strDrink) names.add(drink.strDrink)
    }
    await new Promise((resolve) => setTimeout(resolve, 150))
  }
  const sorted = [...names].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))
  fs.writeFileSync(target, JSON.stringify({ updatedAt: new Date().toISOString(), names: sorted }))
  console.log(`Saved ${sorted.length} names`)
}

main().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
