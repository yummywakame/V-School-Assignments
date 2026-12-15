import React from 'react'
import AddCategoryForm from './AddCategoryForm.jsx'
import DeleteCategoryForm from './DeleteCategoryForm.jsx'

export default function Categories() {
    return (
        <main>
            <div className="center-crop">
                <h2>Portfolio Categories</h2>
                <hr />
                <br />
                <br />
                <div id="categories-screen" className="center-crop">
                    <div>
                        <h2>Add a new Category</h2>
                        <AddCategoryForm btnText="Add" />
                    </div>
                    <div>
                        <h2>Delete a Category</h2>
                        <DeleteCategoryForm />
                    </div>
                </div>
            </div>
        </main>
    )
}
