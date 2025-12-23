/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, type ReactNode } from "react";

type OverlayPanelContextType = {
    isOpen: boolean;
    content: ReactNode | null;
    draw: (content: ReactNode) => void;
    clear: () => void;
    close: () => void;
};

const OverlayPanelContext = createContext<OverlayPanelContextType | null>(null);

export function OverlayPanelProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [content, setContent] = useState<ReactNode | null>(null);

    const draw = (newContent: ReactNode) => {
        setContent(newContent);
        setIsOpen(true);
    };

    const clear = () => {
        setContent(null);
    };

    const close = () => {
        setIsOpen(false);
        setContent(null);
    };

    return (
        <OverlayPanelContext.Provider
            value={{
                isOpen,
                content,
                draw,
                clear,
                close,
            }}
        >
            {children}
        </OverlayPanelContext.Provider>
    );
}

export function useOverlayPanel() {
    const context = useContext(OverlayPanelContext);
    if (!context) {
        throw new Error("useOverlayPanel must be used within OverlayPanelProvider");
    }
    return context;
}
