import React from 'react'
import { Link } from 'react-router'
import { imgSrc } from '../lib/api.js'

// A featured image on the home page; it links to its category
export default function UserHomePageItem({ username, imgUrl, imgTitle, categoryId }) {
    const src = imgSrc(imgUrl)
    return (
        <div className="portfolio-item" style={src ? { backgroundImage: `url(${JSON.stringify(src)})` } : undefined}>
            <Link to={`/${username}/cat/${categoryId}`} aria-label={imgTitle}></Link>
        </div>
    )
}
