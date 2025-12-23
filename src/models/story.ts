/* eslint-disable @typescript-eslint/no-namespace */
export interface Story {
    startingFrameId : string,
    frames : Frame[],
    variables ?: Record<string, string>
}

export interface Answer{
    answerId : string,
    redirect : string,
    text : string
}

export interface FramedCharacter{
    characterId : string
    characterImage : string,
    position : 'LEFT' | 'RIGHT' | 'CENTER',
    scaleFactor : number
    positionYOffset : number
}

export interface Speech{
    text : string,
    who : string,
    answers : Answer[]
}

export type ProgressionOperation = 'ADD' | 'SUBTRACT' | 'SET';

export interface ProgressionNodeData {
    variableId: string;
    operation: ProgressionOperation;
    value: number;
}

export interface Frame{
    id : string
    speech ?: Speech
    containerText ?: string,
    progressionId ?: string,
    defaultRedirect : string 
    characters ?: FramedCharacter[],
    progressionData ?: ProgressionNodeData,
    pointAndClickData ?: PointAndClickData,
    background ?: string | null
}

export interface PointAndClickArea{
    id : string,
    label : string, 
    side : 'LEFT' | 'RIGHT' | 'BOTTOM' | 'TOP',
    redirect : string
}

export interface PointAndClickDot{
    id : string,
    redirect : string,
    displayName : string,
    coordinates : { x : number, y : number },
}

export interface PointAndClickData
{
    pointAndClickDots : PointAndClickDot[],
    pointAndClickAreas : PointAndClickArea[]
}

export const FrameUtils = {
    createEmptyFrame(id: string): Frame{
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
}