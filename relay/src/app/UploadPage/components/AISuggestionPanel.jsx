import "./AISuggestionPanel.css";

import Button from "../../../components/Button/Button";

export default function AISuggestionPanel({
    suggestions,
    status = "loading",
    onApply,
    onRetry
}) {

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

            {/* Loading state */}
            {status === "loading" && (

                <div className="ai-suggestion-panel__state">

                    <div className="ai-suggestion-panel__spinner" />

                    <h3>Analyzing your document...</h3>

                    <p>
                        Generating suggested document details.
                    </p>

                </div>

            )}

            {/* Success state */}
            {status === "success" && suggestions && (

                <>
                    <p className="ai-suggestion-panel__description">
                        Here are some suggested details for your document.
                    </p>

                    <div className="ai-suggestion-panel__suggestions">

                        <div className="ai-suggestion-panel__item">

                            <span className="ai-suggestion-panel__label">
                                Suggested Document Name
                            </span>

                            <p className="ai-suggestion-panel__value">
                                {suggestions.documentName}
                            </p>

                        </div>

                        <div className="ai-suggestion-panel__item">

                            <span className="ai-suggestion-panel__label">
                                Suggested Department
                            </span>

                            <p className="ai-suggestion-panel__value">
                                {suggestions.departmentLabel}
                            </p>

                        </div>

                        <div className="ai-suggestion-panel__item">

                            <span className="ai-suggestion-panel__label">
                                Suggested Category
                            </span>

                            <p className="ai-suggestion-panel__value">
                                {suggestions.categoryLabel}
                            </p>

                        </div>

                    </div>

                    <Button
                        variant="primary"
                        width="100%"
                        fontSize="16px"
                        onClick={() => onApply(suggestions)}
                    >
                        Apply Suggestions
                    </Button>

                    <p className="ai-suggestion-panel__note">
                        You can edit the suggested information
                        before submitting.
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