
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import {
  DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_CHARGE,
  formatINR,
} from '../data/products';
import './Checkout.css';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID;

const initialFormState = {
  fullName: '',
  mobileNumber: '',
  email: '',
  houseNumber: '',
  streetArea: '',
  landmark: '',
  city: '',
  state: '',
  pinCode: '',
  deliveryInstructions: '',
};

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true), {
        once: true,
      });
      existingScript.addEventListener('error', () => resolve(false), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

export default function Checkout() {
  const navigate = useNavigate();

  const {
    cartItems,
    buyNowItem,
    clearBuyNow,
    clearCart,
    saveLastOrder,
  } = useCart();

  const isBuyNowFlow = Boolean(buyNowItem);
  const checkoutItems = isBuyNowFlow ? [buyNowItem] : cartItems;

  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(null);

  const subtotal = checkoutItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const deliveryCharge =
    subtotal === 0 || subtotal >= DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_CHARGE;

  const finalPayableAmount = subtotal + deliveryCharge;

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }

    setApiError('');
  }

  function validateForm() {
    const nextErrors = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    const cleanedPhone = formData.mobileNumber.replace(/\s+/g, '');

    if (!/^\d{10}$/.test(cleanedPhone)) {
      nextErrors.mobileNumber =
        'Please enter a valid 10-digit mobile number.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.houseNumber.trim()) {
      nextErrors.houseNumber = 'Please enter your house or flat number.';
    }

    if (!formData.streetArea.trim()) {
      nextErrors.streetArea = 'Please enter your street or area.';
    }

    if (!formData.landmark.trim()) {
      nextErrors.landmark = 'Please enter a nearby landmark.';
    }

    if (!formData.city.trim()) {
      nextErrors.city = 'Please enter your city.';
    }

    if (!formData.state.trim()) {
      nextErrors.state = 'Please enter your state.';
    }

    if (!/^\d{6}$/.test(formData.pinCode.trim())) {
      nextErrors.pinCode = 'Please enter a valid 6-digit PIN code.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handlePaymentSuccess(paymentResponse, orderNumber) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/payment/verify-payment`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(paymentResponse),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Payment verification failed.'
        );
      }

      const verifiedOrder = result.order;

      if (!verifiedOrder || verifiedOrder.paymentStatus !== 'Paid') {
        throw new Error(
          'Payment verification is incomplete. Please contact support.'
        );
      }

      const orderSummary = {
        orderId: verifiedOrder.orderNumber || orderNumber,
        paymentStatus: 'Paid',
        paymentId: verifiedOrder.razorpayPaymentId,
        createdAt: verifiedOrder.createdAt,
        customerAddress: {
          fullName: verifiedOrder.customer.fullName,
          mobileNumber: verifiedOrder.customer.mobile,
          email: verifiedOrder.customer.email,
          houseNumber: verifiedOrder.address.house,
          streetArea: verifiedOrder.address.street,
          landmark: verifiedOrder.address.landmark,
          city: verifiedOrder.address.city,
          state: verifiedOrder.address.state,
          pinCode: verifiedOrder.address.pin,
          deliveryInstructions: verifiedOrder.address.instructions,
        },
        items: verifiedOrder.items.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          lineTotal: item.price * item.quantity,
        })),
        pricing: {
          subtotal: verifiedOrder.subtotal,
          deliveryCharge: verifiedOrder.deliveryCharge,
          totalAmount: verifiedOrder.totalAmount,
        },
      };

      saveLastOrder(orderSummary);

      if (isBuyNowFlow) {
        clearBuyNow();
      } else {
        clearCart();
      }

      setPaymentSuccess(orderSummary);
      navigate('/order-success');
    } catch (error) {
      console.error('Payment verification error:', error);
      setApiError(
        `${error.message} If money was deducted, please contact AromaLux support with your payment reference.`
      );
      setIsSubmitting(false);
    }
  }

  async function handlePlaceOrder(event) {
    event.preventDefault();

    if (!validateForm()) return;

    if (checkoutItems.length === 0) {
      setApiError('Your shopping bag is empty.');
      return;
    }

    if (!RAZORPAY_KEY_ID) {
      setApiError(
        'Razorpay Key ID is missing. Please configure VITE_RAZORPAY_KEY_ID in your frontend .env file.'
      );
      return;
    }

    setIsSubmitting(true);
    setApiError('');

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error(
          'Unable to load Razorpay. Please check your internet connection.'
        );
      }

      const backendPayload = {
        customer: {
          fullName: formData.fullName.trim(),
          mobile: formData.mobileNumber.replace(/\s+/g, ''),
          email: formData.email.trim(),
        },
        address: {
          house: formData.houseNumber.trim(),
          street: formData.streetArea.trim(),
          landmark: formData.landmark.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          pin: formData.pinCode.trim(),
          instructions: formData.deliveryInstructions.trim(),
        },
        items: checkoutItems.map((item) => ({
          productId: String(item.id),
          quantity: Number(item.quantity),
          image: item.image || '',
        })),
      };

      const response = await fetch(
        `${API_BASE_URL}/api/payment/create-order`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(backendPayload),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to create payment order.'
        );
      }

      const razorpayOptions = {
        key: result.key || RAZORPAY_KEY_ID,
        amount: result.amount,
        currency: result.currency || 'INR',
        name: 'AromaLux',
        description: 'Secure perfume order payment',
        order_id: result.razorpayOrderId,
        prefill: {
          name: formData.fullName.trim(),
          email: formData.email.trim(),
          contact: formData.mobileNumber.replace(/\s+/g, ''),
        },
        theme: {
          color: '#b89555',
        },
        handler: async (paymentResponse) => {
          await handlePaymentSuccess(
            paymentResponse,
            result.orderNumber
          );
        },
        modal: {
          ondismiss: () => {
            setIsSubmitting(false);
            setApiError(
              'Payment window closed. Your order is not confirmed yet.'
            );
          },
        },
      };

      const razorpay = new window.Razorpay(razorpayOptions);

      razorpay.on('payment.failed', (response) => {
        console.error('Razorpay payment failed:', response.error);
        setApiError(
          response.error?.description ||
            'Payment failed. Please try again.'
        );
        setIsSubmitting(false);
      });

      razorpay.open();
    } catch (error) {
      console.error('Checkout error:', error);
      setApiError(
        error.message || 'Unable to start payment. Please try again.'
      );
      setIsSubmitting(false);
    }
  }

  if (paymentSuccess) {
    return (
      <div className="checkout-page">
        <section className="page-banner">
          <div className="container">
            <span className="section-kicker section-kicker--light">
              Payment Verified
            </span>
            <h1 className="page-banner__title">
              Order Placed Successfully
            </h1>
          </div>
        </section>

        <section className="checkout-content">
          <div className="container">
            <div className="checkout-demo-card" role="status">
              <div className="checkout-demo-card__icon" aria-hidden="true">
                <CheckCircle2 size={36} />
              </div>
              <h2 className="checkout-demo-card__title">
                Order {paymentSuccess.orderId} Confirmed
              </h2>
              <p className="checkout-demo-card__text">
                Your payment has been verified successfully.
              </p>
              <Link to="/order-success" className="btn btn-gold">
                View Order Summary
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="checkout-page">
        <section className="page-banner">
          <div className="container">
            <span className="section-kicker section-kicker--light">
              Checkout
            </span>
            <h1 className="page-banner__title">
              Delivery &amp; Order Review
            </h1>
          </div>
        </section>

        <section className="checkout-content">
          <div className="container">
            <div className="checkout-empty">
              <h2>No items selected for checkout</h2>
              <p>
                Add a signature perfume to your shopping bag or select Buy Now
                on any fragrance before checking out.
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

  return (
    <div className="checkout-page">
      <section className="page-banner">
        <div className="container">
          <span className="section-kicker section-kicker--light">
            Step 2 of 2
          </span>
          <h1 className="page-banner__title">
            Checkout &amp; Delivery Address
          </h1>
          <p className="page-banner__subtitle">
            Complete your shipping details below to review your final order.
          </p>
        </div>
      </section>

      <section className="checkout-content">
        <div className="container">
          {isBuyNowFlow && cartItems.length > 0 && (
            <div className="checkout-mode-notice">
              <span>
                Checking out with express <strong>Buy Now</strong> item (
                {buyNowItem.name}).
              </span>
              <button
                type="button"
                className="checkout-mode-switch"
                onClick={clearBuyNow}
              >
                Use Shopping Cart ({cartItems.length} items) instead
              </button>
            </div>
          )}

          <div className="checkout-layout">
            <form
              className="checkout-form"
              onSubmit={handlePlaceOrder}
              noValidate
            >
              <h2 className="checkout-form__heading">
                Delivery Address
              </h2>

              <div className="checkout-form__grid">
                <div className="form-field form-field--full">
                  <label htmlFor="fullName" className="form-label">
                    Full Name <span className="form-required">*</span>
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Aarav Sharma"
                    className={`form-input ${
                      errors.fullName ? 'form-input--error' : ''
                    }`}
                    aria-invalid={Boolean(errors.fullName)}
                  />
                  {errors.fullName && (
                    <span className="form-error">{errors.fullName}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="mobileNumber" className="form-label">
                    Mobile Number <span className="form-required">*</span>
                  </label>
                  <input
                    id="mobileNumber"
                    name="mobileNumber"
                    type="tel"
                    maxLength={10}
                    value={formData.mobileNumber}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className={`form-input ${
                      errors.mobileNumber ? 'form-input--error' : ''
                    }`}
                    aria-invalid={Boolean(errors.mobileNumber)}
                  />
                  {errors.mobileNumber && (
                    <span className="form-error">{errors.mobileNumber}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="email" className="form-label">
                    Email Address <span className="form-required">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className={`form-input ${
                      errors.email ? 'form-input--error' : ''
                    }`}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && (
                    <span className="form-error">{errors.email}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="houseNumber" className="form-label">
                    House / Flat Number <span className="form-required">*</span>
                  </label>
                  <input
                    id="houseNumber"
                    name="houseNumber"
                    type="text"
                    value={formData.houseNumber}
                    onChange={handleChange}
                    placeholder="e.g. Flat 402, Amber Heights"
                    className={`form-input ${
                      errors.houseNumber ? 'form-input--error' : ''
                    }`}
                    aria-invalid={Boolean(errors.houseNumber)}
                  />
                  {errors.houseNumber && (
                    <span className="form-error">{errors.houseNumber}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="streetArea" className="form-label">
                    Street / Area <span className="form-required">*</span>
                  </label>
                  <input
                    id="streetArea"
                    name="streetArea"
                    type="text"
                    value={formData.streetArea}
                    onChange={handleChange}
                    placeholder="e.g. Linking Road, Bandra West"
                    className={`form-input ${
                      errors.streetArea ? 'form-input--error' : ''
                    }`}
                    aria-invalid={Boolean(errors.streetArea)}
                  />
                  {errors.streetArea && (
                    <span className="form-error">{errors.streetArea}</span>
                  )}
                </div>

                <div className="form-field form-field--full">
                  <label htmlFor="landmark" className="form-label">
                    Landmark <span className="form-required">*</span>
                  </label>
                  <input
                    id="landmark"
                    name="landmark"
                    type="text"
                    value={formData.landmark}
                    onChange={handleChange}
                    placeholder="e.g. Near National College"
                    className={`form-input ${
                      errors.landmark ? 'form-input--error' : ''
                    }`}
                    aria-invalid={Boolean(errors.landmark)}
                  />
                  {errors.landmark && (
                    <span className="form-error">{errors.landmark}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="city" className="form-label">
                    City <span className="form-required">*</span>
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Mumbai"
                    className={`form-input ${
                      errors.city ? 'form-input--error' : ''
                    }`}
                    aria-invalid={Boolean(errors.city)}
                  />
                  {errors.city && (
                    <span className="form-error">{errors.city}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="state" className="form-label">
                    State <span className="form-required">*</span>
                  </label>
                  <input
                    id="state"
                    name="state"
                    type="text"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="e.g. Maharashtra"
                    className={`form-input ${
                      errors.state ? 'form-input--error' : ''
                    }`}
                    aria-invalid={Boolean(errors.state)}
                  />
                  {errors.state && (
                    <span className="form-error">{errors.state}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="pinCode" className="form-label">
                    PIN Code <span className="form-required">*</span>
                  </label>
                  <input
                    id="pinCode"
                    name="pinCode"
                    type="text"
                    maxLength={6}
                    value={formData.pinCode}
                    onChange={handleChange}
                    placeholder="6-digit PIN code"
                    className={`form-input ${
                      errors.pinCode ? 'form-input--error' : ''
                    }`}
                    aria-invalid={Boolean(errors.pinCode)}
                  />
                  {errors.pinCode && (
                    <span className="form-error">{errors.pinCode}</span>
                  )}
                </div>

                <div className="form-field form-field--full">
                  <label htmlFor="deliveryInstructions" className="form-label">
                    Delivery Instructions (Optional)
                  </label>
                  <textarea
                    id="deliveryInstructions"
                    name="deliveryInstructions"
                    rows={3}
                    value={formData.deliveryInstructions}
                    onChange={handleChange}
                    placeholder="e.g. Call upon arrival or leave with building security"
                    className="form-textarea"
                  />
                </div>
              </div>

              {apiError && (
                <div className="form-error" role="alert">
                  {apiError}
                </div>
              )}

              <div className="checkout-form__footer">
                <button
                  type="submit"
                  className="btn btn-gold checkout-place-btn"
                  disabled={isSubmitting}
                >
                  <Lock size={16} aria-hidden="true" />
                  <span>
                    {isSubmitting
                      ? 'Processing Payment...'
                      : (
                        <>
                          Pay Securely —{' '}
                          <span className="tabular-price">
                            {formatINR(finalPayableAmount)}
                          </span>
                        </>
                      )}
                  </span>
                </button>

                <p className="checkout-demo-note">
                  Secure payment powered by Razorpay. Your order is confirmed
                  only after payment verification.
                </p>
              </div>
            </form>

            <aside className="checkout-summary" aria-label="Order Summary">
              <h2 className="checkout-summary__title">Order Summary</h2>

              <ul className="checkout-summary__items">
                {checkoutItems.map((item) => (
                  <li key={item.id} className="checkout-summary__item">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="checkout-summary__thumb"
                      referrerPolicy="no-referrer"
                    />

                    <div className="checkout-summary__item-info">
                      <span className="checkout-summary__item-name">
                        {item.name}
                      </span>
                      <span className="checkout-summary__item-meta tabular-price">
                        Qty: {item.quantity} × {formatINR(item.price)}
                      </span>
                    </div>

                    <span className="checkout-summary__item-total tabular-price">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="checkout-summary__totals">
                <div className="checkout-summary__row">
                  <span>Subtotal</span>
                  <span className="tabular-price">{formatINR(subtotal)}</span>
                </div>

                <div className="checkout-summary__row">
                  <span>Delivery Charge</span>
                  <span className="tabular-price">
                    {deliveryCharge === 0 ? 'Free' : formatINR(deliveryCharge)}
                  </span>
                </div>

                <div className="checkout-summary__final">
                  <span>Final Payable Amount</span>
                  <span className="tabular-price">
                    {formatINR(finalPayableAmount)}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
