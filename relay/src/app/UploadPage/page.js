"use client";

import { useState, useEffect, useRef } from "react";

import "./upload.css";

import AppLayout from "../../components/AppLayout/AppLayout";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import Button from "../../components/Button/Button";

import StepIndicator from "./components/StepIndicator";
import UploadStep from "./components/UploadStep";
import ReviewStep from "./components/ReviewStep";
import SubmissionStep from "./components/SubmissionStep";

import { loadUploadOptions } from "./utils/uploadOptions";
import { getRequiredFields, validateRequiredFields } from "./utils/requiredFields";

import {
    getMyProfile,
    uploadDraftFile,
    suggestMetadata
} from "../../data/dataLayer";

export default function UploadPage() {

    const [file, setFile] = useState(null);
    const [currentStep, setCurrentStep] = useState(1);

    const [suggestions, setSuggestions] = useState(null);
    const [aiStatus, setAiStatus] = useState("idle");

    const [submission, setSubmission] = useState(null);

    const [draft, setDraft] = useState(null);

    // Track the current AI request
    const requestId = useRef(0);
    const requestInProgress = useRef(false);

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
        period: "",
        extraFields: {}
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

            console.error(
                "Failed to load upload options:",
                error
            );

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

        return () => {
            requestId.current += 1;
            requestInProgress.current = false;
        };

    }, []);

    // Update the selected file and reset document details
    function handleFileChange(newFile) {

        // Invalidate previous AI requests
        requestId.current += 1;
        requestInProgress.current = false;

        setFile(newFile);
        setDraft(null);

        setForm({
            documentName: newFile?.name || "",
            department: "",
            category: "",
            folder: "",
            description: "",
            period: "",
            extraFields: {}
        });

        setSuggestions(null);
        setAiStatus("idle");
        setSubmission(null);

    }

    // Update individual form fields
    // Update individual form fields
    function handleFormChange(field, value) {

        setForm(prev => {

            const departmentChanged =
                field === "department" &&
                prev.department !== value;

            const categoryChanged =
                field === "category" &&
                prev.category !== value;

            return {
                ...prev,
                [field]: value,

                ...(departmentChanged
                    ? { folder: "" }
                    : {}),

                ...(categoryChanged
                    ? { extraFields: {} }
                    : departmentChanged
                        ? {
                            extraFields: {
                                ...prev.extraFields,
                                other_department_ids: []
                            }
                        }
                        : {})
            };

        });

    }

    // Update additional publishing fields
    function handleExtraFieldChange(field, value) {

        setForm(prev => ({
            ...prev,

            extraFields: {
                ...prev.extraFields,
                [field]: value
            }

        }));

    }

    // Continue to the review step
    function handleContinue() {

        if (!file) return;

        setCurrentStep(2);

        if (aiStatus === "idle") {

            generateSuggestions();

        }

    }

    // Cancel the current upload
    function handleCancel() {

        handleFileChange(null);
        setCurrentStep(1);

    }

    // Upload the document and request AI suggestions
    async function generateSuggestions() {

        if (!file || requestInProgress.current) return;

        requestInProgress.current = true;

        const currentRequest = ++requestId.current;

        setAiStatus("loading");
        setSuggestions(null);

        try {

            // Check the current user's profile
            const profile = await getMyProfile();

            if (currentRequest !== requestId.current) return;

            if (!profile) {

                throw new Error(
                    "Please log in and join a firm first."
                );

            }

            // Check whether AI is enabled
            if (!profile.firm.ai_enabled) {

                setAiStatus("disabled");
                return;

            }

            // Reuse the existing uploaded draft
            let uploadedDraft = draft;

            // Upload the file if necessary
            if (!uploadedDraft) {

                uploadedDraft = await uploadDraftFile(file);

                if (currentRequest !== requestId.current) return;

                setDraft(uploadedDraft);

            }

            // Request real AI suggestions
            const result = await suggestMetadata({
                storage_path: uploadedDraft.storage_path,
                file_name: uploadedDraft.file_name,
                description: form.description
            });

            // Ignore results from an outdated request
            if (currentRequest !== requestId.current) return;

            // AI is disabled
            if (result === null) {

                setAiStatus("disabled");
                return;

            }

            // Validate the response
            if (!result?.suggestions) {

                throw new Error(
                    "No valid AI suggestions were returned."
                );

            }

            setSuggestions(result);
            setAiStatus("success");

        } catch (error) {

            if (currentRequest !== requestId.current) return;

            console.error(
                "Failed to generate AI suggestions:",
                error
            );

            setAiStatus("error");

        } finally {

            if (currentRequest === requestId.current) {

                requestInProgress.current = false;

            }

        }

    }

    // Apply AI suggestions to the document form
    function handleApplySuggestions(metadata) {

        if (!metadata) return;

        setForm(prev => {

            const suggestedDepartment =
                metadata.department_id?.value;

            const nextDepartment =
                options.departmentOptions.some(
                    option =>
                        option.value === suggestedDepartment
                )
                    ? suggestedDepartment
                    : prev.department;

            const suggestedCategory =
                metadata.category?.value;

            const nextCategory =
                options.categoryOptions.some(
                    option =>
                        option.value === suggestedCategory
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

                extraFields:
                    nextCategory !== prev.category
                        ? {}
                        : nextDepartment !== prev.department
                            ? {
                                ...prev.extraFields,
                                other_department_ids: []
                            }
                            : prev.extraFields,

                documentName:
                    metadata.title?.value ??
                    prev.documentName,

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
                    metadata.description?.value ??
                    prev.description,

                period:
                    metadata.period?.value ??
                    prev.period
            };

        });

    }

    // Simulate document submission for frontend testing
    function handleSubmit() {

        const requiredFields = getRequiredFields(
            form.category,
            options.publishingRules
        );

        const validExtraFields = validateRequiredFields(
            requiredFields,
            form.extraFields
        );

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
            !validExtraFields ||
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

            dateSubmitted: new Date().toLocaleDateString(
                "en-CA",
                {
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                }
            ),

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

                    <StepIndicator
                        currentStep={currentStep}
                    />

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

                            {!optionsLoading &&
                                optionsError && (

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
                                onExtraFieldChange={handleExtraFieldChange}
                            />

                        </>

                    )}

                    {currentStep === 3 &&
                        file &&
                        submission && (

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
