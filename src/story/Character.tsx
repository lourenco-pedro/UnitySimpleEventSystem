/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
import './Character.css'
import { useEffect, useRef, useState } from 'react';
import { Tween } from '../utilities';

interface CharacterProps {
    characterId : string,
    parentHeight: number,
    parentWidth: number,
    scaleFactor: number,
    positionOffsetY ?: number
    uri : string,
    position: 'LEFT' | 'CENTER' | 'RIGHT'
    isHovered : boolean
    disableHover ?: boolean
}

const IMG_W = 1024
const IMG_H = 1536

// She is with a finger in her mouth and fully naked with another hand in between her legs

function Character(props: CharacterProps) {
    
    const evaluatePosition = ()=>{
        switch(props.position){
            default:
            case 'CENTER':
                return (props.parentWidth / 2) - (finalWidth / 2);
            case 'LEFT':
                return 0;
            case 'RIGHT':
                return props.parentWidth - finalWidth;
        }
    };

    const [scale, setScale] = useState<number>(1);
    const [finalWidth, setFinalWidth] = useState(0);
    const [finalHeight, setFinalHeight] = useState(0);
    const [xPosition, setXPosition] = useState(evaluatePosition() + 100);
    const [opacity, setOpacity] = useState(1);
    const [isHovered, setIsHovered] = useState(props.isHovered);

    const initialHoverState = useRef<boolean>(props.isHovered)

    useEffect(() => {
        const newScale = Math.min(
            props.parentWidth / IMG_W,
            props.parentHeight / IMG_H
        );

        setScale(newScale * props.scaleFactor);
        setFinalWidth(IMG_W * newScale * props.scaleFactor);
        setFinalHeight(IMG_H * newScale * props.scaleFactor);
    }, [props.parentWidth, props.parentHeight, props.scaleFactor, props.position]);
    
    useEffect(()=>{
        setIsHovered(props.isHovered);
        initialHoverState.current = props.isHovered;
    }, [ props.isHovered ]);

    useEffect(()=>{
        const evaluatedPosition = evaluatePosition();
        Tween.AnimateNumber(250, xPosition, evaluatedPosition, setXPosition);
        Tween.AnimateNumber(250, 0, 1, setOpacity);
    }, [finalWidth, finalHeight, props.characterId, props.position, props.parentWidth, props.parentHeight]);

    return (
        <img
            className='character'
            src={props.uri}
            onPointerLeave={()=>{
                if(!props.disableHover && !initialHoverState.current)
                    setIsHovered(false)
            }}
            onPointerEnter={()=>{
                if(!props.disableHover)
                    setIsHovered(true)
            }}
            style={{
                bottom: `${props.positionOffsetY ?? 0}px`,
                filter: `brightness(${isHovered ? 1 : .5})`,
                width: `${finalWidth}px`,
                height: `${finalHeight}px`,
                left: xPosition,
                opacity: opacity
            }}
        />
    );
}

export default Character;