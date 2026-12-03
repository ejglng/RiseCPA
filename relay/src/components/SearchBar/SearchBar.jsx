"use client";

import "./SearchBar.css";

export const DEFAULT_FOLDERS = [
    { value: "all", label: "All folders" },
    { value: "accounting", label: "Accounting" },
    { value: "hr", label: "Human Resources" },
    { value: "operations/innovations", label: "Operations/Innovations" },
    { value: "tax", label: "Tax" },
    { value: "assurance", label: "Assurance" },
    { value: "advisory", label: "Advisory" },
    { value: "finance", label: "Finance" },
    { value: "it", label: "IT" },
    { value: "marketing", label: "Marketing" },
    { value: "client-services", label: "Client Services" },
    { value: "payroll", label: "Payroll" },
    { value: "bookkeeping", label: "Bookkeeping" },
    { value: "compliance", label: "Compliance" },
    { value: "admin", label: "Administration" },
];

export default function SearchBar({
    placeholder = "Search document",
    showFolder = true,
    showButton = true,
    folders = DEFAULT_FOLDERS,
    onSubmit,
    onQueryChange,
    className = "",
    value
}) {
    function handleSubmit(event) {
        event.preventDefault();
        if (!onSubmit) return;
        const data = new FormData(event.currentTarget);
        onSubmit({
            query: data.get("query") ?? "",
            folder: showFolder ? (data.get("folder") ?? "all") : null,
        });
    }

    return (
        <form
            className={`c-search ${className}`.trim()}
            role='search'
            onSubmit={handleSubmit}
        >
            <svg
                className='c-search__icon'
                viewBox='0 0 24 24'
                stroke='currentColor'
                strokeWidth='1.5'
                strokeLinecap='round'
                fill='none'
                aria-hidden='true'
            >
                <circle
                    cx='10.5'
                    cy='10.5'
                    r='7.5'
                />
                <line
                    x1='16'
                    y1='16'
                    x2='22'
                    y2='22'
                />
            </svg>

            <div className='c-search__controls'>
                <input
                    className="c-search__input"
                    type="text"
                    name="query"
                    placeholder={placeholder}
                    aria-label={placeholder}
                    value={value}
                    onChange={
                        onQueryChange
                            ? (e) => onQueryChange(e.target.value)
                            : undefined
                    }
                />

                {showFolder && (
                    <div className='c-search__folder'>
                        <select
                            className='c-search__select'
                            name='folder'
                            aria-label='Folder'
                        >
                            {folders.map((f) => (
                                <option
                                    key={f.value}
                                    value={f.value}
                                >
                                    {f.label}
                                </option>
                            ))}
                        </select>
                        <svg
                            className='c-search__chevron'
                            viewBox='0 0 24 24'
                            stroke='currentColor'
                            strokeWidth='1.5'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            fill='none'
                            aria-hidden='true'
                        >
                            <polyline points='4,8 12,16 20,8' />
                        </svg>
                    </div>
                )}

                {showButton && (
                    <button
                        className='c-search__button'
                        type='submit'
                        aria-label='Search'
                    >
                        <svg
                            className='c-search__arrow'
                            viewBox='0 0 32 24'
                            stroke='currentColor'
                            strokeWidth='1.5'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            fill='none'
                            aria-hidden='true'
                        >
                            <line
                                x1='2'
                                y1='12'
                                x2='30'
                                y2='12'
                            />
                            <polyline points='20,2 30,12 20,22' />
                        </svg>
                    </button>
                )}
            </div>
        </form>
    );
}
