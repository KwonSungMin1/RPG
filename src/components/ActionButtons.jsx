// src/components/ActionButtons.jsx

import React from 'react';
import { SKILLS } from '../data/characters';

const ActionButtons = ({ gameState, handlePlayerAction, startGame, startEncounter }) => {
    const player = gameState.player;
    const isPlayerTurn = gameState.turn === 'PLAYER' && gameState.state === 'COMBAT';
    const SKILL_ORDER = ["Attack", "Fireball", "Heal", "Poison Dart", "Defensive Stance"];

    const renderSkillButton = (skillName) => {
        const skillData = SKILLS[skillName];
        if (!skillData) return null;

        const cost = skillData.manaCost;
        const cooldownRemaining = player.cooldowns[skillName] || 0;
        const isDisabled = !isPlayerTurn || player.mana < cost || cooldownRemaining > 0;
        const buttonClass = (cooldownRemaining > 0) ? 'cooldown-active' : '';

        return (
            <button
                key={skillName}
                id={`skill-${skillName.toLowerCase().replace(/\s/g, '-')}-btn`}
                onClick={() => handlePlayerAction(skillName === 'Attack' ? 'ATTACK' : 'SKILL', skillName)}
                disabled={isDisabled}
                className={buttonClass}
            >
                {skillData.icon} {skillName}
                {cooldownRemaining > 0 && <span> ({cooldownRemaining}T)</span>}
                {skillName !== 'Attack' && cooldownRemaining === 0 && <span> ({cost} MP)</span>}
            </button>
        );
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
            <button id="start-combat-btn" onClick={startEncounter} style={{ minWidth: '300px' }}>
                ⚔️ 야생의 적 찾기 (랜덤 조우)
            </button>
        );
    }

    return (
        <>
            {SKILL_ORDER.map(skillName => renderSkillButton(skillName))}

            <button
                id="run-btn"
                onClick={() => handlePlayerAction('RUN')}
                disabled={!isPlayerTurn}
                style={{ background: '#7f8c8d', borderColor: '#95a5a6' }}
            >
                🏃 도망가기
            </button>
        </>
    );
};

export default ActionButtons;