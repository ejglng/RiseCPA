export const DEPARTMENTS = [
    { name: "Accounting", code: "ACC" },
    { name: "Human Resources", code: "HR" },
    { name: "Operations / Innovation", code: "OPS" },
    { name: "Tax", code: "TAX" },
    { name: "Assurance", code: "ASR" },
    { name: "Advisory", code: "ADV" },
    { name: "Finance", code: "FIN" },
    { name: "IT", code: "IT" },
    { name: "Marketing", code: "MKT" },
    { name: "Client Services", code: "CS" },
    { name: "Payroll", code: "PAY" },
    { name: "Bookkeeping", code: "BK" },
    { name: "Compliance", code: "CMP" },
    { name: "Administration", code: "ADM" },
];

// Category sets the naming template, the Published sub-folder, and how many partners must approve.
export const CATEGORIES = [
    {
        name: "ProcessDoc",
        folder: "Process",
        partners: 1,
        test: /process|procedure|guide|checklist|onboarding/i,
    },
    {
        name: "Template",
        folder: "Templates",
        partners: 1,
        test: /form|template/i,
    },
    {
        name: "Policy",
        folder: "Policies",
        partners: 2,
        test: /policy|handbook/i,
    },
];

export const AUDIENCES = [
    "All staff",
    "Department only",
    "Managers and above",
    "Partners only",
];

const camel = (t) =>
    t
        .split(/[^a-z0-9]+/i)
        .filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join("");

// e.g. ACC_ProcessDoc_CaseCompilationProcedures_v1_2025-11
export function buildName({ department, category, title, version, period }) {
    const code = DEPARTMENTS.find((d) => d.name === department)?.code ?? "GEN";
    return `${code}_${category}_${camel(title)}_v${version}_${period}`;
}

export const buildLocation = (department, category) =>
    `${department} / Published / ${CATEGORIES.find((c) => c.name === category)?.folder ?? "General"}`;

// "Suggest details": rule-based stand-in for the AI. To use a real model (e.g. Gemini),
// call your API here with the file name and these guidelines, and return the same four fields.
export async function suggestDetails(fileName) {
    const words = fileName
        .replace(/\.[a-z0-9]+$/i, "")
        .split(/[\s_-]+/)
        .filter(
            (w) => w && !/^(v\d+|final|draft|copy|evergreen|cpa)$/i.test(w),
        );
    const title = words
        .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
        .join(" ");
    const category = (
        CATEGORIES.find((c) => c.test.test(fileName)) ?? CATEGORIES[0]
    ).name;
    return {
        title,
        category,
        description: `Describes ${title.toLowerCase()}.`,
        audience: "All staff",
    };
}
