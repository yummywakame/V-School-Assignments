import React, { useEffect, useRef } from 'react'
import logo from '../images/new-site-logo.svg'

const NEW_SITE = 'https://dailytarot.yummywakame.com/'

// Other demos on this domain share the same localStorage, so the key names this app
const SEEN_KEY = 'dailyTarotNewSiteNoticeSeen'

const wasSeen = () => {
    try {
        return Boolean(window.localStorage.getItem(SEEN_KEY))
    } catch {
        return false
    }
}

const rememberSeen = () => {
    try {
        window.localStorage.setItem(SEEN_KEY, 'true')
    } catch {
        // Storage is blocked, so the notice shows again next time
    }
}

// Shown once per browser, to point visitors to the new website
const NewSiteNotice = () => {
    const dialog = useRef(null)

    useEffect(() => {
        if (wasSeen()) return undefined
        const timer = setTimeout(() => {
            if (dialog.current && !dialog.current.open) dialog.current.showModal()
        }, 500)
        return () => clearTimeout(timer)
    }, [])

    const close = () => dialog.current.close()

    // Only a click on the backdrop has the dialog itself as its target
    const handleClick = (event) => {
        if (event.target === dialog.current) close()
    }

    return (
        <dialog
            ref={dialog}
            className="new-site-notice"
            aria-labelledby="new-site-notice-title"
            onClose={rememberSeen}
            onClick={handleClick}
        >
            <div className="new-site-notice__body">
                <h2 id="new-site-notice-title">We have a new home!</h2>
                <div className="new-site-notice__logo">
                    <img src={logo} alt="" />
                    <span>Daily Tarot</span>
                </div>
                <p>
                    Daily Tarot has been redesigned, with a fresh look, more decks
                    and a page for every card.
                </p>
                <p>This is the original version, kept here as a demo.</p>
                <a className="new-site-notice__go" href={NEW_SITE} onClick={rememberSeen}>
                    Visit the new site
                </a>
                <button type="button" className="new-site-notice__stay" onClick={close}>
                    Stay on the old site
                </button>
            </div>
        </dialog>
    )
}

export default NewSiteNotice
