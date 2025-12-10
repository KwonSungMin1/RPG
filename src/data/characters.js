// src/data/characters.js (V14: 쿨타임 조정 완료)

export const ENEMY_TEMPLATES = {
    // 일반 몬스터
    'Goblin': { level: 1, health: 30, attack: 10, defense: 2, expReward: 20, goldReward: 5, type: 'Normal' },
    'Forest Spider': { level: 2, health: 40, attack: 15, defense: 3, expReward: 30, goldReward: 8, type: 'Normal' },

    // 정예 몬스터 (Elite)
    'Orc Warrior': { level: 5, health: 80, attack: 25, defense: 8, expReward: 50, goldReward: 15, type: 'Elite' },
    'Ghoul': { level: 6, health: 70, attack: 30, defense: 5, expReward: 60, goldReward: 18, type: 'Elite' },

    // 보스 몬스터 (Boss)
    'Void Horror': { level: 10, health: 150, attack: 40, defense: 10, expReward: 150, goldReward: 50, type: 'Boss' },
    'Lich King': { level: 15, health: 250, attack: 55, defense: 20, expReward: 300, goldReward: 100, type: 'Boss' }
};

export const SKILLS = {
    "Attack": { type: 'physical', basePower: 0, manaCost: 0, cooldown: 0, description: "일반 공격", icon: '⚔️' },
    "Fireball": { type: 'magic_damage', basePower: 30, manaCost: 10, cooldown: 2, description: "강력한 화염 마법!", icon: '🔥' }, // 쿨타임 2
    "Heal": { type: 'magic_heal', baseHeal: 25, manaCost: 8, cooldown: 3, description: "체력을 회복합니다.", icon: '✨' }, // 쿨타임 3
    "Poison Dart": { type: 'magic_dot', basePower: 5, manaCost: 15, cooldown: 4, duration: 3, tick: 5, description: "지속 피해 독을 겁니다.", icon: '🧪' }, // 쿨타임 4
    "Defensive Stance": { type: 'buff_defense', baseValue: 5, manaCost: 5, cooldown: 5, duration: 2, description: "방어력을 일시적으로 올립니다.", icon: '🛡️' } // 쿨타임 5
};