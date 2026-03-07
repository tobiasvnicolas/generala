import type { Die, DieValue, CategoryId, ScoreCard } from './types';

/** Devuelve los valores de los dados como array de números. */
function vals(dice: Die[]): number[] {
  return dice.map((d) => d.value);
}

/** Cuenta cuántas veces aparece un valor. */
function count(dice: Die[], v: number): number {
  return dice.filter((d) => d.value === v).length;
}

/** Calcula el puntaje de una categoría dada para los dados actuales.
 *  @param isServida  true si fue logrado en el 1er tiro del turno */
export function calculateScore(
  dice: Die[],
  category: CategoryId,
  isServida: boolean,
  humanScores?: ScoreCard
): number {
  const values = vals(dice).sort((a, b) => a - b);
  const counts = [1, 2, 3, 4, 5, 6].map((v) => count(dice, v));
  const maxCount = Math.max(...counts);

  switch (category) {
    case 'ones':   return count(dice, 1) * 1;
    case 'twos':   return count(dice, 2) * 2;
    case 'threes': return count(dice, 3) * 3;
    case 'fours':  return count(dice, 4) * 4;
    case 'fives':  return count(dice, 5) * 5;
    case 'sixes':  return count(dice, 6) * 6;

    case 'straight': {
      const unique = [...new Set(values)];
      const isStraight =
        (JSON.stringify(unique) === JSON.stringify([1, 2, 3, 4, 5]) ||
         JSON.stringify(unique) === JSON.stringify([2, 3, 4, 5, 6]));
      if (!isStraight) return 0;
      return isServida ? 25 : 20;
    }

    case 'full': {
      const hasFull = counts.includes(3) && counts.includes(2);
      if (!hasFull) return 0;
      return isServida ? 35 : 30;
    }

    case 'poker': {
      if (maxCount < 4) return 0;
      return isServida ? 45 : 40;
    }

    case 'generala': {
      if (maxCount < 5) return 0;
      return 50;
    }

    case 'double_generala': {
      if (maxCount < 5) return 0;
      // Solo disponible si Generala ya fue anotada
      if (humanScores) {
        const generalaEntry = humanScores['generala'];
        if (!generalaEntry?.scored || (generalaEntry.value ?? 0) === 0) return 0;
      }
      return 100;
    }

    default:
      return 0;
  }
}

/** Verifica si la combinación es válida para la categoría (ignora el puntaje). */
export function isValidForCategory(dice: Die[], category: CategoryId): boolean {
  const counts = [1, 2, 3, 4, 5, 6].map((v) => count(dice, v));
  const maxCount = Math.max(...counts);
  const values = vals(dice).sort((a, b) => a - b);

  switch (category) {
    case 'ones':   return count(dice, 1) > 0;
    case 'twos':   return count(dice, 2) > 0;
    case 'threes': return count(dice, 3) > 0;
    case 'fours':  return count(dice, 4) > 0;
    case 'fives':  return count(dice, 5) > 0;
    case 'sixes':  return count(dice, 6) > 0;

    case 'straight': {
      const unique = [...new Set(values)];
      return (
        JSON.stringify(unique) === JSON.stringify([1, 2, 3, 4, 5]) ||
        JSON.stringify(unique) === JSON.stringify([2, 3, 4, 5, 6])
      );
    }
    case 'full':         return counts.includes(3) && counts.includes(2);
    case 'poker':        return maxCount >= 4;
    case 'generala':     return maxCount === 5;
    case 'double_generala': return maxCount === 5;
    default:             return false;
  }
}

/** Devuelve categorías no anotadas con su puntaje potencial. */
export function getScoringOptions(
  dice: Die[],
  isServida: boolean,
  scores: ScoreCard
): { category: CategoryId; score: number; valid: boolean }[] {
  return (Object.keys(scores) as CategoryId[])
    .filter((cat) => !scores[cat].scored)
    .map((cat) => ({
      category: cat,
      score: calculateScore(dice, cat, isServida, scores),
      valid: isValidForCategory(dice, cat),
    }));
}

/** Calcula el total de puntos de un ScoreCard. */
export function calcTotal(scores: ScoreCard): number {
  return (Object.values(scores) as { scored: boolean; value: number | null }[])
    .reduce((sum, e) => sum + (e.value ?? 0), 0);
}
