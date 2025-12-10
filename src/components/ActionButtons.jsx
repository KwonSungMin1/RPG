// src/components/ActionButtons.jsx
import React from 'react';
import { SKILLS } from '../data/characters';

const ActionButtons = ({ gameState, handlePlayerAction, startGame, startEncounter }) => {
    const player = gameState.player;
    const isPlayerTurn = gameState.turn === 'PLAYER' && gameState.state === 'COMBAT';

    const canUseSkill = (skillName) => {
        const cost = SKILLS[skillName]?.manaCost || Infinity;
        return isPlayerTurn && player.mana >= cost;
    };

    if (gameState.state === 'INITIAL' || gameState.state === 'GAME_OVER') {
        return (
            <button id="start-combat-btn" onClick={startGame} style={{ minWidth: '300px' }}>
                {gameState.state === 'GAME_OVER' ? '💀 부활하고 다시 시작' : '✨ 게임 시작'}
            </button>
        );
    }

    if (gameState.state === 'IDLE') {
        return (
            <button id="start-combat-btn" onClick={() => startEncounter('Goblin')} style={{ minWidth: '300px' }}>
                ⚔️ 야생의 적 찾기 (Next: Goblin)
            </button>
        );
    }

    return (
        <>
            <button
                id="attack-btn"
                onClick={() => handlePlayerAction('ATTACK')}
                disabled={!isPlayerTurn}
            >
                ⚔️ 일반 공격
            </button>
            <button
                id="skill-fireball-btn"
                onClick={() => handlePlayerAction('SKILL', 'Fireball')}
                disabled={!canUseSkill('Fireball')}
            >
                🔥 Fireball ({SKILLS.Fireball.manaCost} MP)
            </button>
            <button
                id="skill-heal-btn"
                onClick={() => handlePlayerAction('SKILL', 'Heal')}
                disabled={!canUseSkill('Heal')}
            >
                ✨ Heal ({SKILLS.Heal.manaCost} MP)
            </button>
        </>
    );
};

export default ActionButtons;