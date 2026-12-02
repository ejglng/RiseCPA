// Supported additional publishing fields
export const SUPPORTED_FIELDS = [
    "review_date",
    "owner_id",
    "approver_note",
    "change_note",
    "suggested_viewing_tag",
    "custom_tags",
    "other_department_ids"
];


// Get the publishing rule for the selected category
export function getPublishingRule(category, rules = []) {

    return rules.find(
        rule => rule.category === category
    ) || null;

}


// Get additional required fields
export function getRequiredFields(category, rules = []) {

    const rule = getPublishingRule(category, rules);

    if (!Array.isArray(rule?.required_fields)) {
        return [];
    }

    return [...new Set(rule.required_fields)].filter(
        field => SUPPORTED_FIELDS.includes(field)
    );

}


// Convert form values into backend-compatible values
export function normalizeRequiredFields(
    requiredFields,
    values = {}
) {

    const result = {};

    requiredFields.forEach(field => {

        const value = values[field];

        if (field === "custom_tags") {

            result[field] = String(value ?? "")
                .split(",")
                .map(tag => tag.trim())
                .filter(Boolean);

        } else if (field === "other_department_ids") {

            result[field] = Array.isArray(value)
                ? value
                : [];

        } else {

            result[field] =
                typeof value === "string"
                    ? value.trim()
                    : value ?? null;

        }

    });

    return result;

}


// Check whether a required field has a value
export function hasRequiredValue(value) {

    if (Array.isArray(value)) {
        return value.length > 0;
    }

    if (typeof value === "string") {
        return value.trim() !== "";
    }

    return value !== null && value !== undefined;

}


// Validate additional required fields
export function validateRequiredFields(
    requiredFields,
    values = {}
) {

    const normalized = normalizeRequiredFields(
        requiredFields,
        values
    );

    return requiredFields.every(
        field => hasRequiredValue(normalized[field])
    );

}