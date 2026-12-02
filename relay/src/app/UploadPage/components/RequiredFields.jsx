"use client";

import "./RequiredFields.css";

import Input from "../../../components/Input/Input";
import UploadSelectField from "./UploadSelectField";

import { useAuth } from "../../../context/AuthContext";

import {
    getRequiredFields,
    getPublishingRule
} from "../utils/requiredFields";

export default function RequiredFields({
    form,
    options,
    onChange
}) {

    const { profile } = useAuth();

    const values = form.extraFields || {};

    const rule = getPublishingRule(
        form.category,
        options.publishingRules
    );

    const requiredFields = getRequiredFields(
        form.category,
        options.publishingRules
    );

    // Current user as an available document owner
    const ownerOptions = profile?.user_id
        ? [
            {
                value: profile.user_id,
                label: `${profile.full_name || "Current user"} (Me)`
            }
        ]
        : [];

    // Use the category's configured viewing permission
    const viewingOptions = rule?.default_viewing_tag
        ? [
            {
                value: rule.default_viewing_tag,
                label: rule.default_viewing_tag === "all_staff"
                    ? "All Staff"
                    : rule.default_viewing_tag
                        .replaceAll("_", " ")
                        .replace(/\b\w/g, char => char.toUpperCase())
            }
        ]
        : [];

    // Exclude the primary department
    const additionalDepartments =
        options.departmentOptions.filter(
            department =>
                department.value !== form.department
        );

    // Update additional department selections
    function handleDepartmentChange(
        departmentId,
        checked
    ) {

        const selected =
            values.other_department_ids || [];

        const nextDepartments = checked
            ? [...new Set([...selected, departmentId])]
            : selected.filter(
                id => id !== departmentId
            );

        onChange(
            "other_department_ids",
            nextDepartments
        );

    }

    // Render each required field
    function renderField(field) {

        switch (field) {

            case "review_date":

                return (
                    <Input
                        label="Review Date"
                        name="review_date"
                        type="date"
                        required={true}
                        value={values.review_date || ""}
                        onChange={event =>
                            onChange(
                                field,
                                event.target.value
                            )
                        }
                    />
                );

            case "owner_id":

                return (
                    <div className="required-fields__field">

                        <UploadSelectField
                            id="owner_id"
                            label="Document Owner *"
                            placeholder="Select document owner"
                            options={ownerOptions}
                            value={values.owner_id || ""}
                            onChange={event =>
                                onChange(
                                    field,
                                    event.target.value
                                )
                            }
                        />

                        <p className="required-fields__helper">
                            You can currently assign yourself
                            as the document owner.
                        </p>

                    </div>
                );

            case "approver_note":

                return (
                    <Input
                        label="Approver Note"
                        name="approver_note"
                        placeholder="Enter a note for the approver"
                        multiline={true}
                        rows={3}
                        required={true}
                        value={values.approver_note || ""}
                        onChange={event =>
                            onChange(
                                field,
                                event.target.value
                            )
                        }
                    />
                );

            case "change_note":

                return (
                    <Input
                        label="Change Note"
                        name="change_note"
                        placeholder="Describe the changes"
                        multiline={true}
                        rows={3}
                        required={true}
                        value={values.change_note || ""}
                        onChange={event =>
                            onChange(
                                field,
                                event.target.value
                            )
                        }
                    />
                );

            case "suggested_viewing_tag":

                return (
                    <UploadSelectField
                        id="suggested_viewing_tag"
                        label="Viewing Permission *"
                        placeholder="Select viewing permission"
                        options={viewingOptions}
                        value={values.suggested_viewing_tag || ""}
                        onChange={event =>
                            onChange(
                                field,
                                event.target.value
                            )
                        }
                    />
                );

            case "custom_tags":

                return (
                    <div className="required-fields__field">

                        <Input
                            label="Custom Tags"
                            name="custom_tags"
                            placeholder="Enter document tags"
                            required={true}
                            value={values.custom_tags || ""}
                            onChange={event =>
                                onChange(
                                    field,
                                    event.target.value
                                )
                            }
                        />

                        <p className="required-fields__helper">
                            Separate each tag with a comma.
                        </p>

                    </div>
                );

            case "other_department_ids":

                return (
                    <fieldset className="required-fields__departments">

                        <legend className="required-fields__label">
                            Additional Departments *
                        </legend>

                        <p className="required-fields__helper">
                            Select the other departments
                            related to this document.
                        </p>

                        {additionalDepartments.length === 0 && (

                            <p className="required-fields__helper">
                                No additional departments available.
                            </p>

                        )}

                        {additionalDepartments.map(department => (

                            <label
                                key={department.value}
                                className="required-fields__checkbox"
                            >

                                <input
                                    type="checkbox"
                                    checked={
                                        (
                                            values.other_department_ids || []
                                        ).includes(department.value)
                                    }
                                    onChange={event =>
                                        handleDepartmentChange(
                                            department.value,
                                            event.target.checked
                                        )
                                    }
                                />

                                <span>
                                    {department.label}
                                </span>

                            </label>

                        ))}

                    </fieldset>
                );

            default:

                return null;

        }

    }

    // Hide the section if no additional fields are required
    if (!requiredFields.length) {

        return null;

    }

    return (
        <section className="required-fields">

            <div className="required-fields__heading">

                <h3 className="required-fields__title">
                    Additional Required Information
                </h3>

                <p className="required-fields__description">
                    Complete the additional fields required
                    for this document category.
                </p>

            </div>

            {requiredFields.map(field => (

                <div
                    key={field}
                    className="required-fields__field"
                >

                    {renderField(field)}

                </div>

            ))}

        </section>
    )
}
