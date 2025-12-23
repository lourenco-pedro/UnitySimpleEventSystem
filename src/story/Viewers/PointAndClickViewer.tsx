/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import type { Frame } from "../../models";
import Canvas, { type CanvasMeasurements } from "../Canvas";
import Background from "../Background";
import Dot from "../Dot";

import "./PointAndClickFrameViewer.css"
import AreaSelector from "../AreaSelector";

interface PointAndClickViewerProps {
    width: string,
    height: string,
    paddingTop?: number,
    frame: Frame,
    onDotPress:(dotId:string)=>void,
}

function PointAndClickViewer(props : PointAndClickViewerProps) {
    
    const [width, setWidth] = useState(1);
    const [height, setHeight] = useState(1);

    const [frameId, setFrameId] = useState(props.frame.id);
    const [dots, setPointAndClickDots] = useState(props.frame.pointAndClickData?.pointAndClickDots || []);
    const [paddingTop, setPaddingTop] = useState(props.paddingTop || 0);

    useEffect(()=>{
        setPaddingTop(props.paddingTop || 0);
    }, [ props.paddingTop ]);

    useEffect(()=>{
        setFrameId(props.frame.id);
        setPointAndClickDots(props.frame.pointAndClickData?.pointAndClickDots || []);
    }, [ props.frame ]);

    return <Canvas
        width={props.width}
        height={props.height}
        onMeasurements={(measurements: CanvasMeasurements) => {
            setWidth(measurements.width);
            setHeight(measurements.height);
        }}
    >
        {
            props.frame.background &&
            <Background uri={props.frame.background || ''} />
        }
        {
            <div className="container_interactors">
            {
                dots.map((dot)=><Dot key={dot.id} id={frameId+'_'+dot.id} dot={dot} parentHeight={height} parentWidth={width} onPress={() => props.onDotPress(dot.id)}/>)
            }    
            {
                props.frame.pointAndClickData?.pointAndClickAreas.map((area)=><AreaSelector key={area.id+'_'+area.side+'_'+paddingTop} areaSelector={area} leftOffset={0} topOffset={paddingTop} bottomOffset={0} rightOffset={0} />)
            }    
            </div>
        }
        {
            <div className="container_areas">
            </div>
        }
    </Canvas>
}

export default PointAndClickViewer;