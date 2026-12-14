import * as migration_20261205_201519_initial from './20261205_201519_initial';
import * as migration_20261205_210616_blog from './20261205_210616_blog';
import * as migration_20261205_212136_s3_fields from './20261205_212136_s3_fields';
import * as migration_20261205_212900_enquiry_notify from './20261205_212900_enquiry_notify';
import * as migration_20261205_220000_sample_post from './20261205_220000_sample_post';
import * as migration_20261208_090000_seo_posts from './20261208_090000_seo_posts';
import * as migration_20261212_090000_service_guides from './20261212_090000_service_guides';
import * as migration_20261213_090000_meta_descriptions from './20261213_090000_meta_descriptions';
import * as migration_20261214_090000_guide_downloads from './20261214_090000_guide_downloads';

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
    name: '20261205_212136_s3_fields',
  },
  {
    up: migration_20261205_212900_enquiry_notify.up,
    down: migration_20261205_212900_enquiry_notify.down,
    name: '20261205_212900_enquiry_notify',
  },
  {
    up: migration_20261205_220000_sample_post.up,
    down: migration_20261205_220000_sample_post.down,
    name: '20261205_220000_sample_post'
  },
  {
    up: migration_20261208_090000_seo_posts.up,
    down: migration_20261208_090000_seo_posts.down,
    name: '20261208_090000_seo_posts',
  },
  {
    up: migration_20261212_090000_service_guides.up,
    down: migration_20261212_090000_service_guides.down,
    name: '20261212_090000_service_guides',
  },
  {
    up: migration_20261213_090000_meta_descriptions.up,
    down: migration_20261213_090000_meta_descriptions.down,
    name: '20261213_090000_meta_descriptions',
  },
  {
    up: migration_20261214_090000_guide_downloads.up,
    down: migration_20261214_090000_guide_downloads.down,
    name: '20261214_090000_guide_downloads',
  },
];
