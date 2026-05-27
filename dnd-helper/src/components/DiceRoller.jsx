import { useState } from 'react';
import { useCharacter, calculateModifier } from '../context/CharacterContext';

export default function DiceRoller({ onRollComplete }) {
  const { abilityModifiers, getSkillModifier, getSavingThrowModifier, proficiencyBonus } = useCharacter();
  const [rollHistory, setRollHistory] = useState([]);
  const [customDice, setCustomDice] = useState({ count: 1, sides: 20, modifier: 0 });

  // Roll dice with support for notation like "1d20+5" or "2d6+3"
  const rollDice = (count, sides) => {
    const rolls = [];
    for (let i = 0; i < count; i++) {
      rolls.push(Math.floor(Math.random() * sides) + 1);
    }
    return rolls;
  };

  const handleQuickRoll = (type, data) => {
    let diceCount = 1;
    let diceSides = 20;
    let modifier = 0;
    let label = '';
    let details = [];

    switch (type) {
      case 'ability':
        modifier = abilityModifiers[data.ability];
        label = `${data.ability.charAt(0).toUpperCase() + data.ability.slice(1)} Check`;
        details = [`Modifier: ${modifier >= 0 ? '+' : ''}${modifier}`];
        break;
      case 'skill':
        modifier = getSkillModifier(data.skill);
        label = data.name;
        details = [
          `Ability: ${data.ability}`,
          `Total Modifier: ${modifier >= 0 ? '+' : ''}${modifier}`,
        ];
        break;
      case 'saving-throw':
        modifier = getSavingThrowModifier(data.ability);
        label = `${data.ability.charAt(0).toUpperCase() + data.ability.slice(1)} Saving Throw`;
        details = [`Total Modifier: ${modifier >= 0 ? '+' : ''}${modifier}`];
        break;
      case 'attack':
        modifier = data.bonus;
        label = data.name;
        details = [
          `Attack Bonus: ${modifier >= 0 ? '+' : ''}${modifier}`,
          ...(data.damage ? [`Damage: ${data.damage}`] : []),
        ];
        break;
      case 'custom':
        diceCount = customDice.count;
        diceSides = customDice.sides;
        modifier = customDice.modifier;
        label = `Custom: ${diceCount}d${diceSides}`;
        details = [`Base: ${diceCount}d${diceSides}`, `Modifier: ${modifier >= 0 ? '+' : ''}${modifier}`];
        break;
      default:
        break;
    }

    const rolls = rollDice(diceCount, diceSides);
    const rollSum = rolls.reduce((a, b) => a + b, 0);
    const total = rollSum + modifier;
    
    // Check for crits on d20 rolls
    let resultType = null;
    if (diceSides === 20 && diceCount === 1) {
      if (rolls[0] === 20) resultType = 'critical-success';
      else if (rolls[0] === 1) resultType = 'critical-fail';
    }

    const rollResult = {
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      label,
      dice: `${diceCount}d${diceSides}`,
      rolls,
      rollSum,
      modifier,
      total,
      details,
      resultType,
    };

    setRollHistory(prev => [rollResult, ...prev].slice(0, 50));
    
    if (onRollComplete) {
      onRollComplete(rollResult);
    }
  };

  const clearHistory = () => {
    setRollHistory([]);
  };

  return (
    <div className="dice-roller">
      <h2>🎲 Dice Roller</h2>
      
      {/* Quick Roll Buttons */}
      <div className="quick-rolls">
        <h3>Quick Rolls</h3>
        <div className="roll-buttons">
          <button onClick={() => handleQuickRoll('custom', {})}>
            Roll {customDice.count}d{customDice.sides}
          </button>
          <button onClick={() => handleQuickRoll('ability', { ability: 'strength' })}>
            STR Check
          </button>
          <button onClick={() => handleQuickRoll('ability', { ability: 'dexterity' })}>
            DEX Check
          </button>
          <button onClick={() => handleQuickRoll('ability', { ability: 'constitution' })}>
            CON Check
          </button>
          <button onClick={() => handleQuickRoll('ability', { ability: 'intelligence' })}>
            INT Check
          </button>
          <button onClick={() => handleQuickRoll('ability', { ability: 'wisdom' })}>
            WIS Check
          </button>
          <button onClick={() => handleQuickRoll('ability', { ability: 'charisma' })}>
            CHA Check
          </button>
        </div>
      </div>

      {/* Custom Dice Settings */}
      <div className="custom-dice-settings">
        <h3>Custom Dice</h3>
        <div className="dice-inputs">
          <label>
            Count:
            <input
              type="number"
              min="1"
              max="20"
              value={customDice.count}
              onChange={(e) => setCustomDice(prev => ({ ...prev, count: parseInt(e.target.value) || 1 }))}
            />
          </label>
          <label>
            Sides:
            <select
              value={customDice.sides}
              onChange={(e) => setCustomDice(prev => ({ ...prev, sides: parseInt(e.target.value) }))}
            >
              <option value="4">d4</option>
              <option value="6">d6</option>
              <option value="8">d8</option>
              <option value="10">d10</option>
              <option value="12">d12</option>
              <option value="20">d20</option>
              <option value="100">d100</option>
            </select>
          </label>
          <label>
            Modifier:
            <input
              type="number"
              value={customDice.modifier}
              onChange={(e) => setCustomDice(prev => ({ ...prev, modifier: parseInt(e.target.value) || 0 }))}
            />
          </label>
        </div>
      </div>

      {/* Roll History */}
      <div className="roll-history">
        <div className="history-header">
          <h3>Roll History</h3>
          <button onClick={clearHistory} className="clear-btn">Clear</button>
        </div>
        
        {rollHistory.length === 0 ? (
          <p className="no-rolls">No rolls yet. Make your first roll!</p>
        ) : (
          <div className="rolls-list">
            {rollHistory.map((roll) => (
              <div key={roll.id} className={`roll-entry ${roll.resultType || ''}`}>
                <div className="roll-header">
                  <span className="roll-label">{roll.label}</span>
                  <span className="roll-time">{roll.timestamp}</span>
                </div>
                <div className="roll-details">
                  <span className="dice-notation">{roll.dice}</span>
                  <span className="individual-rolls">
                    [{roll.rolls.join(', ')}]
                  </span>
                  {roll.modifier !== 0 && (
                    <span className="modifier">
                      {roll.modifier >= 0 ? '+' : ''}{roll.modifier}
                    </span>
                  )}
                  <span className="total">= {roll.total}</span>
                </div>
                {roll.details.length > 0 && (
                  <div className="roll-extra-details">
                    {roll.details.map((detail, idx) => (
                      <span key={idx} className="detail-tag">{detail}</span>
                    ))}
                  </div>
                )}
                {roll.resultType && (
                  <div className={`crit-indicator ${roll.resultType}`}>
                    {roll.resultType === 'critical-success' ? '🎉 CRITICAL SUCCESS!' : '❌ CRITICAL FAIL!'}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
