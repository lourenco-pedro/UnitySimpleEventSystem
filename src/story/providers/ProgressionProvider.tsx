/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/immutability */
/* eslint-disable react-hooks/preserve-manual-memoization */
/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, type ReactNode, useRef } from 'react';
import type { ProgressionNodeData } from '../../models';

interface ProgressionContextType {
    getProgression: (id: string) => number;
    setProgression: (progressionData : ProgressionNodeData) => void;
    getProgressions: ()=> Record<string, number>;
}

export const ProgressionContext = createContext<ProgressionContextType | null>(null);

export function ProgressionProvider({ children }: { children: ReactNode }) {
    const progressions = useRef<Record<string, number>>({});

    const getProgression = useCallback((id: string): number => {
        return progressions.current[id] ?? 0;
    }, [progressions]);

    const getProgressions = useCallback(()=>{
        return progressions.current;
    }, [progressions]);

    const setProgression = useCallback((progressionData : ProgressionNodeData) => {
        
        if(progressionData.variableId == null){
            return;
        }

        if(progressions.current[progressionData.variableId] == undefined){
            progressions.current[progressionData.variableId] = 0;
        }

        let newValue = progressions.current[progressionData.variableId] ?? 0;
        
        switch(progressionData.operation){
            case 'ADD':
                newValue += progressionData.value;
                break;
            case 'SUBTRACT':
                newValue -= progressionData.value;
                break;
            case 'SET':
                newValue = progressionData.value;
                break;
        }
        
        console.log('setting progression', progressionData.variableId, 'to', newValue);
        progressions.current[progressionData.variableId] = newValue;
    }, []);

    return (
        <ProgressionContext.Provider value={{ getProgression, setProgression, getProgressions }}>
            {children}
        </ProgressionContext.Provider>
    );
}
