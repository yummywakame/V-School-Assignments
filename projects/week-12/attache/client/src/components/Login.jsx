import React, { useState } from 'react'
import AuthLogin from './AuthLogin.jsx'
import Signup from './Signup.jsx'
import { useListData } from '../context/BigDataProvider.jsx'
import { errorMessage } from '../lib/api.js'

export default function Login() {
    const { authConfig, demoLogin } = useListData()
    const [userChoice, setUserChoice] = useState('login')
    const [demoError, setDemoError] = useState('')

    const tryDemo = () => demoLogin().catch(err => setDemoError(errorMessage(err)))

    return (
        <div>
            <div id="login-screen">
                <div className="center-crop">
                    <h1>&lt;tt&gt;ché</h1>
                    <span><button className={`tab${userChoice === 'login' ? ' active' : ''}`} onClick={() => setUserChoice('login')}>Login</button></span>
                    <span><button className={`tab${userChoice === 'signup' ? ' active' : ''}`} onClick={() => setUserChoice('signup')}>Sign Up</button></span>
                    <div>
                        {userChoice === 'signup'
                            ? (authConfig.signupEnabled ? <Signup /> : <p className="login-note">Signup is closed for this demo. Try the demo instead!</p>)
                            : <AuthLogin />}
                    </div>
                    {authConfig.demoEnabled && (
                        <div className="demo-login">
                            <button type="button" onClick={tryDemo}>Try the demo</button>
                            <p className="login-note">Look around Jay Bloggs' admin pages. Changes aren't saved.</p>
                            {demoError && <p className="error">{demoError}</p>}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
