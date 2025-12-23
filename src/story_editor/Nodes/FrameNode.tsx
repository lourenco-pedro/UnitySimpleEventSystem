/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
import './Nodes.css'

import { LabeledHandle, TextHandle } from '../Handles';
import { FrameViewer } from '../../story';
import { Separator, Button, Select } from '../Components';
import { memo, useCallback, useEffect, useState } from 'react';
import { useNodeId, useNodesData, useReactFlow } from '@xyflow/react';

import { v4 as uuidv4 } from 'uuid';
import type { MyNode } from '../storyEditor';
import { useOverlayPanel } from '../providers/OverlayPanelProvider';
import { getAllCharacters } from '../characterUtils';
import { FrameUtils, type Frame, type FramedCharacter } from '../../models';
import { getBackgroundNames, getBackgroundPath } from '../backgroundUtils';
import { useStory } from '../../story/hooks/useStory';

function FrameNode() {

    const [node, setNode] = useState<MyNode | null>(null);
    const [speaker, setSpeaker] = useState<string>('');
    const [text, setText] = useState<string>('');
    const [refreshCounter, setRefreshCounter] = useState<number>(0);
    const [answers, setAnswers] = useState<string[]>([]);
    const [selectedProgression, setSelectedProgression] = useState<string>('');

    const story = useStory();
    const nodeId = useNodeId();
    const nodeData = useNodesData(nodeId!);
    const flow = useReactFlow();

    const overlayPanel = useOverlayPanel();

    const findEdgeBySourceHandle = useCallback((sourceHandleId: string) => {
        const edges = flow.getEdges();
        return edges.find(e => e.sourceHandle === sourceHandleId);
    }, [flow]);

    useEffect(()=>{
        if (nodeId == null || !nodeData)
            return;
        setNode(nodeData as MyNode);
    }, [ nodeId, nodeData, refreshCounter ]);

    useEffect(() => {
        if (node == null)
            return;

        const ans: string[] = [];
        const ansIds: string[] = [];

        const newFrame = { ...node.data.frame };

        if (newFrame.speech !== undefined && newFrame.speech?.answers !== undefined) {
            newFrame.speech.answers.forEach((answer, index) => {
                ans.push(answer.text);
                ansIds.push(answer.answerId);
            });
        }

        setAnswers(ans);
        setSpeaker(newFrame.speech?.who || '');
        setText(newFrame.speech?.text || '');
        setSelectedProgression(newFrame.progressionId || '');
    }, [node]);

    function openBackgroundSelection(){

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
                        <img src={getBackgroundPath(bg) || ''} alt={`Background ${idx}`} style={{
                            width: '100%',
                            height: '100px',
                            objectFit: 'cover'
                        }} />
                    </div>
                ))}
            </div>
        </div>);
    }

    function openCharacterSelection(position: 'LEFT' | 'CENTER' | 'RIGHT') {
        const allCharacters = getAllCharacters();
        overlayPanel.draw(<div style={{ padding: '10px' }}>
            <h3>Select character for {position}</h3>
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>{allCharacters.map(character => (
                <div key={character.name} onClick={() => {
                    overlayPanel.draw(<div>
                        <h3>Select expression for {character.name}</h3>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: '10px',
                            maxHeight: '400px',
                            overflowY: 'auto',
                            padding: '10px'
                        }}>
                            {character.images.map((image, idx) => (
                                <div key={idx} onClick={() => {
                                    flow.setNodes((nodes) => {
                                        return nodes.map(n => {
                                            if (n.id === nodeId) {
                                                const myNode = n as MyNode; 
                                                const newFrame = myNode.data.frame;
                                                const existingCharacterIndex = newFrame.characters?.findIndex((c: FramedCharacter) => c.position === position);
                                                const newCharacter: FramedCharacter = {
                                                    characterId: character.name,
                                                    characterImage: image,
                                                    position: position,
                                                    scaleFactor: 1,
                                                    positionYOffset: 0
                                                };
                                                if (existingCharacterIndex !== -1 && newFrame.characters && existingCharacterIndex) {
                                                    newFrame.characters[existingCharacterIndex] = newCharacter;
                                                } else if(newFrame.characters && existingCharacterIndex) {
                                                    newFrame.characters = newFrame.characters || [];
                                                    newFrame.characters.push(newCharacter);
                                                }
                                                return { ...myNode, data: { frame: newFrame } };
                                            }
                                            return n;
                                        });
                                    });
                                    overlayPanel.close();
                                }} style={{
                                    cursor: 'pointer',
                                    border: '1px solid #ccc',
                                    borderRadius: '5px',
                                    overflow: 'hidden'
                                }}>
                                    <img src={image} alt={`${character.name} expression ${idx}`} style={{
                                        width: '100%',
                                        height: '100px',
                                        objectFit: 'cover'
                                    }} />
                                </div>
                            ))}
                        </div>
                    </div>);
                }} style={{ cursor: 'pointer', padding: '5px', borderBottom: '1px solid #ccc' }}>
                    {character.name}
                </div>
            ))}
                <div key={'delete'} onClick={() => {
                    flow.setNodes((nodes) => {
                        return nodes.map(n => {
                            if (n.id === nodeId) {
                                const myNode = n as MyNode;
                                const newFrame = myNode.data.frame;
                                newFrame.characters = newFrame.characters?.filter((c: FramedCharacter) => c.position !== position);
                                return { ...myNode, data: { frame: newFrame } };
                            }
                            return n;
                        });
                    });
                    overlayPanel.close();
                }} style={{ cursor: 'pointer', padding: '5px', borderBottom: '1px solid #ccc' }}>
                    <div style={{ color: 'red' }}>Remove character from {position}</div>
                </div>
            </div>
        </div>);
    }

    return (<div className='frameNode'>
        <header className='node-header'>
            Frame node
        </header>
        <div className='nodeBody margin-b'>
            <div className='margin-b' style={{
                position: 'relative',
                display: 'flex',
                justifyContent: 'space-between',
                transform: 'translateX(-12px)',
                width: '118%'
            }}>
                <LabeledHandle id={'input_' + nodeId} type='target' label='Input' align='left' />
                <LabeledHandle id={'default_redirect_' + nodeId} type='source' label='Default redirect' align='right' />
            </div>
            <Button label='Background' onClick={()=>{
                openBackgroundSelection();
            }}/>
            <div className='margin-b'
                style={{
                    position: 'relative',
                    // overflow: 'hidden',
                    borderRadius: '5px'
                }}
            >
                <FrameViewer
                    height='100px'
                    width='100%'
                    frame={node?.data.frame ?? FrameUtils.createEmptyFrame('')}
                />
                <div style={{
                    zIndex: 100,
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    top: 0,
                    display: 'flex',
                    justifyContent: 'space-around',
                    alignItems: 'center'
                }}>
                    <button style={{
                        flex: 1,
                        height: '100%',
                        background: 'transparent',
                        cursor: 'pointer',
                        color: 'white',
                    }} onClick={() => {
                        openCharacterSelection('LEFT');
                    }}>
                        Left
                    </button>
                    <button style={{
                        flex: '.2',
                        height: '100%',
                        background: 'transparent',
                        cursor: 'pointer',
                        color: 'white',
                    }} onClick={() => {
                        openCharacterSelection('CENTER');
                    }}>
                        Center
                    </button>
                    <button style={{
                        flex: 1,
                        height: '100%',
                        background: 'transparent',
                        cursor: 'pointer',
                        color: 'white',
                    }} onClick={() => {
                        openCharacterSelection('RIGHT');
                    }}>
                        Right
                    </button>
                </div>
            </div>
            <Separator />
            <h4>Progression</h4>
            <Select
                label="Required Progression"
                value={selectedProgression}
                options={Object.keys(story.getVariables() ?? {}).map(key => ({ value: key, label: key }))}
                onChange={(value) => {
                    setSelectedProgression(value);
                    flow.setNodes((nds) => {
                        return nds.map(n => {
                            if (n.id === nodeId) {
                                const myNode = n as MyNode;
                                myNode.data.frame.progressionId = value;
                            }
                            return n;
                        });
                    });
                }}
                placeholder="None"
            />
            <Separator />
            <h4>Speech config</h4>
            <div style={{
                width: '100%',
            }}>
                <label>Speaker</label>
                <input className='node-input' type='text' value={speaker} onChange={(event) => {
                    if (nodeId == null)
                        return;

                    setSpeaker(event.target.value);
                    flow.setNodes((nds) => {
                        return nds.map(n => {
                            if (n.id === nodeId) {
                                const myNode = n as MyNode;
                                const newSpeech = myNode.data.frame.speech || {
                                    text: '',
                                    who: '',
                                    answers: []
                                };
                                return {
                                    ...myNode,
                                    data: {
                                        ...myNode.data,
                                        frame: {
                                            ...myNode.data.frame,
                                            speech: {
                                                ...newSpeech,
                                                who: event.target.value
                                            }
                                        }
                                    }
                                };
                            }
                            return n;
                        });
                    });
                }} />
                <label>Text</label>
                <textarea className='node-input' value={text} rows={3} maxLength={120} onChange={(event) => {
                    if (nodeId == null)
                        return;

                    setText(event.target.value);
                    flow.setNodes((nds) => {
                        return nds.map(n => {
                            if (n.id === nodeId) {
                                const myNode = n as MyNode;
                                const newSpeech = myNode.data.frame.speech || {
                                    text: '',
                                    who: '',
                                    answers: []
                                };
                                return {
                                    ...myNode,
                                    data: {
                                        ...myNode.data,
                                        frame: {
                                            ...myNode.data.frame,
                                            speech: {
                                                ...newSpeech,
                                                text: event.target.value
                                            }
                                        }
                                    }
                                };
                            }
                            return n;
                        });
                    });
                }} />
            </div>
            <div className='margin-b' style={{ transform: 'translateX(10px)' }}>
                {
                    node?.data.frame.speech?.answers.map((a, index) => {
                        return <TextHandle
                            key={'answer_' + index}
                            id={a.answerId}
                            type='source'
                            value={answers[index]}
                            onDelete={() => {

                                flow.setNodes((nds) => {
                                    return nds.map(n => {
                                        if (n.id === nodeId) {
                                            const myNode = n as MyNode;
                                            if (myNode.data.frame.speech && myNode.data.frame.speech.answers) {
                                                const newAnswers = [...myNode.data.frame.speech.answers];
                                                newAnswers.splice(index, 1);
                                                return {
                                                    ...myNode,
                                                    data: {
                                                        ...myNode.data,
                                                        frame: {
                                                            ...myNode.data.frame,
                                                            speech: {
                                                                ...myNode.data.frame.speech,
                                                                answers: newAnswers
                                                            }
                                                        }
                                                    }
                                                };
                                            }
                                        }
                                        return n;
                                    });
                                });

                                const edge = findEdgeBySourceHandle(a.answerId);

                                setAnswers(prev => {
                                    const newAnswers = [...prev];
                                    newAnswers.splice(index, 1);
                                    return newAnswers;
                                });

                                if (edge == undefined)
                                {
                                    setRefreshCounter(c => c + 1);
                                    return;
                                }
                                    
                                setRefreshCounter(c => c + 1);
                                flow.deleteElements({ edges: [edge] });
                            }}
                            onChange={(value) => {
                                
                                setAnswers(prev => {
                                    const newAnswers = [...prev];
                                    newAnswers[index] = value;
                                    return newAnswers;
                                });

                                flow.setNodes((nds) => {
                                    return nds.map(n => {
                                        if (n.id === nodeId) {
                                            const myNode = n as MyNode;
                                            if (myNode.data.frame.speech) {
                                                const newAnswers = [...myNode.data.frame.speech.answers];
                                                newAnswers[index] = {
                                                    ...newAnswers[index],
                                                    text: value
                                                };
                                                return {
                                                    ...myNode,
                                                    data: {
                                                        ...myNode.data,
                                                        frame: {
                                                            ...myNode.data.frame,
                                                            speech: {
                                                                ...myNode.data.frame.speech,
                                                                answers: newAnswers
                                                            }
                                                        }
                                                    }
                                                };
                                            }
                                        }
                                        return n;
                                    });
                                });
                            }} />
                    })
                }
            </div>

            <Button label={`Add answer ${node?.data.frame.speech?.answers.length ?? 0}/3`} onClick={() => {
                if ((node?.data.frame.speech?.answers.length ?? 0) >= 3)
                    return;

                const answerId = 'answer_' + uuidv4();
                const answerText = 'a new answer';
                setAnswers(prev => ([...prev, answerText]));
                flow.setNodes((nds) => {
                    return nds.map(n => {
                        if (n.id === nodeId) {
                            const myNode = n as MyNode;

                            const currentSpeech = myNode.data.frame.speech || {
                                text: '',
                                who: '',
                                answers: []
                            };

                            const newAnswers = [...currentSpeech.answers, {
                                answerId: answerId,
                                redirect: 'end_chapter',
                                text: answerText
                            }];

                            return {
                                ...myNode,
                                data: {
                                    ...myNode.data,
                                    frame: {
                                        ...myNode.data.frame,
                                        speech: {
                                            ...currentSpeech,
                                            answers: newAnswers
                                        }
                                    }
                                }
                            };
                        }
                        return n;
                    });
                });
                setRefreshCounter(c => c + 1);
            }} />
        </div>
    </div>
    );
}

export default memo(FrameNode);