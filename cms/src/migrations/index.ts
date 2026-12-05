import * as migration_20261205_201519_initial from './20261205_201519_initial';
import * as migration_20261205_210616_blog from './20261205_210616_blog';
import * as migration_20261205_212136_s3_fields from './20261205_212136_s3_fields';
import * as migration_20261205_220000_sample_post from './20261205_220000_sample_post';

export const migrations = [
  {
    up: migration_20261205_201519_initial.up,
    down: migration_20261205_201519_initial.down,
    name: '20261205_201519_initial',
  },
  {
    up: migration_20261205_210616_blog.up,
    down: migration_20261205_210616_blog.down,
    name: '20261205_210616_blog',
  },
  {
    up: migration_20261205_212136_s3_fields.up,
    down: migration_20261205_212136_s3_fields.down,
    name: '20261205_212136_s3_fields'
  },
  {
    up: migration_20261205_220000_sample_post.up,
    down: migration_20261205_220000_sample_post.down,
    name: '20261205_220000_sample_post'
  },
];
