import React from "react";

export function WaitingForTransactionMessage({ txHash }) {
  return (
    <div className="alert alert-info" role="alert">
      Aguardando a confirmação da transação <strong>{txHash}</strong>.
    </div>
  );
}
