/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useRef } from "react";
import { useSidePanel, useToast } from "./hooks";
import { Button, Separator } from "./Components";
import { useEdges, useNodes, useReactFlow } from "@xyflow/react";
import type { MyEdge, MyNode } from "./storyEditor";
import { Editor } from "./utilities";
import { useNavigate } from 'react-router-dom';
import { useStory } from "../story/hooks/useStory";
import { ArrowLeftOutlined, DeleteOutlined } from "@ant-design/icons";
import { useOverlayPanel } from "./providers/OverlayPanelProvider";
import { useProgression } from "../story/hooks/useProgression";
import PointAndClickEditorView from "./PointAndClickEditorView";

type PanelState = 'DEFAULT' | 'VARIABLES'


function SidePanel() {

    const sidePanel = useSidePanel();
    const story = useStory();
    const toast = useToast();
    const progression = useProgression();

    const navigate = useNavigate();
    const overlayPanel = useOverlayPanel();

    const flow = useReactFlow();
    const edges = useEdges();
    const nodes = useNodes();

    const [width, setWidth] = useState(260);
    const panelRef = useRef<HTMLDivElement | null>(null);

    const [state, setState] = useState<PanelState>('DEFAULT');

    const startResizing = (e: React.MouseEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();

        const startX = e.clientX;
        const startWidth = width;

        const onMouseMove = (moveEvent: MouseEvent) => {
            const delta = moveEvent.clientX - startX;
            const newWidth = startWidth + delta;

            if (newWidth > 160 && newWidth < 600) {
                setWidth(newWidth);
            }
        };

        const onMouseUp = () => {
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mouseup", onMouseUp);
        };

        window.addEventListener("mousemove", onMouseMove);
        window.addEventListener("mouseup", onMouseUp);
    };

    if (!sidePanel.isOpen) return null;

    function drawState() {
        switch (state) {
            case 'DEFAULT':
                return (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                    }}>
                        <Button label="New" onClick={() => {
                            overlayPanel.draw(<div>
                                <h3>New Story</h3>
                                <p>Are you sure you want to create a new story? Unsaved changes will be lost.</p>
                                <Button label="Create New Story" onClick={() => {
                                    story.setStory({
                                        frames: [],
                                        startingFrameId: '',
                                        variables: {}
                                    });
                                    flow.setEdges([]);
                                    flow.setNodes([]);
                                    overlayPanel.close();
                                }} />
                            </div>);
                        }} />

                        <Button label="Save" onClick={() => {
                            Editor.Output.save('story', nodes as MyNode[], edges as MyEdge[], story.getVariables());
                            console.log('saved');
                        }} />
                        <Button label="Load" onClick={async () => {
                            const result = await Editor.Input.load();
                            if (result) {
                                const nodes = Editor.Utils.recoveryNodeData(result);
                                console.log('loadeding file', result);
                                story.setStory(result.story);
                                flow.setEdges([]);
                                flow.setNodes([]);
                                setTimeout(() => {
                                    flow.setEdges(result.editor.edges);
                                    flow.setNodes(nodes);
                                }, 500);
                            } else {
                                console.log('load cancelled or failed');
                            }
                        }} />
                        <Separator />
                        <Button label="Preview" onClick={async () => {
                            const generatedStory = Editor.Output.getFinalFile(nodes as MyNode[], edges as MyEdge[]);
                            generatedStory.story.variables = story.getVariables();
                            Editor.Runtime.cacheStory(generatedStory);
                            story.setStory(generatedStory.story);
                            navigate('/story');
                        }} />
                        <Button label={`Variables (${Object.keys(story.getVariables()).length})`} onClick={() => {
                            setState('VARIABLES');
                        }} />
                    </div>
                );

            case 'VARIABLES':
                return (
                    <div>
                        {
                            Object.entries(story.getVariables()).map(([key, value], index) => (
                                <div key={index} style={{
                                    padding: '8px',
                                    display: 'flex',
                                    borderBottom: '1px solid #ccc',
                                }}>
                                    {key} ({value})
                                    <DeleteOutlined style={{ marginLeft: 'auto', cursor: 'pointer' }} onClick={() => {
                                        const newVars = { ...story.getVariables() };
                                        delete newVars[key];
                                        story.setStory({
                                            ...story.getCurrent(),
                                            variables: newVars
                                        });
                                    }} />
                                </div>
                            ))
                        }
                        {
                            Object.entries(story.getVariables()).length == 0 &&
                            <p>No variables defined.</p>
                        }
                        <Button style={{
                            marginTop: '10px'
                        }} label="Add Variable" onClick={() => {
                            overlayPanel.draw(<div>
                                <h3>Add Variable</h3>
                                <input type="text" placeholder="Variable id" id="var-id-input" />
                                <input type="text" placeholder="Variable display Name" id="var-display-name-input" />
                                <Button label="Add" onClick={() => {
                                    const name = document.getElementById('var-display-name-input') as HTMLInputElement;
                                    const id = document.getElementById('var-id-input') as HTMLInputElement;
                                    const varName = name?.value;
                                    const varId = id?.value;
                                    if (varName == '' || varId == '') {
                                        toast.error('Please fill in all fields.');
                                        return;
                                    }
                                    else if (Object.keys(story.getVariables()).includes(varId)) {
                                        toast.error('Variable with this ID already exists.');
                                        return;
                                    }
                                    else if (Object.values(story.getVariables()).includes(varName)) {
                                        toast.error('Variable with this name already exists.');
                                        return;
                                    }
                                    story.addVariables({ [varId]: varName });
                                    overlayPanel.close();
                                }} />
                                <br />
                            </div>
                            );
                        }} />
                    </div>
                )
        }
    }

    return (
        <div
            ref={panelRef}
            style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: width,
                height: "100vh",
                // backgroundColor: "#F6F8FA",
                backgroundColor: "#24292E",
                padding: "16px",
                boxSizing: "border-box",
                flexDirection: "column",
                zIndex: 10,

            }}
        >
            <div style={{ marginBottom: "16px", display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {
                    state !== 'DEFAULT' &&
                    <ArrowLeftOutlined onClick={() => setState("DEFAULT")} />
                }
            </div>
            {drawState()}
            <div
                onMouseDown={startResizing}
                style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: "5px",
                    height: "100%",
                    cursor: "ew-resize",
                    backgroundColor: "transparent",
                }}
            />
        </div>
    );
}

export default SidePanel;
