
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { getDepartments } from "../../data/dataLayer";

import "./TopBarSearch.css";

export default function TopBarSearch() {

    const router = useRouter();

    const { profile, isLoading } = useAuth();

    const [keyword, setKeyword] = useState("");
    const [department, setDepartment] = useState("all");
    const [departments, setDepartments] = useState([]);

    const userId = profile?.user_id;
    const firmId = profile?.firm?.id;

    // Load departments from the backend
    useEffect(() => {

        let cancelled = false;

        setDepartments([]);
        setDepartment("all");

        if (isLoading || !userId || !firmId) return;

        async function loadDepartments() {

            try {

                const results = await getDepartments();

                if (!cancelled) {
                    setDepartments(results || []);
                }

            } catch (error) {

                if (!cancelled) {
                    console.error(
                        "Failed to load search departments:",
                        error
                    );
                }

            }
        }

        loadDepartments();

        return () => {
            cancelled = true;
        };

    }, [userId, firmId, isLoading]);

    // Navigate to the document search results
    function handleSubmit(event) {

        event.preventDefault();

        const params = new URLSearchParams();

        if (keyword.trim()) {
            params.set("q", keyword.trim());
        }

        if (department !== "all") {
            params.set("department", department);
        }

        const search = params.toString();

        router.push(
            search
                ? `/find-documents?${search}`
                : "/find-documents"
        );
    }

    return (
        <form
            className="topbar-search"
            onSubmit={handleSubmit}
        >

            <img
                className="topbar-search__icon"
                src="/icons/search.svg"
                alt=""
            />

            <input
                className="topbar-search__input"
                type="text"
                placeholder="Search document"
                aria-label="Search document"
                value={keyword}
                onChange={event =>
                    setKeyword(event.target.value)
                }
            />

            <select
                className="topbar-search__select"
                aria-label="Department"
                value={department}
                onChange={event =>
                    setDepartment(event.target.value)
                }
            >

                <option value="all">
                    All departments
                </option>

                {departments.map(item => (

                    <option
                        key={item.id}
                        value={item.id}
                    >
                        {item.name}
                    </option>

                ))}

            </select>

            <button
                className="topbar-search__button"
                type="submit"
                aria-label="Search"
            >

                <img
                    src="/icons/arrow-right.svg"
                    alt=""
                />

            </button>

        </form>
    );
}
