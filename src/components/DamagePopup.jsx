// src/components/DamagePopup.jsx
import React from 'react';

const DamagePopup = ({ popup }) => {
    const randomX = Math.random() * 40 - 20; // -20px to +20px
    const randomY = Math.random() * 20 - 10; // -10px to +10px

    let positionStyle = {};

    // 타겟 위치에 따라 팝업 위치 조정
    if (popup.target === 'enemy') {
        positionStyle = { left: `calc(75% + ${randomX}px)`, top: `calc(50% + ${randomY}px)` };
    } else if (popup.target === 'player') {
        positionStyle = { left: `calc(25% + ${randomX}px)`, top: `calc(50% + ${randomY}px)` };
    } else {
        // 기본 중앙 위치
        positionStyle = { left: `calc(50% + ${randomX}px)`, top: `calc(50% + ${randomY}px)` };
    }

    return (
        <div
            className={`damage-text ${popup.type === 'heal' ? 'heal' : 'damage'}`}
            style={positionStyle}
        >
            {popup.value}
        </div>
    );
};

export default DamagePopup;