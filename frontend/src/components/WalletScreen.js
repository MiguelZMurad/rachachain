import React from "react";
import { AppHeader } from "./AppHeader";

export function WalletScreen({ children }) {
  return (
    <>
      <AppHeader />
      <main className="app-container wallet-screen">
        <div className="wallet-panel">
          <div className="wallet-copy">
            <h1>Divida despesas em grupo.</h1>
            {children}
          </div>
          <div className="wallet-art" aria-hidden="true">
            <div className="receipt receipt-back" />
            <div className="receipt receipt-front">
              <span className="brand-mark" />
              <span className="receipt-rule" />
              <span className="receipt-rule" />
              <span className="receipt-rule" />
              <span className="receipt-total" />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
