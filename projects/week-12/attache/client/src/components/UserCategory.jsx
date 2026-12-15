import React from 'react'
import { useParams } from 'react-router'
import usePortfolio from './usePortfolio.js'
import NotFound from './NotFound.jsx'
import { imgSrc } from '../lib/api.js'

export default function UserCategory() {
    const { _categoryid } = useParams()
    const portfolio = usePortfolio()
    if (portfolio.status !== 'ready') return <NotFound status={portfolio.status} />
    const category = portfolio.categories.find(c => c._id === _categoryid)
    return (
        <main>
            <div id="portfolio-category-screen" className="center-crop">
                {category ? <h2>{category.title}</h2> : <h2>Category not found</h2>}
                {portfolio.items.filter(item => item.categoryId === _categoryid).map(item =>
                    <img key={item._id} src={imgSrc(item.imgUrl)} alt={item.imgTitle || item.title} title={item.title} />
                )}
            </div>
        </main>
    )
}
