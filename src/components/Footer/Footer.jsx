import "./Footer.css";

export default function Footer() {
    return (
        <footer className='footer'>
            <nav className='footer__nav'>
                <a
                    className='footer__link'
                    href='#'
                >
                    Published Resources
                </a>

                <a
                    className='footer__link'
                    href='#'
                >
                    My OneDrive
                </a>

                <a
                    className='footer__link'
                    href='#'
                >
                    Help
                </a>
            </nav>
        </footer>
    );
}
