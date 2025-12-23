import { Handle, Position } from "@xyflow/react";
import { memo } from "react";

interface LabeledHandleProps {
    id : string,
    label: string
    type : 'source' | 'target',
    align ?: 'left' | 'right'
}

function LabeledHandleInternal(props: LabeledHandleProps) {
    return (
        <div style={{
            position: 'relative'
        }}>
            <Handle
                id={props.id}
                type={props.type}
                position={props.align == "right" || props.align == undefined ? Position.Right : Position.Left}
                style={{
                    position: 'absolute',
                }}
        />
            <p className="" style={{
                textAlign: props.align ?? 'right',
                paddingRight: props.align == "right" || props.align == undefined ? '5px' : 0,
                paddingLeft: props.align == "left" ? '5px' : '0px' 
            }}>{ props.label }</p>
        </div>
    );
}

export default memo(LabeledHandleInternal);