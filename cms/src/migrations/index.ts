import * as migration_20261205_201519_initial from './20261205_201519_initial';

export const migrations = [
  {
    up: migration_20261205_201519_initial.up,
    down: migration_20261205_201519_initial.down,
    name: '20261205_201519_initial'
  },
];
