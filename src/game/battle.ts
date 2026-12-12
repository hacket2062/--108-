/**
 * 戰鬥規則與狀態機（純函式，與 UI、題庫與存檔解耦）
 */

export type ActionType = 'attack' | 'defend';

export type EnemyIntentType = 'light_attack' | 'heavy_attack' | 'charge';

export interface EnemyIntent {
  type: EnemyIntentType;
  label: string;
  damage: number;
  advice: string;
}

export type BattleStatus = 'playing' | 'victory' | 'defeat';

export interface BattleState {
  stageId: string;
  turn: number;
  playerHp: number;
  playerMaxHp: number;
  playerShield: number;
  enemyHp: number;
  enemyMaxHp: number;
  enemyIntent: EnemyIntent;
  status: BattleStatus;
  firstTryCorrect: number;
  totalQuestionsAnswered: number;
  totalHintsUsed: number;
  lastLog: string;
}

export const PLAYER_MAX_HP = 100;
export const ENEMY_MAX_HP = 90;
export const PLAYER_ATTACK_DAMAGE = 30;
export const PLAYER_DEFEND_SHIELD = 25;

const ENEMY_INTENT_PATTERN: EnemyIntent[] = [
  {
    type: 'light_attack',
    label: '發條輕拍',
    damage: 15,
    advice: '即將造成 15 點傷害，可選擇進攻或先加護盾。',
  },
  {
    type: 'heavy_attack',
    label: '齒輪重擊',
    damage: 25,
    advice: '即將造成 25 點傷害，建議本回合選擇「防護」。',
  },
  {
    type: 'charge',
    label: '上緊發條',
    damage: 0,
    advice: '本回合不會攻擊，是「進攻」的好時機！',
  },
  {
    type: 'light_attack',
    label: '測驗突擊',
    damage: 20,
    advice: '即將造成 20 點傷害，留意自己的血量與護盾。',
  },
];

export function getEnemyIntentForTurn(turn: number): EnemyIntent {
  const safeTurn = Math.max(1, turn);
  return ENEMY_INTENT_PATTERN[(safeTurn - 1) % ENEMY_INTENT_PATTERN.length];
}

export function createInitialBattleState(stageId = 'g4-s1-math-demo-01'): BattleState {
  return {
    stageId,
    turn: 1,
    playerHp: PLAYER_MAX_HP,
    playerMaxHp: PLAYER_MAX_HP,
    playerShield: 0,
    enemyHp: ENEMY_MAX_HP,
    enemyMaxHp: ENEMY_MAX_HP,
    enemyIntent: getEnemyIntentForTurn(1),
    status: 'playing',
    firstTryCorrect: 0,
    totalQuestionsAnswered: 0,
    totalHintsUsed: 0,
    lastLog: '先看發條測驗偶的預告，選擇「進攻」或「防護」，再操作分數魔力條作答。',
  };
}

export function computeFirstTryRate(state: Pick<BattleState, 'firstTryCorrect' | 'totalQuestionsAnswered'>): number {
  if (state.totalQuestionsAnswered <= 0) return 0;
  return Math.round((state.firstTryCorrect / state.totalQuestionsAnswered) * 100);
}

/**
 * 玩家答對後結算本回合：
 * 1. 先執行玩家行動（進攻扣敵血，防護疊護盾）
 * 2. 若敵人 HP 歸零則直接勝利
 * 3. 否則敵人依預告行動，護盾優先吸收傷害
 *
 * 注意：答錯不會呼叫 resolveTurn，因此絕對不會因答錯直接扣血。
 */
export function resolveTurn(
  state: BattleState,
  action: ActionType,
  wrongAttemptsThisTurn: number,
  hintsRequestedThisTurn = 0
): BattleState {
  if (state.status !== 'playing') {
    return state;
  }

  let enemyHp = state.enemyHp;
  let playerHp = state.playerHp;
  let playerShield = state.playerShield;
  const logParts: string[] = [];

  if (action === 'attack') {
    enemyHp = Math.max(0, enemyHp - PLAYER_ATTACK_DAMAGE);
    logParts.push(`你施放星光進攻，造成 ${PLAYER_ATTACK_DAMAGE} 點傷害。`);
  } else {
    playerShield += PLAYER_DEFEND_SHIELD;
    logParts.push(`你展開學園護盾，獲得 ${PLAYER_DEFEND_SHIELD} 點防護。`);
  }

  const nextFirstTry =
    state.firstTryCorrect + (wrongAttemptsThisTurn === 0 ? 1 : 0);
  const nextAnswered = state.totalQuestionsAnswered + 1;
  const nextHints =
    state.totalHintsUsed + wrongAttemptsThisTurn + hintsRequestedThisTurn;

  if (enemyHp <= 0) {
    return {
      ...state,
      enemyHp: 0,
      playerShield,
      status: 'victory',
      firstTryCorrect: nextFirstTry,
      totalQuestionsAnswered: nextAnswered,
      totalHintsUsed: nextHints,
      lastLog: `${logParts.join(' ')} 發條測驗偶停下來拍手祝賀，試煉成功！`,
    };
  }

  const incoming = state.enemyIntent.damage;
  if (incoming > 0) {
    const blocked = Math.min(playerShield, incoming);
    const actualDamage = incoming - blocked;
    playerShield -= blocked;
    playerHp = Math.max(0, playerHp - actualDamage);

    if (blocked > 0 && actualDamage === 0) {
      logParts.push(`護盾完全擋下「${state.enemyIntent.label}」！`);
    } else if (blocked > 0) {
      logParts.push(
        `護盾擋下 ${blocked} 點，仍受到 ${actualDamage} 點傷害。`
      );
    } else {
      logParts.push(
        `守衛施展「${state.enemyIntent.label}」，造成 ${actualDamage} 點傷害。`
      );
    }
  } else {
    logParts.push(`守衛正在${state.enemyIntent.label}，本回合沒有攻擊。`);
  }

  const nextStatus: BattleStatus = playerHp <= 0 ? 'defeat' : 'playing';
  const nextTurn = nextStatus === 'playing' ? state.turn + 1 : state.turn;

  return {
    ...state,
    turn: nextTurn,
    playerHp,
    playerShield,
    enemyHp,
    enemyIntent:
      nextStatus === 'playing'
        ? getEnemyIntentForTurn(nextTurn)
        : state.enemyIntent,
    status: nextStatus,
    firstTryCorrect: nextFirstTry,
    totalQuestionsAnswered: nextAnswered,
    totalHintsUsed: nextHints,
    lastLog: logParts.join(' '),
  };
}
