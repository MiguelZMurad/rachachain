import React from "react";

export function Loading() {
  return (
    <div className="loading-overlay">
      <div className="loading-panel" role="status">
        <span className="spinner-border spinner-border-sm" aria-hidden="true" />
        Carregando…
      </div>
    </div>
  );
}
