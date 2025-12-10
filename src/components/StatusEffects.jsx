// src/components/StatusEffects.jsx

import React from 'react';

const EFFECT_ICONS = {
    Poison: { icon: '/images/icon_poison.png', alt: 'Poison' },
    DefenseBuff: { icon: '/images/icon_def_up.png', alt: 'Def Up' }
};

const StatusEffects = ({ character }) => {
    if (!character || character.statusEffects.length === 0) return null;

    return (
        <div className="status-effects-container">
            {character.statusEffects.map((effect, index) => (
                <div key={index} className={`status-effect ${effect.type.toLowerCase()}`}>
                    <img src={EFFECT_ICONS[effect.type]?.icon} alt={EFFECT_ICONS[effect.type]?.alt} className="effect-icon" />
                    ({effect.duration}T)
                </div>
            ))}
        </div>
    );
};

export default StatusEffects;