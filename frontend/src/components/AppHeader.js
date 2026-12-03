import React from "react";

export function AppHeader({ children }) {
  return (
    <header className="app-header">
      <div className="app-container app-header-inner">
        <div className="app-brand">
          <span className="brand-mark" aria-hidden="true" />
          RachaChain
        </div>
        {children}
      </div>
    </header>
  );
}
