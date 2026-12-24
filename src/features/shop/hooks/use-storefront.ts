"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useToast, type ToastVariant } from "../../../hooks/use-toast";
import { MAX_QUANTITY, shippingFor, type CartItem, type Customer, type OrderReceipt, type Product } from "../domain/shop";
import { fetchProducts, OrderConflictError, submitOrder } from "../services/shop-service";
import { CART_KEY, COMPLETED_CART_KEY, PENDING_ORDER_KEY, parseCart, sameCart } from "../utils/cart";

type CartConflict = { raw: string | null; items: CartItem[] | null };
const emptyCustomer: Customer = { name: "", email: "", address: "", city: "", postalCode: "" };

export function useStorefront() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [cart, setCart] = useState<CartItem[]>([]);
  const { toast, showToast, dismissToast } = useToast();
  const setNotice = useCallback((message: string, variant: ToastVariant = "warning") => {
    if (message) showToast(message, variant, variant === "warning" ? null : undefined);
    else dismissToast();
  }, [showToast, dismissToast]);
  const [cartConflict, setCartConflictState] = useState<CartConflict | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [checkout, setCheckoutState] = useState(false);
  const [customer, setCustomer] = useState<Customer>(emptyCustomer);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [orderConflict, setOrderConflict] = useState(false);
  const [retryWarning, setRetryWarning] = useState("");
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [receiptWarning, setReceiptWarning] = useState("");

  const cartRef = useRef<CartItem[]>([]);
  const conflictRef = useRef<CartConflict | null>(null);
  const lastStoredRef = useRef<string | null | undefined>(undefined);
  const dirtyRef = useRef(false);
  const checkoutRef = useRef(false);
  const submittingRef = useRef(false);
  const pendingKeyRef = useRef<string | null>(null);
  const pendingLoadedRef = useRef(false);

  const applyCart = useCallback((next: CartItem[]) => {
    cartRef.current = next;
    setCart(next);
  }, []);

  const setConflict = useCallback((conflict: CartConflict | null) => {
    conflictRef.current = conflict;
    setCartConflictState(conflict);
  }, []);

  function setCheckout(value: boolean) {
    checkoutRef.current = value;
    setCheckoutState(value);
  }

  const considerExternalCart = useCallback((raw: string | null, oldRaw: string | null | undefined, catalog: Product[], allowSync: boolean) => {
    let other: CartItem[] | null;
    try { other = parseCart(raw, catalog); }
    catch { other = null; }
    if (other && sameCart(other, cartRef.current)) {
      lastStoredRef.current = raw;
      dirtyRef.current = false;
      setConflict(null);
      return;
    }
    if (other && allowSync && oldRaw === lastStoredRef.current && !dirtyRef.current &&
      !checkoutRef.current && !submittingRef.current && !conflictRef.current) {
      applyCart(other);
      lastStoredRef.current = raw;
      return;
    }
    setConflict({ raw, items: other });
  }, [applyCart, setConflict]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const loaded = await fetchProducts(controller.signal);
        if (controller.signal.aborted) return;
        setProducts(loaded);
        try {
          const raw = localStorage.getItem(CART_KEY);
          const saved = parseCart(raw, loaded);
          lastStoredRef.current = raw;
          let completed: string | null = null;
          try { completed = sessionStorage.getItem(COMPLETED_CART_KEY); }
          catch { setNotice("Could not check whether a previous confirmed bag was cleared. Please check your bag before ordering."); }
          if (completed && saved.length > 0 && sameCart(parseCart(completed, loaded), saved)) {
            applyCart([]);
            dirtyRef.current = true;
            try {
              localStorage.removeItem(CART_KEY);
              lastStoredRef.current = null;
              dirtyRef.current = false;
              sessionStorage.removeItem(COMPLETED_CART_KEY);
              setNotice("Your previously confirmed bag was cleared.", "success");
            } catch {
              setNotice("Your confirmed bag was not restored, but may reappear if browser storage remains blocked.");
            }
          } else {
            applyCart(saved);
          }
        } catch {
          setNotice("Your saved bag could not be restored. You can start a new bag.");
        }
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : "The shop is unavailable. Please try again.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt, applyCart, setNotice]);

  useEffect(() => {
    if (loading || loadError) return;
    function onStorage(event: StorageEvent) {
      if (event.key !== CART_KEY && event.key !== null) return;
      try {
        if (event.storageArea && event.storageArea !== localStorage) return;
        const raw = localStorage.getItem(CART_KEY);
        considerExternalCart(raw, event.oldValue, products, raw === event.newValue || event.key === null);
      } catch {
        setNotice("Could not check changes to your bag from another tab.");
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [products, loading, loadError, considerExternalCart, setNotice]);

  function checkSavedCart(): boolean {
    if (conflictRef.current) return false;
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw !== lastStoredRef.current) {
        considerExternalCart(raw, undefined, products, false);
        return !conflictRef.current;
      }
      return true;
    } catch {
      return false;
    }
  }

  function clearCompletedMarker() {
    try { sessionStorage.removeItem(COMPLETED_CART_KEY); }
    catch { setNotice("Your saved bag may not be restored correctly because session storage is blocked."); }
  }

  function updateCart(next: CartItem[], message = "") {
    if (conflictRef.current) {
      setNotice("Resolve the other tab's bag before changing this bag.");
      return;
    }
    const canCheck = checkSavedCart();
    if (conflictRef.current) return;
    applyCart(next);
    setCheckoutError("");
    if (!canCheck) {
      dirtyRef.current = true;
      setNotice("Your bag is available for this visit, but could not be saved or checked against another tab.");
      return;
    }
    try {
      const raw = JSON.stringify(next);
      localStorage.setItem(CART_KEY, raw);
      lastStoredRef.current = raw;
      dirtyRef.current = false;
      setNotice(message, "success");
      clearCompletedMarker();
    } catch {
      dirtyRef.current = true;
      setNotice("Your bag is available for this visit, but could not be saved on this device.");
    }
  }

  function addToCart(product: Product) {
    const current = cartRef.current;
    const existing = current.find((item) => item.productId === product.id);
    if (existing && existing.quantity >= MAX_QUANTITY) { setNotice(`You can add up to ${MAX_QUANTITY} of each item.`); return; }
    updateCart(existing ? current.map((item) => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item) :
      [...current, { productId: product.id, quantity: 1 }], `${product.name} added to your bag.`);
  }

  function decreaseFromCart(productId: string) {
    updateCart(cartRef.current.map((item) => item.productId === productId ? { ...item, quantity: item.quantity - 1 } : item));
  }

  function removeFromCart(productId: string) {
    updateCart(cartRef.current.filter((item) => item.productId !== productId));
  }

  function resolveCartConflict(useOther: boolean) {
    const conflict = conflictRef.current;
    if (!conflict) return;
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw !== conflict.raw) {
        considerExternalCart(raw, undefined, products, false);
        setNotice("The other tab changed its bag again. Review the latest bag before choosing.");
        return;
      }
      if (useOther) {
        if (!conflict.items) return;
        applyCart(conflict.items);
        lastStoredRef.current = raw;
      } else {
        const current = JSON.stringify(cartRef.current);
        localStorage.setItem(CART_KEY, current);
        lastStoredRef.current = current;
      }
      dirtyRef.current = false;
      setConflict(null);
      setNotice(useOther ? "Using the bag saved by the other tab." : "Keeping this tab's bag.", "info");
      if (!useOther) clearCompletedMarker();
    } catch {
      setNotice("Could not resolve the bag conflict because browser storage is unavailable.");
    }
  }

  function clearOrderedCart(ordered: CartItem[]) {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (conflictRef.current || raw !== lastStoredRef.current) {
        if (!conflictRef.current) considerExternalCart(raw, undefined, products, false);
        if (conflictRef.current) {
          applyCart([]);
          return;
        }
      }
      try {
        localStorage.setItem(CART_KEY, "[]");
        lastStoredRef.current = "[]";
      } catch {
        localStorage.removeItem(CART_KEY);
        lastStoredRef.current = null;
      }
      dirtyRef.current = false;
      clearCompletedMarker();
      applyCart([]);
    } catch {
      applyCart([]);
      dirtyRef.current = true;
      try { sessionStorage.setItem(COMPLETED_CART_KEY, JSON.stringify(ordered)); }
      catch { /* The warning below covers unavailable session storage. */ }
      setReceiptWarning("Your order is confirmed, but the saved bag could not be cleared and may reappear after a restart. Do not submit it again.");
    }
  }

  function getPendingKey(): string {
    if (!pendingLoadedRef.current) {
      let stored: string | null = null;
      try {
        stored = sessionStorage.getItem(PENDING_ORDER_KEY);
      } catch {
        setRetryWarning("Retry protection may be lost if this tab is reloaded because session storage is unavailable.");
      }
      if (stored && !/^[a-zA-Z0-9_-]{1,128}$/.test(stored)) throw new Error("Invalid saved checkout state. Clear this tab's site data before ordering.");
      pendingKeyRef.current = stored;
      pendingLoadedRef.current = true;
    }
    if (!pendingKeyRef.current) {
      if (!globalThis.crypto?.randomUUID) throw new Error("This browser cannot create a safe checkout identifier.");
      pendingKeyRef.current = globalThis.crypto.randomUUID();
      try { sessionStorage.setItem(PENDING_ORDER_KEY, pendingKeyRef.current); }
      catch { setRetryWarning("Retry protection may be lost if this tab is reloaded because session storage is unavailable."); }
    }
    return pendingKeyRef.current;
  }

  function startNewOrder() {
    if (!window.confirm("The previous order may already be confirmed. Start a new order anyway?")) return;
    pendingKeyRef.current = null;
    pendingLoadedRef.current = true;
    try { sessionStorage.removeItem(PENDING_ORDER_KEY); }
    catch { setRetryWarning("Retry protection may be lost if this tab is reloaded because session storage is unavailable."); }
    setOrderConflict(false);
    setCheckoutError("");
  }

  const cartProducts = cart.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return product ? [{ ...item, product }] : [];
  });
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartProducts.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = shippingFor(subtotal);
  const visible = products.filter((product) => (category === "All" || product.category === category) &&
    `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => sort === "price-low" ? a.price - b.price : sort === "price-high" ? b.price - a.price : 0);

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || conflictRef.current) return;
    if (!checkSavedCart()) {
      if (conflictRef.current) return;
      setRetryWarning("Could not check this bag against another tab because browser storage is unavailable.");
    }
    submittingRef.current = true;
    setSubmitting(true);
    setCheckoutError("");
    setOrderConflict(false);
    try {
      const key = getPendingKey();
      const ordered = cartRef.current;
      const order = await submitOrder(customer, ordered, key);
      setReceipt(order);
      clearOrderedCart(ordered);
      setCheckout(false);
      setCustomer(emptyCustomer);
      pendingKeyRef.current = null;
      try { sessionStorage.removeItem(PENDING_ORDER_KEY); }
      catch {
        setReceiptWarning((previous) => [previous, "Your order is confirmed, but checkout retry state could not be cleared. Check your order before ordering again."].filter(Boolean).join(" "));
      }
    } catch (error) {
      setOrderConflict(error instanceof OrderConflictError);
      setCheckoutError(error instanceof Error ? error.message : "Could not reach the shop. Your bag has been kept.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  function openBag() { setBagOpen(true); setCheckout(false); setReceipt(null); setReceiptWarning(""); setCheckoutError(""); }
  function closeBag() { setBagOpen(false); setCheckout(false); }
  function showAllProducts() { setQuery(""); setCategory("All"); }
  function retry() { setLoading(true); setLoadError(""); setAttempt((value) => value + 1); }
  function updateCustomer(field: keyof Customer, value: string) { setCustomer((previous) => ({ ...previous, [field]: value })); }

  return {
    products, loading, loadError, query, setQuery, category, setCategory, sort, setSort,
    cart, toast, dismissToast, cartConflict, resolveCartConflict, bagOpen, selected, setSelected,
    checkout, setCheckout, customer, updateCustomer, submitting, checkoutError, orderConflict, startNewOrder,
    retryWarning, receipt, receiptWarning, cartProducts, itemCount, subtotal, shipping, visible,
    addToCart, decreaseFromCart, removeFromCart, placeOrder, openBag, closeBag, showAllProducts, retry,
  };
}
