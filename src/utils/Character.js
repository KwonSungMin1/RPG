// src/utils/Character.js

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

        this.mana -= skillData.manaCost;
        let result = { success: true, log: '' };

        if (skillData.type.includes('damage')) {
            let damage = Math.floor(skillData.basePower * (1 + (this.level * 0.1)));
            target.takeDamage(damage);
            result.log = `**${this.name}** used **${skillName}** on ${target.name} for ${damage} damage!`;
        } else if (skillData.type.includes('heal')) {
            let healAmount = skillData.baseHeal;
            this.heal(healAmount);
            result.log = `**${this.name}** used **${skillName}** and recovered ${healAmount} health!`;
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
    }
}