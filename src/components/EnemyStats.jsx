// src/components/EnemyStats.jsx
import React from 'react';

const EnemyStatsTop = ({ enemy }) => {
    if (!enemy) return null;

    const healthRatio = (enemy.health / enemy.maxHealth) * 100;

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
            </div>

            <div className="portrait" style={{ borderColor: '#e74c3c' }}>
                {/* 🌟 이미지 경로 수정 완료 */}
                <img src="/images/enemy.png" alt="Enemy Portrait" />
            </div>
        </div>
    );
};

export default EnemyStatsTop;