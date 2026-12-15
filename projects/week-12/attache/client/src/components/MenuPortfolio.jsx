import React from 'react'
import { Link, NavLink, useMatch } from 'react-router'
import { useListData } from '../context/BigDataProvider.jsx'

// The public portfolio's menu, built from the portfolio owner's categories
export default function MenuPortfolio() {
    const { token, user, portfolio } = useListData()
    const deepMatch = useMatch('/:_username/*')
    const homeMatch = useMatch('/:_username')
    const match = deepMatch || homeMatch
    const username = match?.params._username || portfolio.username
    const isOwner = token && user.username === username
    return (
        <div className="center-crop">
            <ul role="navigation" id="portfolio-nav">
                <li className="tab"><NavLink to={`/${username}`} end>Home</NavLink></li>
                {portfolio.username === username && portfolio.categories.map(category =>
                    <li key={category._id} className="tab"><NavLink to={`/${username}/cat/${category._id}`}>{category.title}</NavLink></li>
                )}
                <li className="tab"><NavLink to={`/${username}/contact`}>Contact</NavLink></li>
                {isOwner
                    ? <li className="tab"><Link to={`/${user.username}/userinfo`}>Admin</Link></li>
                    : !token ? <li className="tab"><Link to="/">Log In</Link></li> : null
                }
            </ul>
        </div>
    )
}
