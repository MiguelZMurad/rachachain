# RachaChain
 
**Divisão de despesas em grupo na blockchain.**
Projeto final da disciplina INF17402 – Blockchains e Smart Contracts (UFES, 2026/2) — Miguel Murad e Daniel Sbrocco.
 
| | |
|---|---|
| 🌐 **dApp** | https://miguelzmurad.github.io/rachachain/ |
| 📜 **Contrato principal (Sepolia)** | [`GrupoFactory` em `0x4136F445098bA2AAc94658249Bc43AF4049f29b7`](https://sepolia.etherscan.io/address/0x4136F445098bA2AAc94658249Bc43AF4049f29b7) |
| 🧪 **Testes unitários** | `npx hardhat test test/RachaChain.js` — 35 testes (Hardhat + Mocha + Chai) |
| 🛠️ **Como desenvolver** | [DESENVOLVIMENTO.md](DESENVOLVIMENTO.md) |
 
---
 
## Sumário
 
- [RachaChain](#rachachain)
  - [Sumário](#sumário)
  - [1. O problema e a solução](#1-o-problema-e-a-solução)
  - [2. Como usar a dApp](#2-como-usar-a-dapp)
  - [3. Requisitos da disciplina](#3-requisitos-da-disciplina)
  - [4. Arquitetura](#4-arquitetura)
  - [5. Contratos](#5-contratos)
    - [5.1 `Grupo` (`contracts/Grupo.sol`)](#51-grupo-contractsgruposol)
    - [5.2 `GrupoFactory` (`contracts/GrupoFactory.sol`)](#52-grupofactory-contractsgrupofactorysol)
  - [6. Interface](#6-interface)
  - [7. Testes](#7-testes)
  - [8. Decisões de projeto](#8-decisões-de-projeto)
  - [9. Rodar localmente](#9-rodar-localmente)
---
 
## 1. O problema e a solução
 
Em viagens, repúblicas e festas, cada pessoa paga uma parte dos gastos e, no fim, ninguém sabe ao certo quem pagou o quê nem quem deve a quem. As anotações ficam espalhadas em conversas e planilhas, podem ser alteradas por qualquer um e geram esquecimentos e desconfiança.
 
O **RachaChain** registra as despesas em contratos inteligentes:
 
- cada grupo de despesas é um **contrato próprio** na blockchain;
- cada membro registra o que pagou e entre quem o valor deve ser dividido;
- o contrato calcula automaticamente o **saldo** de cada um: quanto tem a receber ou quanto deve;
- as dívidas são **quitadas em ETH pelo próprio contrato**, que repassa o valor ao credor e atualiza os saldos;
- todo o histórico fica **público e imutável**: ninguém consegue apagar ou alterar uma despesa registrada.
---
 
## 2. Como usar a dApp
 
1. Instale o [MetaMask](https://metamask.io) no navegador (de preferência o Chrome).
2. Selecione a rede **Sepolia** e tenha um pouco de **SepoliaETH** (ETH de teste, obtido em um *faucet*).
3. Abra **https://miguelzmurad.github.io/rachachain/** e clique em **Connect Wallet**.
Na dApp é possível:
 
| Ação | Quem pode | Onde |
|---|---|---|
| Ver os grupos de que participa e o seu saldo em cada um | qualquer conta | tela inicial |
| Criar um grupo, com os membros iniciais | qualquer conta | **+ Novo grupo** |
| Ver membros, saldos e histórico de um grupo | membros | clicar no grupo |
| Registrar uma despesa (você é quem pagou) | membros | tela do grupo |
| Quitar uma dívida, enviando ETH ao credor | membros que devem | tela do grupo |
| Adicionar um membro a um grupo existente | criador do grupo | tela do grupo |
 
A tela se atualiza sozinha quando qualquer membro do grupo registra uma despesa, quita uma dívida ou adiciona alguém, com um aviso 🔔 descrevendo o que aconteceu.
 
---
 
## 3. Requisitos da disciplina
 
| Requisito | Como foi atendido |
|---|---|
| **1. dApp com interface, acessível via HTTP** | Interface em React + ethers.js + MetaMask, publicada no GitHub Pages ([link](https://miguelzmurad.github.io/rachachain/)) |
| **1. Contratos na Sepolia** | `GrupoFactory` em [`0x4136F445...29b7`](https://sepolia.etherscan.io/address/0x4136F445098bA2AAc94658249Bc43AF4049f29b7); cada `Grupo` é criado por ela |
| **1. Código no GitHub** | Este repositório |
| **2. Modifiers** | 5 modifiers: `somenteFactory`, `somenteMembro`, `valorPositivo(valor)` no `Grupo`; `grupoExiste(grupo)`, `somenteCriadorDoGrupo(grupo)` na `GrupoFactory` ([seção 5](#5-contratos)) |
| **3. Eventos emitidos e capturados pela interface** | 5 eventos (`GrupoCriado`, `MembroAdicionadoAoGrupo`, `MembroAdicionado`, `DespesaRegistrada`, `DividaQuitada`). A interface monta o **histórico** a partir deles (`queryFilter`) e **reage em tempo real** a eventos novos (`contrato.on`), recarregando saldos e mostrando um aviso ([seção 6](#6-interface)) |
| **4. Contract Factory que cria contratos** | `GrupoFactory.criarGrupo` faz o deploy de um novo `Grupo` com `new Grupo(...)` |
| **4. Factory interage com contrato criado** | Logo após criar o grupo, a Factory chama `grupo.adicionarMembros(...)`; em `adicionarMembro`, ela lê `grupo.criador()` e chama `grupo.adicionarMembros(...)` |
| **5. Testes unitários** | 35 testes com Hardhat + Mocha + Chai em `test/RachaChain.js` ([seção 7](#7-testes)) |
 
---
 
## 4. Arquitetura
 
```
                        ┌─────────────────────────────┐
  Usuário ──MetaMask──► │        GrupoFactory         │   contrato principal
     │                  │  criarGrupo()               │   (implantado uma vez)
     │                  │  adicionarMembro()          │
     │                  │  getGruposDoUsuario()       │
     │                  └──────┬───────────┬──────────┘
     │              new Grupo  │           │  adicionarMembros()
     │                         ▼           ▼  criador()
     │                  ┌──────────┐ ┌──────────┐ ┌──────────┐
     └──MetaMask──────► │  Grupo   │ │  Grupo   │ │  Grupo   │   um contrato
       registrarDespesa │ "Viagem" │ │  "Casa"  │ │ "Festa"  │   por grupo
       quitar (ETH)     └──────────┘ └──────────┘ └──────────┘
```
 
- A **`GrupoFactory`** é implantada uma única vez. Ela cria os grupos, guarda quais grupos pertencem a cada usuário e é a única que pode cadastrar membros nos grupos.
- Cada **`Grupo`** é um contrato independente, com seus próprios membros, saldos e despesas. Os usuários falam com ele diretamente para registrar despesas e quitar dívidas.
- A **interface** descobre os grupos do usuário pela Factory (`getGruposDoUsuario`) e conversa com cada grupo usando a ABI do `Grupo`: **uma ABI, vários contratos**.
---
 
## 5. Contratos
 
### 5.1 `Grupo` ([`contracts/Grupo.sol`](contracts/Grupo.sol))
 
**Estado**
 
| Variável | Descrição |
|---|---|
| `nome`, `criador`, `factory` | Nome do grupo, quem o criou e o contrato que o implantou |
| `membros`, `ehMembro`, `apelido` | Lista de membros, verificação rápida e apelido de cada um |
| `saldo` | `mapping(address => int256)` em wei: **> 0** tem a receber, **< 0** deve, **= 0** quite |
| `despesas` | Histórico resumido: descrição, pagador, valor, nº de participantes e data |
 
**Funções**
 
| Função | Modifiers | O que faz |
|---|---|---|
| `adicionarMembros(enderecos, apelidos)` | `somenteFactory` | Cadastra membros. Só a Factory pode chamar |
| `registrarDespesa(descricao, valor, participantes)` | `somenteMembro`, `valorPositivo` | `msg.sender` pagou `valor`, dividido igualmente entre os participantes |
| `quitar(credor)` *payable* | `somenteMembro`, `valorPositivo` | O devedor envia ETH; o contrato atualiza os saldos e repassa o valor ao credor |
| `getMembros()`, `totalDespesas()` | — | Leituras para a interface |
 
**Como uma despesa altera os saldos.** Se o pagador gasta `valor` dividido entre `n` participantes, cada um deve `parte = valor / n`:
- cada participante: `saldo -= parte`;
- pagador: `saldo += parte × n`.
Exemplo: Ana paga 0,03 ETH dividido entre Ana, Bruno e Carla (parte = 0,01). Ana fica com +0,03 − 0,01 = **+0,02**; Bruno e Carla com **−0,01**. Assim, a **soma de todos os saldos é sempre zero**. Se `valor` não for divisível por `n`, o resto (no máximo `n − 1` wei) não é cobrado de ninguém, e a soma continua exatamente zero.
 
**Quitação.** O devedor chama `quitar(credor)` enviando ETH. O valor precisa ser positivo e não pode ser maior que a dívida do pagador nem que o crédito do credor. Os saldos são atualizados **antes** de enviar o ETH (padrão *checks-effects-interactions*, contra reentrância), e o contrato nunca fica com ETH guardado.
 
**Eventos:** `MembroAdicionado(membro, apelido)`, `DespesaRegistrada(id, pagador, valor, descricao, participantes)`, `DividaQuitada(devedor, credor, valor)`.
 
### 5.2 `GrupoFactory` ([`contracts/GrupoFactory.sol`](contracts/GrupoFactory.sol))
 
| Função | Modifiers | O que faz |
|---|---|---|
| `criarGrupo(nome, apelidoCriador, membros, apelidos)` | — | Cria um novo `Grupo` (`new Grupo(...)`), registra-o e **chama `grupo.adicionarMembros(...)`** para cadastrar os membros iniciais |
| `adicionarMembro(grupo, novo, apelido)` | `grupoExiste`, `somenteCriadorDoGrupo` | Confere no próprio contrato do grupo quem é o criador e **chama `grupo.adicionarMembros(...)`** |
| `getGruposDoUsuario(usuario)`, `getGrupos()`, `totalGrupos()` | — | Leituras para a interface |
 
- `grupoExiste(grupo)` impede que a Factory seja usada com contratos que ela não criou;
- `somenteCriadorDoGrupo(grupo)` lê `Grupo(grupo).criador()`, uma chamada de leitura entre contratos.
**Eventos:** `GrupoCriado(grupo, criador, nome)`, `MembroAdicionadoAoGrupo(grupo, membro)`.
 
---
 
## 6. Interface
 
React + ethers.js v5 + MetaMask, a partir do [hardhat-boilerplate](https://github.com/NomicFoundation/hardhat-boilerplate).
 
| Componente | Responsabilidade |
|---|---|
| `Dapp.js` | Conexão com o MetaMask, escolha da Factory pela rede, leitura dos contratos, envio de transações e **escuta de eventos** |
| `MeusGrupos.js` | Lista dos grupos do usuário, com o saldo em cada um |
| `CriarGrupo.js` | Formulário de novo grupo (nome, apelido e membros) |
| `DetalheGrupo.js` | Tela do grupo: membros, saldos e histórico |
| `RegistrarDespesa.js` | Formulário de despesa, com seleção de participantes e prévia da divisão |
| `QuitarDivida.js` | Pagamento de dívida em ETH (só para quem deve) |
| `AdicionarMembro.js` | Inclusão de membro pela Factory (só para o criador) |
 
**Duas redes.** O endereço da Factory fica em `frontend/src/contracts/contract-address.json`, indexado pelo *chain ID* (`11155111` para Sepolia, `31337` para a rede local). A dApp pergunta ao MetaMask a rede atual e usa o endereço correspondente. Antes de usar, ela confere com `getCode` se existe mesmo um contrato naquele endereço.
 
**Eventos na interface (requisito 3)** — usados de duas formas:
 
1. **Histórico (passado):** a lista de participantes de cada despesa não fica no armazenamento do contrato (seria caro em gás), só no evento. A tela do grupo monta o histórico com
```js
grupo.queryFilter(grupo.filters.DespesaRegistrada(), 0, "latest")
grupo.queryFilter(grupo.filters.DividaQuitada(), 0, "latest")
```
   e usa o *timestamp* do bloco de cada evento como data.
 
2. **Tempo real (futuro):** a dApp assina os eventos da Factory (`GrupoCriado`, `MembroAdicionadoAoGrupo`) e de cada grupo do usuário (`DespesaRegistrada`, `DividaQuitada`) com `contrato.on(...)`. Quando um evento novo chega, ela **recarrega** a lista e a tela do grupo e mostra um **aviso** como *"0x7099...79c8 registrou "Pizza" (0.02 ETH) em "Viagem""*. Eventos de um mesmo instante geram uma única atualização, e os listeners são removidos ao trocar de conta.
**Validações no navegador.** Os formulários conferem endereços, valores e participantes antes de abrir o MetaMask, para o usuário não pagar gás por uma transação que vai falhar. A proteção real continua nos `require`s dos contratos, e a mensagem do `require` é exibida quando uma transação é rejeitada.
 
---
 
## 7. Testes
 
```bash
npx hardhat test test/RachaChain.js
```
 
São **35 testes** em [`test/RachaChain.js`](test/RachaChain.js), organizados com *fixtures* em camadas (`deployFactoryFixture` → `grupoFixture` → `dividaFixture`) e `loadFixture`, que restaura o estado da blockchain antes de cada teste.
 
| Bloco | O que é verificado | Testes |
|---|---|---|
| **GrupoFactory – criarGrupo** | criação e registro do contrato; evento `GrupoCriado`; o grupo conhece criador e factory; **a Factory cadastra os membros iniciais** (interação entre contratos); lista por usuário; nome vazio, listas desiguais, membro repetido e endereço zero são rejeitados | 9 |
| **GrupoFactory – adicionarMembro** | o criador adiciona pela Factory (eventos dos dois contratos); não-criador e grupo inexistente são rejeitados; **ninguém chama `adicionarMembros` direto no Grupo** | 4 |
| **Grupo – registrarDespesa** | divisão com e sem o pagador participando; histórico e evento; **soma dos saldos sempre zero**; valores não divisíveis; cada `require` | 10 |
| **Grupo – quitar** | **o ETH sai do devedor e chega ao credor** (`changeEtherBalances`); evento; quitação parcial; o contrato não retém ETH; cada `require` | 12 |
 
---
 
## 8. Decisões de projeto
 
- **Um contrato por grupo (Factory).** Isola os dados e as regras de cada grupo; um erro ou abuso em um grupo não afeta os outros.
- **Toda adição de membro passa pela Factory.** Assim a Factory mantém sempre atualizada a lista de grupos de cada usuário (usada na tela inicial). O `Grupo` só aceita membros vindos dela (`somenteFactory`).
- **Saldos com sinal (`int256`) em wei.** Um único número por membro resume quanto ele tem a receber ou deve, e a invariante "soma zero" é fácil de verificar nos testes.
- **Participantes só no evento.** Guardar arrays dentro de structs em storage é caro; o evento `DespesaRegistrada` leva a lista, e a interface a lê com `queryFilter`.
- **Quitação pelo contrato, sem custódia.** O ETH é repassado ao credor na mesma transação, com *checks-effects-interactions*. O contrato nunca acumula saldo.
- **`calldata` nos parâmetros externos** e **modifier com parâmetro** (`valorPositivo(valor)`) reaproveitado para o valor da despesa e para o `msg.value` da quitação.
- **Hardhat 2.12.5 (do boilerplate) e Solidity 0.8.17.** Versões compatíveis entre si, sem o opcode `PUSH0` do Solidity ≥ 0.8.20. As chaves para o deploy na Sepolia ficam em `.env` (via `dotenv`), fora do Git.
---
 
## 9. Rodar localmente
 
Resumo (o passo a passo completo, com MetaMask e problemas comuns, está em [DESENVOLVIMENTO.md](DESENVOLVIMENTO.md)):
 
```bash
git clone https://github.com/MiguelZMurad/rachachain.git
cd rachachain
npm install
cd frontend && npm install && cd ..
 
npx hardhat test test/RachaChain.js                        # testes
 
npx hardhat node                                           # terminal 1: blockchain local
npx hardhat run scripts/deploy.js --network localhost      # terminal 2: deploy da Factory
cd frontend && npm run start                               # terminal 3: dApp em localhost:3000
```
 
No MetaMask, use a rede local `http://127.0.0.1:8545/` (chain ID `31337`) e importe contas de teste do Hardhat.
 