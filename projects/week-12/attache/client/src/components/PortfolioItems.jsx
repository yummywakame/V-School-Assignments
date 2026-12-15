import React, { useState } from 'react'
import PortfolioItem from './PortfolioItem.jsx'
import AddEditPortfolioItemForm from './AddEditPortfolioItemForm.jsx'
import { useListData } from '../context/BigDataProvider.jsx'

const emptyItem = { title: '', imgTitle: '', imgUrl: '', description: '', link: '', isFeatured: false }

export default function PortfolioItems() {
    const { allPortfolioItems, addPortfolioItem } = useListData()
    const [form, setForm] = useState(emptyItem)

    const handleChange = event => {
        const { name, type, checked, value } = event.target
        setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    }

    const handleSubmit = event => {
        event.preventDefault()
        addPortfolioItem(form).then(saved => saved && setForm(emptyItem))
    }

    return (
        <main>
            <div id="portfolio-edit-screen" className="center-crop">
                <h2>Portfolio</h2>
                <h3>Add a Portfolio Piece</h3>
                <div className="add-form">
                    <AddEditPortfolioItemForm btnText="Save" handleChange={handleChange} handleSubmit={handleSubmit} {...form} />
                </div>

                <hr /><br />

                <h3>Edit Portfolio</h3>
                <div id="portfolio-list">
                    {allPortfolioItems.map(item => <PortfolioItem key={item._id} {...item} />)}
                </div>
            </div>
        </main>
    )
}
