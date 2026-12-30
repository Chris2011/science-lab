/** All amounts compared to a healthy body (1). */
export const GLANDS = {
  healthy: { works: 1, pushed: 0 },
  /** The immune system destroys the gland (Hashimoto). */
  destroyed: { works: 0.2, pushed: 0 },
  /** Antibodies push the gland as TSH would (Graves). */
  pushed: { works: 1, pushed: 5 },
} as const;
export type GlandId = keyof typeof GLANDS;
export interface Setting {
  gland: GlandId;
  /** Iodine in the food and thyroxine from tablets. */
  iodine: number;
  tablet: number;
}
export interface Balance {
  thyroxine: number;
  tsh: number;
  /** Everything that drives the gland. */
  drive: number;
  /** Size of the gland. */
  size: number;
}

/** Half as much thyroxine lets TSH rise a hundredfold. */
const tshFor = (thyroxine: number) => Math.min(100, thyroxine ** -Math.log2(100));
/** How much the gland gives; chosen: ten times the drive doubles it. */
const givenBy = ({ gland, iodine, tablet }: Setting, tsh: number) =>
  tablet + GLANDS[gland].works * iodine * (tsh + GLANDS[gland].pushed) ** 0.3;

/** Where gland and brain agree: thyroxine and TSH fit together. */
export function balanceOf(setting: Setting): Balance {
  let [low, high] = [0.001, 20];
  for (let i = 0; i < 60; i++) {
    const middle = Math.sqrt(low * high);
    [low, high] = givenBy(setting, tshFor(middle)) > middle ? [middle, high] : [low, middle];
  }
  const tsh = tshFor(low);
  const drive = tsh + GLANDS[setting.gland].pushed;
  // a gland that is driven for years grows, one that is destroyed shrinks
  const size = Math.max(0.6, 1 + 0.55 * Math.log10(Math.max(0.3, drive))) * (setting.gland === 'destroyed' ? 0.65 : 1);
  return { thyroxine: low, tsh, drive, size };
}

export type Situation = 'fine' | 'goitre' | 'low' | 'high' | 'pushed' | 'tablet';
export function situationOf(setting: Setting): Situation {
  const { thyroxine } = balanceOf(setting);
  if (thyroxine > 1.25) {
    return setting.gland === 'pushed' ? 'pushed' : 'high';
  }
  if (thyroxine < 0.65) {
    return 'low';
  }
  if (setting.gland === 'destroyed') {
    return 'tablet';
  }
  return thyroxine < 0.88 ? 'goitre' : 'fine';
}
