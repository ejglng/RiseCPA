
export default function FileIcon({
    type,
    size = 22
}) {

    const icons = {
        doc: "/icons/files/docx.svg",
        docx: "/icons/files/docx.svg",
        pdf: "/icons/files/pdf.svg",
        xls: "/icons/files/xlsx.svg",
        xlsx: "/icons/files/xlsx.svg",
        ppt: "/icons/files/pptx.svg",
        pptx: "/icons/files/pptx.svg"
    };

    return (
        <img
            src={icons[type] || "/icons/files/generic.svg"}
            width={size}
            height={size}
            alt=""
            style={{ objectFit: "contain" }}
        />
    );
}
