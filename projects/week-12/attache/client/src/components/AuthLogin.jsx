import React, { useEffect, useState } from 'react'
import { useListData } from '../context/BigDataProvider.jsx'
import { errorMessage } from '../lib/api.js'

export default function AuthLogin() {
    const { login, authConfig } = useListData()
    const [form, setForm] = useState({ username: '', password: '' })
    const [touched, setTouched] = useState(false)
    const [errorMessageText, setErrorMessageText] = useState('')

    // Fill in the read-only demo login for visitors, until they type their own
    useEffect(() => {
        if (authConfig.demo && !touched) setForm({ username: authConfig.demo.username, password: authConfig.demo.password })
    }, [authConfig.demo, touched])

    const handleChange = event => {
        setTouched(true)
        setForm(prev => ({ ...prev, [event.target.name]: event.target.value }))
    }

    const handleSubmit = event => {
        event.preventDefault()
        setErrorMessageText('')
        login(form).catch(err => setErrorMessageText(errorMessage(err)))
    }

    const isDemo = authConfig.demo && form.username === authConfig.demo.username
    return (
        <form className="login-form" onSubmit={handleSubmit}>
            <input type="text" name="username" value={form.username} onChange={handleChange} placeholder="username" autoComplete="username" maxLength={30} required />
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="password" autoComplete="current-password" maxLength={128} required />
            <button>Login</button>
            {isDemo && <p className="login-note">The demo login for Jay Bloggs is filled in. Look around as much as you like: changes aren't saved.</p>}
            {errorMessageText && <p className="error">{errorMessageText}</p>}
        </form>
    )
}
