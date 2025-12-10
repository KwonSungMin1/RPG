// src/data/characters.js

export const ENEMY_TEMPLATES = {
    'Goblin': { level: 1, health: 30, attack: 10, defense: 2, expReward: 20, goldReward: 5 },
    'Orc Warrior': { level: 5, health: 80, attack: 25, defense: 8, expReward: 50, goldReward: 15 },
    'Fire Dragon': { level: 10, health: 200, attack: 40, defense: 15, expReward: 150, goldReward: 50 }
};

export const SKILLS = {
    "Attack": { type: 'physical', basePower: 0, manaCost: 0, description: "일반 공격" },
    "Fireball": { type: 'magic_damage', basePower: 30, manaCost: 10, description: "강력한 화염 마법!" },
    "Heal": { type: 'magic_heal', baseHeal: 20, manaCost: 5, description: "체력을 회복합니다." }
};