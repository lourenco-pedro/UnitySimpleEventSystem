import "../App.css"

interface PressIndicatorPanelProps{
    onClick : ()=>void
}

function PressIndicatorPanel(props : PressIndicatorPanelProps){
    return (
        <div 
        onClick={props.onClick}
        className="position-relative cover zindex-15"/>
    )
}

export default PressIndicatorPanel;
