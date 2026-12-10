// src/FurnitureCatalog.js
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from './CartContext';
import './FurnitureCatalog.css'; // Link your stylesheet here

const furnitureItems = [
  {
    name: 'Modern Chair',
    url: '/chair.glb',
    thumbnail: '/chair.jpg',
    price: '2500',
    description: 'A stylish modern chair with wooden legs and ergonomic comfort.',
  },
  {
    name: 'Black Wooden Chair',
    url: '/Blackchair.glb',
    thumbnail: '/Blackchair.jpg',
    price: '3000',
    description:
      'A stylish chair inspired by iconic designs. Comfortable and aesthetic.',
  },
  {
    name: 'Wooden Table',
    url: '/wooden_table.glb',
    thumbnail: '/wooden_table.jpg',
    price: '6000',
    description: 'A sleek wooden table that fits in any modern living space.',
  },
  {
    name: 'Garden Table',
    url: '/garden_table.glb',
    thumbnail: '/garden_table.jpg',
    price: '9000',
    description: 'Durable outdoor garden table for open-air settings.',
  },
  {
    name: 'Bunk Bed',
    url: '/bunk_bed.glb',
    thumbnail: '/bunk_bed.jpg',
    price: '14000',
    description: 'Space-saving bunk bed ideal for kids and small rooms.',
  },
  {
    name: 'Sofa',
    url: '/sofa.glb',
    thumbnail: '/sofa.jpg',
    price: '8000',
    description: 'A compact sofa for small living rooms.',
  },
  {
    name: 'Royal Sofa Set',
    url: '/royal_sofa_set.glb',
    thumbnail: '/royal_sofa_set.jpg',
    price: '10000',
    description: 'An upholstered seating set for formal living rooms.',
  },
];

function FurnitureCatalog() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [budget, setBudget] = useState('');
  const results = furnitureItems.filter(item => {
    const query = search.trim().toLowerCase();
    const matches = (item.name + ' ' + item.description).toLowerCase().includes(query);
    return matches && (!budget || Number(item.price) <= Number(budget));
  });
  const { addToCart } = useCart();

  const handleView = (item) => {
    navigate('/viewer', { state: { selectedFurniture: item } });
  };

  return (
    <div className="catalog-container">
      <section className="store-hero">
        <h1>See how it fits.</h1>
        <p>Browse furniture, preview it in a 3D room, and save pieces for your shortlist.</p>
      </section>
      <div className="store-tools">
        <label>Search furniture<input type="search" value={search} onChange={e => setSearch(e.target.value)} /></label>
        <label>Maximum price (PKR)<input type="number" min="0" step="100" value={budget} onChange={e => setBudget(e.target.value)} /></label>
      </div>
      <p role="status">{results.length} pieces found</p>
      <div className="furniture-grid">
        {results.map(item => (
          <div className="furniture-card" key={item.url}>
            <img
              src={item.thumbnail}
              alt={item.name}
              className="furniture-image"
            />
            <h3>{item.name}</h3>
            <p className="price">Rs {item.price}</p>
            <p className="description">{item.description}</p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button onClick={() => handleView(item)}>View in Room</button>
              <button onClick={() => addToCart({ ...item, image: item.thumbnail })}>Save item</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default FurnitureCatalog;
