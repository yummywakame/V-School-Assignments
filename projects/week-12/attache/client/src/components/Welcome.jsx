import React, { useEffect, useState } from 'react'
import Modal from 'react-modal'
import Login from './Login.jsx'
import './transitionstyles.css'

const customStyles = {
    content: {
        top: '50%',
        left: '50%',
        right: 'auto',
        bottom: 'auto',
        marginRight: '-50%',
        transform: 'translate(-50%, -50%)',
        background: 'whitesmoke',
        overflow: 'auto',
        maxHeight: '95vh',
        maxWidth: '95vw'
    }
}

export default function Welcome() {
    const [modalIsOpen, setModalIsOpen] = useState(false)

    // As in 2019, the login box opens by itself after 4 seconds
    useEffect(() => {
        const timer = setTimeout(() => setModalIsOpen(true), 4000)
        return () => clearTimeout(timer)
    }, [])

    return (
        <div id="welcome-screen">
            <div className="outer-div">
                <div className="inner-div"></div>
            </div>
            <div className="z-content">
                <div className="vertical-align-parent">
                    <div className="vertical-align-child page-fade">
                        <Modal
                            ariaHideApp={false}
                            isOpen={modalIsOpen}
                            onRequestClose={() => setModalIsOpen(false)}
                            style={customStyles}
                            contentLabel="Log in"
                        >
                            <Login />
                            <div className="close-button" role="button" tabIndex={0} aria-label="Close" onClick={() => setModalIsOpen(false)} onKeyDown={e => e.key === "Enter" && setModalIsOpen(false)}><span className="hidden">Close</span></div>
                        </Modal>
                        {!modalIsOpen && (
                            <>
                                <h1>&lt;tt&gt;ché</h1>
                                <button onClick={() => setModalIsOpen(true)}>Login / Signup</button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
