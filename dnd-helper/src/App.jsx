import { useState } from 'react';
import { CharacterProvider, useCharacter } from './context/CharacterContext';
import CharacterInfo from './components/CharacterInfo';
import AbilityScores from './components/AbilityScores';
import Attacks from './components/Attacks';
import Inventory from './components/Inventory';
import Features from './components/Features';
import Spells from './components/Spells';
import DiceRoller from './components/DiceRoller';
import './App.css';

function CharacterSheet() {
  const [activeTab, setActiveTab] = useState('character');
  const { characterInfo } = useCharacter();

  const tabs = [
    { id: 'character', label: '📋 Character', component: CharacterInfo },
    { id: 'abilities', label: '⚡ Abilities', component: AbilityScores },
    { id: 'attacks', label: '⚔️ Attacks', component: Attacks },
    { id: 'spells', label: '📖 Spells', component: Spells },
    { id: 'inventory', label: '🎒 Inventory', component: Inventory },
    { id: 'features', label: '✨ Features', component: Features },
    { id: 'dice', label: '🎲 Dice Roller', component: DiceRoller },
  ];

  const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || CharacterInfo;

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>🐉 D&D Character Helper</h1>
        {characterInfo.name && (
          <div className="character-summary">
            <span>{characterInfo.name}</span>
            <span>{characterInfo.race} {characterInfo.class}</span>
            <span>Lvl {characterInfo.level}</span>
          </div>
        )}
      </header>

      <nav className="tab-navigation">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="main-content">
        <ActiveComponent />
      </main>
    </div>
  );
}

function App() {
  return (
    <CharacterProvider>
      <CharacterSheet />
    </CharacterProvider>
  );
}

export default App;
