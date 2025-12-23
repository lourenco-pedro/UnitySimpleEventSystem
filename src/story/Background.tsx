import "./Background.css"

interface BackgroundProps {
    uri : string,
}

function Background(props : BackgroundProps){
    return (
        <img 
            className="background" 
            src={props.uri}
        />
    );
}

export default Background;