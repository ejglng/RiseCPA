import "./upload.css";

import AppLayout from "../../components/AppLayout/AppLayout";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";

export default function UploadPage() {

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
                    Step Indicator
                </div>

                {/* Step content */}
                <div className="upload-page__content">
                    Upload Content
                </div>

            </div>

        </AppLayout>
    )
}