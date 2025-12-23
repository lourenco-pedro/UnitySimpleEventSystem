/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import type { PointAndClickDot } from "../models/story";
import "./Dot.css"

interface DotProps{
    id : string,
    dot: PointAndClickDot,
    parentHeight: number,
    parentWidth: number,
    onPress :()=>void
}

function Dot(props : DotProps){
    
    const [xPosition, setXPosition] = useState<number>(props.dot.coordinates.x);
    const [yPosition, setYPosition] = useState<number>(props.dot.coordinates.y);
    const [scale, setScale] = useState<number>(1);

    useEffect(()=>{
        setXPosition(props.dot.coordinates.x);
        setYPosition(props.dot.coordinates.y);
        const minDimension = Math.min(props.parentHeight, props.parentWidth);
        
        const newScale = minDimension / 600;
        setScale(newScale);
    }, [ props.parentHeight, props.parentWidth, props.id ]);
    return(
        <div 
        className="pc_dot_outter" style={{
            left: `${(xPosition) * 100}%`,
            top: `${(yPosition ) * 100}%`,
            transform: `translate(-50%, -50%) scale(${scale})`,
        }} onClick={()=>{
            props.onPress();
        }}>
         <div className="pc_dot_inner"></div>
        </div>
    );
}

export default Dot;