import React from 'react'
import { useListData } from '../context/BigDataProvider.jsx'

export default function AddCategoryForm({ btnText }) {
    const { newCategory, handleChange, handleCategorySubmit } = useListData()
    return (
        <form className="add-category-form" onSubmit={handleCategorySubmit}>
            <input type="text" value={newCategory} onChange={handleChange} name="newCategory" placeholder="New Category" maxLength={60} required />
            <button>{btnText}</button>
        </form>
    )
}
