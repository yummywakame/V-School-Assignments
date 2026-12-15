import React from 'react'
import UserHomePageItem from './UserHomePageItem.jsx'
import usePortfolio from './usePortfolio.js'
import NotFound from './NotFound.jsx'

export default function UserHomePage() {
    const portfolio = usePortfolio()
    if (portfolio.status !== 'ready') return <NotFound status={portfolio.status} />
    const { user, items } = portfolio
    return (
        <main>
            <div id="portfolio-background">
                <div className="portflio-cols-3">
                    {items.filter(item => item.isFeatured).map(item => <UserHomePageItem key={item._id} username={user.username} {...item} />)}
                </div>
            </div>
            <div id="portfolio-home" className="center-crop">
                <div><div className="cutout-text">Portfolio</div></div>
                <h1>{user.firstName} {user.lastName}</h1>
            </div>
        </main>
    )
}
