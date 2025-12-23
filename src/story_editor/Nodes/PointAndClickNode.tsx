/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
import { useNodeId, useNodes, useReactFlow } from "@xyflow/react";
import { LabeledHandle } from "../Handles";
import PointAndClickViewer from "../../story/Viewers/PointAndClickViewer";
import { useEffect, useState } from "react";
import type { MyNode } from "../storyEditor";
import { Editor } from "../utilities";
import PointAndClickEditorView from "../PointAndClickEditorView";
import { useOverlayPanel } from "../providers/OverlayPanelProvider";
import { getBackgroundNames, getBackgroundPath } from "../backgroundUtils";
import { Button } from "../Components";
import type { Frame } from "../../models";

function PointAndClickNode() {

    const nodeId = useNodeId();
    const nodes = useNodes();
    const flow = useReactFlow();
    const overlayPanel = useOverlayPanel();

    const [node, setNode] = useState<MyNode | null>(null);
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

    }, [node]);

    const handleOnFrameChange = (frame : Frame)=>{
        flow.setNodes((nodes) => {
            return nodes.map(n => {
                if (n.id === nodeId) {
                    const myNode = n as MyNode;
                    const newNode = { ...myNode, data: { frame: frame } };
                    setNode(newNode);
                    return newNode;
                }

                return n;
            });
        });
    };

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


    return (<div className="pointAndClickNode">
        <header className="node-header">
            Point and Click
        </header>
        <div className="nodeBody margin-b">
            <div className='margin-b' style={{
                position: 'relative',
                display: 'flex',
                justifyContent: 'space-between',
                transform: 'translateX(-12px)',
                width: '113%'
            }}>
                <LabeledHandle id={'input_' + nodeId} type='target' label='Input' align='left' />
            </div>
            <Button label='Background' onClick={() => {
                openBackgroundSelection();
            }} />

            <div
                className="margin-b"
                onClick={() => {
                    if (node)
                        overlayPanel.draw(<PointAndClickEditorView frame={node.data.frame} onFrameChange={handleOnFrameChange}/>);
                }}
                style={{
                    height: '100px'
                }}>
                <PointAndClickViewer
                    key={'pc_viewer_'+refreshCounter}
                    width="100%"
                    height="100%"
                    frame={node?.data.frame ?? Editor.Utils.createEmptyFrame('pointAndClick', "pointAndClickNode")}
                    onDotPress={()=>{}}
                />
            </div>
            {
                node?.data.frame.pointAndClickData &&
                node?.data.frame.pointAndClickData.pointAndClickDots.length > 0 &&
                <div style={{
                    transform: 'translateX(10px)'
                }}>
                    <p style={{
                        textAlign: 'right',
                        paddingRight: '5px',
                    }}>Dots</p>
                    {
                        node?.data.frame.pointAndClickData.pointAndClickDots.map((dot, idx) => (
                            <LabeledHandle id={`${node.data.frame.id}_dot_${dot.id}`} key={dot.id} label={dot.displayName || '(no name)'} type="source"/>
                        ))
                    }
                </div>
            }
        </div>
    </div>);
}

export default PointAndClickNode;