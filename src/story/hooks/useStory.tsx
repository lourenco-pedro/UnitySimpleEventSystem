import { useContext } from "react";
import { StoryContext } from "../providers/StoryProvider";

export function useStory(){
    const ctx = useContext(StoryContext);
    if(!ctx){
        throw new Error("useStory must be used inside <StoryProvider>");
    }
    return ctx;
}