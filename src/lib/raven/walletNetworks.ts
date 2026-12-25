/**
 * The Raven · Dude, Where's My Wallet?: the tokens people will meet, and the
 * networks they live on.
 *
 * bobdub, 26 December 2026: "use all the correct names for tokens we will
 * encounter in the ecosystem - you can check in the wallet too for the different
 * networks - but indicate that they are practice ones by using an image".
 *
 * Rules it keeps:
 * - `name` is the real spelling. `shown` has a picture in place of a letter, and is
 *   the only way a practice amount is ever written.
 * - No prices, and no token is recommended.
 *
 * Read on 26 December 2026: Swarm Space's wallet and donate page (release 0.311,
 * 4fdd469), the design book's bounty boards, and each token's page on MintMe.
 */

export const NETWORKS = [
  { id: "swarm", name: "Swarm Space" },
  { id: "mintme", name: "MintMe", fee: { token: "mintme", amount: 1 } },
  { id: "ethereum", name: "Ethereum", fee: { token: "eth", amount: 0.002 } },
  { id: "bitcoin", name: "Bitcoin" },
] as const satisfies ReadonlyArray<{ id: string; name: string; fee?: { token: string; amount: number } }>
export type NetworkId = (typeof NETWORKS)[number]["id"]

export const TOKENS = [
  { id: "swarm", name: "SWARM", shown: "SW🐝RM", on: ["swarm"], about: "Swarm Space’s own. People earn it by taking part together." },
  { id: "credits", name: "Credits", shown: "Cr🎮dits", on: ["swarm"], about: "Swarm Space’s game credits." },
  { id: "mintme", name: "MINTME", shown: "M🌿NTME", on: ["mintme"], about: "MintMe’s own coin. It pays the fees there." },
  { id: "dwmw", name: "DWMW", shown: "DW👛W", on: ["mintme"], about: "The show’s token." },
  { id: "bobdubbloon", name: "bobdubbloon", shown: "bobdubbl🪙on", on: ["mintme"], about: "For the work behind the scenes." },
  { id: "ottoken", name: "Ottoken", shown: "Ott🎙️ken", on: ["mintme"], about: "For voice acting and podcasts." },
  { id: "satorid", name: "SatoriD", shown: "Sat🌼riD", on: ["mintme"], about: "Dan’s token." },
  { id: "embers", name: "Embers", shown: "Emb🔥rs", on: ["mintme"], about: "For stories and fan art." },
  { id: "quantum", name: "Quantum Gathering", shown: "Quantum G🌌thering", on: ["mintme"], about: "Supports Swarm Space." },
  { id: "mtcg", name: "MTCG", shown: "MT🃏G", on: ["mintme", "ethereum"], about: "Supports the people who build the community. It’s on two networks." },
  { id: "eth", name: "ETH", shown: "E🔷H", on: ["ethereum"], about: "Ethereum’s own coin. It pays the fees there." },
  { id: "usdc", name: "USDC", shown: "US💵C", on: ["ethereum"], about: "Meant to stay close to one US dollar." },
  { id: "btc", name: "BTC", shown: "B🍕C", on: ["bitcoin"], about: "Bitcoin’s own coin." },
] as const satisfies ReadonlyArray<{ id: string; name: string; shown: string; on: readonly NetworkId[]; about: string }>
export type TokenId = (typeof TOKENS)[number]["id"]

export const tokenOf = (id: TokenId) => TOKENS.find((t) => t.id === id)!
export const networkOf = (id: NetworkId) => NETWORKS.find((n) => n.id === id)!
export const tokensOn = (id: NetworkId) => TOKENS.filter((t) => (t.on as readonly NetworkId[]).includes(id))

// ── Which network? Three things to deliver, from a box of samples ──────

export type Box = Readonly<Record<NetworkId, Partial<Record<TokenId, number>>>>
export const BOX: Box = {
  swarm: { swarm: 20, credits: 50 },
  mintme: { mintme: 3, bobdubbloon: 25, ottoken: 23, mtcg: 10 },
  ethereum: { eth: 0, mtcg: 10 },
  bitcoin: { btc: 0 },
}
/** What Bob finds, so the fee can be paid. */
export const LENT = 0.01

export interface Delivery {
  who: string
  token: TokenId
  amount: number
  on: NetworkId
}
export const DELIVERIES: readonly Delivery[] = [
  { who: "Mike", token: "swarm", amount: 5, on: "swarm" },
  { who: "Captain Otto", token: "bobdubbloon", amount: 10, on: "mintme" },
  { who: "Dan", token: "mtcg", amount: 2, on: "ethereum" },
]

/** wrong: not what they asked for. strayed: right name, wrong network. nofee: nothing to pay the network with. */
export type Outcome = "wrong" | "strayed" | "nofee" | "sent"

const less = (from: number | undefined, n: number) => Math.round(((from ?? 0) - n) * 1000) / 1000

/** Only a delivery that arrives changes the box. */
export function deliver(box: Box, job: Delivery, on: NetworkId, token: TokenId): { was: Outcome; box: Box } {
  if (token !== job.token) return { was: "wrong", box }
  if (on !== job.on) return { was: "strayed", box }
  const net = networkOf(on)
  const held = { ...box[on], [token]: less(box[on][token], job.amount) }
  if ("fee" in net) held[net.fee.token] = less(held[net.fee.token], net.fee.amount)
  if (Object.values(held).some((n) => n < 0)) return { was: "nofee", box }
  return { was: "sent", box: { ...box, [on]: held } }
}
export const lend = (box: Box): Box => ({ ...box, ethereum: { ...box.ethereum, eth: LENT } })
