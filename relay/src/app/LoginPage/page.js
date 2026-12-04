"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import "./login.css";

import Input from "../../components/Input/Input";
import Button from "../../components/Button/Button";
import TextLink from "../../components/TextLink/TextLink";
import FormMessage from "../../components/FormMessage/FormMessage";

import { signIn } from "../../data/dataLayer";

export default function LoginPage() {

    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [errorMessage, setErrorMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);


    async function handleSubmit(event) {

        event.preventDefault();

        if (isLoading) return;

        setErrorMessage("");

        if (!email.trim() || !password) {

            setErrorMessage(
                "Please enter your email and password."
            );

            return;

        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {

            setErrorMessage(
                "Please enter a valid email address."
            );

            return;

        }

        setIsLoading(true);

        try {

            const profile = await signIn(
                email.trim(),
                password
            );

            if (!profile?.firm) {

                setErrorMessage(
                    "Your account is not connected to a workspace. Please contact your administrator."
                );

                return;

            }

            router.replace("/");

        } catch (error) {

            console.error("Login failed:", error);

            const message = error.message || "";

            if (
                error.code === "invalid_credentials" ||
                message.toLowerCase().includes(
                    "invalid login credentials"
                )
            ) {

                setErrorMessage(
                    "Invalid email or password. Please try again."
                );

            } else if (
                error.code === "email_not_confirmed" ||
                message.toLowerCase().includes(
                    "email not confirmed"
                )
            ) {

                setErrorMessage(
                    "Please confirm your email address before logging in."
                );

            } else if (
                error.code === "config" ||
                message.toLowerCase().includes("fetch") ||
                message.toLowerCase().includes("network")
            ) {

                setErrorMessage(
                    "Unable to connect to the server. Please try again later."
                );

            } else {

                setErrorMessage(
                    "Unable to log in. Please try again."
                );

            }

        } finally {

            setIsLoading(false);

        }

    }

    return (
        <main className="login">

            {/* Left brand section */}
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

                {/* Header */}
                <header className="login__header">

                    <TextLink
                        href="#"
                        fontSize="14px"
                        icon="/icons/Arrow-login.png"
                    >
                        Need Help?
                    </TextLink>

                </header>

                {/* Main login content */}
                <div className="login__content">

                    <div className="login__intro">

                        <h1 className="login__title">
                            Welcome Back
                        </h1>

                        <p className="login__intro-text">
                            Log in to your Relay workspace.
                        </p>

                    </div>

                    {/* Login form */}
                    <form
                        className="login__form"
                        onSubmit={handleSubmit}
                        noValidate
                        aria-busy={isLoading}
                    >

                        <FormMessage variant="error">
                            {errorMessage}
                        </FormMessage>

                        <Input
                            type="email"
                            name="email"
                            label="Email address"
                            placeholder="Enter your email"
                            value={email}
                            disabled={isLoading}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            required
                        />

                        <div className="login__password-group">

                            <Input
                                type="password"
                                name="password"
                                label="Password"
                                placeholder="Enter your password"
                                value={password}
                                disabled={isLoading}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                                required
                            />

                            <div className="login__forgot">

                                <TextLink
                                    href="#"
                                    fontSize="14px"
                                >
                                    Forgot password?
                                </TextLink>

                            </div>

                        </div>

                        <Button
                            variant="primary"
                            type="submit"
                            width="100%"
                            fontSize="16px"
                            disabled={isLoading}
                        >
                            {isLoading
                                ? "Logging in..."
                                : "Log in"}
                        </Button>

                    </form>

                    {/* Sign up */}
                    <div className="login__signup">

                        <span>Don't have an account?</span>

                        <TextLink
                            href="#"
                            fontSize="14px"
                            fontWeight="500"
                        >
                            Sign up
                        </TextLink>

                    </div>

                </div>

                {/* Footer */}
                <footer className="login__footer">

                    <div className="login__footer-links">

                        <TextLink
                            href="#"
                            variant="secondary"
                            fontSize="12px"
                        >
                            Privacy Policy
                        </TextLink>

                        <span>·</span>

                        <TextLink
                            href="#"
                            variant="secondary"
                            fontSize="12px"
                        >
                            Terms of Use
                        </TextLink>

                    </div>

                    <p className="login__copyright">
                        © 2026 Relay. All rights reserved.
                    </p>

                </footer>

            </section>

        </main>
    )
}