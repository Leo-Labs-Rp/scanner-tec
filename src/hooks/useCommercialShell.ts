"use client";

import { useEffect, useState } from "react";
import { useCheckoutFlow } from "@/hooks/useCheckoutFlow";
import { useQuoteCart } from "@/hooks/useQuoteCart";
import { openQuoteCartEventName } from "@/lib/events";
import type { CartItem, Product } from "@/types/product";

export type CommercialOverlayProps = {
  cart: CartItem[];
  cartOpen: boolean;
  checkoutError: string;
  contactOpen: boolean;
  isCheckingOut: boolean;
  onCheckout: () => void;
  onCloseCart: () => void;
  onCloseContact: () => void;
  onRemoveFromCart: (productId: string) => void;
  total: number;
};

export function useCommercialShell(initialSearch = "") {
  const [search, setSearch] = useState(initialSearch);
  const [contactOpen, setContactOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMobileGroup, setOpenMobileGroup] = useState("");
  const { addToCart, cart, removeFromCart, total, totalItems } = useQuoteCart();
  const { checkout, checkoutError, isCheckingOut, resetCheckoutError } = useCheckoutFlow(
    cart.map((item) => ({ id: item.id, quantity: item.quantity }))
  );

  useEffect(() => {
    const openQuoteCart = () => setCartOpen(true);
    window.addEventListener(openQuoteCartEventName, openQuoteCart);
    return () => window.removeEventListener(openQuoteCartEventName, openQuoteCart);
  }, []);

  function submitSearch() {
    const trimmedSearch = search.trim();
    window.location.href = trimmedSearch ? `/buscar?q=${encodeURIComponent(trimmedSearch)}` : "/buscar";
  }

  function toggleMobileGroup(group: string) {
    setOpenMobileGroup((current) => (current === group ? "" : group));
  }

  function handlePrimaryAction(product: Product) {
    resetCheckoutError();
    addToCart(product);
    setCartOpen(true);
  }

  const headerProps = {
    cartItems: totalItems,
    mobileMenuOpen,
    onContactClick: () => setContactOpen(true),
    onOpenCart: () => setCartOpen(true),
    onSearchChange: setSearch,
    onSearchSubmit: submitSearch,
    onToggleMobileGroup: toggleMobileGroup,
    onToggleMobileMenu: () => setMobileMenuOpen((current) => !current),
    openMobileGroup,
    searchValue: search
  };

  const overlayProps: CommercialOverlayProps = {
    cart,
    cartOpen,
    checkoutError,
    contactOpen,
    isCheckingOut,
    onCheckout: checkout,
    onCloseCart: () => setCartOpen(false),
    onCloseContact: () => setContactOpen(false),
    onRemoveFromCart: removeFromCart,
    total
  };

  return {
    handlePrimaryAction,
    headerProps,
    openContact: () => setContactOpen(true),
    overlayProps,
    search,
    setSearch,
    totalItems
  };
}
