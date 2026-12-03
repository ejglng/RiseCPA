"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";

import "../SignUpPage/signup.css";
import "./workspace-setup.css";

import Input from "../../components/Input/Input";
import Button from "../../components/Button/Button";
import TextLink from "../../components/TextLink/TextLink";
import FormMessage from "../../components/FormMessage/FormMessage";

import {
    getSession,
    getMyProfile,
    joinFirm,
    createFirm
} from "../../data/dataLayer";

export default function WorkspaceSetupPage() {

    const router = useRouter();
    const { refreshProfile } = useAuth();

    const [mode, setMode] = useState("select");

    const [fullName, setFullName] = useState("");
    const [inviteCode, setInviteCode] = useState("");
    const [firmName, setFirmName] = useState("");
    const [role, setRole] = useState("partner");

    const [errorMessage, setErrorMessage] = useState("");

    const [isLoading, setIsLoading] = useState(false);
    const [isChecking, setIsChecking] = useState(true);
    const [sessionReady, setSessionReady] = useState(false);

    // Check the current authentication session
    async function checkSession() {

        setIsChecking(true);
        setSessionReady(false);
        setErrorMessage("");

        try {

            const session = await getSession();

            // Require authentication before workspace setup
            if (!session) {

                router.replace("/LoginPage");
                return;

            }

            // Check whether the user already belongs to a workspace
            const profile = await getMyProfile();

            if (profile?.firm) {

                router.replace("/HomePageLayout");
                return;

            }

            // Retrieve the name entered during registration
            setFullName(
                session.user?.user_metadata?.full_name || ""
            );

            setSessionReady(true);

        } catch (error) {

            console.error("Session check failed:", error);

            setErrorMessage(
                "Unable to verify your account. Please try again."
            );

        } finally {

            setIsChecking(false);

        }

    }

    useEffect(() => {

        checkSession();

    }, []);

    // Change the workspace setup mode
    function handleModeChange(nextMode) {

        setErrorMessage("");
        setMode(nextMode);

    }

    // Join or create a workspace
    async function handleSubmit(event) {

        event.preventDefault();

        if (isLoading || !sessionReady) return;

        setErrorMessage("");

        if (!fullName.trim()) {

            setErrorMessage(
                "Please enter your full name."
            );

            return;

        }

        if (mode === "join" && !inviteCode.trim()) {

            setErrorMessage(
                "Please enter your invitation code."
            );

            return;

        }

        if (mode === "create" && !firmName.trim()) {

            setErrorMessage(
                "Please enter your company name."
            );

            return;

        }

        if (mode !== "join" && mode !== "create") {
            return;
        }

        setIsLoading(true);

        try {

            if (mode === "join") {

                // Join an existing workspace as an employee
                await joinFirm(
                    inviteCode.trim().toUpperCase(),
                    fullName.trim()
                );

            }

            if (mode === "create") {

                // Create a new workspace
                await createFirm({
                    firmName: firmName.trim(),
                    fullName: fullName.trim(),
                    role: role
                });

            }

            // Confirm that workspace setup is complete
            const profile = await getMyProfile();

            if (!profile?.firm) {

                throw new Error(
                    "Workspace profile is unavailable."
                );

            }

            // Refresh the shared profile after workspace setup
            await refreshProfile();

            // Navigate to the role-based homepage
            router.replace("/HomePageLayout");

        } catch (error) {

            console.error("Workspace setup failed:", error);

            const message =
                error.message?.toLowerCase() || "";

            if (
                mode === "join" &&
                message.includes("invite")
            ) {

                setErrorMessage(
                    "Unable to join with this invitation code. Please check the code and try again."
                );

            } else if (
                message.includes("fetch") ||
                message.includes("network") ||
                error.code === "config"
            ) {

                setErrorMessage(
                    "Unable to connect to the server. Please try again later."
                );

            } else {

                setErrorMessage(
                    mode === "join"
                        ? "Unable to join the workspace. Please try again."
                        : "Unable to create the workspace. Please try again."
                );

            }

        } finally {

            setIsLoading(false);

        }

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

            {/* Right workspace setup section */}
            <section className="signup__panel">

                <header className="signup__header">

                    <TextLink
                        href="#"
                        fontSize="14px"
                        icon="/icons/Arrow-login.png"
                    >
                        Need Help?
                    </TextLink>

                </header>

                <div className="signup__content">

                    {/* Session loading state */}
                    {isChecking && (

                        <div role="status">

                            <h1 className="signup__title">
                                Setting Up Your Workspace
                            </h1>

                            <p className="signup__intro-text">
                                Checking your account...
                            </p>

                        </div>

                    )}

                    {/* Session error state */}
                    {!isChecking && !sessionReady && (

                        <div className="workspace-setup__options">

                            <FormMessage variant="error">
                                {errorMessage}
                            </FormMessage>

                            <Button
                                variant="primary"
                                width="100%"
                                onClick={checkSession}
                            >
                                Try Again
                            </Button>

                            <TextLink href="/LoginPage">
                                Back to Login
                            </TextLink>

                        </div>

                    )}

                    {/* Workspace selection */}
                    {!isChecking &&
                        sessionReady &&
                        mode === "select" && (

                        <>

                            <div className="signup__intro">

                                <h1 className="signup__title">
                                    Set Up Your Workspace
                                </h1>

                                <p className="signup__intro-text">
                                    Join your company's existing workspace
                                    or create a new one.
                                </p>

                            </div>

                            <div className="workspace-setup__options">

                                <button
                                    type="button"
                                    className="workspace-setup__option"
                                    onClick={() =>
                                        handleModeChange("join")
                                    }
                                >

                                    <h2>Join a Workspace</h2>

                                    <p>
                                        Use an invitation code provided
                                        by your company.
                                    </p>

                                    <span>Continue →</span>

                                </button>

                                <button
                                    type="button"
                                    className="workspace-setup__option"
                                    onClick={() =>
                                        handleModeChange("create")
                                    }
                                >

                                    <h2>Create a Workspace</h2>

                                    <p>
                                        Set up a new workspace
                                        for your company.
                                    </p>

                                    <span>Continue →</span>

                                </button>

                            </div>

                        </>

                    )}

                    {/* Join or create workspace form */}
                    {!isChecking &&
                        sessionReady &&
                        mode !== "select" && (

                        <>

                            <div className="signup__intro">

                                <h1 className="signup__title">

                                    {mode === "join"
                                        ? "Join a Workspace"
                                        : "Create a Workspace"}

                                </h1>

                                <p className="signup__intro-text">

                                    {mode === "join"
                                        ? "Enter your company's invitation code."
                                        : "Enter your company information to get started."}

                                </p>

                            </div>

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
                                    label="Full Name"
                                    name="fullName"
                                    placeholder="Enter your full name"
                                    value={fullName}
                                    disabled={isLoading}
                                    onChange={event =>
                                        setFullName(event.target.value)
                                    }
                                    required
                                />

                                {/* Join workspace fields */}
                                {mode === "join" && (

                                    <>

                                        <Input
                                            label="Invitation Code"
                                            name="inviteCode"
                                            placeholder="Enter invitation code"
                                            value={inviteCode}
                                            disabled={isLoading}
                                            onChange={event =>
                                                setInviteCode(
                                                    event.target.value
                                                )
                                            }
                                            required
                                        />

                                        <p className="workspace-setup__hint">
                                            Ask your workspace administrator
                                            for an invitation code.
                                        </p>

                                    </>

                                )}

                                {/* Create workspace fields */}
                                {mode === "create" && (

                                    <>

                                        <Input
                                            label="Company Name"
                                            name="firmName"
                                            placeholder="Enter your company name"
                                            value={firmName}
                                            disabled={isLoading}
                                            onChange={event =>
                                                setFirmName(
                                                    event.target.value
                                                )
                                            }
                                            required
                                        />

                                        <div className="workspace-setup__field">

                                            <label htmlFor="role">
                                                Your Role
                                            </label>

                                            <select
                                                id="role"
                                                name="role"
                                                value={role}
                                                disabled={isLoading}
                                                onChange={event =>
                                                    setRole(
                                                        event.target.value
                                                    )
                                                }
                                            >

                                                <option value="partner">
                                                    Partner
                                                </option>

                                                <option value="manager">
                                                    Manager
                                                </option>

                                            </select>

                                        </div>

                                        <p className="workspace-setup__hint">
                                            You will become the administrator
                                            of your new workspace.
                                        </p>

                                    </>

                                )}

                                <Button
                                    variant="primary"
                                    type="submit"
                                    width="100%"
                                    fontSize="16px"
                                    disabled={isLoading}
                                >

                                    {isLoading
                                        ? "Setting up workspace..."
                                        : mode === "join"
                                            ? "Join Workspace"
                                            : "Create Workspace"}

                                </Button>

                                <Button
                                    variant="secondary"
                                    type="button"
                                    width="100%"
                                    disabled={isLoading}
                                    onClick={() =>
                                        handleModeChange("select")
                                    }
                                >
                                    Back
                                </Button>

                            </form>

                        </>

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
                            href="#"
                            variant="secondary"
                            fontSize="12px"
                        >
                            Terms of Use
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