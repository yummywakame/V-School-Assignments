import React from 'react'
import { Navigate, useParams } from 'react-router'
import { useListData } from '../context/BigDataProvider.jsx'

// Admin pages: logged-in users only, and only under their own username
export default function ProtectedRoute({ children }) {
    const { token, user } = useListData()
    const { _username } = useParams()
    if (!token) return <Navigate to="/" replace />
    if (_username !== user.username) return <Navigate to={`/${user.username}/userinfo`} replace />
    return children
}
