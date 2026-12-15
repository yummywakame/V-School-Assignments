import { useEffect } from 'react'
import { useParams } from 'react-router'
import { useListData } from '../context/BigDataProvider.jsx'

// Loads the public portfolio named in the address (/:_username/...), logged in or not
export default function usePortfolio() {
    const { _username } = useParams()
    const { portfolio, loadPortfolio, token, allPortfolioItems, allCategories } = useListData()
    // Reload when the owner changes their own items, so Preview is up to date
    useEffect(() => { loadPortfolio(_username) }, [_username, loadPortfolio, token, allPortfolioItems, allCategories])
    return portfolio.username === (_username || '').toLowerCase() ? portfolio : { status: 'loading', categories: [], items: [], user: null }
}
