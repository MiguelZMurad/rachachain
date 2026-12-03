import React from "react";
import { WalletScreen } from "./WalletScreen";

export function NoWalletDetected() {
  return (
    <WalletScreen>
      <p>Nenhuma carteira Ethereum foi detectada neste navegador. Instale uma carteira para acessar seus grupos.</p>
      <div className="page-actions">
        <a
          className="btn btn-primary"
          href="http://metamask.io"
          target="_blank"
          rel="noopener noreferrer"
        >
          MetaMask <span aria-hidden="true">↗</span>
        </a>
        <a
          className="btn btn-outline-secondary"
          href="https://www.coinbase.com/wallet"
          target="_blank"
          rel="noopener noreferrer"
        >
          Coinbase Wallet <span aria-hidden="true">↗</span>
        </a>
      </div>
    </WalletScreen>
  );
}
