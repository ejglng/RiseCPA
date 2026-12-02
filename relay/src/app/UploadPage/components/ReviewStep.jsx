import "./ReviewStep.css";

import Button from "../../../components/Button/Button";
import Input from "../../../components/Input/Input";
import UploadSelectField from "./UploadSelectField";
import AISuggestionPanel from "./AISuggestionPanel";
import NamingPreview from "./NamingPreview";
import getFileIcon from "../utils/getFileIcon";
import RequiredFields from "./RequiredFields";
import { getRequiredFields, validateRequiredFields } from "../utils/requiredFields";
import ApprovalRoute from "./ApprovalRoute";

export default function ReviewStep({
    file,
    form,
    options,
    optionsLoading,
    optionsError,
    onFormChange,
    onBack,
    suggestions,
    aiStatus,
    onApplySuggestions,
    onRetrySuggestions,
    onExtraFieldChange,
    onSubmit
}) {

    // Read document options
    const {
        departmentOptions,
        categoryOptions,
        folderOptions
    } = options;

    // Show folders inside the selected department
    const availableFolders = folderOptions.filter(
        folder => folder.departmentId === form.department
    );

    // Validate the period format
    const isPeriodValid =
        /^\d{4}(-(0[1-9]|1[0-2]))?$/.test(form.period.trim());

    // Validate selected options
    const validDepartment = departmentOptions.some(
        option => option.value === form.department
    );

    const validCategory = categoryOptions.some(
        option => option.value === form.category
    );

    const validFolder = availableFolders.some(
        option => option.value === form.folder
    );

    const requiredFields = getRequiredFields(
        form.category,
        options.publishingRules
    );

    const validExtraFields = validateRequiredFields(
        requiredFields,
        form.extraFields
    );

    // Check required document details
    const isFormValid = Boolean(
        !optionsLoading &&
        !optionsError &&
        form.documentName.trim() &&
        validDepartment &&
        validCategory &&
        validFolder &&
        form.description.trim() &&
        isPeriodValid &&
        validExtraFields
    );

    // Reset the naming preview when document details change
    const previewKey = JSON.stringify([
        form.documentName,
        form.department,
        form.category,
        form.folder,
        form.period,
        form.description,
        form.extraFields
    ]);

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
                        required={true}
                        onChange={event =>
                            onFormChange(
                                "documentName",
                                event.target.value
                            )
                        }
                    />

                    <UploadSelectField
                        id="department"
                        label="Department"
                        placeholder={
                            optionsLoading
                                ? "Loading departments..."
                                : "Select department"
                        }
                        options={departmentOptions}
                        value={form.department}
                        onChange={event =>
                            onFormChange(
                                "department",
                                event.target.value
                            )
                        }
                    />

                    <UploadSelectField
                        id="category"
                        label="Category"
                        placeholder={
                            optionsLoading
                                ? "Loading categories..."
                                : "Select category"
                        }
                        options={categoryOptions}
                        value={form.category}
                        onChange={event =>
                            onFormChange(
                                "category",
                                event.target.value
                            )
                        }
                    />

                    <UploadSelectField
                        id="folder"
                        label="Folder"
                        placeholder={
                            !form.department
                                ? "Select department first"
                                : availableFolders.length === 0
                                    ? "No folders available"
                                    : "Select folder"
                        }
                        options={availableFolders}
                        value={form.folder}
                        onChange={event =>
                            onFormChange(
                                "folder",
                                event.target.value
                            )
                        }
                    />

                    <Input
                        label="Period"
                        name="period"
                        placeholder="YYYY or YYYY-MM"
                        value={form.period}
                        required={true}
                        error={
                            form.period && !isPeriodValid
                                ? "Enter a valid year or year-month."
                                : ""
                        }
                        onChange={event =>
                            onFormChange(
                                "period",
                                event.target.value
                            )
                        }
                    />

                    <Input
                        label="Description"
                        name="description"
                        placeholder="Enter a description"
                        multiline={true}
                        rows={5}
                        required={true}
                        value={form.description}
                        onChange={event =>
                            onFormChange(
                                "description",
                                event.target.value
                            )
                        }
                    />

                    <RequiredFields
                        form={form}
                        options={options}
                        onChange={onExtraFieldChange}
                    />

                </div>

                {/* AI Assistant */}
                <AISuggestionPanel
                    suggestions={suggestions}
                    status={aiStatus}
                    options={options}
                    onApply={onApplySuggestions}
                    onRetry={onRetrySuggestions}
                />

            </div>

            {/* Document naming preview */}
            <NamingPreview
                key={previewKey}
                form={form}
                isFormValid={isFormValid}
            />

            <ApprovalRoute
                key={`${form.department}-${form.category}`}
                department={form.department}
                category={form.category}
                publishingRules={options.publishingRules}
            />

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
                    disabled={!isFormValid}
                    onClick={onSubmit}
                >
                    Submit
                    <span aria-hidden="true">→</span>
                </Button>

            </div>

        </div>
    )
}