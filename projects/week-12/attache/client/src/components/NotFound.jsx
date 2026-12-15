import React from 'react'

export default function NotFound({ status }) {
    if (status !== 'missing') return <main><div className="center-crop"></div></main>
    return (
        <main>
            <div className="center-crop not-found">
                <h2>Portfolio not found</h2>
                <p>There is no portfolio at this address.</p>
            </div>
        </main>
    )
}
