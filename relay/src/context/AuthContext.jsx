"use client";

import {
    createContext,
    useContext,
    useState,
    useEffect,
    useRef
} from "react";

import {
    getSession,
    getMyProfile,
    onAuthChange,
    signOut
} from "../data/dataLayer";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [session, setSession] = useState(null);
    const [profile, setProfile] = useState(null);

    const [isLoading, setIsLoading] = useState(true);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const [error, setError] = useState("");

    const requestId = useRef(0);

    // Retrieve the current session and user profile
    async function refreshProfile() {

        const currentRequest = ++requestId.current;

        setIsLoading(true);
        setError("");

        try {

            const currentSession = await getSession();

            if (currentRequest !== requestId.current) return;

            setSession(currentSession);

            // Allow pages to render without an authenticated user
            if (!currentSession) {

                setProfile(null);
                return;

            }

            const currentProfile = await getMyProfile();

            if (currentRequest !== requestId.current) return;

            setProfile(currentProfile);

        } catch (error) {

            if (currentRequest !== requestId.current) return;

            console.error("Authentication check failed:", error);

            setSession(null);
            setProfile(null);

            setError(
                "Unable to retrieve your account information."
            );

        } finally {

            if (currentRequest === requestId.current) {

                setIsLoading(false);

            }

        }

    }

    // Initialize authentication and listen for session changes
    useEffect(() => {

        let unsubscribe;
        let timeoutId;

        refreshProfile();

        try {

            unsubscribe = onAuthChange((event, nextSession) => {

                requestId.current += 1;

                clearTimeout(timeoutId);

                setSession(nextSession);
                setProfile(null);

                if (!nextSession) {

                    setError("");
                    setIsLoading(false);

                    return;

                }

                setIsLoading(true);

                // Fetch the profile outside the auth callback
                timeoutId = setTimeout(() => {

                    refreshProfile();

                }, 0);

            });

        } catch (error) {

            console.error(
                "Authentication listener failed:",
                error
            );

        }

        // Clean up the authentication listener
        return () => {

            requestId.current += 1;

            clearTimeout(timeoutId);

            if (unsubscribe) {
                unsubscribe();
            }

        };

    }, []);

    // Sign out the current user
    async function logout() {

        if (isLoggingOut) return false;

        setIsLoggingOut(true);
        setError("");

        try {

            await signOut();

            requestId.current += 1;

            setSession(null);
            setProfile(null);
            setIsLoading(false);

            return true;

        } catch (error) {

            console.error("Logout failed:", error);

            setError(
                "Unable to log out. Please try again."
            );

            return false;

        } finally {

            setIsLoggingOut(false);

        }

    }

    return (

        <AuthContext.Provider
            value={{
                session,
                profile,
                isLoading,
                isLoggingOut,
                isAuthenticated: Boolean(session),
                hasWorkspace: Boolean(profile?.firm),
                error,
                refreshProfile,
                logout
            }}
        >

            {children}

        </AuthContext.Provider>

    )
}

// Access shared authentication information
export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {

        throw new Error(
            "useAuth must be used within an AuthProvider."
        );

    }

    return context;

}