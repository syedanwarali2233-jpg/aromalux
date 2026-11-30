import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, Package } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../data/products';
import './OrderSuccess.css';

const fallbackDemoOrder = {
  orderId: 'ALX-482910',
  paymentStatus: 'DEMO_FRONTEND_ONLY',
  customerAddress: {
    fullName: 'Aarav Mehta',
    mobileNumber: '9876543210',
    email: 'aarav.mehta@example.com',
    houseNumber: 'Flat 12B, Crestview Towers',
    streetArea: 'Worli Sea Face',
    landmark: 'Opposite Seafront Promenade',
    city: 'Mumbai',
    state: 'Maharashtra',
    pinCode: '400018',
    deliveryInstructions: 'Call upon arrival at the main gate.',
  },
  items: [
    {
      productId: 'aromalux-001',
      name: 'Oud Royale',
      price: 1499,
      quantity: 1,
      lineTotal: 1499,
    },
    {
      productId: 'aromalux-002',
      name: 'Velvet Rose',
      price: 999,
      quantity: 1,
      lineTotal: 999,
    },
  ],
  pricing: {
    subtotal: 2498,
    deliveryCharge: 0,
    totalAmount: 2498,
  },
};

export default function OrderSuccess() {
  const { lastOrder } = useCart();
  const order = lastOrder || fallbackDemoOrder;
  const { customerAddress, items, pricing, orderId } = order;

  return (
    <div className="order-success-page">
      <section className="page-banner">
        <div className="container">
          <span className="section-kicker section-kicker--light">
            Order Confirmation
          </span>
          <h1 className="page-banner__title">Order Placed Successfully</h1>
          <p className="page-banner__subtitle">
            Thank you for choosing AromaLux. Your fragrance order summary is
            displayed below.
          </p>
        </div>
      </section>

      <section className="order-success-content">
        <div className="container">
          <div className="order-success-banner">
            <div className="order-success-banner__icon" aria-hidden="true">
              <CheckCircle2 size={32} />
            </div>
            <div>
              <h2 className="order-success-banner__title">
                Order #{orderId} Confirmed
              </h2>
              <p className="order-success-banner__text">
                Thank you, {customerAddress.fullName}. This is a frontend demo
                confirmation preview—no real payment was charged.
              </p>
            </div>
          </div>

          <div className="order-success-grid">
            <div className="order-success-card">
              <div className="order-success-card__header">
                <Package size={18} aria-hidden="true" />
                <h3>Order Summary</h3>
              </div>

              <ul className="order-success-items">
                {items.map((item) => (
                  <li key={item.productId} className="order-success-item">
                    <div>
                      <span className="order-success-item__name">
                        {item.name}
                      </span>
                      <span className="order-success-item__meta tabular-price">
                        Qty: {item.quantity} × {formatINR(item.price)}
                      </span>
                    </div>
                    <span className="order-success-item__price tabular-price">
                      {formatINR(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="order-success-pricing">
                <div className="order-success-pricing__row">
                  <span>Subtotal</span>
                  <span className="tabular-price">
                    {formatINR(pricing.subtotal)}
                  </span>
                </div>
                <div className="order-success-pricing__row">
                  <span>Delivery Charge</span>
                  <span className="tabular-price">
                    {pricing.deliveryCharge === 0
                      ? 'Free'
                      : formatINR(pricing.deliveryCharge)}
                  </span>
                </div>
                <div className="order-success-pricing__total">
                  <span>Total Amount</span>
                  <span className="tabular-price">
                    {formatINR(pricing.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="order-success-card">
              <div className="order-success-card__header">
                <MapPin size={18} aria-hidden="true" />
                <h3>Customer Delivery Address</h3>
              </div>

              <dl className="order-address-details">
                <div className="order-address-row">
                  <dt>Recipient</dt>
                  <dd>{customerAddress.fullName}</dd>
                </div>
                <div className="order-address-row">
                  <dt>Mobile</dt>
                  <dd className="tabular-price">
                    {customerAddress.mobileNumber}
                  </dd>
                </div>
                <div className="order-address-row">
                  <dt>Email</dt>
                  <dd>{customerAddress.email}</dd>
                </div>
                <div className="order-address-row">
                  <dt>Address</dt>
                  <dd>
                    {customerAddress.houseNumber}, {customerAddress.streetArea}
                    <br />
                    Landmark: {customerAddress.landmark}
                    <br />
                    {customerAddress.city}, {customerAddress.state} —{' '}
                    <span className="tabular-price">
                      {customerAddress.pinCode}
                    </span>
                  </dd>
                </div>
                {customerAddress.deliveryInstructions && (
                  <div className="order-address-row">
                    <dt>Instructions</dt>
                    <dd>{customerAddress.deliveryInstructions}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          <div className="order-success-actions">
            <Link to="/shop" className="btn btn-gold">
              Continue Shopping
            </Link>
            <Link to="/" className="btn btn-outline">
              Return to Home
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
