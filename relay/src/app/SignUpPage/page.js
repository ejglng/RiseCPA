"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import "./signup.css";

import Input from "../../components/Input/Input";
import Button from "../../components/Button/Button";
import TextLink from "../../components/TextLink/TextLink";
import FormMessage from "../../components/FormMessage/FormMessage";

import { signUp } from "../../data/dataLayer";

export default function SignUpPage() {

    const router = useRouter();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [errorMessage, setErrorMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const [registrationStatus, setRegistrationStatus] =
        useState("idle");

    // Handle sign-up form submission
    async function handleSubmit(event) {

        event.preventDefault();

        if (isLoading) return;

        setErrorMessage("");

        // Validate required fields
        if (
            !fullName.trim() ||
            !email.trim() ||
            !password ||
            !confirmPassword
        ) {

            setErrorMessage(
                "Please complete all required fields."
            );

            return;

        }

        // Validate email format
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {

            setErrorMessage(
                "Please enter a valid email address."
            );

            return;

        }

        // Validate password length
        if (password.length < 8) {

            setErrorMessage(
                "Your password must be at least 8 characters long."
            );

            return;

        }

        // Validate password confirmation
        if (password !== confirmPassword) {

            setErrorMessage(
                "Passwords do not match."
            );

            return;

        }

        setIsLoading(true);

        try {

            // Create a new user account
            const result = await signUp({
                email: email.trim(),
                password: password,
                fullName: fullName.trim()
            });

            // Check whether email confirmation is required
            if (result.needsEmailConfirmation) {

                setRegistrationStatus("confirmation");

            } else {

                router.replace("/WorkspaceSetupPage");

            }

            setPassword("");
            setConfirmPassword("");

        } catch (error) {

            console.error("Sign-up failed:", error);

            const message = error.message || "";

            // Handle existing accounts
            if (
                error.code === "user_already_exists" ||
                message.toLowerCase().includes(
                    "already registered"
                )
            ) {

                setErrorMessage(
                    "An account with this email already exists. Please log in."
                );

            // Handle weak passwords
            } else if (error.code === "weak_password") {

                setErrorMessage(
                    "Please choose a stronger password."
                );

            // Handle network or configuration errors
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
                    "Unable to create your account. Please try again."
                );

            }

        } finally {

            setIsLoading(false);

        }

    }

    // Navigate to login page
    function handleLogin() {

        router.replace("/LoginPage");

    }

    return (
        <main className="signup">

            {/* Left brand section */}
            <section className="signup__brand">

                <img
                    className="signup__logo"
                    src="/images/login-logo.png"
                    alt="Relay"
                />

                <div className="signup__brand-content">

                    <img
                        className="signup__mockup"
                        src="/images/login-mockup.png"
                        alt="Relay dashboard preview"
                    />

                    <h2 className="signup__slogan">
                        Keep Your
                        <br />
                        Information Moving
                    </h2>

                    <h3 className="signup__subtitle">
                        AI-Assisted Document Management
                    </h3>

                    <p className="signup__description">
                        A clear process for submitting, reviewing,
                        publishing, and accessing documents.
                    </p>

                </div>

            </section>

            {/* Right sign-up section */}
            <section className="signup__panel">

                {/* Header */}
                <header className="signup__header">

                    <TextLink
                        href="#"
                        fontSize="14px"
                        icon="/icons/Arrow-login.png"
                    >
                        Need Help?
                    </TextLink>

                </header>

                {/* Main sign-up content */}
                <div className="signup__content">

                    {/* Default registration state */}
                    {registrationStatus === "idle" && (

                        <>

                            <div className="signup__intro">

                                <h1 className="signup__title">
                                    Create an Account
                                </h1>

                                <p className="signup__intro-text">
                                    Get started with your Relay workspace.
                                </p>

                            </div>

                            {/* Registration form */}
                            <form
                                className="signup__form"
                                onSubmit={handleSubmit}
                                noValidate
                                aria-busy={isLoading}
                            >

                                <FormMessage variant="error">
                                    {errorMessage}
                                </FormMessage>

                                <Input
                                    type="text"
                                    name="fullName"
                                    label="Full Name"
                                    placeholder="Enter your full name"
                                    value={fullName}
                                    disabled={isLoading}
                                    onChange={event =>
                                        setFullName(event.target.value)
                                    }
                                    required
                                />

                                <Input
                                    type="email"
                                    name="email"
                                    label="Email address"
                                    placeholder="Enter your email"
                                    value={email}
                                    disabled={isLoading}
                                    onChange={event =>
                                        setEmail(event.target.value)
                                    }
                                    required
                                />

                                <div className="signup__password-group">

                                    <Input
                                        type="password"
                                        name="password"
                                        label="Password"
                                        placeholder="Create a password"
                                        value={password}
                                        disabled={isLoading}
                                        onChange={event =>
                                            setPassword(event.target.value)
                                        }
                                        required
                                    />

                                    <p className="signup__password-hint">
                                        Use at least 8 characters.
                                    </p>

                                </div>

                                <Input
                                    type="password"
                                    name="confirmPassword"
                                    label="Confirm Password"
                                    placeholder="Confirm your password"
                                    value={confirmPassword}
                                    disabled={isLoading}
                                    onChange={event =>
                                        setConfirmPassword(
                                            event.target.value
                                        )
                                    }
                                    required
                                />

                                <Button
                                    variant="primary"
                                    type="submit"
                                    width="100%"
                                    fontSize="16px"
                                    disabled={isLoading}
                                >
                                    {isLoading
                                        ? "Creating account..."
                                        : "Sign up"}
                                </Button>

                            </form>

                            {/* Login link */}
                            <div className="signup__signup">

                                <span>
                                    Already have an account?
                                </span>

                                <TextLink
                                    href="/LoginPage"
                                    fontSize="14px"
                                    fontWeight="500"
                                >
                                    Log in
                                </TextLink>

                            </div>

                        </>

                    )}

                    {/* Email confirmation state */}
                    {registrationStatus === "confirmation" && (

                        <div className="signup__result">

                            <div className="signup__intro">

                                <h1 className="signup__title">
                                    Check Your Email
                                </h1>

                                <p className="signup__intro-text">
                                    Follow the confirmation link sent
                                    to your email address to continue.
                                </p>

                            </div>

                            <FormMessage variant="info">
                                Check your inbox and spam folder for
                                a confirmation email.
                            </FormMessage>

                            <p className="signup__result-email">
                                {email}
                            </p>

                            <Button
                                variant="primary"
                                width="100%"
                                fontSize="16px"
                                onClick={handleLogin}
                            >
                                Back to Login
                            </Button>

                        </div>

                    )}

                    {/* Workspace setup state */}
                    {registrationStatus === "workspace" && (

                        <div className="signup__result">

                            <div className="signup__intro">

                                <h1 className="signup__title">
                                    Account Created
                                </h1>

                                <p className="signup__intro-text">
                                    Your account is ready.
                                    The next step is to join or
                                    create a Relay workspace.
                                </p>

                            </div>

                            <FormMessage variant="success">
                                Your account has been created successfully.
                            </FormMessage>

                            <p className="signup__password-hint">
                                Workspace setup is not available yet.
                            </p>

                        </div>

                    )}

                </div>

                {/* Footer */}
                <footer className="signup__footer">

                    <div className="signup__footer-links">

                        <TextLink
                            href="#"
                            variant="secondary"
                            fontSize="12px"
                        >
                            Privacy Policy
                        </TextLink>

                        <span>·</span>

                        <TextLink
                            href="/SignUpPage"
                            fontSize="14px"
                            fontWeight="500"
                        >
                            Sign up
                        </TextLink>

                    </div>

                    <p className="signup__copyright">
                        © 2026 Relay. All rights reserved.
                    </p>

                </footer>

            </section>

        </main>
    )
}