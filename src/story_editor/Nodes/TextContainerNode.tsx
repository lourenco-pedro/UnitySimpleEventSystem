/* eslint-disable react-hooks/set-state-in-effect */
import { useNodeId, useNodes, useReactFlow } from '@xyflow/react'
import { LabeledHandle } from '../Handles'

import '../../App.css'
import './Nodes.css'

import { useEffect, useState } from 'react';
import type { MyNode } from '../storyEditor';
import { useOverlayPanel } from '../providers/OverlayPanelProvider';
import { getBackgroundNames, getBackgroundPath } from '../backgroundUtils';
import { Button } from '../Components';

function TextContainerNode() {

    const nodeId = useNodeId();
    const nodes = useNodes();
    const flow = useReactFlow();
    const overlayPanel = useOverlayPanel();

    const [node, setNode] = useState<MyNode | null>(null);
    const [text, setText] = useState<string>('');
    const [refreshCounter, setRefreshCounter] = useState<number>(0);

    function getNodeData(nodeId: string): MyNode | null {
        const node = nodes.find(n => n.id === nodeId);
        return node ? node as MyNode : null;
    }

    useEffect(() => {
        if (nodeId == null)
            return;
        const nodeData = getNodeData(nodeId);
        setNode(nodeData);
    }, [nodeId, refreshCounter]);

    useEffect(() => {
        if (nodeId == null)
            return;

        const node = getNodeData(nodeId);
        if (node == null)
            return;

        setText(node.data.frame.containerText || '');
    }, [node]);

    function openBackgroundSelection() {
        overlayPanel.draw(<div style={{ padding: '10px' }}>
            <h3>Select background</h3>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '10px',
                maxHeight: '400px',
                overflowY: 'auto',
                padding: '10px'
            }}>
                {getBackgroundNames().map((bg, idx) => (
                    <div key={idx} onClick={() => {
                        flow.setNodes((nodes) => {
                            return nodes.map(n => {
                                if (n.id === nodeId) {
                                    const myNode = n as MyNode;
                                    const newFrame = myNode.data.frame;
                                    newFrame.background = getBackgroundPath(bg);
                                    return { ...myNode, data: { frame: newFrame } };
                                }
                                return n;
                            });
                        });
                        setRefreshCounter(c => c + 1);
                        overlayPanel.close();
                    }} style={{
                        cursor: 'pointer',
                        border: '1px solid #ccc',
                        borderRadius: '5px',
                        overflow: 'hidden'
                    }}>
                        <img src={getBackgroundPath(bg)} alt={`Background ${idx}`} style={{
                            width: '100%',
                            height: '100px',
                            objectFit: 'cover'
                        }} />
                    </div>
                ))}
            </div>
        </div>);
    }

    return (<div className="textContainerNode">
        <header className='node-header'>
            Text Container
        </header>
        <div className='nodeBody margin-b'>
            <div className='margin-b' style={{
                position: 'relative',
                display: 'flex',
                justifyContent: 'space-between',
                transform: 'translateX(-12px)',
                width: '110%',
            }}>
                <LabeledHandle id={'input_' + nodeId} type='target' label='Input' align='left' />
                <LabeledHandle id={'default_redirect_' + nodeId} type='source' label='Default redirect' align='right' />
            </div>
            <Button label='Background' onClick={openBackgroundSelection}/>
            {
                node?.data.frame.background &&
                <img
                    className='cover'
                    src={node?.data.frame.background}
                />
            }
            <textarea className='node-input' value={text} rows={25} maxLength={300} onChange={(event) => {
                if (nodeId == null)
                    return;

                const node = getNodeData(nodeId);
                if (node == null)
                    return;

                setText(event.target.value);
                flow.setNodes((nds) => {
                    return nds.map(n => {
                        if (n.id === nodeId) {
                            const myNode = n as MyNode;
                            myNode.data.frame.containerText = event.target.value;
                        }
                        return n;
                    });
                });
            }} />
        </div>
    </div >)
}

export default TextContainerNode;