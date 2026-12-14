import React, { Component } from 'react'
import axios from 'axios'
import { withRouter } from 'react-router-dom'

const BigDataContext = React.createContext()

// The API key lives on the server: see public/api/index.php
const getDrinks = async (request, params) => {
    const resp = await axios.get(`${import.meta.env.BASE_URL}api/index.php`, { params: { r: request, ...params } })
    return Array.isArray(resp.data.drinks) ? resp.data.drinks : []
}

/** The CocktailDB recent feed is capped (10 drinks on v2). We show this many rows when possible. */
const RECENT_LIST_TARGET = 20

/**
 * recent.php returns the authoritative “new” list (max ~10). latest.php returns the same set for
 * the test key — not more rows. To reach `targetCount`, append drinks from the alcoholic catalog
 * with the highest numeric idDrink that are not already in `recentDrinks`. Ordering of those extras
 * is a heuristic (newer-looking IDs first), not guaranteed to match the DB’s internal edit order.
 */
const augmentRecentListToTarget = (recent, alcoholic, targetCount) => {
    const seen = new Set(recent.map((d) => d.idDrink))
    const extras = alcoholic
        .filter((d) => !seen.has(d.idDrink))
        .sort((a, b) => Number(b.idDrink) - Number(a.idDrink))
    return [...recent, ...extras].slice(0, targetCount)
}

/** Curated Popular list, picked by name from the full alcoholic list. */
const CUSTOM_POPULAR_NAMES = [
    'Old Fashioned',
    'Margarita',
    'Negroni',
    'Espresso Martini',
    'Daiquiri',
    'Aperol Spritz',
    'Paloma',
    'Mojito',
    'Moscow Mule',
    'Whiskey Sour',
    'Long Island Iced Tea',
    'Dry Martini',
    'Manhattan',
    'Caipirinha',
    'White Russian',
]

const pickPopular = (alcoholic) => CUSTOM_POPULAR_NAMES
    .map((name) => alcoholic.find((d) => d.strDrink.trim().toLowerCase() === name.toLowerCase()))
    .filter(Boolean)

class BigDataProvider extends Component {
    constructor(props) {
        super(props)
        this.state = {
            setComponentList: this.setComponentList,
            setSearchType: this.setSearchType,
            cocktailDetail: [],
            ingredientsList: [],
            nonAlcoholicList: [],
            // null until a search has been answered
            cocktailsByIngList: null,
            cocktailsByStrList: null,
            popularList: [],
            recentList: [],
            errMsg: ''
        }
    }

    // Which page-level request was asked for last, so a slow answer cannot replace a newer one
    lastRequest = 0

    load = async (getData, save) => {
        const requestNumber = ++this.lastRequest
        this.setState({ errMsg: '' })
        try {
            const drinks = await getData()
            if (requestNumber === this.lastRequest) save(drinks)
        } catch (err) {
            if (requestNumber === this.lastRequest) {
                this.setState({
                    errMsg: "The CocktailDB server is overloaded. Please try again later."
                })
            }
        }
    }

    // Ingredients for the search box, needed on every page
    getListData = async () => {
        try {
            this.setState({ ingredientsList: await getDrinks('ingredients') })
        } catch (err) {
            // the rest of the page still works without it
        }
    }

    setComponentList = ([list]) => {
        if (list === "nonalcoholic") {
            this.load(() => getDrinks('non-alcoholic'), drinks => this.setState({ nonAlcoholicList: drinks }))
        }
        if (list === "popular") {
            this.load(() => getDrinks('alcoholic'), drinks => this.setState({ popularList: pickPopular(drinks) }))
        }
        if (list === "recent") {
            this.load(
                async () => {
                    const [recent, alcoholic] = await Promise.all([getDrinks('latest'), getDrinks('alcoholic')])
                    return augmentRecentListToTarget(recent, alcoholic, RECENT_LIST_TARGET)
                },
                drinks => this.setState({ recentList: drinks })
            )
        }
    }

    setSearchType = (sType, id) => {
        if (sType === "ingredients") {
            this.setState({ cocktailsByIngList: null })
            this.load(() => getDrinks('by-ingredient', { q: id }), drinks => this.setState({ cocktailsByIngList: drinks }))
        }
        if (sType === "string") {
            this.setState({ cocktailsByStrList: null })
            this.load(() => getDrinks('by-name', { q: id }), drinks => this.setState({ cocktailsByStrList: drinks }))
        }
    }

    getCocktailDetails = (id) => {
        this.load(() => getDrinks('drink', { id }), drinks => this.setState({
            cocktailDetail: drinks,
            errMsg: drinks.length ? '' : "We're sorry, we could not find that cocktail."
        }, () => {
            // Already there when the page was opened from a link or refreshed
            const path = `/cocktail/${id}`
            if (drinks.length && this.props.history.location.pathname !== path) this.props.history.push(path)
        }))
    }

    // The Roulette page watches for the new drink, then opens it
    getRandomCocktailDetails = () => {
        this.setState({ cocktailDetail: [] })
        this.load(() => getDrinks('random'), drinks => this.setState({ cocktailDetail: drinks }))
    }

    render() {
        return (
            <BigDataContext.Provider
                value={{
                    ...this.state,
                    getListData: this.getListData,
                    getCocktailDetails: this.getCocktailDetails,
                    getRandomCocktailDetails: this.getRandomCocktailDetails
                }}>
                {this.props.children}
            </BigDataContext.Provider>
        )
    }
}


export const withListData = C => props => (
    <BigDataContext.Consumer>
        {value => <C {...props} {...value} />}
    </BigDataContext.Consumer>
)

export default withRouter(BigDataProvider)