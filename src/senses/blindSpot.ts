/** Angle between the blind spot and the point one looks at, in degrees; it is towards the temple. */
export const ANGLE = 15;
/** Distance of the eye at which something `apart` to the side falls on the blind spot, same unit. */
export const distanceFor = (apart: number) => apart / Math.tan((ANGLE * Math.PI) / 180);
