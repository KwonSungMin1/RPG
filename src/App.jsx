// src/App.jsx
import React, { useState, useEffect } from 'react';
// 🌟 경로 수정 완료: './hooks/useGame'로 수정되었습니다.
import { useGame } from './hooks/useGame';
import PlayerStatsTop from './components/PlayerStats';
import EnemyStatsTop from './components/EnemyStats';
import ActionButtons from './components/ActionButtons';
import CombatLog from './components/CombatLog';
import DamagePopup from './components/DamagePopup';

// 플레이어 상세 정보 패널
const PlayerDetailPanel = ({ player }) => (
    <div id="player-info-panel">
        <div className="player-detail-stat"><span>NAME:</span><span>{player.name}</span></div>
        <div className="player-detail-stat"><span>LEVEL:</span><span>{player.level}</span></div>
        <div className="player-detail-stat"><span>ATTACK:</span><span>{player.attack}</span></div>
        <div className="player-detail-stat"><span>DEFENSE:</span><span>{player.defense}</span></div>
        <div className="player-detail-stat"><span>EXP:</span><span>{player.exp} / {player.expToNextLevel}</span></div>
        <div className="player-detail-stat"><span>GOLD:</span><span>{player.gold} G</span></div>
    </div>
);

const App = () => {
    const { gameState, startGame, startEncounter, handlePlayerAction } = useGame();
    const [damagePopups, setDamagePopups] = useState([]);

    const handleActionWithPopup = async (actionType, skillName = 'Attack') => {
        const prevEnemyHealth = gameState.currentEnemy?.health || 0;
        const prevPlayerHealth = gameState.player.health;

        await handlePlayerAction(actionType, skillName);

        setTimeout(() => {
            setDamagePopups(prev => {
                const newPopups = [];
                const nowEnemyHealth = gameState.currentEnemy?.health || 0;
                const nowPlayerHealth = gameState.player.health;

                if (skillName === 'Heal' && nowPlayerHealth > prevPlayerHealth) {
                    const healAmount = nowPlayerHealth - prevPlayerHealth;
                    newPopups.push({ id: Date.now() + 1, value: `+${healAmount}`, type: 'heal', target: 'player' });
                }

                if (nowEnemyHealth < prevEnemyHealth) {
                    const damageAmount = prevEnemyHealth - nowEnemyHealth;
                    newPopups.push({ id: Date.now(), value: `-${damageAmount}`, type: 'damage', target: 'enemy' });
                }

                return [...prev, ...newPopups];
            });
        }, 150);
    };

    useEffect(() => {
        if (damagePopups.length > 0) {
            const timer = setTimeout(() => {
                setDamagePopups(prev => prev.slice(1));
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [damagePopups]);


    return (
        <div id="game-container">
            <h1>CHRONICLES OF DARKNESS</h1>

            <PlayerStatsTop player={gameState.player} />

            <div id="combat-area-wrapper">
                <EnemyStatsTop enemy={gameState.currentEnemy} />
                <div className="damage-popup-container">
                    {damagePopups.map(popup => (
                        <DamagePopup key={popup.id} popup={popup} />
                    ))}
                </div>
            </div>

            <PlayerDetailPanel player={gameState.player} />

            <div id="action-buttons-area">
                <ActionButtons
                    gameState={gameState}
                    handlePlayerAction={handleActionWithPopup}
                    startGame={startGame}
                    startEncounter={startEncounter}
                />
            </div>

            <CombatLog log={gameState.log} />
        </div>
    );
};

export default App;