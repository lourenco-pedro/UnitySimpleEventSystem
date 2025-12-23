/* eslint-disable react-hooks/preserve-manual-memoization */
import { useCallback, useEffect, useRef, type ReactNode } from "react"
import "./Canvas.css"

export type CanvasMeasurements = {
    width : number,
    height : number
}

interface CanvasProps {
    children : null | ReactNode | ReactNode[],
    width : number | string,
    height : number | string
    onMeasurements ?: (measurements : CanvasMeasurements)=>void
}

function Canvas(props : CanvasProps){
    
    const containerRef = useRef<HTMLDivElement>(null)

    const onMeasurements = useCallback((width : number, height : number)=>{
        if(containerRef.current)
            props.onMeasurements?.({width: width, height: height})
    }, []);

    useEffect(()=>{
        const reiszeObserver = new ResizeObserver(entries => {
            onMeasurements(entries[0].contentRect.width, entries[0].contentRect.height);   
        });
        
        if(containerRef.current)
            reiszeObserver.observe(containerRef.current);

        return ()=> reiszeObserver.disconnect();
    });

    return (
        <div ref={containerRef} className="canvas" style={{
            width: props.width,
            height: props.height
        }}>
            {props.children}
        </div>
    )
}

export default Canvas