// src/components/CombatLog.jsx
import React, { useRef, useEffect } from 'react';

const CombatLog = ({ log }) => {
    const logRef = useRef(null);

    useEffect(() => {
        if (logRef.current) {
            logRef.current.scrollTop = logRef.current.scrollHeight;
        }
    }, [log]);

    return (
        <div id="game-log-container">
            {log.map((msg, index) => (
                <div
                    key={index}
                    className="log-message"
                    dangerouslySetInnerHTML={{ __html: msg.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') }}
                />
            ))}
        </div>
    );
};

export default CombatLog;