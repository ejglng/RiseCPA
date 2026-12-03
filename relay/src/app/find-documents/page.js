"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import AppLayout from "../../components/AppLayout/AppLayout";
import SelectField from "../../components/SelectField/SelectField";
import SearchBar from "../../components/SearchBar/SearchBar";
import DocDetails from "../../components/DocDetails/DocDetails";

import { useAuth } from "../../context/AuthContext";

import {
    searchDocuments,
    getDepartments,
    getPublishingRules,
    getDocument,
    getFileLink
} from "../../data/dataLayer";

import "./FindDocuments.css";

const fileIcons = {
    docx: "/icons/files/docx.svg",
    doc: "/icons/files/docx.svg",
    xlsx: "/icons/files/xlsx.svg",
    xls: "/icons/files/xlsx.svg",
    pdf: "/icons/files/pdf.svg",
    pptx: "/icons/files/pptx.svg",
    ppt: "/icons/files/pptx.svg"
};

// Get the file icon from its extension
function getFileIcon(fileName = "") {
    const extension = fileName.split(".").pop().toLowerCase();

    return fileIcons[extension] || "/icons/files/generic.svg";
}

// Format database dates
function formatDate(value, showDay = true) {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-CA", {
        month: "short",
        year: "numeric",
        ...(showDay ? { day: "numeric" } : {})
    });
}

function FindDocumentsContent() {

    const router = useRouter();
    const searchParams = useSearchParams();

    const {
        profile,
        isLoading: isAuthLoading,
        isAuthenticated,
        error: authError
    } = useAuth();

    // Read search and filter values from the URL
    const query = searchParams.get("q") || "";
    const department = searchParams.get("department") || "";
    const category = searchParams.get("category") || "";
    const year = searchParams.get("year") || "";

    const userId = profile?.user_id;
    const firmId = profile?.firm?.id;

    const [keyword, setKeyword] = useState(query);

    // Backend data
    const [documents, setDocuments] = useState([]);
    const [departmentOptions, setDepartmentOptions] = useState([]);
    const [categoryOptions, setCategoryOptions] = useState([]);

    // Loading and error states
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [filterError, setFilterError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    // Document details
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [documentDetails, setDocumentDetails] = useState(null);
    const [detailsError, setDetailsError] = useState("");
    const [isOpeningFile, setIsOpeningFile] = useState(false);
    const [fileError, setFileError] = useState("");

    const selectedId = selectedDocument?.id;

    const currentYear = new Date().getFullYear();

    const yearOptions = Array.from(
        { length: 10 },
        (_, index) => ({
            value: String(currentYear - index),
            label: String(currentYear - index)
        })
    );

    // Require an authenticated user
    useEffect(() => {
        if (isAuthLoading || authError) return;

        if (!isAuthenticated) {
            router.replace("/LoginPage");
        } else if (!firmId) {
            router.replace("/WorkspaceSetupPage");
        }

    }, [
        isAuthLoading,
        isAuthenticated,
        firmId,
        authError,
        router
    ]);

    // Keep the search input synchronized with the URL
    useEffect(() => {
        setKeyword(query);
    }, [query]);

    // Load department and category options
    useEffect(() => {

        let cancelled = false;

        setDepartmentOptions([]);
        setCategoryOptions([]);
        setFilterError("");

        if (isAuthLoading || !userId || !firmId) return;

        async function loadOptions() {

            try {
                const [departments, rules] = await Promise.all([
                    getDepartments(),
                    getPublishingRules()
                ]);

                if (cancelled) return;

                setDepartmentOptions(
                    departments.map(item => ({
                        value: item.id,
                        label: item.name
                    }))
                );

                setCategoryOptions(
                    rules.map(item => ({
                        value: item.category,
                        label: item.category
                    }))
                );

            } catch (error) {
                if (cancelled) return;

                console.error("Failed to load filters:", error);
                setFilterError("Unable to load filter options.");
            }
        }

        loadOptions();

        return () => {
            cancelled = true;
        };

    }, [isAuthLoading, userId, firmId, retryCount]);

    // Load documents using the current search and filters
    useEffect(() => {

        let cancelled = false;

        setDocuments([]);
        setSelectedDocument(null);
        setDocumentDetails(null);
        setErrorMessage("");

        if (isAuthLoading || !userId || !firmId) return;

        async function loadDocuments() {

            setIsLoading(true);

            try {
                const results = await searchDocuments({
                    query,
                    departmentId: department || undefined,
                    category: category || undefined,
                    year: year || undefined
                });

                if (cancelled) return;

                setDocuments(results || []);

            } catch (error) {
                if (cancelled) return;

                console.error("Document search failed:", error);

                setErrorMessage(
                    "Unable to load documents. Please try again."
                );

            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        loadDocuments();

        return () => {
            cancelled = true;
        };

    }, [
        query,
        department,
        category,
        year,
        userId,
        firmId,
        isAuthLoading,
        retryCount
    ]);

    // Load the selected document's real details
    useEffect(() => {

        let cancelled = false;

        setDocumentDetails(null);
        setDetailsError("");
        setFileError("");

        if (!selectedId || !userId || isAuthLoading) return;

        async function loadDetails() {

            try {
                const result = await getDocument(selectedId);

                if (!cancelled) {
                    setDocumentDetails(result);
                }

            } catch (error) {
                if (cancelled) return;

                console.error("Document details failed:", error);
                setDetailsError("Unable to load document details.");
            }
        }

        loadDetails();

        return () => {
            cancelled = true;
        };

    }, [selectedId, userId, isAuthLoading]);

    // Update search parameters and reload results
    function updateSearch(changes) {

        const params = new URLSearchParams(
            searchParams.toString()
        );

        Object.entries(changes).forEach(([key, value]) => {

            if (value) {
                params.set(key, value);
            } else {
                params.delete(key);
            }

        });

        const search = params.toString();

        router.push(
            search
                ? `/find-documents?${search}`
                : "/find-documents"
        );
    }

    // Submit a new keyword search
    function handleSearchSubmit({ query }) {
        updateSearch({ q: query.trim() });
    }

    // Open the current published document
    async function handleOpenFile() {

        if (!documentDetails?.current || isOpeningFile) {
            return;
        }

        setIsOpeningFile(true);
        setFileError("");

        try {

            const url = await getFileLink(
                documentDetails.current,
                { download: false }
            );

            window.location.assign(url);

        } catch (error) {

            console.error("Failed to open document:", error);

            setFileError(
                "Unable to open this file. Please try again."
            );

        } finally {

            setIsOpeningFile(false);

        }
    }

    // Clear filters while keeping the search keyword
    function handleClearFilters() {
        updateSearch({
            department: "",
            category: "",
            year: ""
        });
    }

    // Prepare document details for the drawer
    const activeDocument = documentDetails || selectedDocument;

    const details = activeDocument ? [
        {
            label: "Version",
            value: activeDocument.current_version || "—"
        },
        {
            label: "Department",
            value: activeDocument.department?.name || "—"
        },
        {
            label: "Location",
            value: [
                activeDocument.department?.name,
                "Published",
                activeDocument.filed_under?.name
            ].filter(Boolean).join(" / ")
        },
        {
            label: "Period",
            value: activeDocument.period || "—"
        },
        {
            label: "Owner",
            value: activeDocument.owner?.full_name || "—"
        },
        {
            label: "Published",
            value: formatDate(activeDocument.first_published_at)
        },
        {
            label: "Last updated",
            value: formatDate(activeDocument.last_published_at)
        }
    ] : [];

    if (isAuthLoading || !userId || !firmId || authError) {
        return (
            <AppLayout>
                <p role="status">
                    {authError || "Loading your workspace..."}
                </p>
            </AppLayout>
        );
    }

    return (
        <>
            <AppLayout>

                <section className="find-documents">

                    {/* Page heading */}
                    <header className="find-documents__header">

                        <h1>
                            {query ? "Search Results" : "Find Documents"}
                        </h1>

                        <p>
                            Search every Published folder you have access to.
                            Click a document for its details.
                        </p>

                    </header>

                    {/* Search and filters */}
                    <div className="find-documents__controls">

                        <div className="find-documents__search">

                            <SearchBar
                                placeholder="Search by title, file name, description or tag"
                                showFolder={false}
                                showButton={false}
                                className="find-documents__search-bar"
                                value={keyword}
                                onQueryChange={setKeyword}
                                onSubmit={handleSearchSubmit}
                            />

                            <button
                                type="button"
                                className="find-documents__search-button"
                                onClick={() =>
                                    handleSearchSubmit({ query: keyword })
                                }
                            >
                                Search
                            </button>

                        </div>

                        <div className="find-documents__filters">

                            <SelectField
                                id="department"
                                label="Department"
                                placeholder="All departments"
                                options={departmentOptions}
                                value={department}
                                onChange={event =>
                                    updateSearch({
                                        department: event.target.value
                                    })
                                }
                            />

                            <SelectField
                                id="category"
                                label="Category"
                                placeholder="All categories"
                                options={categoryOptions}
                                value={category}
                                onChange={event =>
                                    updateSearch({
                                        category: event.target.value
                                    })
                                }
                            />

                            <SelectField
                                id="year"
                                label="Year"
                                placeholder="Any year"
                                options={yearOptions}
                                value={year}
                                onChange={event =>
                                    updateSearch({
                                        year: event.target.value
                                    })
                                }
                            />

                            <button
                                type="button"
                                className="find-documents__clear-button"
                                onClick={handleClearFilters}
                            >
                                Clear filters
                            </button>

                        </div>

                    </div>

                    {filterError && (
                        <p role="alert">{filterError}</p>
                    )}

                    {/* Document results */}
                    <section className="find-documents__results">

                        <p className="find-documents__count">
                            {isLoading
                                ? "Searching documents..."
                                : errorMessage
                                    ? "Search unavailable"
                                    : `${documents.length}${documents.length === 50 ? "+" : ""} documents`}
                        </p>

                        {errorMessage && (
                            <div role="alert">

                                <p>{errorMessage}</p>

                                <button
                                    type="button"
                                    className="find-documents__search-button"
                                    onClick={() =>
                                        setRetryCount(count => count + 1)
                                    }
                                >
                                    Try Again
                                </button>

                            </div>
                        )}

                        {!isLoading && !errorMessage && (

                            <div className="find-documents__table-wrapper">

                                <table
                                    className="find-documents__table"
                                    aria-label="Document search results"
                                >

                                    <colgroup>
                                        <col className="find-documents__col-name" />
                                        <col className="find-documents__col-category" />
                                        <col className="find-documents__col-department" />
                                        <col className="find-documents__col-published" />
                                        <col className="find-documents__col-modified" />
                                    </colgroup>

                                    <thead>
                                        <tr>
                                            <th scope="col">Name</th>
                                            <th scope="col">Category</th>
                                            <th scope="col">Department</th>
                                            <th scope="col">Published</th>
                                            <th scope="col">Last updated</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {documents.length === 0 && (
                                            <tr>
                                                <td colSpan={5}>
                                                    No documents found.
                                                </td>
                                            </tr>
                                        )}

                                        {documents.map(document => (

                                            <tr key={document.id}>

                                                <td>
                                                    <div className="find-documents__file">

                                                        <img
                                                            className="find-documents__file-icon"
                                                            src={getFileIcon(
                                                                document.current_name || ""
                                                            )}
                                                            alt=""
                                                        />

                                                        <div className="find-documents__file-info">

                                                            <p className="find-documents__file-name">

                                                                <button
                                                                    type="button"
                                                                    className="find-documents__file-link"
                                                                    onClick={() =>
                                                                        setSelectedDocument(document)
                                                                    }
                                                                >
                                                                    {document.title}
                                                                </button>

                                                                <span className="find-documents__file-version">
                                                                    {document.current_version}
                                                                </span>

                                                            </p>

                                                            <p className="find-documents__file-path">
                                                                {[
                                                                    document.department?.name,
                                                                    "Published"
                                                                ].filter(Boolean).join(" / ")}
                                                            </p>

                                                        </div>

                                                    </div>
                                                </td>

                                                <td>{document.category}</td>

                                                <td>
                                                    {document.department?.name || "—"}
                                                </td>

                                                <td>
                                                    {formatDate(
                                                        document.first_published_at,
                                                        false
                                                    )}
                                                </td>

                                                <td>
                                                    {formatDate(
                                                        document.last_published_at
                                                    )}
                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </section>

                </section>

            </AppLayout>

            {/* Document details drawer */}
            {selectedDocument && activeDocument && (

                <div
                    className="find-documents__drawer-overlay"
                    onClick={() => setSelectedDocument(null)}
                >

                    <aside
                        className="find-documents__drawer"
                        onClick={event => event.stopPropagation()}
                    >

                        {detailsError && (
                            <p role="alert">{detailsError}</p>
                        )}

                        <DocDetails
                            title={activeDocument.title}
                            fileName={
                                activeDocument.current?.file_name ||
                                activeDocument.current_name
                            }
                            fileIcon={getFileIcon(
                                activeDocument.current?.file_name ||
                                activeDocument.current_name ||
                                ""
                            )}
                            versionTag={activeDocument.current_version}
                            categoryTag={activeDocument.category}
                            desc={activeDocument.description || ""}
                            details={details}
                            onClose={() =>
                                setSelectedDocument(null)
                            }
                            onOpenFile={
                                documentDetails?.current
                                    ? handleOpenFile
                                    : undefined
                            }
                            isOpening={isOpeningFile}
                            fileError={fileError}
                        />

                    </aside>

                </div>

            )}

        </>
    );
}

export default function FindDocumentsPage() {
    return (
        <Suspense fallback={<p>Loading documents...</p>}>
            <FindDocumentsContent />
        </Suspense>
    );
}
