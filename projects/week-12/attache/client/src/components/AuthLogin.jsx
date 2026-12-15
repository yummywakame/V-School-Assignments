import React, { useState } from 'react'
import { useListData } from '../context/BigDataProvider.jsx'
import { errorMessage } from '../lib/api.js'

export default function AuthLogin() {
    const { login } = useListData()
    const [form, setForm] = useState({ username: '', password: '' })
    const [errorMessageText, setErrorMessageText] = useState('')

    const handleChange = event => setForm(prev => ({ ...prev, [event.target.name]: event.target.value }))

    const handleSubmit = event => {
        event.preventDefault()
        setErrorMessageText('')
        login(form).catch(err => setErrorMessageText(errorMessage(err)))
    }

    return (
        <form className="login-form" onSubmit={handleSubmit}>
            <input type="text" name="username" value={form.username} onChange={handleChange} placeholder="username" autoComplete="username" maxLength={30} required />
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="password" autoComplete="current-password" maxLength={128} required />
            <button>Login</button>
            {errorMessageText && <p className="error">{errorMessageText}</p>}
        </form>
    )
}
