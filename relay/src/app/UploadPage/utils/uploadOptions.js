import {
    getDepartments,
    getPublishingRules,
    getFolders
} from "../../../data/dataLayer";

// Load document options from the database
export async function loadUploadOptions() {

    const [departments, rules, folders] = await Promise.all([
        getDepartments(),
        getPublishingRules(),
        getFolders()
    ]);

    return {

        departmentOptions: departments.map(department => ({
            value: department.id,
            label: department.name
        })),

        categoryOptions: rules.map(rule => ({
            value: rule.category,
            label: rule.category
        })),

        folderOptions: folders.map(folder => ({
            value: folder.id,
            label: folder.name,
            departmentId: folder.department_id,
            kind: folder.kind
        })),

        publishingRules: rules

    };

}