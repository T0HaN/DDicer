import { useState } from 'react';
import { useCharacter } from '../context/CharacterContext';

export default function Attacks() {
  const { attacks, addAttack, updateAttack, deleteAttack, proficiencyBonus, abilityModifiers } = useCharacter();
  const [isAdding, setIsAdding] = useState(false);
  const [newAttack, setNewAttack] = useState({
    name: '',
    attackType: 'weapon',
    weaponType: 'melee',
    damage: '',
    damageType: 'slashing',
    range: '',
    description: '',
    customBonus: null,
  });

  const calculateAttackBonus = (attack) => {
    if (attack.customBonus !== null) {
      return attack.customBonus;
    }
    
    // Determine ability modifier based on weapon type
    let abilityMod;
    if (attack.weaponType === 'ranged' || (attack.attackType === 'spell')) {
      abilityMod = abilityModifiers.dexterity;
    } else if (attack.attackType === 'finesse') {
      // Use higher of STR or DEX for finesse
      abilityMod = Math.max(abilityModifiers.strength, abilityModifiers.dexterity);
    } else {
      abilityMod = abilityModifiers.strength;
    }
    
    // For spell attacks, use appropriate modifier
    if (attack.attackType === 'spell') {
      abilityMod = abilityModifiers.intelligence; // Could be WIS or CHA depending on class
    }
    
    return abilityMod + proficiencyBonus;
  };

  const handleAddAttack = () => {
    if (!newAttack.name) return;
    
    addAttack({
      ...newAttack,
      attackBonus: calculateAttackBonus(newAttack),
    });
    
    setNewAttack({
      name: '',
      attackType: 'weapon',
      weaponType: 'melee',
      damage: '',
      damageType: 'slashing',
      range: '',
      description: '',
      customBonus: null,
    });
    setIsAdding(false);
  };

  const handleRollAttack = (attack) => {
    // This would integrate with the dice roller
    console.log('Rolling attack:', attack);
  };

  return (
    <div className="attacks-section">
      <h2>⚔️ Attacks & Spellcasting</h2>
      
      {/* Add Attack Button */}
      <button 
        className="add-btn" 
        onClick={() => setIsAdding(!isAdding)}
      >
        {isAdding ? 'Cancel' : '+ Add Attack/Spell'}
      </button>

      {/* Add Attack Form */}
      {isAdding && (
        <div className="add-form">
          <h3>Add New Attack</h3>
          
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={newAttack.name}
              onChange={(e) => setNewAttack(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Longsword, Fire Bolt"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Type</label>
              <select
                value={newAttack.attackType}
                onChange={(e) => setNewAttack(prev => ({ ...prev, attackType: e.target.value }))}
              >
                <option value="weapon">Weapon</option>
                <option value="spell">Spell</option>
                <option value="unarmed">Unarmed Strike</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            
            {newAttack.attackType === 'weapon' && (
              <div className="form-group">
                <label>Weapon Type</label>
                <select
                  value={newAttack.weaponType}
                  onChange={(e) => setNewAttack(prev => ({ ...prev, weaponType: e.target.value }))}
                >
                  <option value="melee">Melee</option>
                  <option value="ranged">Ranged</option>
                  <option value="finesse">Finesse</option>
                  <option value="reach">Reach</option>
                </select>
              </div>
            )}
            
            <div className="form-group">
              <label>Damage</label>
              <input
                type="text"
                value={newAttack.damage}
                onChange={(e) => setNewAttack(prev => ({ ...prev, damage: e.target.value }))}
                placeholder="e.g., 1d8+3"
              />
            </div>
            
            <div className="form-group">
              <label>Damage Type</label>
              <select
                value={newAttack.damageType}
                onChange={(e) => setNewAttack(prev => ({ ...prev, damageType: e.target.value }))}
              >
                <option value="slashing">Slashing</option>
                <option value="piercing">Piercing</option>
                <option value="bludgeoning">Bludgeoning</option>
                <option value="fire">Fire</option>
                <option value="cold">Cold</option>
                <option value="lightning">Lightning</option>
                <option value="acid">Acid</option>
                <option value="poison">Poison</option>
                <option value="psychic">Psychic</option>
                <option value="necrotic">Necrotic</option>
                <option value="radiant">Radiant</option>
                <option value="force">Force</option>
                <option value="thunder">Thunder</option>
              </select>
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Range</label>
              <input
                type="text"
                value={newAttack.range}
                onChange={(e) => setNewAttack(prev => ({ ...prev, range: e.target.value }))}
                placeholder="e.g., 5 ft, 80/320 ft"
              />
            </div>
            
            <div className="form-group">
              <label>Custom Bonus (optional)</label>
              <input
                type="number"
                value={newAttack.customBonus || ''}
                onChange={(e) => setNewAttack(prev => ({ 
                  ...prev, 
                  customBonus: e.target.value ? parseInt(e.target.value) : null 
                }))}
                placeholder="Auto-calculated if empty"
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Description / Effects</label>
            <textarea
              value={newAttack.description}
              onChange={(e) => setNewAttack(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Special effects, notes, etc."
              rows="3"
            />
          </div>
          
          <button className="save-btn" onClick={handleAddAttack}>
            Add Attack
          </button>
        </div>
      )}

      {/* Attacks List */}
      <div className="attacks-list">
        {attacks.length === 0 ? (
          <p className="no-items">No attacks added yet.</p>
        ) : (
          attacks.map((attack) => {
            const bonus = attack.customBonus !== null 
              ? attack.customBonus 
              : calculateAttackBonus(attack);
            
            return (
              <div key={attack.id} className="attack-card">
                <div className="attack-header">
                  <h4>{attack.name}</h4>
                  <div className="attack-actions">
                    <button 
                      className="roll-btn"
                      onClick={() => handleRollAttack(attack)}
                    >
                      🎲 Roll
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => deleteAttack(attack.id)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                <div className="attack-details">
                  <div className="attack-stat">
                    <span className="stat-label">Attack Bonus:</span>
                    <span className="stat-value">{bonus >= 0 ? '+' : ''}{bonus}</span>
                  </div>
                  
                  {attack.damage && (
                    <div className="attack-stat">
                      <span className="stat-label">Damage:</span>
                      <span className="stat-value">{attack.damage} {attack.damageType}</span>
                    </div>
                  )}
                  
                  {attack.range && (
                    <div className="attack-stat">
                      <span className="stat-label">Range:</span>
                      <span className="stat-value">{attack.range}</span>
                    </div>
                  )}
                  
                  {attack.description && (
                    <div className="attack-description">
                      {attack.description}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
