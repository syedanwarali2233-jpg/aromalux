import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { DELIVERY_THRESHOLD, formatINR } from '../data/products';
import './Cart.css';

export default function Cart() {
  const {
    cartItems,
    cartSubtotal,
    deliveryCharge,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearBuyNow,
  } = useCart();
  const navigate = useNavigate();

  function handleProceedToCheckout() {
    clearBuyNow();
    navigate('/checkout');
  }

  return (
    <div className="cart-page">
      <section className="page-banner">
        <div className="container">
          <span className="section-kicker section-kicker--light">
            Your Selection
          </span>
          <h1 className="page-banner__title">Shopping Cart</h1>
          <p className="page-banner__subtitle">
            Review your selected fragrances, adjust quantities, and proceed to
            delivery details.
          </p>
        </div>
      </section>

      <section className="cart-content">
        <div className="container">
          {cartItems.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty__icon" aria-hidden="true">
                <ShoppingBag size={32} strokeWidth={1.5} />
              </div>
              <h2 className="cart-empty__title">Your shopping bag is empty</h2>
              <p className="cart-empty__desc">
                Discover our signature luxury perfumes—Oud Royale, Velvet Rose,
                and Aqua Fresh.
              </p>
              <Link to="/shop" className="btn btn-gold">
                Explore Perfumes
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-items-list">
                {cartItems.map((item) => (
                  <article key={item.id} className="cart-item">
                    <Link
                      to={`/product/${item.slug}`}
                      className="cart-item__image-link"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="cart-item__image"
                        referrerPolicy="no-referrer"
                      />
                    </Link>

                    <div className="cart-item__info">
                      <span className="cart-item__category">
                        {item.category} · 100 ml
                      </span>
                      <h2 className="cart-item__name">
                        <Link to={`/product/${item.slug}`}>{item.name}</Link>
                      </h2>
                      <p className="cart-item__unit-price tabular-price">
                        {formatINR(item.price)} each
                      </p>
                    </div>

                    <div className="cart-item__controls">
                      <div className="cart-qty">
                        <button
                          type="button"
                          className="cart-qty__btn"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                        >
                          <Minus size={15} />
                        </button>
                        <span className="cart-qty__value tabular-price">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="cart-qty__btn"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <div className="cart-item__subtotal tabular-price">
                        {formatINR(item.price * item.quantity)}
                      </div>

                      <button
                        type="button"
                        className="cart-item__remove"
                        aria-label={`Remove ${item.name} from cart`}
                        onClick={() => removeFromCart(item.id)}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <aside className="cart-summary" aria-label="Order Summary">
                <h2 className="cart-summary__title">Order Summary</h2>

                <div className="cart-summary__rows">
                  <div className="cart-summary__row">
                    <span>Subtotal</span>
                    <span className="tabular-price">
                      {formatINR(cartSubtotal)}
                    </span>
                  </div>
                  <div className="cart-summary__row">
                    <span>Delivery Charge</span>
                    <span className="tabular-price">
                      {deliveryCharge === 0 ? 'Free' : formatINR(deliveryCharge)}
                    </span>
                  </div>
                  {cartSubtotal < DELIVERY_THRESHOLD && (
                    <p className="cart-summary__threshold">
                      Add {formatINR(DELIVERY_THRESHOLD - cartSubtotal)} more for
                      complimentary delivery.
                    </p>
                  )}
                </div>

                <div className="cart-summary__total">
                  <span>Total Amount</span>
                  <span className="tabular-price">{formatINR(cartTotal)}</span>
                </div>

                <button
                  type="button"
                  className="btn btn-gold cart-summary__checkout-btn"
                  onClick={handleProceedToCheckout}
                >
                  Proceed to Checkout
                  <ArrowRight size={17} aria-hidden="true" />
                </button>

                <Link to="/shop" className="cart-summary__continue">
                  Continue Shopping
                </Link>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
