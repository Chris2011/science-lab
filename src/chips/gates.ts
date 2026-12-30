/** Logic with MOS transistors: what a gate does and how it is built. */
export const GATES = ['not', 'nand', 'nor', 'and', 'or', 'xor'] as const;
export type GateId = (typeof GATES)[number];

export const answerOf = (gate: GateId, a: boolean, b: boolean): boolean => {
  switch (gate) {
    case 'not':
      return !a;
    case 'nand':
      return !(a && b);
    case 'nor':
      return !(a || b);
    case 'and':
      return a && b;
    case 'or':
      return a || b;
    case 'xor':
      return a !== b;
  }
};
/** Transistors it takes in CMOS. */
export const TRANSISTORS: Record<GateId, number> = { not: 2, nand: 4, nor: 4, and: 6, or: 6, xor: 12 };
/** Gates that need no other gate in front of them. */
export const SIMPLE: GateId[] = ['not', 'nand', 'nor'];

/** One bit of an adder: two bits in and the carry, sum and carry out. */
export function addBits(a: boolean, b: boolean, carry: boolean): { sum: boolean; carry: boolean } {
  return { sum: (a !== b) !== carry, carry: (a && b) || (carry && a !== b) };
}
/** Adds two numbers bit by bit; `bits` says how wide the adder is. */
export function addNumbers(first: number, second: number, bits: number): { sum: number; overflow: boolean } {
  let carry = false;
  let sum = 0;
  for (let i = 0; i < bits; i++) {
    const step = addBits(((first >> i) & 1) === 1, ((second >> i) & 1) === 1, carry);
    carry = step.carry;
    sum += step.sum ? 1 << i : 0;
  }
  return { sum, overflow: carry };
}
/** Transistors it takes to add two numbers of that width, as NAND gates. */
export const addingCosts = (bits: number) => bits * (TRANSISTORS.xor * 2 + TRANSISTORS.and * 2 + TRANSISTORS.or);

/** Moore's law: transistors on a chip double about every two years. */
export const MOORE = { from: 1971, count: 2300, doubles: 2 } as const;
export const transistorsIn = (year: number) => MOORE.count * 2 ** ((year - MOORE.from) / MOORE.doubles);

export type Situation = 'off' | 'on' | 'universal';
export function situationOf(gate: GateId, answer: boolean): Situation {
  if (SIMPLE.includes(gate) && gate !== 'not') {
    return 'universal';
  }
  return answer ? 'on' : 'off';
}
