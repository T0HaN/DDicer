import { useState } from 'react';
import { useCharacter } from '../context/CharacterContext';

export default function Features() {
  const { features, addFeature, updateFeature, deleteFeature, restoreFeatureUses, restoreAllFeatures } = useCharacter();
  const [isAdding, setIsAdding] = useState(false);
  const [newFeature, setNewFeature] = useState({
    name: '',
    description: '',
    source: 'class',
    usesMax: null,
    rechargeOn: 'long',
  });

  const handleAddFeature = () => {
    if (!newFeature.name) return;
    
    addFeature(newFeature);
    
    setNewFeature({
      name: '',
      description: '',
      source: 'class',
      usesMax: null,
      rechargeOn: 'long',
    });
    setIsAdding(false);
  };

  return (
    <div className="features-section">
      <h2>✨ Features & Traits</h2>
      
      {/* Rest Buttons */}
      <div className="rest-buttons">
        <button 
          className="rest-btn short-rest"
          onClick={() => restoreAllFeatures('short')}
        >
          🌅 Short Rest
        </button>
        <button 
          className="rest-btn long-rest"
          onClick={() => restoreAllFeatures('long')}
        >
          🌙 Long Rest
        </button>
      </div>

      {/* Add Feature Button */}
      <button 
        className="add-btn" 
        onClick={() => setIsAdding(!isAdding)}
      >
        {isAdding ? 'Cancel' : '+ Add Feature/Trait'}
      </button>

      {/* Add Feature Form */}
      {isAdding && (
        <div className="add-form">
          <h3>Add New Feature</h3>
          
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={newFeature.name}
              onChange={(e) => setNewFeature(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Second Wind, Dragon Breath"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Source</label>
              <select
                value={newFeature.source}
                onChange={(e) => setNewFeature(prev => ({ ...prev, source: e.target.value }))}
              >
                <option value="race">Race</option>
                <option value="class">Class</option>
                <option value="background">Background</option>
                <option value="feat">Feat</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Max Uses (optional)</label>
              <input
                type="number"
                min="1"
                value={newFeature.usesMax || ''}
                onChange={(e) => setNewFeature(prev => ({ 
                  ...prev, 
                  usesMax: e.target.value ? parseInt(e.target.value) : null 
                }))}
                placeholder="Leave empty for unlimited"
              />
            </div>
            
            <div className="form-group">
              <label>Recharge On</label>
              <select
                value={newFeature.rechargeOn}
                onChange={(e) => setNewFeature(prev => ({ ...prev, rechargeOn: e.target.value }))}
              >
                <option value="short">Short Rest</option>
                <option value="long">Long Rest</option>
                <option value="both">Short or Long Rest</option>
                <option value="dawn">Dawn</option>
                <option value="special">Special Condition</option>
              </select>
            </div>
          </div>
          
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={newFeature.description}
              onChange={(e) => setNewFeature(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Feature details, effects, etc."
              rows="4"
            />
          </div>
          
          <button className="save-btn" onClick={handleAddFeature}>
            Add Feature
          </button>
        </div>
      )}

      {/* Features List */}
      <div className="features-list">
        {features.length === 0 ? (
          <p className="no-items">No features added yet.</p>
        ) : (
          features.map((feature) => (
            <div key={feature.id} className={`feature-card ${feature.source}`}>
              <div className="feature-header">
                <div className="feature-name-group">
                  <h4>{feature.name}</h4>
                  <span className={`source-badge ${feature.source}`}>{feature.source}</span>
                </div>
                <div className="feature-actions">
                  {feature.usesMax && feature.usesCurrent !== null && (
                    <button
                      className="restore-btn"
                      onClick={() => restoreFeatureUses(feature.id)}
                      title="Restore Uses"
                    >
                      🔄
                    </button>
                  )}
                  <button 
                    className="delete-btn"
                    onClick={() => deleteFeature(feature.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
              
              <div className="feature-details">
                {feature.usesMax && feature.usesCurrent !== null && (
                  <div className="uses-display">
                    <span className="uses-label">Uses:</span>
                    <div className="uses-control">
                      <button
                        className="uses-btn"
                        onClick={() => updateFeature(feature.id, { 
                          usesCurrent: Math.max(0, feature.usesCurrent - 1) 
                        })}
                        disabled={feature.usesCurrent <= 0}
                      >
                        −
                      </button>
                      <span className="uses-value">
                        {feature.usesCurrent} / {feature.usesMax}
                      </span>
                      <button
                        className="uses-btn"
                        onClick={() => updateFeature(feature.id, { 
                          usesCurrent: Math.min(feature.usesMax, feature.usesCurrent + 1) 
                        })}
                        disabled={feature.usesCurrent >= feature.usesMax}
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="feature-description">
                  {feature.description}
                </div>
                
                {feature.rechargeOn && (
                  <div className="recharge-info">
                    <span className="recharge-label">Recharges:</span>
                    <span className="recharge-value">
                      {feature.rechargeOn === 'short' && 'Short Rest'}
                      {feature.rechargeOn === 'long' && 'Long Rest'}
                      {feature.rechargeOn === 'both' && 'Short or Long Rest'}
                      {feature.rechargeOn === 'dawn' && 'Dawn'}
                      {feature.rechargeOn === 'special' && 'Special Condition'}
                    </span>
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
