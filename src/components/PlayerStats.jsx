// src/components/PlayerStats.jsx

import React from 'react';
import StatusEffects from './StatusEffects';

const PlayerStatsTop = ({ player }) => {
    const healthRatio = (player.health / player.maxHealth) * 100;
    const manaRatio = (player.mana / player.maxMana) * 100;

    return (
        <div id="player-stats-top" className="character-box" style={{ gridArea: 'stats' }}>
            <div className="portrait">
                <img src="/images/player.png" alt="Player Portrait" />
            </div>

            <div className="stat-info">
                <div className="stat-header">🛡️ {player.name} (Lvl {player.level})</div>

                <div className="bar-group">
                    <div className="bar-container hp-bar">
                        <div className="bar-fill" style={{ width: `${healthRatio}%` }}></div>
                        <div className="bar-text">HP: {player.health}/{player.maxHealth}</div>
                    </div>

                    <div className="bar-container mp-bar">
                        <div className="bar-fill" style={{ width: `${manaRatio}%` }}></div>
                        <div className="bar-text">MP: {player.mana}/{player.maxMana}</div>
                    </div>
                </div>

                <StatusEffects character={player} />
            </div>
        </div>
    );
};

export default PlayerStatsTop;