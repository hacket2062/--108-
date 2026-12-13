/** Deterministic encounter rules. Learning mistakes never resolve a combat turn. */
export type ActionType = "attack" | "defend";
export type EnemyIntentType = "light_attack" | "heavy_attack" | "charge";
export interface EnemyIntent {
  type: EnemyIntentType;
  label: string;
  damage: number;
  advice: string;
}
export type BattleStatus = "playing" | "victory" | "defeat";
export const DEMO_STAGE_ID = "g4-s1-math-demo-01";
export const PLAYER_MAX_HP = 100;
export const ENEMY_MAX_HP = 90;
export const PLAYER_ATTACK_DAMAGE = 30;
export const PLAYER_DEFEND_SHIELD = 70;
export const MAX_BATTLE_TURNS = 8;
export interface BattleState {
  runId: string;
  stageId: string;
  turn: number;
  playerHp: number;
  playerMaxHp: number;
  playerShield: number;
  enemyHp: number;
  enemyMaxHp: number;
  enemyIntent: EnemyIntent;
  status: BattleStatus;
  endReason?: "hp" | "turn_limit";
  firstTryCorrect: number;
  totalQuestionsAnswered: number;
  totalHintsUsed: number;
  lastLog: string;
}
const PATTERN: EnemyIntent[] = [
  {
    type: "light_attack",
    label: "發條輕拍",
    damage: 15,
    advice: "這回合會受到 15 點傷害。觀察血量，再選擇行動。",
  },
  {
    type: "heavy_attack",
    label: "齒輪重擊",
    damage: 90,
    advice: "重擊會造成 90 點傷害。防護能擋下其中 70 點；護盾只在本回合有效。",
  },
  {
    type: "charge",
    label: "上緊發條",
    damage: 0,
    advice: "守衛這回合不攻擊，可以把握機會進攻。",
  },
  {
    type: "light_attack",
    label: "測驗突擊",
    damage: 20,
    advice: "這回合會受到 20 點傷害。擊敗守衛後就不會受到反擊。",
  },
];
export function getEnemyIntentForTurn(turn: number): EnemyIntent {
  if (!Number.isSafeInteger(turn) || turn < 1) throw new Error("Invalid turn");
  return { ...PATTERN[(turn - 1) % PATTERN.length] };
}
export function createInitialBattleState(
  stageId = DEMO_STAGE_ID,
  runId?: string,
): BattleState {
  if (stageId !== DEMO_STAGE_ID) throw new Error("Unknown stage");
  return {
    runId:
      runId ??
      globalThis.crypto?.randomUUID?.() ??
      "run-" + Date.now() + "-" + Math.random().toString(36).slice(2),
    stageId,
    turn: 1,
    playerHp: PLAYER_MAX_HP,
    playerMaxHp: PLAYER_MAX_HP,
    playerShield: 0,
    enemyHp: ENEMY_MAX_HP,
    enemyMaxHp: ENEMY_MAX_HP,
    enemyIntent: getEnemyIntentForTurn(1),
    status: "playing",
    firstTryCorrect: 0,
    totalQuestionsAnswered: 0,
    totalHintsUsed: 0,
    lastLog:
      "先觀察守衛的預告，再選擇行動。這是有圖格輔助的練習，答錯可以安心重試。",
  };
}
export function computeFirstTryRate(
  state: Pick<BattleState, "firstTryCorrect" | "totalQuestionsAnswered">,
): number {
  if (state.totalQuestionsAnswered <= 0) return 0;
  return Math.round(
    (100 * state.firstTryCorrect) / state.totalQuestionsAnswered,
  );
}
export function resolveTurn(
  state: BattleState,
  action: ActionType,
  wrongAttempts = 0,
  hintsRequested = 0,
): BattleState {
  if (state.status !== "playing") return state;
  if (
    ![wrongAttempts, hintsRequested].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= 999,
    )
  )
    throw new Error("Invalid practice counters");
  if (action !== "attack" && action !== "defend")
    throw new Error("Invalid action");
  const enemyHp = Math.max(
    0,
    state.enemyHp - (action === "attack" ? PLAYER_ATTACK_DAMAGE : 0),
  );
  const shield = action === "defend" ? PLAYER_DEFEND_SHIELD : 0;
  const damage =
    enemyHp === 0 ? 0 : Math.max(0, state.enemyIntent.damage - shield);
  const playerHp = Math.max(0, state.playerHp - damage);
  const status: BattleStatus =
    enemyHp === 0
      ? "victory"
      : playerHp === 0 || state.turn >= MAX_BATTLE_TURNS
        ? "defeat"
        : "playing";
  const turn = status === "playing" ? state.turn + 1 : state.turn;
  const stats = {
    firstTryCorrect:
      state.firstTryCorrect +
      (wrongAttempts === 0 && hintsRequested === 0 ? 1 : 0),
    totalQuestionsAnswered: state.totalQuestionsAnswered + 1,
    totalHintsUsed: state.totalHintsUsed + wrongAttempts + hintsRequested,
  };
  let lastLog =
    action === "attack"
      ? "星光進攻造成 30 點傷害。"
      : "展開本回合護盾，可擋下 70 點傷害。";
  lastLog +=
    enemyHp === 0
      ? "守衛停下來祝賀你，試煉完成！"
      : "守衛反擊造成 " + damage + " 點傷害。護盾在回合結束後消失。";
  if (status === "defeat" && playerHp > 0)
    lastLog += "已完成 8 回合練習，先回學園休息或重新安排策略。";
  return {
    ...state,
    ...stats,
    turn,
    playerHp,
    enemyHp,
    playerShield: 0,
    status,
    ...(status === "defeat"
      ? {
          endReason: playerHp === 0 ? ("hp" as const) : ("turn_limit" as const),
        }
      : {}),
    enemyIntent: getEnemyIntentForTurn(turn),
    lastLog,
  };
}
