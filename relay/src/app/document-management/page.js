"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import { useAuth } from "../../context/AuthContext";
import AppLayout from "../../components/AppLayout/AppLayout";
import SearchBar from "../../components/SearchBar/SearchBar";
import StatCards from "../../components/PublishedDocuments/StatCards";
import DocumentList from "../../components/DocumentManagement/DocumentList";
import DocumentDetails from "../../components/DocumentManagement/DocumentDetails";

import {
    getReviewQueue,
    getPublishQueue,
    getSubmission,
    getMySubmissions,
    searchDocuments,
    reviewSubmission,
    publish,
    sendBackForApproval
} from "../../data/dataLayer";

import "../../components/PublishedDocuments/published.css";
import "../../components/DocumentManagement/document-management.css";

// Format the date for the document list
function formatDate(value) {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-CA", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

// Convert backend submissions into list items
function formatDocument(doc) {
    const fileName = doc.file_name || doc.proposed_name || "";

    return {
        id: doc.id,
        name: doc.title || "Untitled",
        fileName,
        type: fileName.split(".").pop().toLowerCase(),
        version: doc.proposed_version || "—",
        updatedBy: doc.submitter?.full_name || "—",
        uploadedBy: doc.submitter?.full_name || "—",
        department: doc.department?.name || "—",
        departmentId: doc.department_id || doc.department?.code,
        location: `${doc.department?.name || "—"} / ${doc.category || "—"}`,
        date: formatDate(doc.updated_at || doc.created_at),
        submitted: formatDate(doc.created_at),
        timestamp: doc.updated_at || doc.created_at,
        status: doc.status
    };
}

function DocumentManagementContent() {

    const router = useRouter();
    const searchParams = useSearchParams();

    const {
        profile,
        isLoading: isAuthLoading,
        isAuthenticated
    } = useAuth();

    const requestedTab = searchParams.get("tab");
    const requestedId = searchParams.get("id");

    const tab =
        requestedTab === "review" ||
        requestedTab === "publish"
            ? requestedTab
            : profile?.role === "manager"
                ? "publish"
                : "review";

    const isReview = tab === "review";

    const [reviewQueue, setReviewQueue] = useState([]);
    const [publishQueue, setPublishQueue] = useState([]);

    const [publishedCount, setPublishedCount] = useState("—");
    const [submissionCount, setSubmissionCount] = useState("—");

    const [query, setQuery] = useState("");
    const [applied, setApplied] = useState("");
    const [sort, setSort] = useState("date");
    const [showFilters, setShowFilters] = useState(false);

    const [selectedId, setSelectedId] = useState(null);
    const [detail, setDetail] = useState(null);
    const [notes, setNotes] = useState("");
    const [viewingTag, setViewingTag] = useState("");

    const [loading, setLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);
    const [busy, setBusy] = useState(false);

    const [queueError, setQueueError] = useState("");
    const [detailError, setDetailError] = useState("");
    const [actionError, setActionError] = useState("");
    const [success, setSuccess] = useState("");
    const [refresh, setRefresh] = useState(0);

    const canReview = profile?.role === "partner";

    const publisherDepartments =
        profile?.publisher_department_ids || [];

    const canPublish =
        ["manager", "partner"].includes(profile?.role) &&
        publisherDepartments.length > 0;

    // Check authentication and workspace
    useEffect(() => {

        if (isAuthLoading) return;

        if (!isAuthenticated) {
            router.replace("/LoginPage");
            return;
        }

        if (!profile?.firm) {
            router.replace("/HomePageLayout");
            return;
        }

        if (!["manager", "partner"].includes(profile.role)) {
            router.replace("/HomePageLayout");
        }

    }, [profile, isAuthLoading, isAuthenticated, router]);

    // Load review and publish queues
    useEffect(() => {

        let cancelled = false;

        setReviewQueue([]);
        setPublishQueue([]);
        setPublishedCount("—");
        setSubmissionCount("—");
        setLoading(true);
        setQueueError("");

        if (
            isAuthLoading ||
            !profile?.firm ||
            !["manager", "partner"].includes(profile.role)
        ) {
            return;
        }

        async function loadData() {

            try {

                const departments =
                    profile.publisher_department_ids || [];

                const results = await Promise.allSettled([

                    profile.role === "partner"
                        ? getReviewQueue()
                        : Promise.resolve([]),

                    departments.length > 0
                        ? getPublishQueue()
                        : Promise.resolve([]),

                    getMySubmissions(),

                    searchDocuments({ limit: 51 })

                ]);

                if (cancelled) return;

                const [
                    reviewResult,
                    publishResult,
                    submissionResult,
                    publishedResult
                ] = results;

                if (reviewResult.status === "fulfilled") {

                    const rows = reviewResult.value
                        .filter(row => row.submission)
                        .map(row => row.submission);

                    const unique = [
                        ...new Map(
                            rows.map(row => [row.id, row])
                        ).values()
                    ];

                    setReviewQueue(unique);
                }

                if (publishResult.status === "fulfilled") {

                    setPublishQueue(
                        publishResult.value.filter(row =>
                            departments.includes(row.department_id)
                        )
                    );
                }

                if (submissionResult.status === "fulfilled") {
                    setSubmissionCount(
                        submissionResult.value.length
                    );
                }

                if (publishedResult.status === "fulfilled") {

                    const count = publishedResult.value.length;

                    setPublishedCount(
                        count > 50 ? "50+" : String(count)
                    );
                }

                if (
                    reviewResult.status === "rejected" ||
                    publishResult.status === "rejected"
                ) {
                    setQueueError(
                        "Some document queues could not be loaded."
                    );
                }

            } catch (error) {

                if (!cancelled) {
                    setQueueError(error.message);
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }

            }
        }

        loadData();

        return () => {
            cancelled = true;
        };

    }, [profile, isAuthLoading, refresh]);

    const queue = isReview
        ? reviewQueue
        : publishQueue;

    const filteredDocuments = queue
        .map(formatDocument)
        .filter(doc =>
            doc.name.toLowerCase().includes(
                applied.trim().toLowerCase()
            )
        )
        .sort((a, b) =>
            sort === "name"
                ? a.name.localeCompare(b.name)
                : new Date(b.timestamp || 0) -
                  new Date(a.timestamp || 0)
        );

    // Group publishing documents by department
    const groups = isReview
        ? null
        : Object.values(
            filteredDocuments.reduce((result, doc) => {

                const key =
                    doc.departmentId || doc.department;

                if (!result[key]) {
                    result[key] = {
                        id: key,
                        name: doc.department,
                        documents: []
                    };
                }

                result[key].documents.push(doc);

                return result;

            }, {})
        );

    // Select the document passed from the homepage
    useEffect(() => {

        if (loading) return;

        if (
            requestedId &&
            queue.some(doc => doc.id === requestedId)
        ) {
            setSelectedId(requestedId);
        } else {
            setSelectedId(queue[0]?.id || null);
        }

        setNotes("");
        setActionError("");

    }, [
        requestedId,
        tab,
        loading,
        reviewQueue,
        publishQueue
    ]);

    // Load the selected submission details
    useEffect(() => {

        let cancelled = false;

        setDetail(null);
        setDetailError("");
        setViewingTag("");

        if (
            loading ||
            !selectedId ||
            !queue.some(doc => doc.id === selectedId)
        ) {
            setDetailLoading(false);
            return;
        }

        setDetailLoading(true);

        async function loadDetail() {

            try {

                const result = await getSubmission(selectedId);

                if (cancelled) return;

                setDetail(result);

                // Use an existing valid suggestion if available
                const tags = [
                    "all_staff",
                    "managers_partners",
                    "partners_only"
                ];

                const suggested = result.suggested_viewing_tag;

                if (tags.includes(suggested)) {
                    setViewingTag(suggested);
                }

            } catch (error) {

                if (!cancelled) {
                    setDetailError(error.message);
                }

            } finally {

                if (!cancelled) {
                    setDetailLoading(false);
                }

            }
        }

        loadDetail();

        return () => {
            cancelled = true;
        };

    }, [
        selectedId,
        tab,
        loading,
        reviewQueue,
        publishQueue
    ]);

    // Change the task queue without changing user identity
    function changeTab(next) {

        setSelectedId(null);
        setDetail(null);
        setNotes("");
        setQuery("");
        setApplied("");
        setSuccess("");
        setActionError("");

        router.push(
            `/document-management?tab=${next}`
        );
    }

    function selectDocument(id) {

        if (busy) return;

        setNotes("");
        setSuccess("");
        setActionError("");

        router.replace(
            `/document-management?tab=${tab}&id=${id}`
        );
    }

    // Handle review and publish actions
    async function handleAction(action) {

        if (!detail || busy) return;

        setActionError("");
        setSuccess("");

        if (action === "preview") {

            if (!detail.fileUrl) {
                setActionError("No file is available.");
                return;
            }

            window.location.assign(detail.fileUrl);
            return;
        }

        setBusy(true);

        try {

            if (
                ["approve", "request-changes", "reject"]
                    .includes(action)
            ) {

                if (
                    !isReview ||
                    !canReview ||
                    detail.status !== "under_review" ||
                    !reviewQueue.some(doc => doc.id === detail.id)
                ) {
                    throw new Error(
                        "You do not have permission to review this document."
                    );
                }

                if (
                    action !== "approve" &&
                    !notes.trim()
                ) {
                    throw new Error(
                        "Please enter a reason in Review Notes."
                    );
                }

                const decision =
                    action === "request-changes"
                        ? "request_changes"
                        : action;

                const result = await reviewSubmission(
                    detail.id,
                    {
                        decision,
                        comment: notes.trim() || null
                    }
                );

                if (decision === "approve") {
                    setSuccess(
                        result.status === "approved"
                            ? "Document approved and ready to publish."
                            : "Approval recorded."
                    );
                } else {
                    setSuccess(
                        decision === "reject"
                            ? "Document rejected."
                            : "Changes requested successfully."
                    );
                }

            } else if (
                action === "publish" ||
                action === "send-back"
            ) {

                if (
                    isReview ||
                    detail.status !== "approved" ||
                    !publisherDepartments.includes(
                        detail.department_id
                    ) ||
                    !publishQueue.some(doc => doc.id === detail.id)
                ) {
                    throw new Error(
                        "You do not have permission to publish this document."
                    );
                }

                if (action === "publish") {

                    if (!viewingTag) {
                        throw new Error(
                            "Please select a viewing permission."
                        );
                    }

                    await publish(detail.id, {
                        viewingTag
                    });

                    setSuccess(
                        "Document published successfully."
                    );

                } else {

                    if (detail.change_type !== "minor") {
                        throw new Error(
                            "Only minor updates can be sent back for approval."
                        );
                    }

                    if (!notes.trim()) {
                        throw new Error(
                            "Please enter a reason."
                        );
                    }

                    await sendBackForApproval(
                        detail.id,
                        notes.trim()
                    );

                    setSuccess(
                        "Document sent back for approval."
                    );
                }
            }

            setNotes("");
            setSelectedId(null);
            setDetail(null);

            router.replace(
                `/document-management?tab=${tab}`
            );

            setRefresh(value => value + 1);

        } catch (error) {

            setActionError(
                error.message || "The action could not be completed."
            );

        } finally {
            setBusy(false);
        }
    }

    if (
        isAuthLoading ||
        !profile?.firm ||
        !["manager", "partner"].includes(profile.role)
    ) {
        return <p>Loading...</p>;
    }

    const selected =
        detail && detail.id === selectedId
            ? {
                ...formatDocument(detail),
                fileUrl: detail.fileUrl,
                changeType: detail.change_type
            }
            : null;

    return (
        <AppLayout>

            <div className="pd dm">

                <nav
                    className="pd-crumbs"
                    aria-label="Breadcrumb"
                >
                    <Link href="/HomePageLayout">
                        Home
                    </Link>
                    {" / "}
                    <Link href="/document-management">
                        Document Management
                    </Link>
                </nav>

                <div className="pd__body">

                    <header className="dm-title">

                        <div>
                            <h1>Document Management</h1>

                            <p>
                                {isReview
                                    ? "Review the documents assigned to you."
                                    : "Manage documents that are ready to publish."}
                            </p>
                        </div>

                        <label className="dm-role">

                            Queue

                            <select
                                className="pd-select"
                                value={tab}
                                disabled={busy}
                                onChange={event =>
                                    changeTab(event.target.value)
                                }
                            >
                                <option value="review">
                                    Pending Review
                                </option>

                                <option value="publish">
                                    Ready to Publish
                                </option>
                            </select>

                        </label>

                    </header>

                    <StatCards
                        stats={[
                            {
                                value: publishedCount,
                                label: "Published Documents"
                            },
                            {
                                value: loading
                                    ? "—"
                                    : String(queue.length)
                                        .padStart(2, "0"),
                                label: isReview
                                    ? "In Review"
                                    : "Ready to Publish"
                            },
                            {
                                value: submissionCount,
                                label: "My Submissions"
                            }
                        ]}
                        onUpload={() =>
                            router.push("/UploadPage")
                        }
                    />

                    <section
                        className="pd-filter"
                        aria-label="Search and filter"
                    >

                        <div className="pd-filter__search-row">

                            <div className="pd-filter__search">

                                <SearchBar
                                    placeholder="Search document"
                                    showFolder={false}
                                    showButton={false}
                                    value={query}
                                    onQueryChange={setQuery}
                                    onSubmit={() =>
                                        setApplied(query)
                                    }
                                />

                            </div>

                            <button
                                className="pd-btn"
                                type="button"
                                aria-expanded={showFilters}
                                onClick={() =>
                                    setShowFilters(value => !value)
                                }
                            >
                                Filter
                            </button>

                            <button
                                className="pd-btn"
                                type="button"
                                onClick={() =>
                                    setApplied(query)
                                }
                            >
                                Search
                            </button>

                        </div>

                        {showFilters && (

                            <div className="pd-filter__row">

                                <select
                                    className="pd-select"
                                    value={sort}
                                    onChange={event =>
                                        setSort(event.target.value)
                                    }
                                    aria-label="Sort by"
                                >
                                    <option value="date">
                                        Date (newest first)
                                    </option>

                                    <option value="name">
                                        Name (A–Z)
                                    </option>

                                </select>

                            </div>

                        )}

                    </section>

                    {queueError && (
                        <div role="alert">
                            <p>{queueError}</p>

                            <button
                                type="button"
                                onClick={() =>
                                    setRefresh(value => value + 1)
                                }
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {success && (
                        <p role="status" style={{ color: "#186c42" }}>
                            {success}
                        </p>
                    )}

                    {!loading && isReview && !canReview && (
                        <p>
                            Review tasks are assigned to partners.
                        </p>
                    )}

                    {!loading && !isReview && !canPublish && (
                        <p>
                            You do not have Publisher permissions.
                        </p>
                    )}

                    {loading ? (

                        <p role="status">
                            Loading documents...
                        </p>

                    ) : (

                        <div className="dm-main">

                            <DocumentList
                                title={
                                    isReview
                                        ? "Pending Review"
                                        : "Ready to Publish"
                                }
                                count={filteredDocuments.length}
                                documents={
                                    isReview
                                        ? filteredDocuments
                                        : null
                                }
                                groups={groups}
                                selectedId={selectedId}
                                onSelect={selectDocument}
                            />

                            <DocumentDetails
                                doc={selected}
                                mode={tab}
                                notes={notes}
                                onNotesChange={setNotes}
                                viewingTag={viewingTag}
                                onViewingTagChange={setViewingTag}
                                onAction={handleAction}
                                loading={detailLoading}
                                busy={busy}
                                error={detailError || actionError}
                            />

                        </div>

                    )}

                </div>

            </div>

        </AppLayout>
    );
}

export default function DocumentManagementPage() {

    return (
        <Suspense fallback={<p>Loading documents...</p>}>
            <DocumentManagementContent />
        </Suspense>
    );
}
