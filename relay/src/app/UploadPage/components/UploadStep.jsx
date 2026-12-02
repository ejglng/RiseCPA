import "./UploadStep.css";

import FileUpload from "./FileUpload";
import Button from "../../../components/Button/Button";
import TextLink from "../../../components/TextLink/TextLink";

export default function UploadStep({
    file,
    onFileChange,
    onContinue,
    onCancel
}) {

    return (
        <div className="upload-step">

            {/* Main content */}
            <div className="upload-step__body">

                {/* Left file upload area */}
                <FileUpload
                    file={file}
                    onFileChange={onFileChange}
                />

                {/* Right document guidelines */}
                <aside className="upload-step__guidelines">

                    <div className="upload-step__guidelines-heading">

                        <img
                            src="/icons/guide.svg"
                            alt=""
                        />

                        <h2>Document Guidelines</h2>

                    </div>

                    <p className="upload-step__guidelines-description">
                        Follow these guidelines to upload documents.
                    </p>

                    <div className="upload-step__guidelines-links">

                        <TextLink href="#" fontSize="16px">
                            File Naming Rules
                        </TextLink>

                        <TextLink href="#" fontSize="16px">
                            Organization Rules
                        </TextLink>

                        <TextLink href="#" fontSize="16px">
                            Version Guidelines
                        </TextLink>

                        <TextLink href="#" fontSize="16px">
                            Publishing Process
                        </TextLink>

                    </div>

                </aside>

            </div>

            {/* What happens next */}
            <div className="upload-step__note">

                <div className="upload-step__note-heading">

                    <img
                        src="/icons/guide.svg"
                        alt=""
                    />

                    <h3>What happens next?</h3>

                </div>

                <p>
                    After uploading, you can review suggested file names,
                    department categories, and document information
                    before submitting.
                </p>

            </div>

            {/* Navigation buttons */}
            <div className="upload-step__actions">

                <Button
                    variant="secondary"
                    fontSize="16px"
                    onClick={onCancel}
                >
                    Cancel
                </Button>

                <Button
                    variant="primary"
                    fontSize="16px"
                    disabled={!file}
                    onClick={onContinue}
                >
                    Continue
                    <span aria-hidden="true">→</span>
                </Button>

            </div>

        </div>
    )
}