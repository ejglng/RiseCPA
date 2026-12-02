"use client";

import { useState } from "react";

import "./upload.css";

import AppLayout from "../../components/AppLayout/AppLayout";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";

import StepIndicator from "./components/StepIndicator";
import UploadStep from "./components/UploadStep";
import ReviewStep from "./components/ReviewStep";
import SubmissionStep from "./components/SubmissionStep";

import { mockSuggestions } from "./utils/mockSuggestions";

export default function UploadPage() {

    const [file, setFile] = useState(null);
    const [currentStep, setCurrentStep] = useState(1);

    const [suggestions, setSuggestions] = useState(null);
    const [aiStatus, setAiStatus] = useState("loading");

    const [submission, setSubmission] = useState(null);

    const [form, setForm] = useState({
        documentName: "",
        department: "",
        category: "",
        folder: "",
        description: "",
        period: ""
    });

    // Update the selected file and reset document details
    function handleFileChange(newFile) {

        setFile(newFile);

        setForm({
            documentName: newFile?.name || "",
            department: "",
            category: "",
            folder: "",
            description: "",
            period: ""
        });

        setSuggestions(null);
        setAiStatus("loading");
        setSubmission(null);

    }

    // Update individual form fields
    function handleFormChange(field, value) {

        setForm(prev => ({
            ...prev,
            [field]: value,

            // Reset folder when the department changes
            ...(field === "department" && prev.department !== value
                ? { folder: "" }
                : {})
        }));

    }

    // Continue to the review step
    function handleContinue() {

        if (!file) return;

        setCurrentStep(2);

        if (!suggestions) {
            generateSuggestions();
        }

    }

    // Cancel the current upload
    function handleCancel() {

        handleFileChange(null);
        setCurrentStep(1);

    }

    // Temporary AI response for frontend testing
    function generateSuggestions() {

        if (!file) return;

        setAiStatus("loading");

        setSuggestions(mockSuggestions);

        setAiStatus("success");

    }

    // Apply AI suggestions to the document form
    function handleApplySuggestions(metadata) {

        if (!metadata) return;

        setForm(prev => {

            const nextDepartment =
                metadata.department_id?.value ?? prev.department;

            const departmentChanged =
                nextDepartment !== prev.department;

            return {
                ...prev,

                documentName:
                    metadata.title?.value ?? prev.documentName,

                department:
                    nextDepartment,

                category:
                    metadata.category?.value ?? prev.category,

                folder:
                    metadata.folder_id?.value ??
                    (departmentChanged ? "" : prev.folder),

                description:
                    metadata.description?.value ?? prev.description,

                period:
                    metadata.period?.value ?? prev.period
            };

        });

    }

    // Simulate document submission for frontend testing
    function handleSubmit() {

        if (
            !file ||
            !form.documentName.trim() ||
            !form.department ||
            !form.category ||
            !form.folder ||
            !form.description.trim() ||
            !/^\d{4}(-(0[1-9]|1[0-2]))?$/.test(form.period.trim())
        ) {
            return;
        }

        setSubmission({
            uploadedBy: "Test User",
            dateSubmitted: new Date().toLocaleDateString("en-CA", {
                year: "numeric",
                month: "long",
                day: "numeric"
            }),
            status: "Pending Review (Demo)"
        });

        setCurrentStep(3);

    }

    // Navigate to home page
    function handleHome() {
        console.log("Navigate to Home");
    }

    // Navigate to manage documents
    function handleManageDocuments() {
        console.log("Navigate to Manage Documents");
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

                        {currentStep === 3
                            ? "Submission Details"
                            : "Upload Document"}

                    </h1>

                    <p className="upload-page__description">

                        {currentStep === 3
                            ? "Review your document submission details."
                            : "Upload a document and confirm its information before submitting it for review."}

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
                            onSubmit={handleSubmit}
                        />

                    )}

                    {currentStep === 3 && file && submission && (

                        <SubmissionStep
                            file={file}
                            form={form}
                            submission={submission}
                            onHome={handleHome}
                            onManageDocuments={handleManageDocuments}
                        />

                    )}

                </div>

            </div>

        </AppLayout>
    )
}