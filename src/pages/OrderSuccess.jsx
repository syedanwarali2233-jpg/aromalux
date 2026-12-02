
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, Package, CreditCard } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../data/products';
import './OrderSuccess.css';

export default function OrderSuccess() {
  const { lastOrder } = useCart();

  if (!lastOrder || lastOrder.paymentStatus !== 'Paid') {
    return (
      <div className="order-success-page">
        <section className="page-banner">
          <div className="container">
            <span className="section-kicker section-kicker--light">
              Order Status
            </span>
            <h1 className="page-banner__title">No Confirmed Order</h1>
          </div>
        </section>

        <section className="order-success-content">
          <div className="container">
            <div className="order-success-card">
              <h2>Order not found</h2>
              <p>
                A confirmed order will appear here after successful payment
                verification.
              </p>
              <Link to="/shop" className="btn btn-gold">
                Browse Perfumes
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const {
    customerAddress,
    items,
    pricing,
    orderId,
    paymentId,
  } = lastOrder;

  return (
    <div className="order-success-page">
      <section className="page-banner">
        <div className="container">
          <span className="section-kicker section-kicker--light">
            Order Confirmation
          </span>
          <h1 className="page-banner__title">Order Placed Successfully</h1>
          <p className="page-banner__subtitle">
            Thank you for choosing AromaLux. Your payment has been verified.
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
                Thank you, {customerAddress.fullName}. Your payment was
                successfully verified and your order has been placed.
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
                {items.map((item, index) => (
                  <li
                    key={`${item.productId}-${index}`}
                    className="order-success-item"
                  >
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
                  <span>Total Paid</span>
                  <span className="tabular-price">
                    {formatINR(pricing.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="order-success-card__header">
                <CreditCard size={18} aria-hidden="true" />
                <h3>Payment Details</h3>
              </div>

              <dl className="order-address-details">
                <div className="order-address-row">
                  <dt>Payment Status</dt>
                  <dd>Paid</dd>
                </div>
                {paymentId && (
                  <div className="order-address-row">
                    <dt>Payment ID</dt>
                    <dd className="tabular-price">{paymentId}</dd>
                  </div>
                )}
              </dl>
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
                    {customerAddress.houseNumber},{' '}
                    {customerAddress.streetArea}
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
