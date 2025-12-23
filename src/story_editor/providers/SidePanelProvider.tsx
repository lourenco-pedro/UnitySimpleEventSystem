/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useState, type ReactNode } from "react";

type SidePanelContextType = {
    width: number;
    setWidth: (w: number) => void;
    isOpen: boolean;
    toggle: () => void;
};

export const SidePanelContext = createContext<SidePanelContextType | null>(null);

export function SidePanelProvider({ children }: { children: ReactNode }) {
    const [width, setWidth] = useState(260);
    const [isOpen, setIsOpen] = useState(true);

    const toggle = () => setIsOpen(o => !o);

    useEffect(()=>{
        console.log('Is open', isOpen);
    }, [ isOpen ]);

    return (
        <SidePanelContext.Provider
            value={{
                width,
                setWidth,
                isOpen,
                toggle,
            }}
        >
            {children}
        </SidePanelContext.Provider>
    );
}