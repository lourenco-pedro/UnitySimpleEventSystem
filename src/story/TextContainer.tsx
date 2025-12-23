import Panel from '../assets/story/ui/panel.png'
import './TextContainer.css'

interface TextContainerProps {
    text : string
}

function TextContainer(props : TextContainerProps){
    return (
        <div className="text-container">
            <img src={Panel} alt="Text Container Background" className="text-container-bg"/>
            <p>
                { props.text }
            </p>
        </div>
    );
}

export default TextContainer;