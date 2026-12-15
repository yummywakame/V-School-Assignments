import React from 'react'
import { useListData } from '../context/BigDataProvider.jsx'
import CategoryDropdown from './CategoryDropdown.jsx'

export default function DeleteCategoryForm() {
    const { deleteCategory, currentCategory } = useListData()
    const handleSubmit = event => {
        event.preventDefault()
        deleteCategory(currentCategory._id)
    }
    return (
        <form className="delete-category-form" onSubmit={handleSubmit}>
            <CategoryDropdown />
            <button>Delete</button>
        </form>
    )
}
