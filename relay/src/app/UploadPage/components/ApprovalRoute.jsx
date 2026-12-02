"use client";

import { useState, useEffect } from "react";

import "./Approval.css";

import Button from "../../../components/Button/Button";

import { getApprovalRoute } from "../../../data/dataLayer";

export default function ApprovalRoute({
    department,
    category,
    publishingRules = []
}) {

    const [route, setRoute] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const rule = publishingRules.find(
        item => item.category === category
    );

    const requiredCount =
        rule?.approvers_needed ?? 1;

    // Load the expected approval route
    useEffect(() => {

        let active = true;

        setRoute(null);
        setError("");

        if (!department || !category) {

            setIsLoading(false);
            return;

        }

        async function loadRoute() {

            setIsLoading(true);

            try {

                const result = await getApprovalRoute(
                    department,
                    category,
                    "new"
                );

                if (active) {

                    setRoute(result);

                }

            } catch (error) {

                if (active) {

                    console.error(
                        "Failed to load approval route:",
                        error
                    );

                    setError(
                        "Unable to load the approval route."
                    );

                }

            } finally {

                if (active) {

                    setIsLoading(false);

                }

            }

        }

        loadRoute();

        return () => {

            active = false;

        };

    }, [department, category, retryCount]);

    const approvers = route?.approvers || [];

    return (
        <section className="approval-panel">

            <div className="approval-panel__heading">

                <h2 className="approval-panel__title">
                    Approval Route
                </h2>

                <p className="approval-panel__description">
                    Preview the expected approval process
                    for this document.
                </p>

            </div>

            {!department || !category ? (

                <p className="approval-panel__message">
                    Select a department and category
                    to view the approval route.
                </p>

            ) : isLoading ? (

                <p
                    className="approval-panel__message"
                    role="status"
                >
                    Loading approval route...
                </p>

            ) : error ? (

                <>

                    <p
                        className="approval-panel__error"
                        role="alert"
                    >
                        {error}
                    </p>

                    <Button
                        variant="secondary"
                        onClick={() =>
                            setRetryCount(prev => prev + 1)
                        }
                    >
                        Try Again
                    </Button>

                </>

            ) : route && (

                <>

                    <div className="approval-panel__summary">

                        <span>Expected Approvers</span>

                        <strong>
                            {approvers.length} / {requiredCount}
                        </strong>

                    </div>

                    {approvers.map(approver => (

                        <div
                            key={approver.partner_id}
                            className="approval-panel__person"
                        >

                            <div className="approval-panel__avatar">

                                {(approver.partner_name || "?")
                                    .slice(0, 1)
                                    .toUpperCase()}

                            </div>

                            <div className="approval-panel__person-info">

                                <strong>
                                    {approver.partner_name}
                                </strong>

                                <span>
                                    {approver.assigned_as
                                        ?.replaceAll("_", " ")}
                                </span>

                                {approver.note && (

                                    <span>
                                        {approver.note}
                                    </span>

                                )}

                            </div>

                        </div>

                    ))}

                    {route.needs_choice ? (

                        <p className="approval-panel__warning">

                            Additional approvers may need to
                            be selected after submission.

                        </p>

                    ) : (

                        <p className="approval-panel__message">

                            Approvers are expected to be
                            assigned automatically.

                        </p>

                    )}

                    <p className="approval-panel__helper">

                        The final approval route is determined
                        when the document is submitted.

                    </p>

                </>

            )}

        </section>
    )
}