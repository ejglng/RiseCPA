import "./ReviewStep.css";

import Button from "../../../components/Button/Button";
import getFileIcon from "../utils/getFileIcon";

export default function ReviewStep({
    file,
    onBack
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

            {/* Review details placeholder */}
            <p>Review document details</p>

            {/* Navigation buttons */}
            <div className="review-step__actions">

                <Button
                    variant="secondary"
                    onClick={onBack}
                >
                    Back
                </Button>

            </div>

        </div>
    )
}