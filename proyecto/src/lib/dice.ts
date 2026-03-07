import type { Die, DieValue } from './types';

export function rollDie(): DieValue {
  return (Math.floor(Math.random() * 6) + 1) as DieValue;
}

/** Lanza los dados que no están trabados. */
export function rollDice(dice: Die[]): Die[] {
  return dice.map((d) =>
    d.locked ? d : { value: rollDie(), locked: false }
  );
}

/** Crea 5 dados nuevos sin valor (todos con valor 1 y desbloqueados). */
export function createInitialDice(): Die[] {
  return Array.from({ length: 5 }, () => ({ value: 1 as DieValue, locked: false }));
}

/** Desbloquea todos los dados (inicio de turno). */
export function unlockAllDice(dice: Die[]): Die[] {
  return dice.map((d) => ({ ...d, locked: false }));
}

/** Conta cuántos dados están trabados. */
export function countLocked(dice: Die[]): number {
  return dice.filter((d) => d.locked).length;
}
