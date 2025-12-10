// src/hooks/useGame.js (V14: Deep Copy 적용 및 버그 수정)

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

const getAvailableEnemies = (playerLevel) => {
    const enemies = Object.entries(ENEMY_TEMPLATES)
        .filter(([name, template]) => template.level <= playerLevel + 5)
        .map(([name, template]) => name);

    return enemies.length > 0 ? enemies : ['Goblin'];
};


export const useGame = () => {
    const [gameState, setGameState] = useState(INITIAL_STATE);

    const addLog = useCallback((message) => {
        setGameState(prev => ({
            ...prev,
            log: [...prev.log, `[${new Date().toLocaleTimeString()}] ${message}`].slice(-50)
        }));
    }, []);

    const restoreStatsIfBuffFaded = (character, newStatusEffects) => {
        const hasDefenseBuff = newStatusEffects.some(e => e.type === 'DefenseBuff');

        if (!hasDefenseBuff && character.defense !== character.originalStats.defense) {
            character.defense = character.originalStats.defense;
        }
    };


    const checkCombatEnd = useCallback((currentPlayer, currentEnemy) => {
        if (!currentEnemy || !currentEnemy.isAlive) {
            const exp = currentEnemy ? currentEnemy.expReward : 0;
            const gold = currentEnemy ? currentEnemy.goldReward : 0;

            addLog(`**${currentEnemy.name}** is defeated!`);

            // 🌟 EXP/골드/레벨업 로직 실행 및 쿨타임/상태 초기화
            currentPlayer.exp += exp;
            currentPlayer.gold += gold;
            addLog(`Gained **${exp} EXP** and **${gold} Gold**.`);
            const levelUpMessage = currentPlayer.checkLevelUp();
            if (levelUpMessage) {
                addLog(levelUpMessage);
            }

            currentPlayer.statusEffects = [];
            currentPlayer.cooldowns = {};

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

            // 🌟 Deep Copy
            const newPlayer = prev.player.clone();
            const newEnemy = prev.currentEnemy.clone();

            // 1. 적 턴 시작: 플레이어 DOT/쿨다운 처리
            const playerTurnEffects = newPlayer.processTurnEffects(addLog);
            newPlayer.statusEffects = playerTurnEffects.newStatusEffects;
            restoreStatsIfBuffFaded(newPlayer, newPlayer.statusEffects);

            // 2. 적의 공격 로직
            let endState = checkCombatEnd(newPlayer, newEnemy);
            if (!endState) {
                const damage = newEnemy.calculateDamage(newPlayer);
                newPlayer.takeDamage(damage);
                addLog(`${newEnemy.name} attacks **${newPlayer.name}** for **${damage}** damage.`);
            }

            // 3. 턴 종료 체크
            endState = checkCombatEnd(newPlayer, newEnemy) || endState;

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

    const startEncounter = useCallback(() => {
        const playerLevel = gameState.player.level;
        const availableEnemies = getAvailableEnemies(playerLevel);

        const randomIndex = Math.floor(Math.random() * availableEnemies.length);
        const enemyType = availableEnemies[randomIndex];

        if (gameState.state !== 'IDLE' || ENEMY_TEMPLATES[enemyType] === undefined) return;

        const template = ENEMY_TEMPLATES[enemyType];
        const newEnemy = new Enemy(enemyType, template);

        setGameState(prev => ({
            ...prev,
            currentEnemy: newEnemy,
            state: 'COMBAT',
            turn: 'PLAYER',
        }));
        addLog(`A wild **${enemyType}** (Lvl ${template.level}, ${template.type}) appears! Combat begins!`);
    }, [gameState.state, gameState.player.level, addLog]);


    const handlePlayerAction = useCallback((actionType, skillName = 'Attack') => {
        setGameState(prev => {
            if (prev.state !== 'COMBAT' || prev.turn !== 'PLAYER' || !prev.currentEnemy) return prev;

            // 🌟 Deep Copy
            const newPlayer = prev.player.clone();
            const newEnemy = prev.currentEnemy.clone();

            // 1. 플레이어 턴 시작: 적 DOT/쿨다운 처리
            const enemyTurnEffects = newEnemy.processTurnEffects(addLog);
            newEnemy.statusEffects = enemyTurnEffects.newStatusEffects;
            restoreStatsIfBuffFaded(newEnemy, newEnemy.statusEffects);

            let actionResult = { success: false, log: "Invalid action." };

            if (actionType === 'ATTACK') {
                const damage = newPlayer.calculateDamage(newEnemy);
                newEnemy.takeDamage(damage);
                actionResult.log = `**${newPlayer.name}** attacks ${newEnemy.name} for **${damage}** damage.`;
                actionResult.success = true;

            } else if (actionType === 'SKILL') {
                actionResult = newPlayer.useSkill(skillName, newEnemy);

            } else if (actionType === 'RUN') {
                const runChance = Math.random();
                if (runChance < 0.7) {
                    actionResult.log = `💨 **${newPlayer.name}** successfully escaped the battle!`;
                    actionResult.success = true;

                    // 도망 성공 시: 상태 및 쿨다운 초기화
                    newPlayer.statusEffects = [];
                    newPlayer.cooldowns = {};

                    return {
                        ...prev,
                        currentEnemy: null,
                        state: 'IDLE',
                        turn: 'PLAYER',
                        player: newPlayer
                    };
                } else {
                    actionResult.log = `❌ **${newPlayer.name}** failed to escape!`;
                    actionResult.success = true;
                }
            }

            // 일반 행동 (공격, 스킬, 도망 실패) 후 턴 종료 처리
            if (actionResult.success && !actionResult.log.startsWith("Error:")) {
                addLog(actionResult.log);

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

            addLog(actionResult.log);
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