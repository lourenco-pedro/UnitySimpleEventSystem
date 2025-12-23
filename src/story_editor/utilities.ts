/* eslint-disable no-var */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-namespace */
import type { Frame, Story } from "../models/story";
import type { MyEdge, MyNode } from "./storyEditor";

export type EditorData = {
    story: Story,
    editor: {
        nodes: EditorNodeEditorData[],
        edges: MyEdge[]
    }
}

export type NodeType =  'frameNode' | 
                        'StartNode' | 
                        'textContainerNode' | 
                        'progressionNode' |
                        'pointAndClickNode';

type EditorNodeEditorData = {
    id: string,
    type: string,
    position: { x: number, y: number }
}

var cachedStory: EditorData = {
    editor: {
        nodes: [],
        edges: []
    },
    story: {
        startingFrameId: '',
        frames: []
    }
}

export const Editor =
{
    Utils: {
        recoveryNodeData(editorData: EditorData): MyNode[] {
            const nodes: MyNode[] = [];
            for (var i = 0; i < editorData.editor.nodes.length; i++) {
                const cachedNode = editorData.editor.nodes[i];
                const frame: Frame | undefined = editorData.story.frames.find(f => f.id === cachedNode.id);

                if (!frame) continue;

                nodes.push({
                    id: cachedNode.id,
                    type: cachedNode.type,
                    position: cachedNode.position,
                    data: {
                        frame: frame
                    }
                });
            }
            return nodes;
        },
        createEmptyFrame(id: string, frameType: NodeType): Frame {
            if (frameType === 'frameNode') {
                return {
                    id: id,
                    defaultRedirect: 'end_chapter',
                    progressionId: '',
                    characters: [],
                    background: null,
                    speech: {
                        text: 'Empty frame',
                        who: 'Narrator',
                        answers: []
                    }
                }
            }
            else if (frameType === 'progressionNode') {
                return {
                    id: id,
                    defaultRedirect: 'end_chapter',
                    progressionData: {
                        operation: 'SET',
                        variableId: '',
                        value: 0
                    }
                }
            }
            else if (frameType === 'textContainerNode') {
                return {
                    id: id,
                    defaultRedirect: 'end_chapter',
                    background: null,
                    containerText: '',
                }
            }
            else if(frameType === 'pointAndClickNode') {
                return {
                    id: id,
                    defaultRedirect: 'end_chapter',
                    background: null,
                    pointAndClickData: {
                        pointAndClickAreas: [],
                        pointAndClickDots: []
                    }
                };
            }

            return {
                id: id,
                defaultRedirect: 'end_chapter',
                progressionId: '',
                characters: [],
                background: null,
                speech: {
                    text: 'Empty frame',
                    who: 'Narrator',
                    answers: []
                }
            }
        },
        DotHandleIdToDotId(dotId: string): string {
            const idIndex = dotId.indexOf('dot_');
            
            if(idIndex === -1)
            {
                console.error('Invalid dot handle id:', dotId);
                throw new Error('Invalid dot handle id');   
            }

            const dotIdSubstring = dotId.substring(idIndex + 4);
            return dotIdSubstring;
        }
    },
    Runtime: {
        getCachedStory(): EditorData {
            return cachedStory;
        },
        cacheStory(story: EditorData) {
            cachedStory = story;
        },
        hasCache(): boolean {
            return cachedStory.story.frames.length > 0;
        }
    },
    Output: {
        getEdge(handleId: string, edges: MyEdge[]): MyEdge | null {
            return edges.find(e => e.sourceHandle === handleId) || null;
        },
        getEdgeBySource(sourceId: string, edges: MyEdge[]): MyEdge | null {
            return edges.find(e => e.source === sourceId) || null;
        },
        generateStory(nodes: MyNode[], edges: MyEdge[]): Story {

            const startingFrameId = this.getEdgeBySource('start', edges)?.target || 'end_chapter';

            const frames = [nodes.find(node => node.id === startingFrameId)!.data.frame, ...nodes.map(node => node.data.frame)];

            return {
                startingFrameId: startingFrameId,
                frames: frames
            }
        },
        toJson(nodes: MyNode[], edges: MyEdge[]) {
            const frames: Frame[] = [];

            const startingFrameId = this.getEdgeBySource('start', edges)?.target || 'end_chapter';

            nodes.forEach(node => {

                if (node.id === 'start') return;

                frames.push(node.data.frame);
            });

            const story: Story = {
                frames: frames,
                startingFrameId: startingFrameId
            }

            return JSON.stringify(story, null, 2);
        },
        editorToJson(nodes: MyNode[], edges: MyEdge[]) {
            const editor = {
                nodes: nodes,
                edges: edges
            };

            return JSON.stringify(editor, null, 2);
        },
        getFinalFile(nodes: MyNode[], edges: MyEdge[]) {

            const story = this.generateStory(nodes, edges);

            const newNodes: EditorNodeEditorData[] = [];

            for (var i = 0; i < nodes.length; i++) {
                newNodes.push({
                    id: nodes[i].id,
                    type: nodes[i].type,
                    position: nodes[i].position
                });
            }

            const file: EditorData = {
                story: story,
                editor: {
                    nodes: newNodes,
                    edges: edges
                }
            }

            return file;
        },
        save(name: string, nodes: MyNode[], edges: MyEdge[], variables: Record<string, string>) {
            const file = this.getFinalFile(nodes, edges);
            file.story.variables = variables;

            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(file, null, 2));
            const downloadAnchorNode = document.createElement('a');
            downloadAnchorNode.setAttribute("href", dataStr);
            downloadAnchorNode.setAttribute("download", name + ".json");
            document.body.appendChild(downloadAnchorNode);
            downloadAnchorNode.click();
            downloadAnchorNode.remove();
        }
    },
    Input: {
        async load(): Promise<EditorData | null> {
            return new Promise((resolve) => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.json';

                input.onchange = async (e: Event) => {
                    const target = e.target as HTMLInputElement;
                    const file = target.files?.[0];

                    if (!file) {
                        resolve(null);
                        return;
                    }

                    try {
                        const text = await file.text();
                        const data: EditorData = JSON.parse(text);

                        if (data.editor && data.editor.nodes && data.editor.edges) {
                            resolve(data);
                        } else {
                            console.error('Invalid file format');
                            resolve(null);
                        }
                    } catch (error) {
                        console.error('Error reading file:', error);
                        resolve(null);
                    }
                };

                input.click();
            });
        }
    }
}