import axios from 'axios'

// The app's base path: "/" locally, "/demos/attache/" live (vite.config.js)
export const BASE = import.meta.env.BASE_URL

// All requests go to the same server, under the base path (e.g. /demos/attache/api/...)
export const api = axios.create({ baseURL: BASE })

api.interceptors.request.use(config => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
})

// The server's error message, or a general one
export const errorMessage = err => err?.response?.data?.errMsg || 'Something went wrong. Please try again.'

// Image addresses are either full https:// URLs or the app's own images ("images/demo/x.jpg")
export const imgSrc = url => {
    if (!url) return ''
    if (/^https?:\/\//i.test(url)) return url
    if (/^images\//.test(url)) return BASE + url
    return ''
}

// Only http(s) links are shown as links (the server checks this too)
export const safeLink = url => (/^https?:\/\//i.test(url || '') ? url : '')
