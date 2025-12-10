// src/components/EnemyStats.jsx

import React from 'react';
import StatusEffects from './StatusEffects';

const EnemyStatsTop = ({ enemy }) => {
    if (!enemy) return null;

    const healthRatio = (enemy.health / enemy.maxHealth) * 100;

    // 보스 이미지 로직: 특정 이름이면 enemy_boss.png 사용
    const isBoss = enemy.name === 'Void Horror' || enemy.name === 'Lich King';
    const enemyImage = isBoss ? '/images/enemy_boss.png' : '/images/enemy.png';
    const borderColor = isBoss ? '#c0392b' : '#e74c3c';

    return (
        <div id="enemy-stats-top" className="character-box">
            <div className="stat-info" style={{ textAlign: 'right' }}>
                <div className="stat-header">💀 {enemy.name} (Lvl {enemy.level})</div>

                <div className="bar-group" style={{ textAlign: 'left' }}>
                    <div className="bar-container hp-bar">
                        <div className="bar-fill" style={{ width: `${healthRatio}%` }}></div>
                        <div className="bar-text">HP: {enemy.health}/{enemy.maxHealth}</div>
                    </div>
                </div>

                <div style={{ marginTop: '5px', fontSize: '0.9rem', color: '#7f8c8d' }}>
                    Reward: {enemy.expReward} EXP, {enemy.goldReward} G
                </div>

                <StatusEffects character={enemy} />
            </div>

            <div className="portrait" style={{ borderColor: borderColor }}>
                <img src={enemyImage} alt={`${enemy.name} Portrait`} />
            </div>
        </div>
    );
};

export default EnemyStatsTop;