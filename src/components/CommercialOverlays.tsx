"use client";

import ContactModal from "@/components/ContactModal";
import QuoteCartDrawer from "@/components/QuoteCartDrawer";
import type { CommercialOverlayProps } from "@/hooks/useCommercialShell";

export default function CommercialOverlays({
  cart,
  cartOpen,
  checkoutError,
  contactOpen,
  isCheckingOut,
  onCheckout,
  onCloseCart,
  onCloseContact,
  onRemoveFromCart,
  total
}: CommercialOverlayProps) {
  return (
    <>
      <QuoteCartDrawer
        cart={cart}
        error={checkoutError}
        isCheckingOut={isCheckingOut}
        onCheckout={onCheckout}
        onClose={onCloseCart}
        onRemove={onRemoveFromCart}
        open={cartOpen}
        total={total}
      />

      <ContactModal onClose={onCloseContact} open={contactOpen} />
    </>
  );
}
