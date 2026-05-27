import { useState } from 'react';
import { useCharacter } from '../context/CharacterContext';

export default function Spells() {
  const { spells, addSpell, updateSpell, deleteSpell, spellSlots, updateSpellSlots, abilityModifiers } = useCharacter();
  const [isAdding, setIsAdding] = useState(false);
  const [newSpell, setNewSpell] = useState({
    name: '',
    level: 1,
    school: 'evocation',
    castingTime: '1 action',
    range: '',
    components: '',
    duration: '',
    description: '',
    ritual: false,
    concentration: false,
    saveDC: null,
    attackBonus: null,
    damage: '',
  });

  // Calculate spell save DC (8 + proficiency + ability modifier)
  // Assuming Intelligence for wizards, could be customized
  const calculateSpellDC = () => {
    return 8 + Math.ceil(1 + (useCharacter().characterInfo.level / 4)) + abilityModifiers.intelligence;
  };

  const handleAddSpell = () => {
    if (!newSpell.name) return;
    
    addSpell({
      ...newSpell,
      saveDC: newSpell.saveDC || calculateSpellDC(),
    });
    
    setNewSpell({
      name: '',
      level: 1,
      school: 'evocation',
      castingTime: '1 action',
      range: '',
      components: '',
      duration: '',
      description: '',
      ritual: false,
      concentration: false,
      saveDC: null,
      attackBonus: null,
      damage: '',
    });
    setIsAdding(false);
  };

  return (
    <div className="spells-section">
      <h2>📖 Spellcasting</h2>
      
      {/* Spell Slots */}
      <div className="spell-slots">
        <h3>Spell Slots</h3>
        <div className="slots-grid">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((level) => (
            <div key={level} className="slot-box">
              <label>Level {level}</label>
              <div className="slot-control">
                <span>{spellSlots.usedSlots[level]} / {spellSlots.maxSlots[level]}</span>
                <div className="slot-dots">
                  {Array.from({ length: spellSlots.maxSlots[level] }).map((_, idx) => (
                    <div 
                      key={idx} 
                      className={`slot-dot ${idx < spellSlots.usedSlots[level] ? 'used' : ''}`}
                      onClick={() => updateSpellSlots(level, idx < spellSlots.usedSlots[level] ? idx : idx + 1)}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Spell Stats */}
      <div className="spell-stats">
        <div className="stat-box">
          <label>Spell Save DC</label>
          <div className="stat-value">{calculateSpellDC()}</div>
        </div>
        <div className="stat-box">
          <label>Spell Attack Bonus</label>
          <div className="stat-value">
            {abilityModifiers.intelligence >= 0 ? '+' : ''}
            {abilityModifiers.intelligence + Math.ceil(1 + (useCharacter().characterInfo.level / 4))}
          </div>
        </div>
        <div className="stat-box">
          <label>Spellcasting Ability</label>
          <div className="stat-value">INT</div>
        </div>
      </div>

      {/* Add Spell Button */}
      <button 
        className="add-btn" 
        onClick={() => setIsAdding(!isAdding)}
      >
        {isAdding ? 'Cancel' : '+ Add Spell'}
      </button>

      {/* Add Spell Form */}
      {isAdding && (
        <div className="add-form">
          <h3>Add New Spell</h3>
          
          <div className="form-group">
            <label>Spell Name</label>
            <input
              type="text"
              value={newSpell.name}
              onChange={(e) => setNewSpell(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Fireball, Magic Missile"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Level</label>
              <select
                value={newSpell.level}
                onChange={(e) => setNewSpell(prev => ({ ...prev, level: parseInt(e.target.value) }))}
              >
                <option value="0">Cantrip</option>
                <option value="1">1st Level</option>
                <option value="2">2nd Level</option>
                <option value="3">3rd Level</option>
                <option value="4">4th Level</option>
                <option value="5">5th Level</option>
                <option value="6">6th Level</option>
                <option value="7">7th Level</option>
                <option value="8">8th Level</option>
                <option value="9">9th Level</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>School</label>
              <select
                value={newSpell.school}
                onChange={(e) => setNewSpell(prev => ({ ...prev, school: e.target.value }))}
              >
                <option value="abjuration">Abjuration</option>
                <option value="conjuration">Conjuration</option>
                <option value="divination">Divination</option>
                <option value="enchantment">Enchantment</option>
                <option value="evocation">Evocation</option>
                <option value="illusion">Illusion</option>
                <option value="necromancy">Necromancy</option>
                <option value="transmutation">Transmutation</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Casting Time</label>
              <input
                type="text"
                value={newSpell.castingTime}
                onChange={(e) => setNewSpell(prev => ({ ...prev, castingTime: e.target.value }))}
                placeholder="e.g., 1 action, 1 bonus action"
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Range</label>
              <input
                type="text"
                value={newSpell.range}
                onChange={(e) => setNewSpell(prev => ({ ...prev, range: e.target.value }))}
                placeholder="e.g., 60 ft, Self"
              />
            </div>
            
            <div className="form-group">
              <label>Duration</label>
              <input
                type="text"
                value={newSpell.duration}
                onChange={(e) => setNewSpell(prev => ({ ...prev, duration: e.target.value }))}
                placeholder="e.g., Instantaneous, 1 minute"
              />
            </div>
            
            <div className="form-group">
              <label>Components</label>
              <input
                type="text"
                value={newSpell.components}
                onChange={(e) => setNewSpell(prev => ({ ...prev, components: e.target.value }))}
                placeholder="e.g., V, S, M"
              />
            </div>
          </div>
          
          <div className="form-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={newSpell.ritual}
                onChange={(e) => setNewSpell(prev => ({ ...prev, ritual: e.target.checked }))}
              />
              Ritual
            </label>
            
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={newSpell.concentration}
                onChange={(e) => setNewSpell(prev => ({ ...prev, concentration: e.target.checked }))}
              />
              Concentration
            </label>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Save DC (optional)</label>
              <input
                type="number"
                value={newSpell.saveDC || ''}
                onChange={(e) => setNewSpell(prev => ({ 
                  ...prev, 
                  saveDC: e.target.value ? parseInt(e.target.value) : null 
                }))}
                placeholder="Auto-calculated if empty"
              />
            </div>
            
            <div className="form-group">
              <label>Attack Bonus (optional)</label>
              <input
                type="number"
                value={newSpell.attackBonus || ''}
                onChange={(e) => setNewSpell(prev => ({ 
                  ...prev, 
                  attackBonus: e.target.value ? parseInt(e.target.value) : null 
                }))}
                placeholder="For spell attacks"
              />
            </div>
            
            <div className="form-group">
              <label>Damage</label>
              <input
                type="text"
                value={newSpell.damage}
                onChange={(e) => setNewSpell(prev => ({ ...prev, damage: e.target.value }))}
                placeholder="e.g., 3d6 fire"
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={newSpell.description}
              onChange={(e) => setNewSpell(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Spell effects, at higher levels, etc."
              rows="4"
            />
          </div>
          
          <button className="save-btn" onClick={handleAddSpell}>
            Add Spell
          </button>
        </div>
      )}

      {/* Spells List */}
      <div className="spells-list">
        {spells.length === 0 ? (
          <p className="no-items">No spells added yet.</p>
        ) : (
          spells.map((spell) => (
            <div key={spell.id} className={`spell-card level-${spell.level}`}>
              <div className="spell-header">
                <div className="spell-name-group">
                  <h4>{spell.name}</h4>
                  <span className={`level-badge level-${spell.level}`}>
                    {spell.level === 0 ? 'Cantrip' : `Level ${spell.level}`}
                  </span>
                  {spell.ritual && <span className="ritual-badge">Ritual</span>}
                  {spell.concentration && <span className="concentration-badge">Concentration</span>}
                </div>
                <button 
                  className="delete-btn"
                  onClick={() => deleteSpell(spell.id)}
                >
                  🗑️
                </button>
              </div>
              
              <div className="spell-details">
                <div className="spell-meta">
                  <span className="meta-item">{spell.school}</span>
                  <span className="meta-item">{spell.castingTime}</span>
                  {spell.range && <span className="meta-item">{spell.range}</span>}
                  {spell.duration && <span className="meta-item">{spell.duration}</span>}
                </div>
                
                {spell.damage && (
                  <div className="spell-stat">
                    <span className="stat-label">Damage:</span>
                    <span className="stat-value">{spell.damage}</span>
                  </div>
                )}
                
                {spell.description && (
                  <div className="spell-description">
                    {spell.description}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
