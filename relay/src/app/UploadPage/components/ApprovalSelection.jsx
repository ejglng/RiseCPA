"use client";

import { useState, useEffect, useRef } from "react";

import "./Approval.css";

import Button from "../../../components/Button/Button";

import {
    getApprovalRoute,
    chooseApprovers,
    getSubmission
} from "../../../data/dataLayer";

export default function ApprovalSelection({
    submissionId,
    department,
    category,
    publishingRules = [],
    onUpdate
}) {

    const [partners, setPartners] = useState([]);
    const [assigned, setAssigned] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [retryCount, setRetryCount] = useState(0);

    const savingRef = useRef(false);

    const rule = publishingRules.find(
        item => item.category === category
    );

    const requiredCount =
        rule?.approvers_needed ?? 1;

    const remainingCount = Math.max(
        0,
        requiredCount - assigned.length
    );

    // Load the saved submission and available partners
    useEffect(() => {

        let active = true;

        async function loadPartners() {

            setIsLoading(true);
            setError("");
            setSelectedIds([]);

            try {

                const [route, record] = await Promise.all([

                    getApprovalRoute(
                        department,
                        category,
                        "new"
                    ),

                    getSubmission(submissionId)

                ]);

                if (!active) return;

                if (record.status !== "submitted") {

                    onUpdate({
                        status: record.status,
                        needs_approvers: false
                    });

                    return;

                }

                setAssigned(record.signoffs || []);

                setPartners(
                    route.available_partners || []
                );

            } catch (error) {

                if (active) {

                    console.error(
                        "Failed to load available partners:",
                        error
                    );

                    setError(
                        "Unable to load available approvers."
                    );

                }

            } finally {

                if (active) {

                    setIsLoading(false);

                }

            }

        }

        loadPartners();

        return () => {

            active = false;

        };

    }, [
        submissionId,
        department,
        category,
        retryCount
    ]);

    // Update selected partner IDs
    function handleSelect(partnerId, checked) {

        setSelectedIds(prev => {

            if (!checked) {

                return prev.filter(
                    id => id !== partnerId
                );

            }

            if (prev.length >= remainingCount) {

                return prev;

            }

            return [...new Set([...prev, partnerId])];

        });

    }

    // Assign additional approvers
    async function handleConfirm() {

        if (
            savingRef.current ||
            !selectedIds.length
        ) return;

        savingRef.current = true;

        setIsSaving(true);
        setError("");
        setMessage("");

        try {

            const result = await chooseApprovers(
                submissionId,
                selectedIds
            );

            if (!result?.status) {

                throw new Error(
                    "No approval status was returned."
                );

            }

            // Update the existing submission
            onUpdate(result);

            setSelectedIds([]);

            if (result.needs_approvers) {

                setMessage(
                    "The submission is still waiting for enough approvers. Refresh the available partner list."
                );

                setRetryCount(prev => prev + 1);

            }

        } catch (error) {

            console.error(
                "Failed to assign approvers:",
                error
            );

            setError(
                "Unable to confirm approvers. Refresh the list to check the latest submission status."
            );

        } finally {

            savingRef.current = false;

            setIsSaving(false);

        }

    }

    return (
        <section className="approval-panel">

            <div className="approval-panel__heading">

                <h2 className="approval-panel__title">
                    Choose Additional Approvers
                </h2>

                <p className="approval-panel__description">

                    Your document has been submitted,
                    but additional approvers are required
                    before the review can begin.

                </p>

            </div>

            {isLoading ? (

                <p
                    className="approval-panel__message"
                    role="status"
                >
                    Loading available partners...
                </p>

            ) : (

                <>

                    <div className="approval-panel__summary">

                        <span>Assigned Approvers</span>

                        <strong>
                            {assigned.length} / {requiredCount}
                        </strong>

                    </div>

                    {assigned.length > 0 && (

                        <div className="approval-panel__list">

                            <h3>
                                Currently Assigned
                            </h3>

                            {assigned.map(person => (

                                <div
                                    key={person.id}
                                    className="approval-panel__person"
                                >

                                    <div className="approval-panel__person-info">

                                        <strong>
                                            {person.partner?.full_name ||
                                                "Assigned Partner"}
                                        </strong>

                                        <span>
                                            {person.assigned_as
                                                ?.replaceAll("_", " ")}
                                        </span>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                    {!error && partners.length > 0 && (

                        <div className="approval-panel__list">

                            <h3>Available Partners</h3>

                            <p className="approval-panel__helper">

                                Select up to {remainingCount}
                                {" "}additional approver(s).

                                Do not select partners who
                                are already assigned.

                            </p>

                            {partners.map(partner => (

                                <label
                                    key={partner.user_id}
                                    className="approval-panel__option"
                                >

                                    <input
                                        type="checkbox"
                                        checked={
                                            selectedIds.includes(
                                                partner.user_id
                                            )
                                        }
                                        disabled={
                                            isSaving ||
                                            (
                                                !selectedIds.includes(
                                                    partner.user_id
                                                ) &&
                                                selectedIds.length >=
                                                    remainingCount
                                            )
                                        }
                                        onChange={event =>
                                            handleSelect(
                                                partner.user_id,
                                                event.target.checked
                                            )
                                        }
                                    />

                                    <span>
                                        {partner.full_name}
                                    </span>

                                </label>

                            ))}

                        </div>

                    )}

                    {!error && partners.length === 0 && (

                        <p className="approval-panel__warning">

                            No available partners were found.
                            Your submission will remain saved
                            until approvers become available.

                        </p>

                    )}

                </>

            )}

            {message && (

                <p
                    className="approval-panel__message"
                    role="status"
                >
                    {message}
                </p>

            )}

            {error && (

                <p
                    className="approval-panel__error"
                    role="alert"
                >
                    {error}
                </p>

            )}

            <div className="approval-panel__actions">

                <Button
                    variant="secondary"
                    disabled={isLoading || isSaving}
                    onClick={() => {

                        setMessage("");
                        setRetryCount(prev => prev + 1);

                    }}
                >
                    Refresh
                </Button>

                <Button
                    variant="primary"
                    disabled={
                        isLoading ||
                        isSaving ||
                        !selectedIds.length
                    }
                    onClick={handleConfirm}
                >

                    {isSaving
                        ? "Assigning..."
                        : "Confirm Approvers"}

                </Button>

            </div>

        </section>
    )
}