/* eslint-disable @typescript-eslint/no-explicit-any */
import { DeleteOutlined } from "@ant-design/icons";
import { Handle, Position } from "@xyflow/react";
import { useRef, useEffect } from "react";

interface LabeledHandleTextProps {
    id: string | null;
    type: "source" | "target";
    align?: "left" | "right";
    value: string;
    onChange: (value: string) => void;
    onDelete?: ()=>void
}

function TextHandle(props: LabeledHandleTextProps) {
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    const isRight = props.align === "right" || props.align === undefined;

    const autoResize = () => {
        const el = textareaRef.current;
        if (!el) return;

        el.style.height = "auto";
        el.style.height = `${el.scrollHeight}px`;
    };

    useEffect(() => {
        autoResize();
    }, [props.value]);

    const handleChange = (e: any) => {
        props.onChange(e.target.value);
        autoResize();
    };

    return (
        <div
            style={{
                position: "relative",
                width: "100%",
            }}
        >   
            <Handle
                id={props.id}
                type={props.type}
                position={isRight ? Position.Right : Position.Left}
                style={{
                    position: "absolute",
                    top: "50%",
                    transform: "translateY(-50%)",
                    [isRight ? "right" : "left"]: 0,
                }}
            />
            <div className="horizontal">
            <DeleteOutlined className="m_h_2" onClick={()=> props.onDelete?.()}/>
            <textarea
                ref={textareaRef}
                value={props.value}
                onChange={handleChange}
                rows={1}
                maxLength={50}
                style={{
                    width: "100%",
                    boxSizing: "border-box",
                    resize: "none",    
                    overflow: "hidden",
                    paddingRight: isRight ? 20 : 5,
                    paddingLeft: !isRight ? 20 : 5,
                    textAlign: isRight ? "right" : "left",
                    font: "inherit",
                    border: "1px solid #ccc",
                    borderRadius: 4,
                    background: "white",
                    outline: "none",
                }}
                />
            </div>
        </div>
    );
}

export default TextHandle;
