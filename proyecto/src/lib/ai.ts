import type { Die, DieValue, CategoryId, ScoreCard } from './types';
import { calculateScore, getScoringOptions } from './scoring';
import { rollDice } from './dice';

/** Prioridad de categorías: cuanto mayor, más importante conservarla. */
const CATEGORY_PRIORITY: Record<CategoryId, number> = {
  double_generala: 100,
  generala:        90,
  poker:           70,
  full:            60,
  straight:        50,
  sixes:           40,
  fives:           38,
  fours:           36,
  threes:          34,
  twos:            32,
  ones:            30,
};

/** Decide qué dados conservar para maximizar el puntaje esperado.
 *  Retorna un array de booleanos (true = trabar ese dado). */
export function decideDiceToKeep(
  dice: Die[],
  scores: ScoreCard,
  isServida: boolean
): boolean[] {
  const values = dice.map((d) => d.value);
  const counts = new Map<number, number>();
  values.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));

  const maxCount = Math.max(...counts.values());
  const mostFreqValue = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];

  // Si ya tiene Generala → trabar todos
  if (maxCount === 5) return dice.map(() => true);

  // Si tiene Póker → trabar los 4 iguales
  if (maxCount === 4) {
    return dice.map((d) => d.value === mostFreqValue);
  }

  // Si tiene Full → trabar todos (ya es jugada válida)
  {
    const fullCounts = [...counts.values()];
    if (fullCounts.includes(3) && fullCounts.includes(2)) {
      return dice.map(() => true);
    }
  }

  // Si tiene Escalera → trabar todos
  {
    const sortedUnique = [...new Set(values)].sort((a, b) => a - b);
    const isStraight =
      JSON.stringify(sortedUnique) === JSON.stringify([1, 2, 3, 4, 5]) ||
      JSON.stringify(sortedUnique) === JSON.stringify([2, 3, 4, 5, 6]);
    if (isStraight) return dice.map(() => true);
  }

  // Si tiene Trío → trabar el trío, intentar Full o Póker
  if (maxCount === 3) {
    const trioVal = mostFreqValue;
    // Si también tiene un par → trabar todos (Full)
    const pairVal = [...counts.entries()].find(([v, c]) => v !== trioVal && c >= 2)?.[0];
    if (pairVal !== undefined && !scores['full'].scored) {
      return dice.map(() => true);
    }
    // Solo trabar el trío, buscar Póker/Generala
    return dice.map((d) => d.value === trioVal);
  }

  // Si tiene Par → trabar el par, intentar construir Full/Trío/Póker
  if (maxCount === 2) {
    return dice.map((d) => d.value === mostFreqValue);
  }

  // Si tiene dos pares → trabar ambos pares
  {
    const pairs = [...counts.entries()].filter(([, c]) => c >= 2).map(([v]) => v);
    if (pairs.length >= 2) {
      return dice.map((d) => pairs.includes(d.value));
    }
  }

  // Sin combinación → trabar el dado de mayor valor útil para números
  const bestNumCat = findBestNumberCategory(values, scores);
  if (bestNumCat !== null) {
    return dice.map((d) => d.value === bestNumCat);
  }

  // No trabar nada
  return dice.map(() => false);
}

function findBestNumberCategory(values: number[], scores: ScoreCard): number | null {
  const numberCats: [CategoryId, number][] = [
    ['sixes', 6], ['fives', 5], ['fours', 4], ['threes', 3], ['twos', 2], ['ones', 1],
  ];
  for (const [cat, val] of numberCats) {
    if (!scores[cat].scored && values.includes(val)) {
      return val;
    }
  }
  return null;
}

/** Elige la categoría que maximice el puntaje entre las disponibles. */
export function chooseCategory(
  dice: Die[],
  isServida: boolean,
  scores: ScoreCard
): CategoryId {
  const options = getScoringOptions(dice, isServida, scores);

  // Filtrar las disponibles (no anotadas)
  const available = options.filter((o) => !scores[o.category].scored);

  // Primero intentar las que tengan puntaje > 0, ordenadas por puntaje desc
  const valid = available.filter((o) => o.score > 0).sort((a, b) => b.score - a.score);
  if (valid.length > 0) return valid[0].category;

  // Si no hay nada válido → tachar la de menor prioridad
  const toTachar = available.sort(
    (a, b) => CATEGORY_PRIORITY[a.category] - CATEGORY_PRIORITY[b.category]
  );
  // Tachar la menos valiosa (prioridad más baja)
  return toTachar[0]?.category ?? 'ones';
}

/** Simula el turno completo de la IA y devuelve los pasos para animación. */
export interface AiStep {
  dice: Die[];
  rollNumber: number;
}

export function simulateAiTurn(
  initialDice: Die[],
  scores: ScoreCard
): { steps: AiStep[]; chosenCategory: CategoryId; finalDice: Die[] } {
  const steps: AiStep[] = [];
  let currentDice = initialDice.map((d) => ({ ...d, locked: false }));

  // Primer tiro
  currentDice = rollDice(currentDice);
  const isFirstRoll = true;
  steps.push({ dice: [...currentDice], rollNumber: 1 });

  // Segundo tiro
  const keep2 = decideDiceToKeep(currentDice, scores, false);
  const lockedBefore2 = keep2.every((k) => k) && currentDice.every((d) => !d.locked);
  // Si ya tiene jugada completa (todos traban), no necesita segundo tiro
  const allLocked2 = keep2.every((k) => k);
  if (!allLocked2) {
    currentDice = currentDice.map((d, i) => ({ ...d, locked: keep2[i] }));
    currentDice = rollDice(currentDice);
    steps.push({ dice: [...currentDice], rollNumber: 2 });

    // Tercer tiro
    const keep3 = decideDiceToKeep(currentDice, scores, false);
    const allLocked3 = keep3.every((k) => k);
    if (!allLocked3) {
      currentDice = currentDice.map((d, i) => ({ ...d, locked: keep3[i] }));
      currentDice = rollDice(currentDice);
      steps.push({ dice: [...currentDice], rollNumber: 3 });
    }
  }

  const finalDice = currentDice.map((d) => ({ ...d, locked: false }));
  const isServida = steps.length === 1 && steps[0].rollNumber === 1;
  const chosenCategory = chooseCategory(finalDice, isServida, scores);

  return { steps, chosenCategory, finalDice };
}
