import "./AISuggestionPanel.css";

import Button from "../../../components/Button/Button";

export default function AISuggestionPanel({
    suggestions,
    onApply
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

            <p className="ai-suggestion-panel__description">
                Here are some suggested details for your document.
            </p>

            {/* Suggested document details */}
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

            {/* Apply suggestions button */}
            <Button
                variant="primary"
                width="100%"
                fontSize="16px"
                onClick={() => onApply(suggestions)}
            >
                Apply Suggestions
            </Button>

            {/* Additional information */}
            <p className="ai-suggestion-panel__note">
                You can edit the suggested information before submitting.
            </p>

        </aside>
    )
}