/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import { Tween } from '../utilities';

import './Speech.css'
import '../App.css'

import NAME_CONTAINER from '../assets/story/ui/title_container.png'
import SpeechAnswer from './SpeechAnswer';

const WIDTH = 765
const HEIGHT = 152;

export type SpeechAnswer = {
    text : string,
    onClick : ()=>void
}

interface SpeechProps {
    parentWidth : number,
    parentHeight : number,
    width ?: number,
    height ?: number,
    right ?: string,
    bottom ?: number,
    variableValue ?: number
    text : string,
    who : string
    answers ?: SpeechAnswer[]
}

function Speech(props : SpeechProps){

    const [width, setWidth] = useState(props.width ?? WIDTH);
    const [height, setHeight] = useState(props.height ?? HEIGHT);
    const [scale, setScale] = useState(1);
    const [bottom, setBottom] = useState(-50);
    const [opacity, setOpacity] = useState(0);
    const [text, setFinalText] = useState('');

    useEffect(()=>{
        const newScale = Math.min(
            1,
            props.parentWidth / (props.width ?? WIDTH),
            props.parentHeight / (props.height ?? HEIGHT),
        );

        setScale(newScale);
        setWidth((props.width ?? WIDTH));
        setHeight((props.height ?? HEIGHT));
        
        Tween.AnimateNumber(250, -50, 50, setBottom);
        Tween.AnimateNumber(250, 0, 1, setOpacity);
        const duration = Math.max(300, Math.min(1000, props.text.length * 50));
        Tween.AnimateNumber(duration, 0, props.text.length, (v)=> {
            setFinalText(props.text.substring(0, v));
        });

    }, [ props.parentHeight, props.parentWidth, props.text, props.width, props.height ]);

    return (<div 
        className='speech'
        style={{
            width: `${width}px`,
            minHeight: `${height}px`,
            transform: `scale(${scale})`,
            right: props.right ?? ((props.parentWidth / 2) - width / 2),
            bottom: bottom,
            opacity: opacity,
        }}
        >
        <div className='name-container'>
            <img src={NAME_CONTAINER} width={'100%'} height={50}/>
            <div style={{
                position: 'relative',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                <p>{props.who}</p>
                {
                    props.variableValue !== undefined &&
                    <p className='color-pink-strong font-weight-400'>❤️{props.variableValue}</p>
                }
            </div>
        </div>
        <p className='speech-line'>{text}</p>
        <section>
            {
                props.answers &&
                props.answers.map((answer, index) => {
                    return <SpeechAnswer key={index} label={answer.text} onClick={answer.onClick}/>
                })
            }
        </section>
    </div>);
}

export default Speech;