import React from 'react'
import usePortfolio from './usePortfolio.js'
import NotFound from './NotFound.jsx'
import { imgSrc } from '../lib/api.js'

export default function UserContact() {
    const portfolio = usePortfolio()
    if (portfolio.status !== 'ready') return <NotFound status={portfolio.status} />
    const { user } = portfolio
    const photo = imgSrc(user.imgUrl)
    return (
        <main>
            <div id="portfolio-contact-screen" className="center-crop">
                <h2>{`${user.firstName} ${user.lastName}`.trim() || user.username}</h2>
                <div className="card">
                    <div>{photo ? <img src={photo} alt={`${user.firstName} ${user.lastName}`} width="300" /> : null}</div>
                    <div>
                        {user.aboutMe ? <div><h3>About Me:</h3><p>{user.aboutMe}</p></div> : null}
                        {user.address ? <div><h3>Address:</h3><p>{user.address}</p></div> : null}
                        {user.phone ? <div><h3>Phone:</h3><p>{user.phone}</p></div> : null}
                        {user.email ? <div><h3>Email:</h3><p>{user.email}</p></div> : null}
                    </div>
                </div>
            </div>
        </main>
    )
}
