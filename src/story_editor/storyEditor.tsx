/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/preserve-manual-memoization */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { addEdge, applyEdgeChanges, applyNodeChanges, Background, BackgroundVariant, Controls, MiniMap, ReactFlow, useReactFlow, type Connection, type Edge, type EdgeChange, type FinalConnectionState, type NodeChange, type OnConnectStartParams } from "@xyflow/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import '@xyflow/react/dist/style.css';
import { FrameNode, StartNode, ProgressionNode, TextContainerNode, PointAndClickNode } from "./Nodes";
import SidePanel from "./Sidepanel";
import { SidePanelProvider } from "./providers/SidePanelProvider";
import { OverlayPanelProvider } from "./providers/OverlayPanelProvider";
import OverlayPanel from "./OverlayPanel";
import './StoryEditor.css';
import { type Frame } from "../models";
import { Editor, type NodeType } from "./utilities";

export type MyNode = {
    id: string,
    type: string,
    position: { x: number, y: number }
    data: { 
        frame : Frame 
    }
};

export type MyEdge = {
    id: string,
    source: string,
    target: string
    sourceHandle?: string | null | undefined,
}

type ContextMenuPosition = {
    x: number;
    y: number;
} | null;

const nodeTypes = {
    frameNode: FrameNode,
    startNode: StartNode,
    textContainerNode: TextContainerNode,
    progressionNode: ProgressionNode,
    pointAndClickNode: PointAndClickNode,
}

function StoryEditorContent() {

    const flow = useReactFlow();

    const { screenToFlowPosition } = useReactFlow();
    const [nodes, setNodes] = useState<MyNode[]>([
        { id: 'start', type: 'startNode', position: { x: 0, y: 0 }, data: { frame: { id: '', speech: undefined, defaultRedirect: 'end_chapter', background: null, characters: [], progressionId: '' } } },
    ]);

    const [edges, setEdges] = useState<MyEdge[]>([]);
    const [contextMenu, setContextMenu] = useState<ContextMenuPosition>(null);
    const [fromConnectNode, setFromConnectNode] = useState<string | null>(null);
    const [fromConnectionHandle, setFromConnectHandle] = useState<string | null>(null);

    useEffect(()=>{
        if(Editor.Runtime.hasCache()){
            const cache = Editor.Runtime.getCachedStory();
            const recoveredNodes = Editor.Utils.recoveryNodeData(cache);
            flow.setNodes(recoveredNodes as any);
            flow.setEdges(cache.editor.edges as any);
        }
    }, []);

    useEffect(() => {
        console.log(edges.map(e => e.id));
    }, [edges]);

    const onNodesChange = useCallback(
        (changes: NodeChange<MyNode>[]) => {
            const filteredChanges = changes.filter(change => {
                if (change.type === 'remove') {
                    const nodeToRemove = nodes.find(n => n.id === change.id);
                    return nodeToRemove?.type !== 'startNode';
                }
                return true;
            });
            setNodes((nodesSnapshot) => applyNodeChanges(filteredChanges, nodesSnapshot));
        },
        [nodes]
    );

    const onEdgesChange = useCallback(
        (changes: EdgeChange<Edge>[]) => setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
        []
    );

    const onConnect = useCallback(
        (params: any) => setEdges((edgeSnapshot) => {
            const filtered = edgeSnapshot.filter(
                edge => !(edge.source === params.source && edge.sourceHandle === params.sourceHandle)
            );

            const connection : Connection = params;
            const fromNode : MyNode | null = flow.getNode(connection.source) as MyNode | null;
            
            //Creating connection from default redirect handle
            if(fromNode && (connection.sourceHandle?.startsWith('default_redirect'))){
                fromNode.data.frame.defaultRedirect = connection.target;
            }
            //Creating connection from point and click dot handle
            else if(fromNode && (connection.sourceHandle?.includes('_dot_'))){
                fromNode.data.frame.pointAndClickData?.pointAndClickDots.forEach(dot => {
                    if(dot.id === Editor.Utils.DotHandleIdToDotId(connection.sourceHandle!)){
                        dot.redirect = connection.target;
                    }
                });
            }
            //Creating connection from speech answer handle
            else if(fromNode && connection.sourceHandle?.startsWith('answer_')){
                fromNode.data.frame.speech?.answers.forEach(answer => {
                    if(answer.answerId === connection.sourceHandle){
                        answer.redirect = connection.target;
                        console.log('updated answer redirect', answer);
                    }
                });
            }

            return addEdge(params, filtered);
        }),
        []
    );

    const onConnectStart = useCallback((event: MouseEvent | TouchEvent, params: OnConnectStartParams) => {
        setFromConnectNode(params.nodeId);
        setFromConnectHandle(params.handleId ?? null);
    }, []);

    const onConnectEnd = useCallback((event: MouseEvent | TouchEvent, connectionState: FinalConnectionState) => {

        if(connectionState.toNode != null) {
            setFromConnectNode(null);
            setFromConnectHandle(null);
            return;
        }

        const { clientX, clientY } = 'changedTouches' in event ? event.changedTouches[0] : event;
        if (clientX !== undefined && clientY !== undefined) {
            setContextMenu({
                x: clientX,
                y: clientY
            });
        }
    }, []);
    
    const handleAddFrameNode = useCallback((nodeType : NodeType) => {
        if (!contextMenu) return;
        const coords = screenToFlowPosition({ x: contextMenu.x, y: contextMenu.y });

        const fromNode : MyNode = nodes.find(n => n.id === fromConnectNode!)!;

        const newNodeId = `node-${Date.now()}`;

        if(fromConnectionHandle?.startsWith('default_redirect')){
            fromNode.data.frame.defaultRedirect = newNodeId;
        }
        else if(fromConnectionHandle?.startsWith('answer_')){
            const index = fromNode.data.frame.speech?.answers.findIndex(a => a.answerId === fromConnectionHandle);
            if(index !== undefined && index >= 0 && fromNode.data.frame.speech){
                fromNode.data.frame.speech.answers[index].redirect = newNodeId;
            }
        }

        const newNode: MyNode = {
            id: newNodeId,
            type: nodeType,
            position: { x: coords.x, y: coords.y },
            data: { frame: Editor.Utils.createEmptyFrame(newNodeId, nodeType) }
        };

        console.log(fromConnectNode,'=>', newNode.id);

        const connection: MyEdge = {
            id: `edge-${Date.now()}`,
            source: fromConnectNode!,
            target: newNode.id,
            sourceHandle: fromConnectionHandle || undefined
        };

        setEdges((prevEdges) => prevEdges.filter(
            edge => !(edge.source === fromConnectNode && edge.sourceHandle === fromConnectionHandle)
        ));

        flow.addNodes([newNode]);
        flow.addEdges([connection]);

        setContextMenu(null);
        setFromConnectNode(null);
    }, [contextMenu, screenToFlowPosition]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                console.log('force hide context menu');
                setContextMenu(null);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return <>
        <ReactFlow
            colorMode="dark"
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onConnectStart={onConnectStart}
            onConnectEnd={onConnectEnd}
            fitView
            elevateNodesOnSelect={false}
            selectNodesOnDrag={false}
            minZoom={0.1}
            maxZoom={4}
            defaultViewport={{ x: 0, y: 0, zoom: 1 }}
        >
            <MiniMap />
            <Controls />
            <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
        </ReactFlow>
        {contextMenu && (
            <div
                className="context-menu"
                style={{ top: contextMenu.y, left: contextMenu.x }}
            >
                <div className="context-menu-item context-menu-category">
                    Nodes
                    <div className="context-menu-submenu">
                        <div
                            className="context-menu-item"
                            onClick={()=> handleAddFrameNode('frameNode')}
                        >
                            Frame Node
                        </div>
                        <div
                            className="context-menu-item"
                            onClick={()=> handleAddFrameNode('textContainerNode')}
                        >
                            Text Container Node
                        </div>
                        <div
                            className="context-menu-item"
                            onClick={()=> handleAddFrameNode('progressionNode')}
                        >
                            Progression Node
                        </div>
                        <div
                            className="context-menu-item"
                            onClick={()=> handleAddFrameNode('pointAndClickNode')}
                        >
                            Point and Click Node
                        </div>
                    </div>
                </div>
            </div>
        )}
    </>;
}

function StoryEditor() {
    return <div style={{ width: '100vw', height: '100vh' }}>
        <SidePanelProvider>
            <OverlayPanelProvider>
                <ReactFlow nodeTypes={nodeTypes}>
                    <StoryEditorContent />
                    <SidePanel />
                    <OverlayPanel />
                </ReactFlow>
            </OverlayPanelProvider>
        </SidePanelProvider>
    </div>
}

export default StoryEditor;
