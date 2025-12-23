interface SelectProps {
    label: string;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
    placeholder?: string;
}

function Select({ label, value, options, onChange, placeholder = "Select..." }: SelectProps) {
    return (
        <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px' }}>
                {label}
            </label>
            <select
                className='node-input'
                value={value}
                onChange={(e) => onChange(e.target.value)}
                style={{
                    width: '100%',
                    color: 'white',
                    padding: '5px',
                    borderRadius: '4px',
                    // border: '1px solid #ccc',
                    // backgroundColor: '#fff'
                    border: '1px solid #596c80ff',
                    backgroundColor: '#46525fff'
                }}
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    );
}

export { Select };
