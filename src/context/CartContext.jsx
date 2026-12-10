import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { isSupabaseConfigured } from "../lib/supabase.js";
import {
  addCartItem,
  listCartItems,
  setCartItemQuantity,
} from "../services/cartService.js";
import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    if (!isSupabaseConfigured) {
      setLoading(false);
      return () => {
        isMounted = false;
      };
    }

    if (!user) {
      setItems([]);
      setLoading(false);
      return () => {
        isMounted = false;
      };
    }

    setItems([]);
    setLoading(true);
    listCartItems()
      .then((cartItems) => {
        if (isMounted) {
          setItems(cartItems);
          setError("");
        }
      })
      .catch((cartError) => {
        if (isMounted) {
          setError(cartError.message);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user]);

  async function refreshCart() {
    if (!isSupabaseConfigured || !user) return;

    setLoading(true);
    setError("");
    try {
      setItems(await listCartItems());
    } catch (cartError) {
      setError(cartError.message);
      throw cartError;
    } finally {
      setLoading(false);
    }
  }

  async function refreshAfterCartChange() {
    try {
      await refreshCart();
    } catch (refreshError) {
      setError(
        `Cart was updated, but its latest contents could not be loaded: ${refreshError.message}`,
      );
    }
  }

  async function addItem(product, quantity = 1) {
    setError("");

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Choose a quantity of at least one.");
    }

    if (isSupabaseConfigured) {
      if (!user) {
        throw new Error("Sign in before adding items to your cart.");
      }

      await addCartItem(product.id, quantity);
      setItems((currentItems) => {
        const existingItem = currentItems.find(
          (item) => item.product.id === product.id,
        );

        if (existingItem) {
          return currentItems.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          );
        }

        return [...currentItems, { product, quantity }];
      });
      await refreshAfterCartChange();
      return;
    }

    const currentItem = items.find(
      (item) => item.product.id === product.id,
    );
    const newQuantity = (currentItem?.quantity ?? 0) + quantity;

    if (newQuantity > product.stock) {
      throw new Error("There is not enough sample stock for that quantity.");
    }

    setItems((currentItems) => {
      if (currentItem) {
        return currentItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: newQuantity }
            : item,
        );
      }

      return [...currentItems, { product, quantity }];
    });
  }

  async function changeQuantity(productId, quantity) {
    setError("");

    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new Error("Quantity cannot be negative.");
    }

    if (isSupabaseConfigured) {
      if (!user) {
        throw new Error("Sign in to manage your saved cart.");
      }

      await setCartItemQuantity(productId, quantity);
      setItems((currentItems) =>
        quantity === 0
          ? currentItems.filter((item) => item.product.id !== productId)
          : currentItems.map((item) =>
              item.product.id === productId
                ? { ...item, quantity }
                : item,
            ),
      );
      await refreshAfterCartChange();
      return;
    }

    const item = items.find((cartItem) => cartItem.product.id === productId);
    if (!item) return;

    if (quantity > item.product.stock) {
      throw new Error("There is not enough sample stock for that quantity.");
    }

    setItems((currentItems) =>
      quantity === 0
        ? currentItems.filter((cartItem) => cartItem.product.id !== productId)
        : currentItems.map((cartItem) =>
            cartItem.product.id === productId
              ? { ...cartItem, quantity }
              : cartItem,
          ),
    );
  }

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        loading,
        error,
        addItem,
        changeQuantity,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider.");
  }

  return context;
}
