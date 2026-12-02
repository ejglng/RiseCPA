"use client";

import { useState } from "react";

import "./NamingPreview.css";

import Button from "../../../components/Button/Button";

import { previewName } from "../../../data/dataLayer";

export default function NamingPreview({
    form,
    isFormValid
}) {

    const [preview, setPreview] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // Generate the proposed document name
    async function handlePreview() {

        if (!isFormValid || isLoading) return;

        setIsLoading(true);
        setErrorMessage("");
        setPreview(null);

        try {

            const result = await previewName({
                title: form.documentName.trim(),
                department_id: form.department,
                category: form.category,
                folder_id: form.folder,
                period: form.period.trim(),
                change_type: "new"
            });

            if (!result?.proposed_name) {

                throw new Error(
                    "No proposed document name was returned."
                );

            }

            setPreview(result);

        } catch (error) {

            console.error(
                "Failed to generate document name:",
                error
            );

            setErrorMessage(
                "Unable to generate a document name. Please try again."
            );

        } finally {

            setIsLoading(false);

        }

    }

    return (
        <section className="naming-preview">

            {/* Panel heading */}
            <div className="naming-preview__heading">

                <h2 className="naming-preview__title">
                    Document Naming Preview
                </h2>

                <p className="naming-preview__description">
                    Generate a standardized document name based
                    on your company's publishing rules.
                </p>

            </div>

            {/* Default state */}
            {!preview && !isLoading && !errorMessage && (

                <p className="naming-preview__message">

                    {isFormValid
                        ? "Your document details are ready for a naming preview."
                        : "Complete the required document details to generate a preview."}

                </p>

            )}

            {/* Loading state */}
            {isLoading && (

                <p
                    className="naming-preview__message"
                    role="status"
                >
                    Generating document name...
                </p>

            )}

            {/* Error state */}
            {errorMessage && (

                <p
                    className="naming-preview__error"
                    role="alert"
                >
                    {errorMessage}
                </p>

            )}

            {/* Preview result */}
            {preview && (

                <div className="naming-preview__result">

                    <div className="naming-preview__name">

                        <span className="naming-preview__label">
                            Proposed Document Name
                        </span>

                        <p className="naming-preview__filename">
                            {preview.proposed_name}
                        </p>

                    </div>

                    <div className="naming-preview__details">

                        <div className="naming-preview__row">

                            <span>Proposed Version</span>

                            <strong>
                                {preview.proposed_version ?? "—"}
                            </strong>

                        </div>

                        <div className="naming-preview__row">

                            <span>Change Type</span>

                            <strong>
                                New Document
                            </strong>

                        </div>

                    </div>

                    <p className="naming-preview__note">
                        The final document name and version are
                        determined by the publishing process.
                    </p>

                </div>

            )}

            {/* Generate preview button */}
            <div className="naming-preview__actions">

                <Button
                    variant="secondary"
                    disabled={!isFormValid || isLoading}
                    onClick={handlePreview}
                >

                    {isLoading
                        ? "Generating..."
                        : preview
                            ? "Refresh Preview"
                            : errorMessage
                                ? "Try Again"
                                : "Generate Preview"}

                </Button>

            </div>

        </section>
    )
}