// Pass .json as prop to DocDetails for details section

import "./DocDetails.css";

export default function DocDetails({
    title,
    fileName,
    fileIcon,
    versionTag,
    categoryTag,
    desc,
    details = [],
    onClose,
}) {
    return (
        <div className='doc-details'>
            {/* header */}
            <p className='doc-details__header'>Document details</p>

            {/* x btn */}
            <button
                type='button'
                className='doc-details__close-btn'
                onClick={onClose}
                aria-label='Close document details'
            >
                X
            </button>

            <div className='doc-details__overview'>
                <img
                    className='file-icon'
                    src={fileIcon}
                ></img>

                <p className='doc-details__title'>{title}</p>
                <p className='doc-details__file-name'>{fileName}</p>

                <div className='doc-details__tag'>
                    <div className='doc-details__version-tag'>{versionTag}</div>
                    <div className='doc-details__category-tag'>
                        {categoryTag}
                    </div>
                </div>

                <p className='doc-details__desc'>{desc}</p>
            </div>

            {/* file open btn */}
            <div className='doc-details__open-btn'>
                <img
                    className='doc-details__open-btn-icon'
                    src='/download.svg'
                    alt=''
                />
                <span>Open File</span>
            </div>

            {/* details section - fileDetails.json passed as prop */}
            <div className='doc-details__details'>
                {details.map(({ label, value }) => (
                    <div
                        className='doc-details__details-row'
                        key={label}
                    >
                        <span className='doc-details__details-label'>
                            {label}:{" "}
                        </span>
                        <span className='doc-details__details-value'>
                            {value}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
