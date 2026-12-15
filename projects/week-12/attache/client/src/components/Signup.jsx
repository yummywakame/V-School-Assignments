import React, { useState } from 'react'
import { useListData } from '../context/BigDataProvider.jsx'
import { errorMessage } from '../lib/api.js'

export default function Signup() {
    const { signup } = useListData()
    const [form, setForm] = useState({ username: '', password: '' })
    const [errorMessageText, setErrorMessageText] = useState('')

    const handleChange = event => setForm(prev => ({ ...prev, [event.target.name]: event.target.value }))

    const handleSubmit = event => {
        event.preventDefault()
        setErrorMessageText('')
        signup(form).catch(err => setErrorMessageText(errorMessage(err)))
    }

    return (
        <form className="login-form" onSubmit={handleSubmit}>
            <input type="text" name="username" value={form.username} onChange={handleChange} placeholder="username" autoComplete="username"
                pattern="[A-Za-z0-9][A-Za-z0-9_-]{2,29}" title="3 to 30 letters, numbers, - or _" required />
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="password (8+ characters)" autoComplete="new-password"
                minLength={8} maxLength={128} required />
            <button>Signup</button>
            {errorMessageText && <p className="error">{errorMessageText}</p>}
        </form>
    )
}
