"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import "./TopBar.css";

import TopBarItem from "./TopBarItem";
import TopBarSearch from "./TopBarSearch";
import NotificationPanel from "./NotificationPanel";

import { useAuth } from "../../context/AuthContext";

export default function TopBar() {

    const router = useRouter();

    // Shared authentication information
    const {
        session,
        profile,
        isLoading,
        isLoggingOut,
        isAuthenticated,
        logout
    } = useAuth();

    // Temporary notification data
    const notifications = [
        {
            id: 1,
            message: 'Minor update "Expense Form" is in the publish queue.',
            date: "Nov 26, 2025"
        },
        {
            id: 2,
            message: '"Travel Reimbursement Form" is ready to publish.',
            date: "Nov 26, 2025"
        },
        {
            id: 3,
            message: '"Accounts Payable Process" is ready to publish.',
            date: "Nov 23, 2025"
        }
    ];

    // Dropdown states
    const [isNotificationOpen, setIsNotificationOpen] =
        useState(false);

    const [isAccountOpen, setIsAccountOpen] =
        useState(false);

    const [accountError, setAccountError] =
        useState("");

    const notificationRef = useRef(null);
    const accountRef = useRef(null);

    // Current user information
    const fullName =
        profile?.full_name ||
        session?.user?.user_metadata?.full_name ||
        "";

    const email =
        profile?.email ||
        session?.user?.email ||
        "";

    const roleLabels = {
        employee: "Employee",
        manager: "Manager",
        partner: "Partner"
    };

    const role =
        roleLabels[profile?.role] || "";

    const firmName =
        profile?.firm?.name || "";

    // Generate avatar initials
    function getInitials(name) {

        if (!name.trim()) return "?";

        const words = name.trim().split(/\s+/);

        if (words.length === 1) {

            return words[0]
                .slice(0, 2)
                .toUpperCase();

        }

        return (
            words[0][0] +
            words[words.length - 1][0]
        ).toUpperCase();

    }

    const initials = getInitials(fullName);

    // Toggle notification panel
    function toggleNotification() {

        setIsNotificationOpen(prev => !prev);
        setIsAccountOpen(false);

    }

    // Toggle account dropdown
    function toggleAccount() {

        setIsAccountOpen(prev => !prev);
        setIsNotificationOpen(false);
        setAccountError("");

    }

    // Close dropdowns when clicking outside
    useEffect(() => {

        function handleOutsideClick(event) {

            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target)
            ) {

                setIsNotificationOpen(false);

            }

            if (
                accountRef.current &&
                !accountRef.current.contains(event.target)
            ) {

                setIsAccountOpen(false);

            }

        }

        // Close dropdowns with the Escape key
        function handleKeyDown(event) {

            if (event.key === "Escape") {

                setIsNotificationOpen(false);
                setIsAccountOpen(false);

            }

        }

        document.addEventListener(
            "mousedown",
            handleOutsideClick
        );

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {

            document.removeEventListener(
                "mousedown",
                handleOutsideClick
            );

            document.removeEventListener(
                "keydown",
                handleKeyDown
            );

        };

    }, []);

    // Navigate to the login page
    function handleLogin() {

        setIsAccountOpen(false);

        router.push("/LoginPage");

    }

    // Profile navigation placeholder
    function handleProfile() {

        setIsAccountOpen(false);

        console.log("Navigate to My Profile");

    }

    // Settings navigation placeholder
    function handleSettings() {

        setIsAccountOpen(false);

        console.log("Navigate to Settings");

    }

    // Sign out the current user
    async function handleLogout() {

        if (isLoggingOut) return;

        setAccountError("");

        const success = await logout();

        if (success) {

            setIsAccountOpen(false);

            router.replace("/LoginPage");

        } else {

            setAccountError(
                "Unable to log out. Please try again."
            );

        }

    }

    return (
        <header className="topbar">

            {/* Logo */}
            <div className="topbar__left">

                <img
                    className="topbar__logo"
                    src="/icons/Relay_LOGO.svg"
                    alt="Relay"
                />

            </div>

            {/* Global search */}
            <div className="topbar__center">

                <TopBarSearch />

            </div>

            {/* Top bar actions */}
            <div className="topbar__right">

                <TopBarItem
                    icon="/icons/Settings.svg"
                    label="Settings"
                    size={50}
                    onClick={handleSettings}
                />

                {/* Notifications */}
                <div
                    className="topbar__notification"
                    ref={notificationRef}
                >

                    <TopBarItem
                        icon="/icons/Notification_normal.svg"
                        label="Notifications"
                        size={50}
                        onClick={toggleNotification}
                    />

                    {isNotificationOpen && (

                        <NotificationPanel
                            notifications={notifications}
                        />

                    )}

                </div>

                <TopBarItem
                    icon="/icons/Guide_Top.svg"
                    label="User Guide"
                    size={50}
                />

                {/* User account */}
                <div
                    className="topbar__account"
                    ref={accountRef}
                >

                    <button
                        type="button"
                        className="topbar__avatar"
                        onClick={toggleAccount}
                        aria-label="User account"
                        aria-expanded={isAccountOpen}
                        aria-controls="topbar-account-panel"
                    >

                        {isLoading
                            ? "..."
                            : initials}

                    </button>

                    {/* Account dropdown */}
                    {isAccountOpen && (

                        <div
                            id="topbar-account-panel"
                            className="topbar__account-dropdown"
                        >

                            {/* Loading state */}
                            {isLoading ? (

                                <div className="topbar__account-info">

                                    <p
                                        className="topbar__account-message"
                                        role="status"
                                    >
                                        Loading account information...
                                    </p>

                                </div>

                            ) : isAuthenticated ? (

                                <>

                                    {/* User information */}
                                    <div className="topbar__account-info">

                                        <div className="topbar__account-user">

                                            <div className="topbar__account-avatar">

                                                {initials}

                                            </div>

                                            <div className="topbar__account-details">

                                                <p className="topbar__account-name">

                                                    {fullName || "User"}

                                                </p>

                                                <p className="topbar__account-email">

                                                    {email}

                                                </p>

                                            </div>

                                        </div>

                                        {role && (

                                            <p className="topbar__account-role">

                                                {role}

                                                {profile?.is_admin
                                                    ? " · Admin"
                                                    : ""}

                                            </p>

                                        )}

                                        {firmName && (

                                            <p className="topbar__account-firm">

                                                {firmName}

                                            </p>

                                        )}

                                    </div>

                                    <div className="topbar__account-divider" />

                                    {/* Account navigation */}
                                    <div className="topbar__account-actions">

                                        <button
                                            type="button"
                                            className="topbar__account-item"
                                            onClick={handleProfile}
                                        >
                                            My Profile
                                        </button>

                                        <button
                                            type="button"
                                            className="topbar__account-item"
                                            onClick={handleSettings}
                                        >
                                            Settings
                                        </button>

                                    </div>

                                    <div className="topbar__account-divider" />

                                    {/* Logout */}
                                    <div className="topbar__account-actions">

                                        <button
                                            type="button"
                                            className="topbar__account-item topbar__account-item--danger"
                                            disabled={isLoggingOut}
                                            onClick={handleLogout}
                                        >

                                            {isLoggingOut
                                                ? "Logging out..."
                                                : "Log out"}

                                        </button>

                                        {accountError && (

                                            <p
                                                className="topbar__account-error"
                                                role="alert"
                                            >

                                                {accountError}

                                            </p>

                                        )}

                                    </div>

                                </>

                            ) : (

                                /* Guest state */
                                <>

                                    <div className="topbar__account-info">

                                        <p className="topbar__account-name">

                                            Guest

                                        </p>

                                        <p className="topbar__account-message">

                                            Log in to access your workspace.

                                        </p>

                                    </div>

                                    <div className="topbar__account-divider" />

                                    <div className="topbar__account-actions">

                                        <button
                                            type="button"
                                            className="topbar__account-item topbar__account-item--primary"
                                            onClick={handleLogin}
                                        >
                                            Log in
                                        </button>

                                    </div>

                                </>

                            )}

                        </div>

                    )}

                </div>

            </div>

        </header>
    )
}