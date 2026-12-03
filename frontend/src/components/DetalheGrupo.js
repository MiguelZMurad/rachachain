import React from "react";
import { ethers } from "ethers";
import { abreviar, formatarSaldo } from "./utils";
import { RegistrarDespesa } from "./RegistrarDespesa";
import { QuitarDivida } from "./QuitarDivida";
import { AdicionarMembro } from "./AdicionarMembro";

// Tela de um grupo: membros com saldos e histórico (montado pelos eventos).
// Props:
//   grupo: { endereco, nome, criador, membros, historico, totalGasto }
//     membros:   [{ endereco, apelido, saldo }]
//     historico: [{ tipo: "despesa" | "quitacao", ... , data }]
//   meuEndereco: conta conectada
//   voltar(): volta para a lista de grupos
//   atualizar(): recarrega os dados do grupo
//   registrarDespesa(descricao, valorWei, participantes[]): função do Dapp
//   quitar(credor, valorWei): função do Dapp
//   adicionarMembro(endereco, apelido): função do Dapp (via Factory)
export function DetalheGrupo({
  grupo, meuEndereco, voltar, atualizar, registrarDespesa, quitar, adicionarMembro,
}) {
  const eu = meuEndereco.toLowerCase();
  const euMembro = grupo.membros.find((m) => m.endereco.toLowerCase() === eu);
  const souMembro = euMembro !== undefined;

  // Quitação: só aparece para quem deve (saldo negativo)
  const devo = souMembro && euMembro.saldo.lt(0);
  const credores = grupo.membros.filter((m) => m.saldo.gt(0));

  // Adicionar membro: só o criador do grupo
  const souCriador = grupo.criador.toLowerCase() === eu;

  // Endereço -> "Apelido" (ou "Apelido (você)")
  const nomeDe = (endereco) => {
    const m = grupo.membros.find(
      (x) => x.endereco.toLowerCase() === endereco.toLowerCase()
    );
    const nome = m ? m.apelido : abreviar(endereco);
    return endereco.toLowerCase() === eu ? `${nome} (você)` : nome;
  };

  return (
    <div>
      <div className="detail-nav">
        <button className="btn btn-sm btn-outline-secondary" onClick={voltar}>
          ← Meus grupos
        </button>
        <button className="btn btn-sm btn-outline-secondary" onClick={atualizar}>
          Atualizar
        </button>
      </div>

      <div className="detail-hero">
        <div>
          <h1>{grupo.nome}</h1>
          <p>Criado por {nomeDe(grupo.criador)}</p>
          <p className="detail-contract">Contrato <code>{grupo.endereco}</code></p>
        </div>
        <div className="detail-total">
          <span>Total gasto no grupo</span>
          <strong>{ethers.utils.formatEther(grupo.totalGasto)} ETH</strong>
        </div>
      </div>

      {/* ---------- Membros e saldos ---------- */}
      <section className="card section-card" aria-labelledby="membros-titulo">
        <h2 id="membros-titulo" className="section-title">Membros e saldos</h2>
        <div className="table-responsive">
          <table className="table members-table">
            <thead>
              <tr>
                <th>Membro</th>
                <th>Endereço</th>
                <th>Saldo</th>
              </tr>
            </thead>
            <tbody>
              {grupo.membros.map((m) => {
                const s = formatarSaldo(m.saldo);
                const souEu = m.endereco.toLowerCase() === eu;
                return (
                  <tr key={m.endereco} className={souEu ? "table-primary" : ""}>
                    <td>{nomeDe(m.endereco)}</td>
                    <td>
                      <small className="text-muted">{abreviar(m.endereco)}</small>
                    </td>
                    <td className={s.classe}>{s.texto}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Registrar despesa (só membros) ---------- */}
      {souMembro && (
        <RegistrarDespesa
          key={`${grupo.endereco}-${grupo.membros.length}`}
          membros={grupo.membros}
          meuEndereco={meuEndereco}
          registrar={registrarDespesa}
        />
      )}

      {/* ---------- Quitar dívida (só quem deve) ---------- */}
      {devo && (
        <QuitarDivida
          key={`${grupo.endereco}-${euMembro.saldo.toString()}`}
          minhaDivida={euMembro.saldo.abs()}
          credores={credores}
          quitar={quitar}
        />
      )}

      {/* ---------- Adicionar membro (só o criador) ---------- */}
      {souCriador && (
        <AdicionarMembro membros={grupo.membros} adicionar={adicionarMembro} />
      )}

      {/* ---------- Histórico ---------- */}
      <section className="card section-card mt-4" aria-labelledby="historico-titulo">
        <h2 id="historico-titulo" className="section-title">Histórico</h2>
        {grupo.historico.length === 0 ? (
          <p className="history-empty">Nenhuma movimentação ainda.</p>
        ) : (
          <ul className="list-group list-group-flush">
            {grupo.historico.map((h) => (
              <li className="list-group-item" key={h.chave}>
                <small className="text-muted history-date">
                  {h.data.toLocaleString("pt-BR")}
                </small>

                {h.tipo === "despesa" ? (
                  <>
                    <span className="badge badge-warning mr-2">Despesa</span>
                    <b>{h.descricao}</b> — {nomeDe(h.pagador)} pagou{" "}
                    <b>{ethers.utils.formatEther(h.valor)} ETH</b>
                    <br />
                    <small className="text-muted">
                      Dividido entre: {h.participantes.map(nomeDe).join(", ")}
                    </small>
                  </>
                ) : (
                  <>
                    <span className="badge badge-success mr-2">Quitação</span>
                    {nomeDe(h.devedor)} pagou{" "}
                    <b>{ethers.utils.formatEther(h.valor)} ETH</b> para{" "}
                    {nomeDe(h.credor)}
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
