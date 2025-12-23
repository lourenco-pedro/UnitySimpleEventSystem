import './SpeechAnswer.css'

interface SpeechAnswerProps {
    label : string
    onClick : ()=>void
}

function SpeechAnswer(props : SpeechAnswerProps){
    return (<button 
        onClick={props.onClick}
        className='speech-answer'>
        <p className='answer-line'>{ props.label }</p>
    </button>);
}

export default SpeechAnswer;