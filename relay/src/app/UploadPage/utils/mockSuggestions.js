// Temporary AI response for frontend testing.
// Matches the Smart Publish backend response structure.

export const mockSuggestions = {
    read_content: true,
    model: "gemini-2.5-flash-lite",

    suggestions: {

        title: {
            value: "Employee Handbook",
            confidence: 0.95,
            low: false
        },

        department_id: {
            value: "hr",
            confidence: 0.92,
            low: false
        },

        category: {
            value: "policies",
            confidence: 0.85,
            low: false
        },

        folder_id: {
            value: "internal",
            confidence: 0.8,
            low: false
        },

        period: {
            value: "2026",
            confidence: 0.45,
            low: true
        },

        description: {
            value: "Internal employee policies and procedures.",
            confidence: 0.9,
            low: false
        },

        suggested_viewing_tag: {
            value: "all_staff",
            confidence: 0.7,
            low: false
        }

    }
};