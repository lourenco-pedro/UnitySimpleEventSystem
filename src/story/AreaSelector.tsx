/* eslint-disable @typescript-eslint/no-unused-vars */
import { DownOutlined, LeftOutlined, RightOutlined, UpOutlined } from '@ant-design/icons';
import type { PointAndClickArea } from '../models';
import './AreaSelector.css';

interface AreaSelectorProps {
    areaSelector : PointAndClickArea,
    leftOffset?: number,
    topOffset?: number,
    bottomOffset?: number,
    rightOffset?: number,
}

function AreaSelector(props: AreaSelectorProps) {
    const getOffsetStyle = () => {
        const style: React.CSSProperties = {};
        
        switch (props.areaSelector.side) {
            case 'LEFT':
                if (props.leftOffset !== undefined) {
                    style.left = `${props.leftOffset}px`;
                }
                break;
            case 'RIGHT':
                if (props.rightOffset !== undefined) {
                    style.right = `${props.rightOffset}px`;
                }
                break;
            case 'TOP':
                if (props.topOffset !== undefined) {
                    style.top = `${props.topOffset}px`;
                }
                break;
            case 'BOTTOM':
                if (props.bottomOffset !== undefined) {
                    style.bottom = `${props.bottomOffset}px`;
                }
                break;
        }
        
        return style;
    };

    return (<div 
        className={`pc_areaSelector pc_areaSelector_${props.areaSelector.side.toLowerCase()}`}
        style={getOffsetStyle()}
    >
        {
            props.areaSelector.side === 'LEFT' &&
            <LeftOutlined style={{ color: 'white' }}/>
        }
        {
            props.areaSelector.side === 'RIGHT' &&
            <RightOutlined style={{ color: 'white' }}/>
        }
        {
            props.areaSelector.side === 'TOP' &&
            <UpOutlined style={{ color: 'white' }}/>
        }
        {
            props.areaSelector.side === 'BOTTOM' &&
            <DownOutlined style={{ color: 'white' }}/>
        }
    </div>);
}

export default AreaSelector;