import { createContext, useContext, useState, useEffect } from 'react';

const CharacterContext = createContext();

export function useCharacter() {
  const context = useContext(CharacterContext);
  if (!context) {
    throw new Error('useCharacter must be used within a CharacterProvider');
  }
  return context;
}

// Helper to calculate modifier from ability score
export function calculateModifier(score) {
  return Math.floor((score - 10) / 2);
}

// Get proficiency bonus based on level
export function getProficiencyBonus(level) {
  return Math.ceil(1 + (level / 4));
}

export function CharacterProvider({ children }) {
  // Load initial state from localStorage or use defaults
  const loadState = (key, defaultValue) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  };

  // Basic Character Info
  const [characterInfo, setCharacterInfo] = useState(() => loadState('characterInfo', {
    name: '',
    race: '',
    class: '',
    level: 1,
    background: '',
    alignment: '',
    experiencePoints: 0,
  }));

  // Ability Scores
  const [abilities, setAbilities] = useState(() => loadState('abilities', {
    strength: 10,
    dexterity: 10,
    constitution: 10,
    intelligence: 10,
    wisdom: 10,
    charisma: 10,
  }));

  // Proficiencies (saving throws and skills)
  const [proficiencies, setProficiencies] = useState(() => loadState('proficiencies', {
    savingThrows: [],
    skills: [],
  }));

  // Skills data with ability associations
  const skillsData = [
    { key: 'acrobatics', name: 'Acrobatics', ability: 'dexterity' },
    { key: 'animalHandling', name: 'Animal Handling', ability: 'wisdom' },
    { key: 'arcana', name: 'Arcana', ability: 'intelligence' },
    { key: 'athletics', name: 'Athletics', ability: 'strength' },
    { key: 'deception', name: 'Deception', ability: 'charisma' },
    { key: 'history', name: 'History', ability: 'intelligence' },
    { key: 'insight', name: 'Insight', ability: 'wisdom' },
    { key: 'intimidation', name: 'Intimidation', ability: 'charisma' },
    { key: 'investigation', name: 'Investigation', ability: 'intelligence' },
    { key: 'medicine', name: 'Medicine', ability: 'wisdom' },
    { key: 'nature', name: 'Nature', ability: 'intelligence' },
    { key: 'perception', name: 'Perception', ability: 'wisdom' },
    { key: 'performance', name: 'Performance', ability: 'charisma' },
    { key: 'persuasion', name: 'Persuasion', ability: 'charisma' },
    { key: 'religion', name: 'Religion', ability: 'intelligence' },
    { key: 'sleightOfHand', name: 'Sleight of Hand', ability: 'dexterity' },
    { key: 'stealth', name: 'Stealth', ability: 'dexterity' },
    { key: 'survival', name: 'Survival', ability: 'wisdom' },
  ];

  // Attacks
  const [attacks, setAttacks] = useState(() => loadState('attacks', []));

  // Spells
  const [spells, setSpells] = useState(() => loadState('spells', []));

  // Spell slots
  const [spellSlots, setSpellSlots] = useState(() => loadState('spellSlots', {
    maxSlots: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 },
    usedSlots: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 },
  }));

  // Inventory
  const [inventory, setInventory] = useState(() => loadState('inventory', []));

  // Features & Traits
  const [features, setFeatures] = useState(() => loadState('features', []));

  // Currency
  const [currency, setCurrency] = useState(() => loadState('currency', {
    cp: 0,
    sp: 0,
    ep: 0,
    gp: 0,
    pp: 0,
  }));

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('characterInfo', JSON.stringify(characterInfo));
  }, [characterInfo]);

  useEffect(() => {
    localStorage.setItem('abilities', JSON.stringify(abilities));
  }, [abilities]);

  useEffect(() => {
    localStorage.setItem('proficiencies', JSON.stringify(proficiencies));
  }, [proficiencies]);

  useEffect(() => {
    localStorage.setItem('attacks', JSON.stringify(attacks));
  }, [attacks]);

  useEffect(() => {
    localStorage.setItem('spells', JSON.stringify(spells));
  }, [spells]);

  useEffect(() => {
    localStorage.setItem('spellSlots', JSON.stringify(spellSlots));
  }, [spellSlots]);

  useEffect(() => {
    localStorage.setItem('inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('features', JSON.stringify(features));
  }, [features]);

  useEffect(() => {
    localStorage.setItem('currency', JSON.stringify(currency));
  }, [currency]);

  // Calculate derived stats
  const proficiencyBonus = getProficiencyBonus(characterInfo.level);
  
  const abilityModifiers = {
    strength: calculateModifier(abilities.strength),
    dexterity: calculateModifier(abilities.dexterity),
    constitution: calculateModifier(abilities.constitution),
    intelligence: calculateModifier(abilities.intelligence),
    wisdom: calculateModifier(abilities.wisdom),
    charisma: calculateModifier(abilities.charisma),
  };

  // Calculate AC (Armor Class) - base 10 + Dex modifier (can be customized)
  const armorClass = 10 + abilityModifiers.dexterity;

  // Calculate Hit Points (simplified - would need more info for full calculation)
  const hitPoints = {
    max: 10 + calculateModifier(abilities.constitution) * characterInfo.level,
    current: 10 + calculateModifier(abilities.constitution) * characterInfo.level,
    temp: 0,
  };

  // Calculate skill modifiers
  const getSkillModifier = (skillKey) => {
    const skill = skillsData.find(s => s.key === skillKey);
    if (!skill) return 0;
    
    const abilityMod = abilityModifiers[skill.ability];
    const isProficient = proficiencies.skills.includes(skillKey);
    return abilityMod + (isProficient ? proficiencyBonus : 0);
  };

  // Calculate saving throw modifiers
  const getSavingThrowModifier = (abilityKey) => {
    const abilityMod = abilityModifiers[abilityKey];
    const isProficient = proficiencies.savingThrows.includes(abilityKey);
    return abilityMod + (isProficient ? proficiencyBonus : 0);
  };

  // Actions
  const updateCharacterInfo = (info) => {
    setCharacterInfo(prev => ({ ...prev, ...info }));
  };

  const updateAbility = (ability, value) => {
    setAbilities(prev => ({ ...prev, [ability]: parseInt(value) || 10 }));
  };

  const toggleSavingThrowProficiency = (ability) => {
    setProficiencies(prev => {
      const exists = prev.savingThrows.includes(ability);
      return {
        ...prev,
        savingThrows: exists
          ? prev.savingThrows.filter(s => s !== ability)
          : [...prev.savingThrows, ability],
      };
    });
  };

  const toggleSkillProficiency = (skill) => {
    setProficiencies(prev => {
      const exists = prev.skills.includes(skill);
      return {
        ...prev,
        skills: exists
          ? prev.skills.filter(s => s !== skill)
          : [...prev.skills, skill],
      };
    });
  };

  const addAttack = (attack) => {
    setAttacks(prev => [...prev, { ...attack, id: Date.now() }]);
  };

  const updateAttack = (id, updates) => {
    setAttacks(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const deleteAttack = (id) => {
    setAttacks(prev => prev.filter(a => a.id !== id));
  };

  const addSpell = (spell) => {
    setSpells(prev => [...prev, { ...spell, id: Date.now() }]);
  };

  const updateSpell = (id, updates) => {
    setSpells(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteSpell = (id) => {
    setSpells(prev => prev.filter(s => s.id !== id));
  };

  const updateSpellSlots = (level, used) => {
    setSpellSlots(prev => ({
      ...prev,
      usedSlots: { ...prev.usedSlots, [level]: Math.min(used, prev.maxSlots[level]) },
    }));
  };

  const addItem = (item) => {
    setInventory(prev => [...prev, { ...item, id: Date.now() }]);
  };

  const updateItem = (id, updates) => {
    setInventory(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i));
  };

  const deleteItem = (id) => {
    setInventory(prev => prev.filter(i => i.id !== id));
  };

  const updateItemQuantity = (id, quantity) => {
    setInventory(prev => prev.map(i => i.id === id ? { ...i, quantity: Math.max(0, quantity) } : i));
  };

  const addFeature = (feature) => {
    setFeatures(prev => [...prev, { 
      ...feature, 
      id: Date.now(),
      usesCurrent: feature.usesMax || null,
    }]);
  };

  const updateFeature = (id, updates) => {
    setFeatures(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const deleteFeature = (id) => {
    setFeatures(prev => prev.filter(f => f.id !== id));
  };

  const restoreFeatureUses = (id) => {
    setFeatures(prev => prev.map(f => 
      f.id === id ? { ...f, usesCurrent: f.usesMax } : f
    ));
  };

  const restoreAllFeatures = (restType) => {
    setFeatures(prev => prev.map(f => {
      if (restType === 'long' || f.rechargeOn === restType || f.rechargeOn === 'both') {
        return { ...f, usesCurrent: f.usesMax };
      }
      return f;
    }));
  };

  const updateCurrency = (type, amount) => {
    setCurrency(prev => ({ ...prev, [type]: Math.max(0, parseInt(amount) || 0) }));
  };

  const value = {
    // State
    characterInfo,
    abilities,
    proficiencies,
    skillsData,
    attacks,
    spells,
    spellSlots,
    inventory,
    features,
    currency,
    
    // Derived stats
    proficiencyBonus,
    abilityModifiers,
    armorClass,
    hitPoints,
    getSkillModifier,
    getSavingThrowModifier,
    
    // Actions
    updateCharacterInfo,
    updateAbility,
    toggleSavingThrowProficiency,
    toggleSkillProficiency,
    addAttack,
    updateAttack,
    deleteAttack,
    addSpell,
    updateSpell,
    deleteSpell,
    updateSpellSlots,
    addItem,
    updateItem,
    deleteItem,
    updateItemQuantity,
    addFeature,
    updateFeature,
    deleteFeature,
    restoreFeatureUses,
    restoreAllFeatures,
    updateCurrency,
  };

  return (
    <CharacterContext.Provider value={value}>
      {children}
    </CharacterContext.Provider>
  );
}
