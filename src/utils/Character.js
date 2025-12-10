// src/utils/Character.js (V14: Deep Copy 및 버그 수정)

import { SKILLS } from '../data/characters';

export class Character {
    constructor(name, level, health, maxHealth, attack, defense, mana, maxMana, skills = {}) {
        this.name = name;
        this.level = level;
        this.health = health;
        this.maxHealth = maxHealth;
        this.attack = attack;
        this.defense = defense;
        this.mana = mana;
        this.maxMana = maxMana;
        this.isAlive = true;
        this.skills = skills;
        this.statusEffects = [];
        this.cooldowns = {};
        this.originalStats = { defense };
    }

    // 🌟🌟🌟 Deep Copy를 위한 헬퍼 함수 🌟🌟🌟
    clone() {
        const newInstance = new Character(
            this.name, this.level, this.health, this.maxHealth,
            this.attack, this.defense, this.mana, this.maxMana,
            this.skills
        );
        // 복잡한 객체 상태를 깊은 복사
        newInstance.statusEffects = JSON.parse(JSON.stringify(this.statusEffects));
        newInstance.cooldowns = JSON.parse(JSON.stringify(this.cooldowns));
        newInstance.originalStats = JSON.parse(JSON.stringify(this.originalStats));
        newInstance.isAlive = this.isAlive;
        return newInstance;
    }

    processTurnEffects(addLog) {
        let totalDotDamage = 0;
        const newStatusEffects = [];
        let logMessage = '';

        this.statusEffects.forEach(effect => {
            if (effect.type === 'Poison' || effect.type === 'Burn') {
                this.health = Math.max(0, this.health - effect.tickDamage);
                totalDotDamage += effect.tickDamage;
                effect.duration--;
                logMessage += `[${effect.type}] ${this.name} takes ${effect.tickDamage} damage. `;
            } else if (effect.type === 'DefenseBuff') {
                effect.duration--;
            }

            if (effect.duration > 0) {
                newStatusEffects.push(effect);
            } else {
                if (effect.type === 'DefenseBuff') {
                    logMessage += `[${effect.type}] Buff faded. `;
                }
            }
        });

        for (const skillName in this.cooldowns) {
            if (this.cooldowns[skillName] > 0) {
                this.cooldowns[skillName]--;
            }
        }

        this.isAlive = this.health > 0;
        if (logMessage) addLog(logMessage.trim());

        return { newStatusEffects, totalDotDamage };
    }


    calculateDamage(target) {
        let baseDamage = this.attack * (0.9 + Math.random() * 0.4) - target.defense;
        return Math.max(1, Math.floor(baseDamage));
    }

    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.health = 0;
            this.isAlive = false;
        }
    }

    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }

    useSkill(skillName, target) {
        const skillData = SKILLS[skillName];
        if (!skillData) return { success: false, log: `Skill ${skillName} not found.` };
        if (this.mana < skillData.manaCost) return { success: false, log: `Error: Not enough mana (${this.mana}/${skillData.manaCost}).` };
        if (this.cooldowns[skillName] > 0) return { success: false, log: `Error: ${skillName} is on cooldown (${this.cooldowns[skillName]} turns left).` };

        this.mana -= skillData.manaCost;
        this.cooldowns[skillName] = skillData.cooldown;

        let result = { success: true, log: '' };

        if (skillData.type.includes('damage')) {
            let damage = Math.floor(skillData.basePower * (1 + (this.level * 0.1)));
            target.takeDamage(damage);
            result.log = `**${this.name}** used **${skillName}** on ${target.name} for **${damage}** damage!`;
        } else if (skillData.type.includes('heal')) {
            let healAmount = skillData.baseHeal;
            this.heal(healAmount);
            result.log = `**${this.name}** used **${skillName}** and recovered **${healAmount}** health!`;
        } else if (skillData.type.includes('dot')) {
            target.statusEffects.push({
                type: 'Poison',
                duration: skillData.duration,
                tickDamage: skillData.tick
            });
            result.log = `**${this.name}** inflicted **Poison** on ${target.name} for ${skillData.duration} turns!`;
        } else if (skillData.type.includes('buff_defense')) {
            this.defense += skillData.baseValue;
            this.statusEffects.push({
                type: 'DefenseBuff',
                duration: skillData.duration,
                value: skillData.baseValue
            });
            result.log = `**${this.name}** gained **${skillData.baseValue}** Defense for ${skillData.duration} turns!`;
        }
        return result;
    }
}

export class Player extends Character {
    constructor(name, charClass) {
        super(name, 1, 100, 100, 15, 5, 50, 50, { ...SKILLS });
        this.charClass = charClass;
        this.exp = 0;
        this.expToNextLevel = 100;
        this.gold = 0;
    }

    clone() {
        const newInstance = super.clone();
        Object.assign(newInstance, {
            charClass: this.charClass,
            exp: this.exp,
            expToNextLevel: this.expToNextLevel,
            gold: this.gold,
        });
        return newInstance;
    }

    checkLevelUp() {
        let levelUpOccurred = false;
        let message = null;
        while (this.exp >= this.expToNextLevel) {
            this.level++;
            this.maxHealth += 15;
            this.health = this.maxHealth;
            this.maxMana += 10;
            this.mana = this.maxMana;
            this.attack += 5;
            this.defense += 2;
            this.originalStats.defense = this.defense;
            this.exp -= this.expToNextLevel;
            this.expToNextLevel = Math.floor(this.expToNextLevel * 1.5);
            levelUpOccurred = true;
        }
        if (levelUpOccurred) {
            message = `🎉 **${this.name}** leveled up to Lvl **${this.level}**!`;
        }
        return message;
    }
}

export class Enemy extends Character {
    constructor(name, template) {
        super(name, template.level, template.health, template.health, template.attack, template.defense, 0, 0, { "Attack": SKILLS["Attack"] });
        this.expReward = template.expReward;
        this.goldReward = template.goldReward;
        this.originalStats = { defense: template.defense };
    }

    clone() {
        const newInstance = super.clone();
        Object.assign(newInstance, {
            expReward: this.expReward,
            goldReward: this.goldReward,
        });
        return newInstance;
    }
}