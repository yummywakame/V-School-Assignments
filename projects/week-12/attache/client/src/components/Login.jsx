import React, { useState } from 'react'
import AuthLogin from './AuthLogin.jsx'
import Signup from './Signup.jsx'
import { useListData } from '../context/BigDataProvider.jsx'

export default function Login() {
    const { authConfig } = useListData()
    const [userChoice, setUserChoice] = useState('login')

    return (
        <div>
            <div id="login-screen">
                <div className="center-crop">
                    <h1>&lt;tt&gt;ché</h1>
                    <span><button className={`tab${userChoice === 'login' ? ' active' : ''}`} onClick={() => setUserChoice('login')}>Login</button></span>
                    <span><button className={`tab${userChoice === 'signup' ? ' active' : ''}`} onClick={() => setUserChoice('signup')}>Sign Up</button></span>
                    <div>
                        {userChoice === 'signup'
                            ? (authConfig.signupEnabled ? <Signup /> : <p className="login-note">Signup is closed for this demo. Use the demo login on the Login tab instead.</p>)
                            : <AuthLogin />}
                    </div>
                </div>
            </div>
        </div>
    )
}
