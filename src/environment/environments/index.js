/**
 * Places that are downloaded only when Dara gets near them. Used by the worker
 * that builds them. Riverside is not here: every run starts there, so it is
 * part of the game itself.
 */
export const environmentModules = {
  centralMarket: () => import('./CentralMarket.js'),
  watPhnom: () => import('./WatPhnom.js'),
  kohPich: () => import('./KohPich.js'),
  angkor: () => import('./AngkorWat.js'),
  kohRong: () => import('./KohRong.js'),
};
