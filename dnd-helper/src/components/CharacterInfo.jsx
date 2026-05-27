import { useState } from 'react';
import { useCharacter } from '../context/CharacterContext';

export default function CharacterInfo() {
  const { characterInfo, updateCharacterInfo, proficiencyBonus, armorClass, hitPoints, abilityModifiers } = useCharacter();

  return (
    <div className="character-info">
      <h2>📜 Character Information</h2>
      
      <div className="info-grid">
        {/* Basic Info Fields */}
        <div className="info-section">
          <h3>Basic Information</h3>
          <div className="form-group">
            <label>Character Name</label>
            <input
              type="text"
              value={characterInfo.name}
              onChange={(e) => updateCharacterInfo({ name: e.target.value })}
              placeholder="Enter name"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Race</label>
              <input
                type="text"
                value={characterInfo.race}
                onChange={(e) => updateCharacterInfo({ race: e.target.value })}
                placeholder="e.g., Human"
              />
            </div>
            
            <div className="form-group">
              <label>Class</label>
              <input
                type="text"
                value={characterInfo.class}
                onChange={(e) => updateCharacterInfo({ class: e.target.value })}
                placeholder="e.g., Fighter"
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Level</label>
              <input
                type="number"
                min="1"
                max="20"
                value={characterInfo.level}
                onChange={(e) => updateCharacterInfo({ level: parseInt(e.target.value) || 1 })}
              />
            </div>
            
            <div className="form-group">
              <label>Proficiency Bonus</label>
              <input type="text" value={`+${proficiencyBonus}`} disabled className="disabled-input" />
            </div>
            
            <div className="form-group">
              <label>Background</label>
              <input
                type="text"
                value={characterInfo.background}
                onChange={(e) => updateCharacterInfo({ background: e.target.value })}
                placeholder="e.g., Soldier"
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Alignment</label>
              <input
                type="text"
                value={characterInfo.alignment}
                onChange={(e) => updateCharacterInfo({ alignment: e.target.value })}
                placeholder="e.g., Chaotic Good"
              />
            </div>
            
            <div className="form-group">
              <label>Experience Points</label>
              <input
                type="number"
                min="0"
                value={characterInfo.experiencePoints}
                onChange={(e) => updateCharacterInfo({ experiencePoints: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
        </div>

        {/* Combat Stats */}
        <div className="info-section combat-stats">
          <h3>Combat Statistics</h3>
          
          <div className="stat-box large">
            <label>Armor Class (AC)</label>
            <div className="stat-value">{armorClass}</div>
          </div>
          
          <div className="stat-box large">
            <label>Initiative</label>
            <div className="stat-value">{abilityModifiers.dexterity >= 0 ? '+' : ''}{abilityModifiers.dexterity}</div>
          </div>
          
          <div className="stat-box large hp-box">
            <label>Hit Points</label>
            <div className="hp-display">
              <input
                type="number"
                value={hitPoints.current}
                onChange={(e) => {}}
                className="hp-current"
              />
              <span>/</span>
              <span className="hp-max">{hitPoints.max}</span>
            </div>
            <label className="temp-hp-label">
              Temp HP: 
              <input
                type="number"
                value={hitPoints.temp}
                onChange={(e) => {}}
                className="temp-hp-input"
              />
            </label>
          </div>
          
          <div className="stat-box">
            <label>Speed</label>
            <input type="text" placeholder="30 ft" className="small-input" />
          </div>
          
          <div className="stat-box">
            <label>Inspiration</label>
            <input type="checkbox" className="checkbox-input" />
          </div>
        </div>
      </div>
    </div>
  );
}
