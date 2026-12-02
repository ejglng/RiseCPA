import "./SubmissionStep.css";

import Button from "../../../components/Button/Button";
import getFileIcon from "../utils/getFileIcon";
import ApprovalSelection from "./ApprovalSelection";

export default function SubmissionStep({
    file,
    form,
    options,
    submission,
    onHome,
    onManageDocuments,
    onApprovalUpdate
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
        )?.label || "—";

    }

    // Document submission details
    const details = [

        {
            label: "Document Title",
            value: form.documentName
        },
        {
            label: "Department",
            value: getLabel(
                departmentOptions,
                form.department
            )
        },
        {
            label: "Category",
            value: getLabel(
                categoryOptions,
                form.category
            )
        },
        {
            label: "Folder",
            value: getLabel(
                folderOptions,
                form.folder
            )
        },
        {
            label: "Period",
            value: form.period
        },
        {
            label: "Description",
            value: form.description || "—"
        },
        {
            label: "Uploaded By",
            value: submission.uploadedBy
        },
        {
            label: "Date Submitted",
            value: submission.dateSubmitted
        },
        {
            label: "Current Status",
            value: submission.status
        }

    ];

    return (
        <div className="submission-step">

            {/* Submitted file information */}
            <div className="submission-step__file">

                <img
                    className="submission-step__file-icon"
                    src={getFileIcon(file.name)}
                    alt=""
                />

                <div className="submission-step__file-info">

                    <h2 className="submission-step__file-name">
                        {form.documentName}
                    </h2>

                    <p className="submission-step__confirmation">

                        <span aria-hidden="true">✓</span>

                        Submission preview

                    </p>

                </div>

            </div>

            {/* Submission details */}
            <div className="submission-step__details">

                <h2 className="submission-step__title">
                    Document Information
                </h2>

                <table className="submission-step__table">

                    <tbody>

                        {details.map(item => (

                            <tr key={item.label}>

                                <th scope="row">
                                    {item.label}
                                </th>

                                <td>

                                    {item.label === "Current Status" ? (

                                        <span className="submission-step__status">
                                            {item.value}
                                        </span>

                                    ) : (

                                        item.value

                                    )}

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            {submission.needs_approvers &&
                submission.status === "submitted" && (

                    <ApprovalSelection
                        submissionId={submission.submission_id}
                        department={form.department}
                        category={form.category}
                        publishingRules={options.publishingRules}
                        onUpdate={onApprovalUpdate}
                    />

            )}

            {/* What happens next */}
            <div className="submission-step__note">

                <div className="submission-step__note-heading">

                    <img
                        src="/icons/guide.svg"
                        alt=""
                    />

                    <h3>What happens next?</h3>

                </div>

                <p>
                    Once submitted, your document will be reviewed
                    before it is published. You can track its status
                    in Manage Documents.
                </p>

            </div>

            {/* Navigation buttons */}
            <div className="submission-step__actions">

                <Button
                    variant="secondary"
                    fontSize="16px"
                    onClick={onHome}
                >
                    Back to Home
                </Button>

                <Button
                    variant="primary"
                    fontSize="16px"
                    onClick={onManageDocuments}
                >
                    Manage Documents
                    <span aria-hidden="true">→</span>
                </Button>

            </div>

        </div>
    )
}