import './Nodes.css'
import { LabeledHandle } from '../Handles';
import { useNodeId } from '@xyflow/react';
import { memo } from 'react';

function StartNodeInternal() {
    const nodeId = useNodeId();

    return (<div className='startNode'>
        <header className='node-header' style={{ backgroundColor: '#ff9800', color: '#fff' }}>
            Start
        </header>
        <div className='handle-general'>
            <div className='handle-general'>
                <LabeledHandle id={'output_'+nodeId} type='source' label='Start' align='right'/>
            </div>
        </div>
    </div>);
}

export const StartNode = memo(StartNodeInternal);
