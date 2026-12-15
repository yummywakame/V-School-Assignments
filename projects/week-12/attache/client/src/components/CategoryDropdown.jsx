import React from 'react'
import { useListData } from '../context/BigDataProvider.jsx'

// Without props it sets the shared "current category" (add and delete forms);
// the edit form passes its own value and onChange.
export default function CategoryDropdown({ value, onChange }) {
    const { allCategories, handleCategoryChange, currentCategory } = useListData()
    return (
        <select name="categoryId" value={value ?? currentCategory._id ?? ''} onChange={onChange ?? handleCategoryChange} required>
            <option value="">Select Category...</option>
            {allCategories.map(category =>
                <option value={category._id} key={category._id}>{category.title}</option>
            )}
        </select>
    )
}
