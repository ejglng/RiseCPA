
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";

export default function HomePage() {

    const router = useRouter();

    const {
        profile,
        isLoading,
        isAuthenticated,
        error,
        refreshProfile
    } = useAuth();

    // Map backend roles to their homepage routes
    const roleRoutes = {
        employee: "/HomePageLayout/Employee",
        manager: "/HomePageLayout/Manager",
        partner: "/HomePageLayout/Partner"
    };

    const targetRoute = roleRoutes[profile?.role];

    // Redirect users based on their authentication and role
    useEffect(() => {

        if (isLoading || error) return;

        if (!isAuthenticated) {
            router.replace("/LoginPage");
            return;
        }

        if (!profile?.firm) {
            router.replace("/WorkspaceSetupPage");
            return;
        }

        if (targetRoute) {
            router.replace(targetRoute);
        }

    }, [
        isLoading,
        error,
        isAuthenticated,
        profile,
        targetRoute,
        router
    ]);

    return (
        <main
            style={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "16px"
            }}
        >
            {error ? (
                <>
                    <p>{error}</p>

                    <button onClick={refreshProfile}>
                        Try Again
                    </button>
                </>
            ) : !isLoading &&
                isAuthenticated &&
                profile?.firm &&
                !targetRoute ? (

                <p>Unable to determine your account role.</p>

            ) : (

                <p role="status">
                    Loading your workspace...
                </p>

            )}
        </main>
    );
}
