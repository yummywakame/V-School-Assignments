import React from 'react'

const About = () => {

    return (
        <main id="page-wrap">
            <h2>About Daily Tarot</h2>

            <div className="card purple-bg" id="about">
                <h2>Why this app?</h2>
                <p><i>This was my final project as a student for the Full-Stack MERN course (January 2019 Cohort) at <a href="https://vschool.io">V School</a>, taught by <a href="https://coursework.vschool.io/author/nate-jensen/">Nate Jensen</a>.</i></p>
                <p>We were required to create a JavaScript app in React in one week that includes: </p>
                <ul>
                    <li>Full back-end and front-end servers</li>
                    <li>Token-based user authentication</li>
                    <li>Custom MongoDB Database using Mongoose</li>
                    <li>Custom JSON API created from scratch</li>
                    <li>The ability to read, add, edit and delete database records</li>
                    <li>Components that use Protected Routes</li>
                    <li>Utilize Props, Providers and Consumers</li>
                </ul>
                <p>This is the original version, kept here as a demo. Daily Tarot has since been redesigned from the ground up: see the new version at <a href="https://dailytarot.yummywakame.com">dailytarot.yummywakame.com</a>.</p>

                <h2>Author</h2>
                <h4>OLIVIA MEIRING</h4>
                <p className="center-stuff">
                    Website: <a href="https://yummy-wakame.com">yummy-wakame.com</a><br />
                    GitHub: <a href="https://github.com/yummywakame">github.com/yummywakame</a><br />
                    LinkedIn: <a href="https://www.linkedin.com/in/oliviameiring/">linkedin.com/in/oliviameiring</a>
                </p>

                <h2>Credits</h2>
                <p>The card images are the Rider-Waite tarot deck, drawn by Pamela Colman Smith under the direction of A. E. Waite and first published in 1909. The artwork is in the public domain.</p>
                <p>The scans were restored by Steve P. (<a href="https://steve-p.org/cards/RWSa.html">steve-p.org</a>) and come from the <a href="https://github.com/mixvlad/TarotCards">mixvlad/TarotCards</a> repository on GitHub.</p>
                <p>The card meanings and descriptions were written for Daily Tarot. When this app was first built it used <a href="https://amzn.to/2G6kELm">The Universal Fantasy Tarot Deck</a> and card text from <a href="https://www.biddytarot.com">Biddy Tarot</a>.</p>
                <p>The responsive burger menu was created with the help of <a href="https://github.com/negomi/react-burger-menu">React Burger Menu</a>.</p>

            </div>
        </main>
    )
}

export default About