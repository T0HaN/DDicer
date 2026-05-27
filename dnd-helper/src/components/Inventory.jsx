import { useState } from 'react';
import { useCharacter } from '../context/CharacterContext';

export default function Inventory() {
  const { inventory, addItem, updateItem, deleteItem, updateItemQuantity, currency, updateCurrency } = useCharacter();
  const [isAdding, setIsAdding] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    quantity: 1,
    weight: 0,
    description: '',
    attunement: false,
    equipped: false,
    cost: 0,
    costType: 'gp',
  });

  const totalWeight = inventory.reduce((sum, item) => sum + (item.weight * item.quantity), 0);

  const handleAddItem = () => {
    if (!newItem.name) return;
    
    addItem(newItem);
    
    setNewItem({
      name: '',
      quantity: 1,
      weight: 0,
      description: '',
      attunement: false,
      equipped: false,
      cost: 0,
      costType: 'gp',
    });
    setIsAdding(false);
  };

  return (
    <div className="inventory-section">
      <h2>🎒 Inventory</h2>
      
      {/* Weight Summary */}
      <div className="weight-summary">
        <span>Total Weight: </span>
        <strong>{totalWeight.toFixed(1)} lbs</strong>
      </div>

      {/* Add Item Button */}
      <button 
        className="add-btn" 
        onClick={() => setIsAdding(!isAdding)}
      >
        {isAdding ? 'Cancel' : '+ Add Item'}
      </button>

      {/* Add Item Form */}
      {isAdding && (
        <div className="add-form">
          <h3>Add New Item</h3>
          
          <div className="form-group">
            <label>Item Name</label>
            <input
              type="text"
              value={newItem.name}
              onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Longsword, Healing Potion"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Quantity</label>
              <input
                type="number"
                min="1"
                value={newItem.quantity}
                onChange={(e) => setNewItem(prev => ({ ...prev, quantity: parseInt(e.target.value) || 1 }))}
              />
            </div>
            
            <div className="form-group">
              <label>Weight (lbs)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={newItem.weight}
                onChange={(e) => setNewItem(prev => ({ ...prev, weight: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            
            <div className="form-group">
              <label>Cost</label>
              <div className="cost-input-group">
                <input
                  type="number"
                  min="0"
                  value={newItem.cost}
                  onChange={(e) => setNewItem(prev => ({ ...prev, cost: parseInt(e.target.value) || 0 }))}
                />
                <select
                  value={newItem.costType}
                  onChange={(e) => setNewItem(prev => ({ ...prev, costType: e.target.value }))}
                >
                  <option value="cp">CP</option>
                  <option value="sp">SP</option>
                  <option value="ep">EP</option>
                  <option value="gp">GP</option>
                  <option value="pp">PP</option>
                </select>
              </div>
            </div>
          </div>
          
          <div className="form-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={newItem.attunement}
                onChange={(e) => setNewItem(prev => ({ ...prev, attunement: e.target.checked }))}
              />
              Requires Attunement
            </label>
            
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={newItem.equipped}
                onChange={(e) => setNewItem(prev => ({ ...prev, equipped: e.target.checked }))}
              />
              Equipped
            </label>
          </div>
          
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={newItem.description}
              onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Item properties, effects, etc."
              rows="3"
            />
          </div>
          
          <button className="save-btn" onClick={handleAddItem}>
            Add Item
          </button>
        </div>
      )}

      {/* Items List */}
      <div className="items-list">
        {inventory.length === 0 ? (
          <p className="no-items">No items in inventory.</p>
        ) : (
          inventory.map((item) => (
            <div key={item.id} className={`item-card ${item.equipped ? 'equipped' : ''} ${item.attunement ? 'attuned' : ''}`}>
              <div className="item-header">
                <div className="item-name-group">
                  <h4>{item.name}</h4>
                  {item.attunement && <span className="attunement-badge">⚡ Attunement</span>}
                  {item.equipped && <span className="equipped-badge">✓ Equipped</span>}
                </div>
                <div className="item-actions">
                  <button 
                    className="small-btn"
                    onClick={() => updateItem(item.id, { equipped: !item.equipped })}
                  >
                    {item.equipped ? 'Unequip' : 'Equip'}
                  </button>
                  <button 
                    className="delete-btn"
                    onClick={() => deleteItem(item.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
              
              <div className="item-details">
                <div className="item-stat">
                  <span className="stat-label">Quantity:</span>
                  <div className="quantity-control">
                    <button 
                      className="qty-btn"
                      onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button 
                      className="qty-btn"
                      onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                
                <div className="item-stat">
                  <span className="stat-label">Weight:</span>
                  <span className="stat-value">{item.weight} lbs</span>
                </div>
                
                {item.cost > 0 && (
                  <div className="item-stat">
                    <span className="stat-label">Value:</span>
                    <span className="stat-value">{item.cost} {item.costType}</span>
                  </div>
                )}
                
                {item.description && (
                  <div className="item-description">
                    {item.description}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Currency Section */}
      <div className="currency-section">
        <h3>💰 Currency</h3>
        <div className="currency-grid">
          {[
            { type: 'cp', label: 'Copper', symbol: '🟤' },
            { type: 'sp', label: 'Silver', symbol: '⚪' },
            { type: 'ep', label: 'Electrum', symbol: '🔵' },
            { type: 'gp', label: 'Gold', symbol: '🟡' },
            { type: 'pp', label: 'Platinum', symbol: '🔘' },
          ].map((coin) => (
            <div key={coin.type} className="currency-box">
              <label>{coin.symbol} {coin.label}</label>
              <input
                type="number"
                min="0"
                value={currency[coin.type]}
                onChange={(e) => updateCurrency(coin.type, e.target.value)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
