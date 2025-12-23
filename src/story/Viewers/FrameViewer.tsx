/* eslint-disable react-hooks/preserve-manual-memoization */
/* eslint-disable no-var */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { type Frame } from "../../models";
import Background from "../Background";
import Canvas, { type CanvasMeasurements } from "../Canvas";
import Character from "../Character";
import { useProgression } from "../hooks/useProgression";
import { useStory } from "../hooks/useStory";
import PressIndicatorPanel from "../PressIndicatorPanel";
import Speech from "../Speech";
import TextContainer from "../TextContainer";

import { useCallback, useEffect, useState } from "react";

interface FrameViewer {
    width: string,
    height: string,
    frame: Frame
}

function FrameViewer(props: FrameViewer) {

    const story = useStory();
    const progression = useProgression();

    const [width, setWidth] = useState(1);
    const [height, setHeight] = useState(1);
    const [variableValue, setVariableValue] = useState<number | undefined>(undefined);
    const [frame, setFrame] = useState<Frame>(props.frame);

    useEffect(() => {
        console.log(progression.getProgressions());
        setFrame(props.frame);
        setVariableValue(props.frame.progressionId ? progression.getProgression(props.frame.progressionId) : undefined);
    }, [props.frame])

    const nextFrame = useCallback((redirect : string) => {
        story.nextFrame(redirect);
    }, []);

    return (
        <Canvas
            key={frame.id}
            width={props.width}
            height={props.height}
            onMeasurements={(measurements: CanvasMeasurements) => {
                setWidth(measurements.width);
                setHeight(measurements.height);
            }}
        >
            {
                frame.containerText &&
                <TextContainer text={frame.containerText} />
            }
            {
                frame.background &&
                <Background uri={frame.background} />
            }
            {
                (frame.containerText || !frame.speech ||
                    frame.speech.answers.length === 0) &&
                <PressIndicatorPanel
                    onClick={() => nextFrame(frame.defaultRedirect)}
                />
            }
            {
                frame.characters?.map((character, index) => (
                    <Character
                        key={character.characterId}
                        characterId={character.characterId}
                        uri={character.characterImage}
                        isHovered={true}
                        parentHeight={height}
                        position={character.position}
                        parentWidth={width}
                        scaleFactor={character.scaleFactor}
                        positionOffsetY={character.positionYOffset}
                    />
                ))
            }
            {
                !frame.containerText &&
                frame.speech &&
                frame.speech.text.length > 0 &&
                <Speech
                    text={frame.speech.text}
                    who={frame.speech.who}
                    parentWidth={width}
                    parentHeight={height}
                    variableValue={variableValue}
                    answers={frame.speech.answers.map(a => {
                        return {
                            text: a.text,
                            onClick: () => nextFrame(a.redirect)
                        }
                    })}
                />
            }
        </Canvas>
    );
}

export default FrameViewer