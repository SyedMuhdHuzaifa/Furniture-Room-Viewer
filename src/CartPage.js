import React from 'react';
import { useCart } from './CartContext';
import { Link } from 'react-router-dom';
import './CartPage.css';

export default function CartPage() {
  const { cartItems = [], removeFromCart } = useCart();

  const totalPrice = cartItems.reduce(
    (total, item) => total + (Number(item.price) || 0),
    0
  );

  function downloadShortlist() {
    const lines = cartItems.map(item => item.name + ' - PKR ' + Number(item.price).toFixed(2));
    const url = URL.createObjectURL(new Blob([...lines.map(line => line + '\n'), '\nTotal estimate: PKR ' + totalPrice.toFixed(2)], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'furnituristic-shortlist.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="cart-container">
      <div className="cart-box">
        <h1 className="cart-title">Your shortlist</h1>

        {cartItems.length === 0 ? (
          <p className="cart-empty">Save furniture from the catalog to build a shortlist.</p>
        ) : (
          <>
            <div className="cart-items">
              {cartItems.map((item, index) => (
                <div key={item.id || index} className="cart-item">
                  <img
                    src={item.image || "/place_holder.webp"}
                    alt={item.name}
                    className="cart-image"
                  />
                  <div className="cart-details">
                    <h3 className="cart-name">{item.name}</h3>
                    <p className="cart-price">Rs {parseFloat(item.price).toFixed(2)}</p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="cart-remove-button"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <p className="cart-total">Total: Rs {totalPrice.toFixed(2)}</p>
              <div className="cart-actions">
                <Link to="/" className="cart-button cart-continue">
                  Back to catalog
                </Link>
                <button className="cart-button cart-checkout" onClick={downloadShortlist}>
                  Download shortlist
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
