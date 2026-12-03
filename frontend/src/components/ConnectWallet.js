import React from "react";
import { NetworkErrorMessage } from "./NetworkErrorMessage";
import { WalletScreen } from "./WalletScreen";

export function ConnectWallet({ connectWallet, networkError, dismiss }) {
  return (
    <WalletScreen>
      <p>Conecte sua carteira Ethereum para criar grupos, registrar despesas e acertar os saldos.</p>
      {networkError && (
        <NetworkErrorMessage message={networkError} dismiss={dismiss} />
      )}
      <button className="btn btn-primary" type="button" onClick={connectWallet}>
        Conectar carteira <span aria-hidden="true">→</span>
      </button>
    </WalletScreen>
  );
}
