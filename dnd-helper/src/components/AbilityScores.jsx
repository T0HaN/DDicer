import { useCharacter } from '../context/CharacterContext';

export default function AbilityScores() {
  const { 
    abilities, 
    updateAbility, 
    abilityModifiers, 
    proficiencies, 
    toggleSavingThrowProficiency,
    getSavingThrowModifier,
    skillsData,
    proficiencies: { skills },
    getSkillModifier,
    toggleSkillProficiency,
  } = useCharacter();

  const abilityList = [
    { key: 'strength', label: 'Strength', abbr: 'STR' },
    { key: 'dexterity', label: 'Dexterity', abbr: 'DEX' },
    { key: 'constitution', label: 'Constitution', abbr: 'CON' },
    { key: 'intelligence', label: 'Intelligence', abbr: 'INT' },
    { key: 'wisdom', label: 'Wisdom', abbr: 'WIS' },
    { key: 'charisma', label: 'Charisma', abbr: 'CHA' },
  ];

  return (
    <div className="ability-scores">
      <h2>⚡ Ability Scores & Skills</h2>
      
      {/* Ability Scores Grid */}
      <div className="abilities-grid">
        {abilityList.map((ability) => (
          <div key={ability.key} className="ability-box">
            <label>{ability.label}</label>
            <div className="ability-score-display">
              <input
                type="number"
                min="1"
                max="30"
                value={abilities[ability.key]}
                onChange={(e) => updateAbility(ability.key, e.target.value)}
                className="score-input"
              />
              <div className="modifier-badge">
                {abilityModifiers[ability.key] >= 0 ? '+' : ''}{abilityModifiers[ability.key]}
              </div>
            </div>
            
            {/* Saving Throw */}
            <div className="saving-throw">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={proficiencies.savingThrows.includes(ability.key)}
                  onChange={() => toggleSavingThrowProficiency(ability.key)}
                />
                <span className="save-label">{ability.abbr} Save</span>
                <span className="save-modifier">
                  {getSavingThrowModifier(ability.key) >= 0 ? '+' : ''}
                  {getSavingThrowModifier(ability.key)}
                </span>
              </label>
            </div>
          </div>
        ))}
      </div>

      {/* Skills List */}
      <div className="skills-section">
        <h3>Skills</h3>
        <div className="skills-grid">
          {skillsData.map((skill) => {
            const isProficient = skills.includes(skill.key);
            const modifier = getSkillModifier(skill.key);
            
            return (
              <div key={skill.key} className={`skill-row ${isProficient ? 'proficient' : ''}`}>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={isProficient}
                    onChange={() => toggleSkillProficiency(skill.key)}
                  />
                  <span className="skill-name">{skill.name}</span>
                  <span className="skill-ability">({skill.ability.substring(0, 3).toUpperCase()})</span>
                </label>
                <div className="skill-modifier">
                  {modifier >= 0 ? '+' : ''}{modifier}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Passive Perception */}
      <div className="passive-stats">
        <h3>Passive Statistics</h3>
        <div className="passive-grid">
          <div className="passive-box">
            <label>Passive Perception (Wisdom)</label>
            <div className="passive-value">
              {10 + getSkillModifier('perception')}
            </div>
          </div>
          <div className="passive-box">
            <label>Passive Investigation (Intelligence)</label>
            <div className="passive-value">
              {10 + getSkillModifier('investigation')}
            </div>
          </div>
          <div className="passive-box">
            <label>Passive Insight (Wisdom)</label>
            <div className="passive-value">
              {10 + getSkillModifier('insight')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
