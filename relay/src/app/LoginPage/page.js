import "./login.css";

export default function LoginPage() {

    return (
        <main className="login">

            {/* Left section */}
            <section className="login__brand">
                <img
                    className="login__brand-image"
                    src="/images/login-brand.png"
                    alt="Relay – Keep Your Information Moving. AI-Assisted Document Management."
                />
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