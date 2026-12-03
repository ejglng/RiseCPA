
"use client";

import { useAuth } from "../../context/AuthContext";
import "./HomepageHeader.css";

export default function HomepageHeader() {

    const { profile, session, isLoading } = useAuth();

    // Get the current user's name
    const fullName =
        profile?.full_name ||
        session?.user?.user_metadata?.full_name ||
        "";

    // Convert backend roles into readable labels
    const roleLabels = {
        employee: "Employee",
        manager: "Manager",
        partner: "Partner"
    };

    const role = roleLabels[profile?.role] || "";

    // Generate avatar initials
    function getInitials(name) {

        if (!name.trim()) return "?";

        const words = name.trim().split(/\s+/);

        if (words.length === 1) {
            return words[0].slice(0, 2).toUpperCase();
        }

        return (
            words[0][0] +
            words[words.length - 1][0]
        ).toUpperCase();
    }

    const initials = getInitials(fullName);

    return (
        <div className="homepage-header">

            <h1 className="homepage-header__title">
                {isLoading
                    ? "Welcome back!"
                    : `Welcome back, ${fullName || "Guest"}!`}
            </h1>

            <div className="homepage-header__account">

                <div
                    className="homepage-header__avatar"
                    aria-hidden="true"
                >
                    {isLoading ? "..." : initials}
                </div>

                <div className="homepage-header__info">

                    <p className="homepage-header__name">
                        {isLoading
                            ? "Loading..."
                            : fullName || "Guest"}
                    </p>

                    <p className="homepage-header__role">
                        {role}
                        {role && profile?.is_admin
                            ? " · Admin"
                            : ""}
                    </p>

                </div>

            </div>

        </div>
    );
}
