/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import PointAndClickViewer from "../story/Viewers/PointAndClickViewer";
import './PointAndClickEditorView.css';

import bg_debug from '../assets/story/backgrounds/castle_01_desktop.png';
import { Button, CursorFollower } from './Components';
import type { Frame } from '../models';
import { useEdges, useReactFlow } from '@xyflow/react';
import type { MyEdge } from './storyEditor';

type ActionState = 'NONE' | 'ADDING_INTERACTOR' | 'EDITING_DOT';

const default_frame: Frame = {
    id: 'frame_1',
    background: bg_debug,
    speech: undefined,
    defaultRedirect: 'end_chapter',
    characters: [],
    progressionId: '',
    pointAndClickData: {
        pointAndClickDots: [
            { id: 'dot_1', displayName: 'Dot 1', redirect: 'end_chapter', coordinates: { x: 0.5, y: 0.5 } },
            { id: 'dot_2', displayName: 'Dot 2', redirect: 'end_chapter', coordinates: { x: 0.5, y: 0.7 } }
        ],
        pointAndClickAreas: [
            { id: 'area_1', label: 'Go Left', side: 'LEFT', redirect: 'left_frame' },
            { id: 'area_2', label: 'Go Right', side: 'RIGHT', redirect: 'right_frame' },
            { id: 'area_2', label: 'Go Top', side: 'TOP', redirect: 'right_frame' },
            { id: 'area_2', label: 'Go Bottom', side: 'BOTTOM', redirect: 'right_frame' },
        ]
    }
}

interface PointAndClickEditorViewProps {
    frame: Frame
    onFrameChange?: (frame: Frame) => void
}

function PointAndClickEditorView(props: PointAndClickEditorViewProps) {

    const flow = useReactFlow();
    const edges = useEdges();

    const [currentFrame, setCurrentFrame] = useState<Frame>(props.frame);

    const [showHeader, setShowHeader] = useState(false);
    const [headerPaddingTop, setHeaderPaddingTop] = useState(0);
    const [currentAction, setCurrentAction] = useState<ActionState>('NONE');

    const [startX, setStartX] = useState(0);
    const [startY, setStartY] = useState(0);

    const [inspectingDotId, setInspectingDotId] = useState<string | null>(null);
    const [inspectingDotDisplayName, setInspectingDotDisplayName] = useState<string>('');

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const mouseY = e.clientY - rect.top;
        const topThreshold = 100; // Show header when mouse is within 100px from top

        setShowHeader(mouseY <= topThreshold);
    };

    const handleMouseLeave = () => {
        setShowHeader(false);
    };

    useEffect(() => {
        setHeaderPaddingTop(showHeader ? 75 : 0);
    }, [showHeader]);

    useEffect(()=>{
        if(inspectingDotId){
            const dot = currentFrame.pointAndClickData?.pointAndClickDots.find(d=>d.id === inspectingDotId);
            if(dot){
                setInspectingDotDisplayName(dot.displayName);
            }
        }
    }, [ inspectingDotId ]);

    useEffect(()=>{
        if(inspectingDotId){
            const newFrame = { ...currentFrame };
            const dotIndex = newFrame.pointAndClickData?.pointAndClickDots.findIndex(d=>d.id === inspectingDotId);
            if(dotIndex !== undefined && dotIndex >= 0 && newFrame.pointAndClickData){
                newFrame.pointAndClickData.pointAndClickDots[dotIndex].displayName = inspectingDotDisplayName;
                setCurrentFrame(newFrame);
            }
        }
    }, [ inspectingDotDisplayName ]);

    useEffect(() => {
        props.onFrameChange?.(currentFrame);
    }, [currentFrame]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setInspectingDotId(null);
                setCurrentAction('NONE');
            }
        };

        const handleMouseDown = (e: MouseEvent) => {
            if (currentAction === 'ADDING_INTERACTOR') {
                const newFrame = { ...currentFrame };

                if (!newFrame.pointAndClickData) {
                    newFrame.pointAndClickData = {
                        pointAndClickDots: [],
                        pointAndClickAreas: []
                    };
                }

                const coordsX = e.clientX - startX;
                const coordsY = e.clientY - startY;

                const distanceThreshold = 100;
                const viewportWidth = 1360;
                const topRightDistance = Math.sqrt(
                    Math.pow(viewportWidth - coordsX, 2) + Math.pow(coordsY, 2)
                );

                if (topRightDistance > distanceThreshold) {
                    newFrame.pointAndClickData.pointAndClickDots.push({
                        id: `dot_${newFrame.pointAndClickData.pointAndClickDots.length + 1}`,
                        displayName: `Dot ${newFrame.pointAndClickData.pointAndClickDots.length + 1}`,
                        redirect: 'end_chapter',
                        coordinates: {
                            x: coordsX / 1360,
                            y: coordsY / 768
                        },
                    });
                    setCurrentFrame(newFrame);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('mousedown', handleMouseDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('mousedown', handleMouseDown);
        };
    })

    function drawHeaderButton(label: string, backgroundColor: string, onClick: () => void) {
        return (<div className="header-button" onClick={onClick} style={{ backgroundColor }}>
            <label>{label}</label>
        </div>
        );
    }

    return (
        <div
            className="point-and-click-editor-view"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            <div className="content" onLoad={e => {
                setStartX(e.currentTarget.getBoundingClientRect().left);
                setStartY(e.currentTarget.getBoundingClientRect().top);
            }}>
                <PointAndClickViewer
                    width="100%"
                    height="100%"
                    paddingTop={headerPaddingTop}
                    frame={currentFrame}
                    onDotPress={(dotId: string) => {
                        setInspectingDotId(dotId);
                        setCurrentAction('EDITING_DOT');
                    }}
                />
            </div>

            <div className={`left-sidepanel ${inspectingDotId ? 'visible' : 'hidden'}`}>
                <button className="close-button" onClick={() => {
                    setInspectingDotId(null);
                    setCurrentAction('NONE');
                }}>
                    ×
                </button>
                <h3>Interactor Inspector</h3>
                {inspectingDotId && (
                    <div style={{ color: 'white' }}>
                        <p><strong>Dot ID:</strong> {inspectingDotId}</p>
                        <label>Display name</label>
                        <input type='text' value={inspectingDotDisplayName} 
                        style={{
                            height: '25px',
                            width: '90%',
                            padding: '5px',
                            fontSize: '18px',
                            marginTop: '5px',
                            marginBottom: '25px',
                        }}
                        onChange={(e)=>{
                            setInspectingDotDisplayName(e.target.value);
                        }}/>
                        <Button label='Delete' onClick={()=>{
                            const newFrame = { ...currentFrame };
                            const dotIndex = newFrame.pointAndClickData?.pointAndClickDots.findIndex(d=>d.id === inspectingDotId);
                            if(dotIndex !== undefined && dotIndex >= 0 && newFrame.pointAndClickData){
                                newFrame.pointAndClickData.pointAndClickDots.splice(dotIndex, 1);
                                setCurrentFrame(newFrame);
                                setInspectingDotId(null);
                                setCurrentAction('NONE');
                                
                                const edgeId = `${newFrame.id}_dot_${inspectingDotId}`;
                                const edgeToDelete = edges.find(e=>e.sourceHandle === edgeId);

                                if(edgeToDelete)
                                {
                                    flow.deleteElements({
                                        edges: [edgeToDelete as MyEdge],
                                    });
                                }
                                else{
                                    console.error('Could not find edge to delete for dot id:', inspectingDotId);
                                }
                            }                            
                        }}/>
                    </div>
                )}
            </div>

            <CursorFollower offsetX={20} visible={currentAction === 'ADDING_INTERACTOR'}>
                <div style={{
                    backgroundColor: '#c6f0c8ff',
                    borderRadius: '100px',
                    padding: '8px 12px',
                    fontWeight: 'bold',
                    color: '#738674ff',
                    width: 'max-content',
                }}>
                    Click to place new Interactor (ESC to exit)
                </div>
            </CursorFollower>

            <div className={`overlay-hud-header ${showHeader ? 'visible' : 'hidden'}`}>
                <div>
                    {
                        drawHeaderButton("+Interactor", "#c6f0c8ff", () => {
                            setCurrentAction('ADDING_INTERACTOR');
                        })
                    }
                </div>
            </div>
        </div>
    );
}

export default PointAndClickEditorView;