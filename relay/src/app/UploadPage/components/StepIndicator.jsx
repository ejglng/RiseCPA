import "./StepIndicator.css";

export default function StepIndicator({
    currentStep = 1
}) {

    const steps = ["Upload", "Review Details", "Submit"];

    return (
        <div className="step-indicator">

            {steps.map((step, index) => (

                <div
                    className="step-indicator__item"
                    key={index}
                >

                    {index > 0 && (
                        <div
                            className={`step-indicator__line ${
                                currentStep > index
                                    ? "step-indicator__line--active"
                                    : ""
                            }`}
                        />
                    )}

                    <span
                        className={`step-indicator__label ${
                            currentStep >= index + 1
                                ? "step-indicator__label--active"
                                : ""
                        }`}
                        aria-current={currentStep === index + 1 ? "step" : undefined}
                    >
                        {step}
                    </span>

                </div>

            ))}

        </div>
    )
}