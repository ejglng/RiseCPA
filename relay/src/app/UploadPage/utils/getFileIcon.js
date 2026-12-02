export default function getFileIcon(fileName) {

    const extension = fileName.split(".").pop().toLowerCase();

    switch (extension) {

        case "doc":
        case "docx":
            return "/icons/file-word.svg";

        case "xls":
        case "xlsx":
        case "csv":
            return "/icons/file-excel.svg";

        case "ppt":
        case "pptx":
            return "/icons/file-ppt.svg";

        case "pdf":
            return "/icons/file-pdf.svg";

        case "txt":
            return "/icons/file-text.svg";

        default:
            return "/icons/file-default.svg";
    }
}