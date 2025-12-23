/* eslint-disable react-hooks/preserve-manual-memoization */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useRef, useState } from "react";
import "../App.css"
import { FrameViewer, PointAndClickViewer } from "../story";
import { useStory } from "../story/hooks/useStory";
import { FrameUtils, type Frame } from "../models";
import { useNavigate } from "react-router-dom";
import { useProgression } from "../story/hooks/useProgression";

function StoryPage() {

    const story = useStory();
    const navigate = useNavigate();
    const progression = useProgression();

    const [currentFrame, setFrame] = useState<Frame | null>();

    const lastRequestedFrameId = useRef<string>('');

    useEffect(() => {
        const frame = story.getFrame(story.firstFrame);
        setFrame(frame);

        const unsubscribe = story.onFrameChangeRequest((newFrame: Frame) => {
            if (newFrame?.progressionData != null) {
                console.log('applying progression', newFrame.progressionData);
                progression.setProgression(newFrame.progressionData);
                story.nextFrame(newFrame.defaultRedirect);
            }
            else {
                // setFrame({ ...newFrame, id: lastRequestedFrameId.current });
                setFrame(newFrame);
            }
        });

        return () => {
            unsubscribe();
        };
    }, []);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                navigate(-1);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        }
    }, [navigate]);

    const handleDotPress = (dotId : string) => {
        if(!currentFrame || currentFrame.pointAndClickData == null) return;
        const dot = currentFrame?.pointAndClickData.pointAndClickDots.find(d => d.id === dotId);
        if(!dot) return;
        story.nextFrame(dot.redirect);
        console.log('Redirect to:', dot.redirect);
    };

    return (
        <div className="cover-view">
            {
                currentFrame?.pointAndClickData == null &&
                <FrameViewer
                    key={currentFrame?.id ?? 'empty'}
                    width="100vw"
                    height="100vh"
                    frame={currentFrame ?? FrameUtils.createEmptyFrame('empty')}
                />
            }
            {
                currentFrame?.pointAndClickData != null &&
                <PointAndClickViewer
                    width="100vw"
                    height="100vh"
                    frame={currentFrame ?? FrameUtils.createEmptyFrame('empty')}
                    onDotPress={handleDotPress}
                />
            }
        </div>
    );
}

export default StoryPage;