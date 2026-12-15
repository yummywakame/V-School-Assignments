import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useListData } from '../context/BigDataProvider.jsx'
import { imgSrc } from '../lib/api.js'
import placeholder from '../gfx/image-placeholder.png'
import '../styles-admin.css'

const FIELDS = ['firstName', 'lastName', 'aboutMe', 'address', 'phone', 'imgUrl', 'email']
const fromUser = user => Object.fromEntries(FIELDS.map(f => [f, user[f] ?? '']))

export default function UserInfo() {
    const { user, updateUser } = useListData()
    const [form, setForm] = useState(() => fromUser(user))
    const [modalOpen, setModalOpen] = useState(false)
    const modalElement = useRef(null)

    useEffect(() => setForm(fromUser(user)), [user])

    // The "saved" box slides in and out, as in 2019
    useEffect(() => {
        if (!modalElement.current) return
        if (modalOpen) {
            gsap.timeline().to(modalElement.current, { duration: 0.3, autoAlpha: 1 })
                .to(modalElement.current, { duration: 0.5, top: 50, scale: 1 }, '-=0.3')
        } else {
            gsap.timeline().to(modalElement.current, { duration: 0.3, autoAlpha: 0 })
                .to(modalElement.current, { duration: 0.5, top: 0, scale: 0.75 }, '-=0.3')
        }
    }, [modalOpen])

    const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

    const handleSubmit = e => {
        e.preventDefault()
        updateUser(user._id, form).then(saved => saved && setModalOpen(true))
    }

    return (
        <main>
            <div id="user-info-edit-screen" className="center-crop">
                <h2>User Info</h2>
                <hr />
                <h1>{user.username}</h1>

                <form id="user-info-form" onSubmit={handleSubmit}>
                    <div>
                        <img src={imgSrc(form.imgUrl) || placeholder} alt={user.username} />
                        <input type="url" name="imgUrl" value={form.imgUrl} placeholder="Profile Image URL (https://…)" onChange={handleChange} maxLength={2048} pattern="(https?://.+|images/.+)" />
                    </div>
                    <div>
                        <input type="text" name="username" value={user.username} placeholder="Username" disabled />
                        <input type="text" name="firstName" value={form.firstName} placeholder="First Name" onChange={handleChange} maxLength={50} />
                        <input type="text" name="lastName" value={form.lastName} placeholder="Last Name" onChange={handleChange} maxLength={50} />
                        <input type="text" name="aboutMe" value={form.aboutMe} placeholder="About Me..." onChange={handleChange} maxLength={2000} />
                        <input type="text" name="address" value={form.address} placeholder="Address" onChange={handleChange} maxLength={200} />
                        <input type="tel" name="phone" value={form.phone} placeholder="Phone" onChange={handleChange} maxLength={30} />
                        <input type="email" name="email" value={form.email} placeholder="Email Address" onChange={handleChange} maxLength={254} />
                    </div>
                    <div>
                        <button>Save</button>
                    </div>
                </form>

                <div ref={modalElement} className="modal">
                    <p>Your Update has been saved</p>
                    <button onClick={() => setModalOpen(false)}>Close</button>
                </div>
            </div>
        </main>
    )
}
