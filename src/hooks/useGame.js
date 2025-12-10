// src/hooks/useGame.js

import { useState, useCallback, useEffect } from 'react';
import { Player, Enemy } from '../utils/Character';
import { ENEMY_TEMPLATES } from '../data/characters';

const INITIAL_STATE = {
    player: new Player('Aragorn', 'Warrior'),
    currentEnemy: null,
    log: ['게임을 시작하려면 "게임 시작" 버튼을 누르세요.'],
    state: 'INITIAL',
    turn: 'PLAYER',
};

export const useGame = () => {
    const [gameState, setGameState] = useState(INITIAL_STATE);

    const addLog = useCallback((message) => {
        setGameState(prev => ({
            ...prev,
            log: [...prev.log, `[${new Date().toLocaleTimeString()}] ${message}`].slice(-50)
        }));
    }, []);

    const checkCombatEnd = useCallback((currentPlayer, currentEnemy) => {
        if (!currentEnemy || !currentEnemy.isAlive) {
            const exp = currentEnemy ? currentEnemy.expReward : 0;
            const gold = currentEnemy ? currentEnemy.goldReward : 0;

            addLog(`**${currentEnemy.name}** is defeated!`);

            currentPlayer.exp += exp;
            currentPlayer.gold += gold;

            addLog(`Gained **${exp} EXP** and **${gold} Gold**.`);

            const levelUpMessage = currentPlayer.checkLevelUp();
            if (levelUpMessage) {
                addLog(levelUpMessage);
            }

            return {
                state: 'IDLE',
                currentEnemy: null,
                player: currentPlayer
            };
        }

        if (!currentPlayer.isAlive) {
            addLog(`💀 **${currentPlayer.name}** has been defeated! **GAME OVER**`);
            return {
                state: 'GAME_OVER',
                currentEnemy: currentEnemy,
                player: currentPlayer
            };
        }

        return null;
    }, [addLog]);


    const handleEnemyTurn = useCallback(() => {
        setGameState(prev => {
            if (prev.state !== 'COMBAT' || prev.turn !== 'ENEMY' || !prev.currentEnemy) return prev;

            // 🌟 객체 복사: 클래스 인스턴스 메서드 보존
            const newPlayer = new Player();
            Object.assign(newPlayer, prev.player);

            const newEnemy = new Enemy(prev.currentEnemy.name, ENEMY_TEMPLATES[prev.currentEnemy.name]);
            Object.assign(newEnemy, prev.currentEnemy);

            // 적 공격 로직
            const damage = newEnemy.calculateDamage(newPlayer);
            newPlayer.takeDamage(damage);
            addLog(`${newEnemy.name} attacks **${newPlayer.name}** for **${damage}** damage.`);

            const endState = checkCombatEnd(newPlayer, newEnemy);

            if (endState) {
                return { ...prev, ...endState, turn: 'PLAYER' };
            }

            return {
                ...prev,
                player: newPlayer,
                currentEnemy: newEnemy,
                turn: 'PLAYER',
            };
        });
    }, [addLog, checkCombatEnd]);


    useEffect(() => {
        if (gameState.turn === 'ENEMY' && gameState.state === 'COMBAT') {
            const timer = setTimeout(handleEnemyTurn, 1000);
            return () => clearTimeout(timer);
        }
    }, [gameState.turn, gameState.state, handleEnemyTurn]);


    const startGame = useCallback(() => {
        const freshPlayer = new Player('Aragorn', 'Warrior');

        setGameState({
            ...INITIAL_STATE,
            player: freshPlayer,
            state: 'IDLE',
            log: ['Game Initialized. Character **Aragorn** is ready to explore!']
        });
    }, []);

    const startEncounter = useCallback((enemyType) => {
        if (gameState.state !== 'IDLE' || ENEMY_TEMPLATES[enemyType] === undefined) return;

        const template = ENEMY_TEMPLATES[enemyType];
        const newEnemy = new Enemy(enemyType, template);

        setGameState(prev => ({
            ...prev,
            currentEnemy: newEnemy,
            state: 'COMBAT',
            turn: 'PLAYER',
        }));
        addLog(`A wild **${enemyType}** (Lvl ${template.level}) appears! Combat begins!`);
    }, [gameState.state, addLog]);

    const handlePlayerAction = useCallback((actionType, skillName = 'Attack') => {
        setGameState(prev => {
            if (prev.state !== 'COMBAT' || prev.turn !== 'PLAYER' || !prev.currentEnemy) return prev;

            // 🌟 객체 복사: 클래스 인스턴스 메서드 보존
            const newPlayer = new Player();
            Object.assign(newPlayer, prev.player);

            const newEnemy = new Enemy(prev.currentEnemy.name, ENEMY_TEMPLATES[prev.currentEnemy.name]);
            Object.assign(newEnemy, prev.currentEnemy);

            let actionResult = { success: false, log: "Invalid action." };

            if (actionType === 'ATTACK') {
                const damage = newPlayer.calculateDamage(newEnemy);
                newEnemy.takeDamage(damage);
                actionResult.log = `**${newPlayer.name}** attacks ${newEnemy.name} for **${damage}** damage.`;
                actionResult.success = true;
            } else if (actionType === 'SKILL') {
                actionResult = newPlayer.useSkill(skillName, newEnemy);
            }

            addLog(actionResult.log);

            if (actionResult.success && !actionResult.log.startsWith("Error:")) {
                const endState = checkCombatEnd(newPlayer, newEnemy);

                if (endState) {
                    return { ...prev, ...endState, player: newPlayer };
                }

                return {
                    ...prev,
                    player: newPlayer,
                    currentEnemy: newEnemy,
                    turn: 'ENEMY',
                };
            }

            return prev;
        });
    }, [addLog, checkCombatEnd]);


    return {
        gameState,
        startGame,
        startEncounter,
        handlePlayerAction,
        isPlayerTurn: gameState.turn === 'PLAYER' && gameState.state === 'COMBAT',
        isIdle: gameState.state === 'IDLE',
        isCombat: gameState.state === 'COMBAT',
        isGameOver: gameState.state === 'GAME_OVER',
    };
};