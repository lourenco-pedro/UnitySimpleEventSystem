import { useContext } from "react";
import { SidePanelContext } from "../providers";

export function useSidePanel() {
    const ctx = useContext(SidePanelContext);
    if (!ctx) {
        throw new Error("useSidePanel must be used inside <SidePanelProvider>");
    }
    return ctx;
}