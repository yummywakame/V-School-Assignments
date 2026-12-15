import React from 'react'
import { Routes, Route, Navigate, useMatch } from 'react-router'
import { useListData } from './context/BigDataProvider.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

import './styles.css'
import './styles-portfolio.css'

import MenuAdmin from './components/MenuAdmin.jsx'
import MenuPortfolio from './components/MenuPortfolio.jsx'
import Footer from './components/Footer.jsx'

import Welcome from './components/Welcome.jsx'
import Categories from './components/Categories.jsx'
import PortfolioItems from './components/PortfolioItems.jsx'
import UserInfo from './components/UserInfo.jsx'

import UserHomePage from './components/UserHomePage.jsx'
import UserCategory from './components/UserCategory.jsx'
import UserContact from './components/UserContact.jsx'

export default function App() {
    const { token, user, notice } = useListData()
    // The public portfolio pages show the portfolio menu, for visitors and for a logged-in preview
    // (each useMatch is called on every render: hooks must never be skipped by ||)
    const onHome = useMatch('/:_username')
    const onContact = useMatch('/:_username/contact')
    const onCategory = useMatch('/:_username/cat/:_categoryid')
    const onPortfolio = Boolean(onHome || onContact || onCategory)

    return (
        <article>
            <header>
                {token ? <MenuAdmin /> : null}
                {onPortfolio ? <MenuPortfolio /> : null}
            </header>

            {notice ? <div className="notice" role="status">{notice}</div> : null}

            <Routes>
                {/* Admin Routes */}
                <Route path="/" element={!token ? <Welcome /> : <Navigate to={`/${user.username}/userinfo`} replace />} />
                <Route path="/:_username/categories" element={<ProtectedRoute><Categories /></ProtectedRoute>} />
                <Route path="/:_username/portfolio" element={<ProtectedRoute><PortfolioItems /></ProtectedRoute>} />
                <Route path="/:_username/userinfo" element={<ProtectedRoute><UserInfo /></ProtectedRoute>} />

                {/* Portfolio Routes */}
                <Route path="/:_username" element={<UserHomePage />} />
                <Route path="/:_username/contact" element={<UserContact />} />
                <Route path="/:_username/cat/:_categoryid" element={<UserCategory />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            <footer>
                <Footer />
            </footer>
        </article>
    )
}
