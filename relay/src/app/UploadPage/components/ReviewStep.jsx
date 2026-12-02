import "./ReviewStep.css";

import Button from "../../../components/Button/Button";
import Input from "../../../components/Input/Input";
import UploadSelectField from "./UploadSelectField";
import getFileIcon from "../utils/getFileIcon";
import AISuggestionPanel from "./AISuggestionPanel";

import {
    departmentOptions,
    categoryOptions,
    folderOptions
} from "../utils/uploadOptions";

    export default function ReviewStep({
        file,
        form,
        onFormChange,
        onBack,
        suggestions,
        aiStatus,
        onApplySuggestions,
        onRetrySuggestions,
        onSubmit
    }) {
        return (
            <div className="review-step">

                {/* Selected file information */}
                <div className="review-step__file">

                    <img
                        className="review-step__file-icon"
                        src={getFileIcon(file.name)}
                        alt=""
                    />

                    <h2 className="review-step__file-name">
                        {file.name}
                    </h2>

                </div>

                {/* Main content */}
                <div className="review-step__body">

                    {/* Document details form */}
                    <div className="review-step__form">

                        <Input
                            label="Document Name"
                            name="documentName"
                            placeholder="Enter document name"
                            value={form.documentName}
                            onChange={event =>
                                onFormChange("documentName", event.target.value)
                            }
                        />

                        <UploadSelectField
                            id="department"
                            label="Department"
                            placeholder="Select department"
                            options={departmentOptions}
                            value={form.department}
                            onChange={event =>
                                onFormChange("department", event.target.value)
                            }
                        />

                        <UploadSelectField
                            id="category"
                            label="Category"
                            placeholder="Select category"
                            options={categoryOptions}
                            value={form.category}
                            onChange={event =>
                                onFormChange("category", event.target.value)
                            }
                        />

                        <UploadSelectField
                            id="folder"
                            label="Folder"
                            placeholder="Select folder"
                            options={folderOptions}
                            value={form.folder}
                            onChange={event =>
                                onFormChange("folder", event.target.value)
                            }
                        />

                        <Input
                            label="Description"
                            name="description"
                            placeholder="Enter a description"
                            multiline={true}
                            rows={5}
                            value={form.description}
                            onChange={event =>
                                onFormChange("description", event.target.value)
                            }
                        />

                    </div>

                    {/* AI Assistant */}
                    <AISuggestionPanel
                        suggestions={suggestions}
                        status={aiStatus}
                        onApply={onApplySuggestions}
                        onRetry={onRetrySuggestions}
                    />

                </div>

                {/* What happens next */}
                <div className="review-step__note">

                    <div className="review-step__note-heading">

                        <img
                            src="/icons/guide.svg"
                            alt=""
                        />

                        <h3>What happens next?</h3>

                    </div>

                    <p>
                        Your document will be submitted for review
                        before it is published.
                    </p>

                </div>

                {/* Navigation buttons */}
                <div className="review-step__actions">

                    <Button
                        variant="secondary"
                        fontSize="16px"
                        onClick={onBack}
                    >
                        Back
                    </Button>

                    <Button
                        variant="primary"
                        fontSize="16px"
                        disabled={
                            !form.documentName.trim() ||
                            !form.department ||
                            !form.category
                        }
                        onClick={onSubmit}
                    >
                        Submit
                        <span aria-hidden="true">→</span>
                    </Button>

                </div>

            </div>
        )
    }