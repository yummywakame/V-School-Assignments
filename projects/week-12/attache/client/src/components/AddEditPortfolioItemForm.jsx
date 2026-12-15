import React from 'react'
import CategoryDropdown from './CategoryDropdown.jsx'
import { imgSrc } from '../lib/api.js'
import placeholder from '../gfx/image-placeholder.png'

export default function AddEditPortfolioItemForm(props) {
    const { handleSubmit, handleChange, toggler, btnText, title, imgUrl, imgTitle, description, link, isFeatured, categoryId } = props
    const preview = imgSrc(imgUrl)
    return (
        <form className="portfolio-form" onSubmit={handleSubmit}>
            <div className="close-button" role="button" tabIndex={0} aria-label="Close" onClick={toggler}><span className="hidden">Close</span></div>
            <div>
                <div>
                    <img src={preview || placeholder} alt={preview ? imgTitle : 'placeholder'} width={300} />
                </div>
                <div className="form-fields">
                    <input type="text" value={title} onChange={handleChange} name="title" placeholder="Title" maxLength={100} required />
                    <input type="url" value={imgUrl} onChange={handleChange} name="imgUrl" placeholder="Image URL (https://…)" maxLength={2048} required
                        pattern="(https?://.+|images/.+)" title="An image address starting with https://" />
                    <input type="text" value={imgTitle} onChange={handleChange} name="imgTitle" placeholder="Image Title" maxLength={100} required />
                    <input type="text" value={description} onChange={handleChange} name="description" placeholder="Description" maxLength={2000} />
                    <input type="url" value={link} onChange={handleChange} name="link" placeholder="Link URL (https://…)" maxLength={2048}
                        pattern="https?://.+" title="A link starting with https://" />
                    {categoryId === undefined
                        ? <CategoryDropdown />
                        : <CategoryDropdown value={categoryId} onChange={handleChange} />}
                    <button>{btnText}</button>
                    <div>
                        <label>
                            <input type="checkbox" onChange={handleChange} name="isFeatured" checked={isFeatured} />
                            Featured on home page
                        </label>
                    </div>
                </div>
            </div>
        </form>
    )
}
