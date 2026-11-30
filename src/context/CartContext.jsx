import { createContext, useContext, useEffect, useState } from 'react';
import {
  DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_CHARGE,
} from '../data/products';

const CART_STORAGE_KEY = 'aromalux_cart_items';
const BUY_NOW_STORAGE_KEY = 'aromalux_buy_now_item';
const LAST_ORDER_STORAGE_KEY = 'aromalux_last_order';

const CartContext = createContext(null);

function readStorage(key, fallbackValue) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() =>
    readStorage(CART_STORAGE_KEY, [])
  );
  const [buyNowItem, setBuyNowItemState] = useState(() =>
    readStorage(BUY_NOW_STORAGE_KEY, null)
  );
  const [lastOrder, setLastOrderState] = useState(() =>
    readStorage(LAST_ORDER_STORAGE_KEY, null)
  );
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      if (buyNowItem) {
        localStorage.setItem(BUY_NOW_STORAGE_KEY, JSON.stringify(buyNowItem));
      } else {
        localStorage.removeItem(BUY_NOW_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [buyNowItem]);

  useEffect(() => {
    try {
      if (lastOrder) {
        localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(lastOrder));
      }
    } catch {
      // Ignore storage errors
    }
  }, [lastOrder]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => {
      setToastMessage('');
    }, 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  function showToast(message) {
    setToastMessage(message);
  }

  function addToCart(product, quantity = 1) {
    const qtyToAdd = Math.max(1, Number(quantity) || 1);
    setCartItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === product.id);
      if (existingIndex !== -1) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + qtyToAdd }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          category: product.category,
          volume: product.volume,
          image: product.image,
          quantity: qtyToAdd,
        },
      ];
    });
    showToast(`${product.name} added to your shopping bag.`);
  }

  function updateQuantity(productId, newQuantity) {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  }

  function removeFromCart(productId) {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  }

  function clearCart() {
    setCartItems([]);
  }

  function startBuyNow(product, quantity = 1) {
    const qty = Math.max(1, Number(quantity) || 1);
    setBuyNowItemState({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      category: product.category,
      volume: product.volume,
      image: product.image,
      quantity: qty,
    });
  }

  function clearBuyNow() {
    setBuyNowItemState(null);
  }

  function saveLastOrder(orderData) {
    setLastOrderState(orderData);
  }

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const deliveryCharge =
    cartSubtotal === 0 || cartSubtotal >= DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_CHARGE;
  const cartTotal = cartSubtotal + deliveryCharge;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartSubtotal,
        deliveryCharge,
        cartTotal,
        buyNowItem,
        lastOrder,
        toastMessage,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        startBuyNow,
        clearBuyNow,
        saveLastOrder,
        dismissToast: () => setToastMessage(''),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
