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

    const [suggestions, setSuggestions] = useState(null);
    const [aiStatus, setAiStatus] = useState("loading");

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

        setSuggestions(null);
        setAiStatus("loading");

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

        generateSuggestions();

    }

    // Cancel the current upload
    function handleCancel() {

        handleFileChange(null);
        setCurrentStep(1);

    }

    // Temporary AI suggestions for frontend testing
    function generateSuggestions() {

        setAiStatus("loading");

        setSuggestions({
            documentName: "Employee Handbook",
            department: "hr",
            departmentLabel: "Human Resources",
            category: "policies",
            categoryLabel: "Policies"
        });

        setAiStatus("success");

    }

    // Apply suggestions to the document form
    function handleApplySuggestions(suggestions) {

        setForm(prev => ({
            ...prev,
            documentName: suggestions.documentName,
            department: suggestions.department,
            category: suggestions.category
        }));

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
                            suggestions={suggestions}
                            aiStatus={aiStatus}
                            onApplySuggestions={handleApplySuggestions}
                            onRetrySuggestions={generateSuggestions}
                        />

                    )}

                </div>

            </div>

        </AppLayout>
    )
}