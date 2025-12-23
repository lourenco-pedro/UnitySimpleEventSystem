interface ButtonProps {
    label: string;
    onClick?: () => void;
    disabled?: boolean;
    style?: React.CSSProperties;
}

export function Button({ label, onClick, disabled, style }: ButtonProps) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            style={{
                padding: "6px 12px",
                borderRadius: "6px",
                // backgroundColor: disabled ? "#f0f0f0ff" : "#f8f8f8ff",
                backgroundColor: disabled ? "#f0f0f0ff" : "#596c80ff",
                // border: "1px solid #999",
                border: "1px solid #46525fff",
                cursor: disabled ? "not-allowed" : "pointer",
                color: 'white',
                font: "inherit",
                userSelect: "none",
                transition: "0.15s",
                ...style
            }}
        >
            {label}
        </button>
    );
}
