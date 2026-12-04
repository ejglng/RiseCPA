
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";

import PendingTile from "../PendingTile/PendingTile";
import DocReview from "../DocReview/DocReview";

import {
    getReviewQueue,
    getPublishQueue
} from "../../data/dataLayer";

// Get a file icon based on its extension
function getFileIcon(fileName = "") {

    const extension = fileName
        .split(".")
        .pop()
        .toLowerCase();

    const icons = {
        doc: "/icons/files/docx.svg",
        docx: "/icons/files/docx.svg",
        pdf: "/icons/files/pdf.svg",
        xls: "/icons/files/xlsx.svg",
        xlsx: "/icons/files/xlsx.svg",
        ppt: "/icons/files/pptx.svg",
        pptx: "/icons/files/pptx.svg"
    };

    return icons[extension] || "/icons/files/generic.svg";
}

// Format card numbers
function formatCount(count) {
    return String(count).padStart(2, "0");
}

export default function PendingReviewPanel() {

    const { profile, isLoading: isAuthLoading } = useAuth();

    const [reviewQueue, setReviewQueue] = useState([]);
    const [publishQueue, setPublishQueue] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    // Load tasks for the current user
    useEffect(() => {

        let cancelled = false;

        setReviewQueue([]);
        setPublishQueue([]);
        setErrorMessage("");
        setIsLoading(true);

        if (isAuthLoading) return;

        if (!profile?.user_id || !profile?.firm) {
            setIsLoading(false);
            return;
        }

        async function loadQueues() {

            try {

                const publisherDepartments =
                    profile.publisher_department_ids || [];

                const [reviewRows, publishRows] = await Promise.all([

                    // Review tasks assigned to the current partner
                    profile.role === "partner"
                        ? getReviewQueue()
                        : Promise.resolve([]),

                    // Approved submissions available to publishers
                    publisherDepartments.length > 0
                        ? getPublishQueue()
                        : Promise.resolve([])

                ]);

                if (cancelled) return;

                const uniqueReviews = [
                    ...new Map(
                        reviewRows
                            .filter(row => row.submission)
                            .map(row => [
                                row.submission.id,
                                row.submission
                            ])
                    ).values()
                ];

                const allowedPublishRows = publishRows.filter(
                    row => publisherDepartments.includes(
                        row.department_id
                    )
                );

                setReviewQueue(uniqueReviews);
                setPublishQueue(allowedPublishRows);

            } catch (error) {

                if (cancelled) return;

                console.error(
                    "Failed to load pending documents:",
                    error
                );

                setErrorMessage(
                    "Unable to load pending documents."
                );

            } finally {

                if (!cancelled) {
                    setIsLoading(false);
                }

            }
        }

        loadQueues();

        return () => {
            cancelled = true;
        };

    }, [profile, isAuthLoading, retryCount]);

    // Prepare review and publish documents for display
    const documents = [

        ...reviewQueue.map(document => ({
            id: document.id,
            title: document.title,
            status: "Pending Review",
            fileIcon: getFileIcon(
                document.proposed_name || ""
            ),
            action: "Review",
            href: `/document-management?tab=review&id=${document.id}`
        })),

        ...publishQueue.map(document => ({
            id: document.id,
            title: document.title,
            status: "Ready to Publish",
            fileIcon: getFileIcon(
                document.file_name ||
                document.proposed_name ||
                ""
            ),
            action: "Publish",
            href: `/document-management?tab=publish&id=${document.id}`
        }))

    ];

    return (
        <div className="homepage__pending-col">

            <p className="homepage__section-heading">
                Pending Review &amp; Publish
            </p>

            {/* Summary cards */}
            <div className="homepage__pending-tiles-row">

                <PendingTile
                    amount={
                        isLoading || errorMessage
                            ? "—"
                            : formatCount(reviewQueue.length)
                    }
                    action="In Review"
                    href="/document-management?tab=review"
                />

                <PendingTile
                    amount={
                        isLoading || errorMessage
                            ? "—"
                            : formatCount(publishQueue.length)
                    }
                    action="Ready to Publish"
                    href="/document-management?tab=publish"
                />

            </div>

            {/* Pending document cards */}
            <div className="homepage__doc-review-list">

                {isLoading ? (

                    <p role="status">
                        Loading documents...
                    </p>

                ) : errorMessage ? (

                    <div role="alert">

                        <p>{errorMessage}</p>

                        <button
                            type="button"
                            onClick={() =>
                                setRetryCount(count => count + 1)
                            }
                        >
                            Try Again
                        </button>

                    </div>

                ) : documents.length === 0 ? (

                    <p>No pending documents.</p>

                ) : (

                    documents.slice(0, 4).map(document => (

                        <DocReview
                            key={document.id}
                            title={document.title}
                            status={document.status}
                            fileIcon={document.fileIcon}
                            action={document.action}
                            href={document.href}
                        />

                    ))

                )}

            </div>

        </div>
    );
}
