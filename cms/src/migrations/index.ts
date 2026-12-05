import * as migration_20261205_201519_initial from './20261205_201519_initial';
import * as migration_20261205_210616_blog from './20261205_210616_blog';

export const migrations = [
  {
    up: migration_20261205_201519_initial.up,
    down: migration_20261205_201519_initial.down,
    name: '20261205_201519_initial',
  },
  {
    up: migration_20261205_210616_blog.up,
    down: migration_20261205_210616_blog.down,
    name: '20261205_210616_blog'
  },
];
