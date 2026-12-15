import React from 'react'
import { Link, NavLink } from 'react-router'
import { useListData } from '../context/BigDataProvider.jsx'

export default function MenuAdmin() {
    const { user, logout } = useListData()
    return (
        <>
        <div className="center-crop">
            <ul role="navigation" id="admin-nav">
                <li id="logo"><Link to={`/${user.username}/userinfo`} className="title">Attaché Admin:</Link></li>
                <li className="tab"><NavLink to={`/${user.username}/categories`}><div></div>Categories</NavLink></li>
                <li className="tab"><NavLink to={`/${user.username}/portfolio`}><div></div>Portfolio</NavLink></li>
                <li className="tab"><NavLink to={`/${user.username}/userinfo`}><div></div>User Info</NavLink></li>
                <li className="tab"><NavLink to={`/${user.username}`} end><div></div>Preview</NavLink></li>
                <li className="tab"><Link to="/" onClick={logout}><div></div>Log Out</Link></li>
            </ul>
        </div>
        {/* Outside the menu, so it never squeezes the links */}
        {user.isDemo ? <div className="demo-bar" role="note">Read-only demo: look around as much as you like, changes aren't saved</div> : null}
        </>
    )
}
