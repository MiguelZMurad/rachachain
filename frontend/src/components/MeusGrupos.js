import React from "react";
import { abreviar, formatarSaldo } from "./utils";

// Lista os grupos de que o usuário participa.
export function MeusGrupos({ grupos, meuEndereco, abrir }) {
  if (grupos.length === 0) {
    return (
      <div className="empty-state">
        <span className="group-icon" aria-hidden="true">+</span>
        <h2>Você ainda não tem grupos</h2>
        <p>Crie um grupo para começar a dividir despesas.</p>
      </div>
    );
  }

  return (
    <ul className="group-grid">
      {grupos.map((g) => {
        const saldo = formatarSaldo(g.meuSaldo);
        const souCriador =
          g.criador.toLowerCase() === meuEndereco.toLowerCase();

        return (
          <li key={g.endereco}>
            <button
              type="button"
              className="group-card"
              onClick={() => abrir(g.endereco)}
            >
              <span className="group-card-top">
                <span className="group-icon" aria-hidden="true">
                  {g.nome.trim().slice(0, 1).toUpperCase()}
                </span>
                <span className="group-arrow" aria-hidden="true">↗</span>
              </span>
              <span className="group-name">{g.nome}</span>
              <span className="group-meta">
                {g.numMembros} {g.numMembros === 1 ? "membro" : "membros"}
                {souCriador && <span className="badge badge-info">Criado por você</span>}
              </span>
              <span className="group-card-bottom">
                <span>
                  <span className="group-label">Meu saldo</span>
                  <span className={saldo.classe}>{saldo.texto}</span>
                </span>
                <span>
                  <span className="group-label">Contrato</span>
                  <code>{abreviar(g.endereco)}</code>
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
