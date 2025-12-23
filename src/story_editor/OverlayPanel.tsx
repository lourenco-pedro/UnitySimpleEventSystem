import { useOverlayPanel } from "./providers/OverlayPanelProvider";
import './OverlayPanel.css';

function OverlayPanel() {
    const { isOpen, content, close } = useOverlayPanel();

    if (!isOpen) return null;

    return (
        <>
            <div className="overlay-backdrop" onClick={close} />
            <div className="overlay-panel">
                <button className="overlay-close" onClick={close}>
                    ✕
                </button>
                <div className="overlay-content">
                    {content}
                </div>
            </div>
        </>
    );
}

export default OverlayPanel;
