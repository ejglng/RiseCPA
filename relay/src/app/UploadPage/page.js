"use client";

import { useState, useEffect } from "react";

import "./upload.css";

import AppLayout from "../../components/AppLayout/AppLayout";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import Button from "../../components/Button/Button";

import StepIndicator from "./components/StepIndicator";
import UploadStep from "./components/UploadStep";
import ReviewStep from "./components/ReviewStep";
import SubmissionStep from "./components/SubmissionStep";

import { loadUploadOptions } from "./utils/uploadOptions";

export default function UploadPage() {

    const [file, setFile] = useState(null);
    const [currentStep, setCurrentStep] = useState(1);

    const [suggestions, setSuggestions] = useState(null);
    const [aiStatus, setAiStatus] = useState("idle");

    const [submission, setSubmission] = useState(null);

    const [options, setOptions] = useState({
        departmentOptions: [],
        categoryOptions: [],
        folderOptions: [],
        publishingRules: []
    });

    const [optionsLoading, setOptionsLoading] = useState(true);
    const [optionsError, setOptionsError] = useState("");

    const [form, setForm] = useState({
        documentName: "",
        department: "",
        category: "",
        folder: "",
        description: "",
        period: ""
    });

    // Load document options
    async function fetchOptions() {

        setOptionsLoading(true);
        setOptionsError("");

        try {

            const data = await loadUploadOptions();

            setOptions(data);

            if (
                !data.departmentOptions.length ||
                !data.categoryOptions.length ||
                !data.folderOptions.length
            ) {
                setOptionsError(
                    "No document options are available. Check your account and firm setup."
                );
            }

        } catch (error) {

            console.error("Failed to load upload options:", error);

            setOptionsError(
                "Unable to load document options. Please try again."
            );

        } finally {

            setOptionsLoading(false);

        }

    }

    // Load options when the page opens
    useEffect(() => {

        fetchOptions();

    }, []);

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
        setAiStatus("idle");
        setSubmission(null);

    }

    // Update individual form fields
    function handleFormChange(field, value) {

        setForm(prev => ({
            ...prev,
            [field]: value,

            ...(field === "department" && prev.department !== value
                ? { folder: "" }
                : {})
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

    // AI integration placeholder
    function generateSuggestions() {

        setSuggestions(null);
        setAiStatus("idle");

    }

    // Apply AI suggestions to the document form
    function handleApplySuggestions(metadata) {

        if (!metadata) return;

        setForm(prev => {

            const suggestedDepartment =
                metadata.department_id?.value;

            const nextDepartment =
                options.departmentOptions.some(
                    option => option.value === suggestedDepartment
                )
                    ? suggestedDepartment
                    : prev.department;

            const suggestedCategory =
                metadata.category?.value;

            const nextCategory =
                options.categoryOptions.some(
                    option => option.value === suggestedCategory
                )
                    ? suggestedCategory
                    : prev.category;

            const suggestedFolder =
                metadata.folder_id?.value;

            const validFolder =
                options.folderOptions.some(
                    option =>
                        option.value === suggestedFolder &&
                        option.departmentId === nextDepartment
                );

            return {
                ...prev,

                documentName:
                    metadata.title?.value ?? prev.documentName,

                department:
                    nextDepartment,

                category:
                    nextCategory,

                folder:
                    validFolder
                        ? suggestedFolder
                        : nextDepartment !== prev.department
                            ? ""
                            : prev.folder,

                description:
                    metadata.description?.value ?? prev.description,

                period:
                    metadata.period?.value ?? prev.period
            };

        });

    }

    // Simulate document submission for frontend testing
    function handleSubmit() {

        const validDepartment =
            options.departmentOptions.some(
                option => option.value === form.department
            );

        const validCategory =
            options.categoryOptions.some(
                option => option.value === form.category
            );

        const validFolder =
            options.folderOptions.some(
                option =>
                    option.value === form.folder &&
                    option.departmentId === form.department
            );

        if (
            !file ||
            optionsLoading ||
            optionsError ||
            !form.documentName.trim() ||
            !validDepartment ||
            !validCategory ||
            !validFolder ||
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

                        <>

                            {optionsLoading && (

                                <div
                                    className="upload-page__options-message"
                                    role="status"
                                >
                                    Loading document options...
                                </div>

                            )}

                            {!optionsLoading && optionsError && (

                                <div className="upload-page__options-error">

                                    <p role="alert">
                                        {optionsError}
                                    </p>

                                    <Button
                                        variant="secondary"
                                        onClick={fetchOptions}
                                    >
                                        Try Again
                                    </Button>

                                </div>

                            )}

                            <ReviewStep
                                file={file}
                                form={form}
                                options={options}
                                optionsLoading={optionsLoading}
                                optionsError={optionsError}
                                onFormChange={handleFormChange}
                                onBack={() => setCurrentStep(1)}
                                suggestions={suggestions}
                                aiStatus={aiStatus}
                                onApplySuggestions={handleApplySuggestions}
                                onRetrySuggestions={generateSuggestions}
                                onSubmit={handleSubmit}
                            />

                        </>

                    )}

                    {currentStep === 3 && file && submission && (

                        <SubmissionStep
                            file={file}
                            form={form}
                            options={options}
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