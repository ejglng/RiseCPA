"use client";

import { useState } from "react";

import "./upload.css";

import AppLayout from "../../components/AppLayout/AppLayout";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";

import StepIndicator from "./components/StepIndicator";
import UploadStep from "./components/UploadStep";
import ReviewStep from "./components/ReviewStep";

export default function UploadPage() {

    const [file, setFile] = useState(null);
    const [currentStep, setCurrentStep] = useState(1);

    const [form, setForm] = useState({
        documentName: "",
        department: "",
        category: "",
        folder: "",
        description: ""
    });

    // Update the selected file and reset document details
    function handleFileChange(newFile) {

        setFile(newFile);

        setForm({
            documentName: newFile?.name || "",
            department: "",
            category: "",
            folder: "",
            description: ""
        });

    }

    // Update individual form fields
    function handleFormChange(field, value) {

        setForm(prev => ({
            ...prev,
            [field]: value
        }));

    }

    // Continue to the review step
    function handleContinue() {

        if (!file) return;

        setCurrentStep(2);

    }

    // Cancel the current upload
    function handleCancel() {

        handleFileChange(null);
        setCurrentStep(1);

    }

    return (
        <AppLayout>

            <div className="upload-page">

                {/* Breadcrumb */}
                <Breadcrumb
                    items={[
                        { label: "Home", href: "/" },
                        { label: "Upload Document" }
                    ]}
                />

                {/* Page heading */}
                <div className="upload-page__heading">

                    <h1 className="upload-page__title">
                        Upload Document
                    </h1>

                    <p className="upload-page__description">
                        Upload a document and confirm its information
                        before submitting it for review.
                    </p>

                </div>

                {/* Step indicator */}
                <div className="upload-page__progress">

                    <StepIndicator currentStep={currentStep} />

                </div>

                {/* Step content */}
                <div className="upload-page__content">

                    {currentStep === 1 && (

                        <UploadStep
                            file={file}
                            onFileChange={handleFileChange}
                            onContinue={handleContinue}
                            onCancel={handleCancel}
                        />

                    )}

                    {currentStep === 2 && file && (

                        <ReviewStep
                            file={file}
                            form={form}
                            onFormChange={handleFormChange}
                            onBack={() => setCurrentStep(1)}
                        />

                    )}

                </div>

            </div>

        </AppLayout>
    )
}