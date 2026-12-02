import "./AISuggestionPanel.css";

import Button from "../../../components/Button/Button";

export default function AISuggestionPanel({
    suggestions,
    status = "idle",
    options,
    onApply,
    onRetry
}) {

    const {
        departmentOptions,
        categoryOptions,
        folderOptions
    } = options;

    // Convert option values into readable labels
    function getLabel(options, value) {

        return options.find(
            option => option.value === value
        )?.label || "Unknown option";

    }

    // Viewing permission labels
    const viewingLabels = {
        all_staff: "All Staff",
        managers_partners: "Managers and Partners",
        partners_only: "Partners Only"
    };

    // Read the AI response
    const metadata = suggestions?.suggestions;

    // Prepare suggestion items
    const items = metadata ? [

        {
            label: "Suggested Document Name",
            data: metadata.title
        },
        {
            label: "Suggested Department",
            data: metadata.department_id,
            options: departmentOptions
        },
        {
            label: "Suggested Category",
            data: metadata.category,
            options: categoryOptions
        },
        {
            label: "Suggested Folder",
            data: metadata.folder_id,
            options: folderOptions
        },
        {
            label: "Suggested Period",
            data: metadata.period
        },
        {
            label: "Suggested Description",
            data: metadata.description
        },
        {
            label: "Suggested Viewing Permission",
            data: metadata.suggested_viewing_tag,
            viewingPermission: true
        }

    ] : [];

    const hasSuggestions = items.some(
        item => !item.viewingPermission &&
            item.data?.value != null
    );

    return (
        <aside className="ai-suggestion-panel">

            {/* Panel heading */}
            <div className="ai-suggestion-panel__heading">

                <img
                    className="ai-suggestion-panel__icon"
                    src="/icons/ai.svg"
                    alt=""
                />

                <h2 className="ai-suggestion-panel__title">
                    AI Assistant
                </h2>

            </div>

            {/* Idle state */}
            {status === "idle" && (

                <div className="ai-suggestion-panel__state">

                    <h3>AI suggestions are not available yet</h3>

                    <p>
                        You can enter your document details manually.
                    </p>

                </div>

            )}

            {/* Loading state */}
            {status === "loading" && (

                <div
                    className="ai-suggestion-panel__state"
                    role="status"
                >

                    <div className="ai-suggestion-panel__spinner" />

                    <h3>Analyzing your document...</h3>

                    <p>
                        Generating suggested document details.
                    </p>

                </div>

            )}

            {/* Success state */}
            {status === "success" && metadata && (

                <>

                    <p className="ai-suggestion-panel__description">
                        Review the suggested details for your document.
                    </p>

                    {/* Document analysis information */}
                    {suggestions.read_content ? (

                        <p className="ai-suggestion-panel__analysis">
                            ✓ Document content analyzed
                        </p>

                    ) : (

                        <div className="ai-suggestion-panel__warning">

                            <strong>
                                Limited document analysis
                            </strong>

                            <p>
                                Suggestions are based on the file name
                                and description only.
                            </p>

                        </div>

                    )}

                    {/* Suggested document details */}
                    <div className="ai-suggestion-panel__suggestions">

                        {items.map(item => {

                            const value = item.data?.value;
                            const low = item.data?.low;

                            const confidence = Math.round(
                                (item.data?.confidence || 0) * 100
                            );

                            let displayValue = value;

                            if (item.options && value) {

                                displayValue = getLabel(
                                    item.options,
                                    value
                                );

                            }

                            if (item.viewingPermission && value) {

                                displayValue =
                                    viewingLabels[value] || value;

                            }

                            return (

                                <div
                                    key={item.label}
                                    className="ai-suggestion-panel__item"
                                >

                                    <div className="ai-suggestion-panel__item-heading">

                                        <span className="ai-suggestion-panel__label">
                                            {item.label}
                                        </span>

                                        {low && value != null && (

                                            <span className="ai-suggestion-panel__low">
                                                Low confidence
                                            </span>

                                        )}

                                    </div>

                                    <p className="ai-suggestion-panel__value">
                                        {displayValue || "No suggestion"}
                                    </p>

                                    {value != null && (

                                        <div className="ai-suggestion-panel__confidence">

                                            <div className="ai-suggestion-panel__confidence-track">

                                                <div
                                                    className={`ai-suggestion-panel__confidence-bar ${
                                                        low
                                                            ? "ai-suggestion-panel__confidence-bar--low"
                                                            : ""
                                                    }`}
                                                    style={{
                                                        width: `${confidence}%`
                                                    }}
                                                />

                                            </div>

                                            <span>
                                                {confidence}%
                                            </span>

                                        </div>

                                    )}

                                </div>

                            )

                        })}

                    </div>

                    <Button
                        variant="primary"
                        width="100%"
                        fontSize="16px"
                        disabled={!hasSuggestions}
                        onClick={() => onApply(metadata)}
                    >
                        Apply Suggestions
                    </Button>

                    <p className="ai-suggestion-panel__note">
                        Please review all AI suggestions before
                        submitting your document.
                        Viewing permissions must be confirmed separately.
                    </p>

                </>

            )}

            {/* Error state */}
            {status === "error" && (

                <>

                    <div className="ai-suggestion-panel__state
                                    ai-suggestion-panel__state--error">

                        <h3>Unable to generate suggestions</h3>

                        <p>
                            Please try again or enter the document
                            details manually.
                        </p>

                    </div>

                    <Button
                        variant="secondary"
                        width="100%"
                        onClick={onRetry}
                    >
                        Try Again
                    </Button>

                </>

            )}

            {/* Disabled state */}
            {status === "disabled" && (

                <div className="ai-suggestion-panel__state">

                    <h3>AI Assistant is disabled</h3>

                    <p>
                        You can still enter your document details
                        manually.
                    </p>

                </div>

            )}

        </aside>
    )
}