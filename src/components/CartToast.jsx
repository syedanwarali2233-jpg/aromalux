import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import './CartToast.css';

export default function CartToast() {
  const { toastMessage, dismissToast } = useCart();

  if (!toastMessage) return null;

  return (
    <div className="cart-toast" role="status" aria-live="polite">
      <div className="cart-toast__icon" aria-hidden="true">
        <Check size={16} />
      </div>
      <p className="cart-toast__text">{toastMessage}</p>
      <Link to="/cart" className="cart-toast__link" onClick={dismissToast}>
        View Bag
      </Link>
      <button
        type="button"
        className="cart-toast__close"
        aria-label="Dismiss notification"
        onClick={dismissToast}
      >
        <X size={16} />
      </button>
    </div>
  );
}
