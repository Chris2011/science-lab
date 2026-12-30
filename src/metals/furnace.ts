/** Temperature in °C on the way down through a blast furnace; `way` runs from 0 (top) to 1 (bottom). */
const HEAT: readonly (readonly [way: number, celsius: number])[] = [
  [0, 200],
  [0.35, 700],
  [0.5, 850],
  [0.75, 1200],
  [0.88, 2000],
  [1, 1500],
];
export function heatAt(way: number): number {
  const after = Math.max(
    1,
    HEAT.findIndex(([at]) => at >= way),
  );
  const [[from, first], [to, second]] = [HEAT[after - 1]!, HEAT[after]!];
  return first + ((way - from) / (to - from)) * (second - first);
}

export const STAGES = ['top', 'magnetite', 'wustite', 'iron', 'nozzles', 'hearth'] as const;
export type StageId = (typeof STAGES)[number];
const UP_TO: Record<StageId, number> = { top: 0.08, magnetite: 0.42, wustite: 0.62, iron: 0.8, nozzles: 0.94, hearth: Infinity };
export const stageAt = (way: number): StageId => STAGES.find((stage) => way < UP_TO[stage])!;
/** Substance and oxygen atoms for each 12 iron atoms: Fe₂O₃, Fe₃O₄, FeO, Fe. */
export const ORES: Record<StageId, { formula: string; oxygen: number }> = {
  top: { formula: 'Fe₂O₃', oxygen: 18 },
  magnetite: { formula: 'Fe₃O₄', oxygen: 16 },
  wustite: { formula: 'FeO', oxygen: 12 },
  iron: { formula: 'Fe', oxygen: 0 },
  nozzles: { formula: 'Fe', oxygen: 0 },
  hearth: { formula: 'Fe', oxygen: 0 },
};
