// Small inline Word-document icon
export default function FileIcon({ size = 24 }) {
    return (
        <svg
            viewBox='0 0 24 24'
            width={size}
            height={size}
            aria-hidden='true'
        >
            <rect
                x='2'
                y='3'
                width='20'
                height='18'
                rx='3'
                fill='#185abd'
            />
            <text
                x='12'
                y='16.5'
                textAnchor='middle'
                fontSize='11'
                fontWeight='700'
                fill='#fff'
                fontFamily='Arial, sans-serif'
            >
                W
            </text>
        </svg>
    );
}
