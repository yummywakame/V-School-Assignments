import React, { useState } from 'react'
import AddEditPortfolioItemForm from './AddEditPortfolioItemForm.jsx'
import { useListData } from '../context/BigDataProvider.jsx'
import { imgSrc, safeLink } from '../lib/api.js'

export default function PortfolioItem(props) {
    const { _id, title, imgTitle, imgUrl, description, link, isFeatured, categoryId } = props
    const { updatePortfolioItem, deletePortfolioItem } = useListData()
    const [editToggle, setEditToggle] = useState(false)
    const [form, setForm] = useState({})

    const toggler = () => {
        setForm({ title, imgTitle, imgUrl, description: description || '', link: link || '', isFeatured, categoryId })
        setEditToggle(prev => !prev)
    }

    const handleChange = event => {
        const { name, type, checked, value } = event.target
        setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    }

    const handleSubmit = event => {
        event.preventDefault()
        updatePortfolioItem(_id, form).then(saved => saved && setEditToggle(false))
    }

    const href = safeLink(link)
    return (
        <div className="portfolio-item">
            {!editToggle
                ? <div className="card">
                    <div>
                        <div>
                            <img src={imgSrc(imgUrl)} alt={imgTitle} width={300} />
                        </div>
                        <div>
                            <div className="bottom-buttons">
                                <div>
                                    <h3>{title}</h3>
                                </div>
                                <div>
                                    {description ? <p><span className="text-italic">{description}</span></p> : ''}
                                    <p>Image alt text: {imgTitle}</p>
                                    {href ? <p>Links to: <a href={href} target="_blank" rel="noopener noreferrer nofollow">{href}</a></p> : ''}
                                    <p>{isFeatured ? 'Featured on the home page' : 'Not featured'}</p>
                                </div>
                                <div>
                                    <button className="delete" onClick={() => deletePortfolioItem(_id)}>Delete</button>
                                    <button className="edit" onClick={toggler}>Edit</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                : <AddEditPortfolioItemForm handleChange={handleChange} handleSubmit={handleSubmit} toggler={toggler} btnText="Submit Edit" {...form} />
            }
        </div>
    )
}
