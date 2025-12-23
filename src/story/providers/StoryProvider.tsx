/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-refresh/only-export-components */
import { createContext, useRef, useState } from "react"
import { FrameUtils, type Frame, type Story } from "../../models"

type StoryContextType = {
    loadStory: (name : string)=>Promise<Story>
    setStory : (story: Story)=>void,
    getFrame: (id: string)=>Frame | null,
    getVariables: ()=>Record<string, string>,
    addVariables: (vars: Record<string, string>)=>void,
    modifyVariables: (key :  string, value: string)=>void,
    getCurrent : ()=> Story,

    onFrameChangeRequest : (callback : (frame : Frame)=>void)=>()=>void,
    nextFrame : (frameId : string)=>void

    firstFrame : string
}

export const StoryContext = createContext<StoryContextType | null>(null);

export function StoryProvider({children}: {children: React.ReactNode}) {
    
    const [firstFrame, setFirstFrame] = useState<string>('');
    const [frames, setFrames] = useState<Frame[]>([]);
    const [variablesIds, setVariablesIds] = useState<string[]>([]);
    const [variablesValues, setVariablesValues] = useState<string[]>([]);

    const onFrameChangeCallbacks = useRef<((frame : Frame)=>void)[]>([]);

    const setStory = (story: Story)=>{
        setFirstFrame(story.startingFrameId);
        setFrames(story.frames);
        setVariablesIds(Object.keys(story.variables || {}));
        setVariablesValues(Object.values(story.variables || {}));
    }

    const loadStory = async (name: string)=>{

        console.log('loading story...');

        const response = await fetch(`stories/${name}.json`);
        const data = await response.json();
        
        console.log('story loaded', data);

        setFirstFrame(data.story.startingFrameId);
        setFrames(data.story.frames);
        
        return data;
    }

    const getVariables = ()=>{
        return variablesIds.reduce((acc, curr, index)=>{
            acc[curr] = variablesValues[index] || '';
            return acc;
        }, {} as Record<string, string>);
    }

    const getCurrent = ()=> {
        return {
            startingFrameId: firstFrame,    
            frames: frames,
            variables: getVariables()
        };
    }   

    const addVariables = (vars: Record<string, string>)=>{
        const newIds = Object.keys(vars);
        const newValues = Object.values(vars);
        setVariablesIds(prev => [...prev, ...newIds]);
        setVariablesValues(prev => [...prev, ...newValues]);
    };

    const modifyVariables = (key : string, value: string)=>{
        const index = variablesIds.indexOf(key);
        if(index !== -1){
            const newValues = [...variablesValues];
            newValues[index] = value;
            setVariablesValues(newValues);
        }
    }

    const getFrame = (id: string): Frame | null=>{
        try
        {
            const frame = frames.find(f=>f.id === id);
            return frame || null;
        }
        catch{
            return FrameUtils.createEmptyFrame('error');
        }
    }

    const onFrameChangeRequest = (callback : (frame : Frame)=>void)=>{
        onFrameChangeCallbacks.current.push(callback);
        return () => {
            const index = onFrameChangeCallbacks.current.indexOf(callback);
            if (index > -1) {
                onFrameChangeCallbacks.current.splice(index, 1);
            }
        };
    }

    const nextFrame = (frameId : string)=>{
        const frame = getFrame(frameId);
        if(frame){
            onFrameChangeCallbacks.current.forEach(callback=>{
                callback(frame);
            });
        }
    }

    return (
        <StoryContext.Provider
            value={{
                loadStory,
                getFrame,
                getVariables,
                setStory,
                getCurrent,
                addVariables,
                modifyVariables,
                onFrameChangeRequest,
                nextFrame,
                firstFrame
            }}
        >
            {children}
        </StoryContext.Provider>
    )
}