/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
import { useNodeId, useNodesData, useReactFlow } from '@xyflow/react';
import { LabeledHandle } from '../Handles';
import { Select } from '../Components';
import './Nodes.css';
import { memo, useCallback, useEffect, useState } from 'react';
import type { MyNode } from '../storyEditor';
import { useStory } from '../../story/hooks/useStory';
import type { ProgressionNodeData, ProgressionOperation } from '../../models';

function ProgressionNodeInternal() {
    const nodeId = useNodeId();
    const nodeData = useNodesData(nodeId!);
    const flow = useReactFlow();
    const story = useStory();

    const [node, setNode] = useState<MyNode | null>(null);
    const [variableId, setVariableId] = useState<string>('');
    const [operation, setOperation] = useState<ProgressionOperation>('SET');
    const [value, setValue] = useState<number>(0);

    useEffect(() => {
        if (nodeId == null || !nodeData) return;
        setNode(nodeData as MyNode);
    }, [nodeId, nodeData]);

    useEffect(() => {
        if (node == null || node.data.frame.progressionData == null) return;

        const data = node.data.frame.progressionData as ProgressionNodeData | undefined;
        if (data) {
            setVariableId(data.variableId || '');
            setOperation(data.operation || 'SET');
            setValue(data.value || 0);
        }
    }, [node]);

    const updateNodeData = useCallback((updates: Partial<ProgressionNodeData>) => {
        flow.setNodes((nodes) => {
            return nodes.map(n => {
                if (n.id === nodeId) {
                    const myNode = n as MyNode;
                    const currentData = myNode.data.frame.progressionData as ProgressionNodeData || { operation: 'SET', value: 0 };
                    return {
                        ...myNode,
                        data: {
                            ...myNode.data,
                            frame: {
                                ...myNode.data.frame,
                                progressionData: { ...currentData, ...updates }
                            }
                        }
                    };
                }
                return n;
            });
        });
    }, [flow, nodeId]);

    const handleVariableChange = useCallback((value: string) => {
        setVariableId(value);
        updateNodeData({ variableId: value });
    }, [updateNodeData]);

    const handleOperationChange = useCallback((value: string) => {
        const newOperation = value as ProgressionOperation;
        setOperation(newOperation);
        updateNodeData({ operation: newOperation });
    }, [updateNodeData]);

    const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = parseInt(e.target.value, 10);
        const validValue = Number.isNaN(newValue) ? 0 : newValue;
        setValue(validValue);
        updateNodeData({ value: validValue });
    };

    const variables = story.getCurrent().variables;
    const variableIds = Object.keys(variables ?? {});

    return (
        <div className='progressionNode'>
            <header className='node-header' style={{  }}>
                Progression Node
            </header>
            <div className='nodeBody margin-b'>
                <div className='margin-b' style={{
                    position: 'relative',
                    display: 'flex',
                    justifyContent: 'space-between',
                    transform: 'translateX(-12px)',
                    width: '113%'
                }}>
                    <LabeledHandle id={'input_' + nodeId} type='target' label='Input' align='left' />
                    <LabeledHandle id={'default_redirect_' + nodeId} type='source' label='Output' align='right' />
                </div>

                <Select
                    label="Variable"
                    value={variableId}
                    options={variableIds.map(id => ({ value: id, label: id }))}
                    onChange={handleVariableChange}
                    placeholder="Select variable..."
                />

                <Select
                    label="Operation"
                    value={operation}
                    options={[
                        { value: 'SET', label: 'SET' },
                        { value: 'ADD', label: 'ADD' },
                        { value: 'SUBTRACT', label: 'SUBTRACT' }
                    ]}
                    onChange={handleOperationChange}
                    placeholder="Select operation..."
                />

                <div style={{ marginBottom: '10px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px' }}>
                        Value
                    </label>
                    <input 
                        type="number" 
                        value={value} 
                        onChange={handleValueChange}
                        style={{
                            width: '100%',
                            padding: '5px',
                            borderRadius: '4px',
                            border: '1px solid #ccc'
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

export const ProgressionNode = memo(ProgressionNodeInternal);
