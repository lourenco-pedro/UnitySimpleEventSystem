import { useState, useEffect, type ReactNode, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';

interface CursorFollowerProps {
    children: ReactNode;
    offsetX?: number;
    offsetY?: number;
    visible?: boolean;
}

function CursorFollower({ 
    children, 
    offsetX = 0, 
    offsetY = 0,
    visible = true 
}: CursorFollowerProps) {
    
    const [position, setPosition] = useState({ x: 0, y: 0 });
    

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setPosition({
                x: e.clientX + offsetX,
                y: e.clientY + offsetY,
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseMove);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseMove);
        };
    }, [offsetX, offsetY]);

    if (!visible) return null;

    const containerStyle: CSSProperties = {
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        pointerEvents: 'none',
        zIndex: 9999,
    };

    return createPortal(
        <div style={containerStyle}>
            {children}
        </div>,
        document.body
    );
}

export default CursorFollower;
