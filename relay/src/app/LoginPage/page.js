import "./login.css";

export default function LoginPage() {

    return (
        <main className="login">

            {/* Left section */}
            <section className="login__brand">

                <img
                    className="login__logo"
                    src="/images/login-logo.png"
                    alt="Relay"
                />

                <div className="login__brand-content">

                    <img
                        className="login__mockup"
                        src="/images/login-mockup.png"
                        alt="Relay dashboard preview"
                    />

                    <h2 className="login__slogan">
                        Keep Your
                        <br />
                        Information Moving
                    </h2>

                    <h3 className="login__subtitle">
                        AI-Assisted Document Management
                    </h3>

                    <p className="login__description">
                        A clear process for submitting, reviewing,
                        publishing, and accessing documents.
                    </p>

                </div>

            </section>

            {/* Right login section */}
            <section className="login__panel">

                <header 
                    className="login__header"
                    icon="/icons/Arrow-login.png">
                    Need Help?
                </header>

                <div className="login__content">
                    <h1>Welcome Back</h1>
                </div>

                <footer className="login__footer">
                    Privacy Policy | Terms of Use
                </footer>

            </section>

        </main>
    )
}