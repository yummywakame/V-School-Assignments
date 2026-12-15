import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, errorMessage } from '../lib/api.js'

const BigDataContext = createContext(null)

const readUser = () => {
    try {
        return JSON.parse(localStorage.getItem('user')) || {}
    } catch {
        return {}
    }
}

export default function BigDataProvider({ children }) {
    const [user, setUser] = useState(readUser)
    const [token, setToken] = useState(() => localStorage.getItem('token') || '')
    const [allCategories, setAllCategories] = useState([])
    const [allPortfolioItems, setAllPortfolioItems] = useState([])
    const [currentCategory, setCurrentCategory] = useState({})
    const [newCategory, setNewCategory] = useState('')
    const [authConfig, setAuthConfig] = useState({ signupEnabled: false, demoEnabled: false, demo: null })
    // The public portfolio being viewed (any user's, loaded without a login)
    const [portfolio, setPortfolio] = useState({ username: '', user: null, categories: [], items: [], status: 'idle' })
    // A short message shown at the top of the page, e.g. "This demo is read-only."
    const [notice, setNotice] = useState('')

    const showNotice = useCallback(message => {
        setNotice(message)
        window.clearTimeout(showNotice.timer)
        showNotice.timer = window.setTimeout(() => setNotice(''), 5000)
    }, [])

    const saveSession = useCallback((newUser, newToken) => {
        localStorage.setItem('token', newToken)
        localStorage.setItem('user', JSON.stringify(newUser))
        setUser(newUser)
        setToken(newToken)
    }, [])

    const logout = useCallback(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser({})
        setToken('')
        setAllCategories([])
        setAllPortfolioItems([])
        setCurrentCategory({})
    }, [])

    // An expired or invalid login logs the user out; a refused change shows its reason
    useEffect(() => {
        const id = api.interceptors.response.use(undefined, err => {
            const status = err?.response?.status
            const url = err?.config?.url || ''
            if (status === 401 && url.startsWith('api/')) {
                logout()
                showNotice('Your login has expired. Please log in again.')
            } else if (status === 403 && err.response.data?.demo) {
                showNotice(err.response.data.errMsg)
            }
            return Promise.reject(err)
        })
        return () => api.interceptors.response.eject(id)
    }, [logout, showNotice])

    useEffect(() => {
        api.get('auth/config').then(res => setAuthConfig(res.data)).catch(() => {})
    }, [])

    // The user saved at login can be out of date (changed elsewhere, or the demo was reloaded),
    // so fetch the current record once when the app opens with a login
    const userId = user._id
    useEffect(() => {
        if (!token || !userId) return
        api.get(`api/user/v1/${userId}`).then(res => {
            localStorage.setItem('user', JSON.stringify(res.data))
            setUser(res.data)
        }).catch(() => {})
    }, [token, userId])

    // Shows any other error from an admin action
    const report = useCallback(err => {
        if (!err?.response?.data?.demo && err?.response?.status !== 401) showNotice(errorMessage(err))
    }, [showNotice])

    const getCategories = useCallback(() => {
        return api.get('api/category/v1').then(res => setAllCategories(res.data)).catch(report)
    }, [report])

    const getPortfolioItems = useCallback(() => {
        return api.get('api/portfolio/v1').then(res => setAllPortfolioItems(res.data)).catch(report)
    }, [report])

    // Load the logged-in user's data after login and on page refresh
    useEffect(() => {
        if (token) {
            getCategories()
            getPortfolioItems()
        }
    }, [token, getCategories, getPortfolioItems])

    const signup = credentials => api.post('auth/signup', credentials).then(res => {
        saveSession(res.data.user, res.data.token)
        return res
    })

    const login = credentials => api.post('auth/login', credentials).then(res => {
        saveSession(res.data.user, res.data.token)
        return res
    })

    const handleCategoryChange = event => {
        const category = allCategories.find(c => c._id === event.target.value)
        setCurrentCategory(category || {})
    }

    const handleChange = event => {
        if (event.target.name === 'newCategory') setNewCategory(event.target.value)
    }

    const handleCategorySubmit = event => {
        event.preventDefault()
        api.post('api/category/v1', { title: newCategory }).then(res => {
            setAllCategories(prev => [...prev, res.data])
            setNewCategory('')
        }).catch(report)
    }

    const deleteCategory = _id => {
        if (!_id) return
        const category = allCategories.find(c => c._id === _id)
        if (!window.confirm(`Are you sure you want to delete ${category?.title}? Its portfolio items will be deleted too.`)) return
        api.delete(`api/category/v1/${_id}`).then(() => {
            setAllCategories(prev => prev.filter(c => c._id !== _id))
            setAllPortfolioItems(prev => prev.filter(item => item.categoryId !== _id))
            setCurrentCategory({})
        }).catch(report)
    }

    // Resolves true when saved, so the form can clear itself
    const addPortfolioItem = item => {
        if (!currentCategory._id) {
            showNotice('Please choose a category.')
            return Promise.resolve(false)
        }
        return api.post(`api/portfolio/v1/${user._id}/${currentCategory._id}`, item).then(res => {
            setAllPortfolioItems(prev => [...prev, res.data])
            return true
        }).catch(err => { report(err); return false })
    }

    const updatePortfolioItem = (_id, updates) => {
        return api.put(`api/portfolio/v1/${_id}`, updates).then(res => {
            setAllPortfolioItems(prev => prev.map(item => (item._id === _id ? res.data : item)))
            return true
        }).catch(err => { report(err); return false })
    }

    const deletePortfolioItem = _id => {
        if (!window.confirm('Delete this portfolio item?')) return
        api.delete(`api/portfolio/v1/${_id}`).then(() => {
            setAllPortfolioItems(prev => prev.filter(item => item._id !== _id))
        }).catch(report)
    }

    const updateUser = (_id, updates) => {
        return api.put(`api/user/v1/${_id}`, updates).then(res => {
            localStorage.setItem('user', JSON.stringify(res.data))
            setUser(res.data)
            return true
        }).catch(err => { report(err); return false })
    }

    const loadPortfolio = useCallback(username => {
        const name = (username || '').toLowerCase()
        setPortfolio(prev => (prev.username === name && prev.status === 'ready' ? prev : { username: name, user: null, categories: [], items: [], status: 'loading' }))
        return api.get(`public/portfolio/${encodeURIComponent(name)}`)
            .then(res => setPortfolio({ username: name, ...res.data, status: 'ready' }))
            .catch(() => setPortfolio({ username: name, user: null, categories: [], items: [], status: 'missing' }))
    }, [])

    const value = {
        user, token, authConfig, notice, showNotice,
        allCategories, allPortfolioItems, currentCategory, newCategory, portfolio,
        signup, login, logout,
        handleChange, handleCategoryChange, handleCategorySubmit, deleteCategory,
        getCategories, getPortfolioItems, addPortfolioItem, updatePortfolioItem, deletePortfolioItem,
        updateUser, loadPortfolio
    }

    return <BigDataContext.Provider value={value}>{children}</BigDataContext.Provider>
}

export const useListData = () => useContext(BigDataContext)

// Kept from 2019: passes the shared data to a component as props
export const withListData = C => props => <C {...props} {...useListData()} />
