import React, { useEffect, useRef } from 'react'
import logoPink from '../gfx/mix-what-you-have-pink.svg'
import logoBlue from '../gfx/mix-what-you-have-blue.svg'

const NEW_SITE = 'https://mixwhatyouhave.com/'

const readSaved = (key) => {
    try {
        return window.localStorage.getItem(key)
    } catch {
        return null
    }
}

const rememberSeen = () => {
    try {
        window.localStorage.setItem('newSiteNoticeSeen', 'true')
    } catch {
        // Storage is blocked, so the notice shows again next time
    }
}

// Shown once per browser, to point visitors to the new website
const NewSiteNotice = () => {
    const dialog = useRef(null)

    useEffect(() => {
        if (readSaved('newSiteNoticeSeen')) return undefined
        // On a first visit the welcome screen gets its moment before the notice opens
        const firstVisit = !readSaved('welcomeHidden') && !readSaved('theme')
        const timer = setTimeout(() => {
            if (dialog.current && !dialog.current.open) dialog.current.showModal()
        }, firstVisit ? 3000 : 500)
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
                <img className="new-site-notice__logo new-site-notice__logo--pink" src={logoPink} alt="Mix What You Have" />
                <img className="new-site-notice__logo new-site-notice__logo--blue" src={logoBlue} alt="Mix What You Have" />
                <p>
                    Cocktail Royale is now Mix What You Have. Tell it which bottles you have,
                    and it finds the cocktails you can make.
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
