"use client";

import { useRef } from "react";
import "./FileUpload.css";

export default function FileUpload({
    file,
    onFileChange
}) {

    const fileInputRef = useRef(null);

    function handleBrowse() {
        fileInputRef.current.click();
    }

    function handleFileChange(event) {
        const selectedFile = event.target.files[0];

        if (selectedFile) {
            onFileChange(selectedFile);
        }

        event.target.value = "";
    }

    function handleRemove() {
        onFileChange(null);
    }

    return (
        <div className="file-upload">

            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                className="file-upload__input"
                onChange={handleFileChange}
                hidden
            />

            {file ? (

                <div className="file-upload__selected">

                    <div className="file-upload__file-info">

                        <img
                            className="file-upload__file-icon"
                            src="/icons/upload-file.svg"
                            alt=""
                        />

                        <div className="file-upload__file-details">

                            <p className="file-upload__file-name">
                                {file.name}
                            </p>

                            <p className="file-upload__file-size">
                                {(file.size / 1024).toFixed(1)} KB
                            </p>

                        </div>

                        <button
                            type="button"
                            className="file-upload__remove"
                            onClick={handleRemove}
                            aria-label="Remove selected file"
                        >
                            ×
                        </button>

                    </div>

                    <button
                        type="button"
                        className="file-upload__browse"
                        onClick={handleBrowse}
                    >
                        Choose another file
                    </button>

                </div>

            ) : (

                <div className="file-upload__empty">

                    <img
                        className="file-upload__icon"
                        src="/icons/cloud-upload.svg"
                        alt=""
                    />

                    <h2 className="file-upload__title">
                        Drag & Drop Your File Here
                    </h2>

                    <p className="file-upload__description">
                        or browse files from your device
                    </p>

                    <button
                        type="button"
                        className="file-upload__browse"
                        onClick={handleBrowse}
                    >
                        Browse File
                    </button>

                </div>

            )}

        </div>
    )
}