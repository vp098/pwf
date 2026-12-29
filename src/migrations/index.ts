import * as migration_20261229_093319_initial from './20261229_093319_initial';
import * as migration_20261229_113537_blob_storage from './20261229_113537_blob_storage';

export const migrations = [
  {
    up: migration_20261229_093319_initial.up,
    down: migration_20261229_093319_initial.down,
    name: '20261229_093319_initial',
  },
  {
    up: migration_20261229_113537_blob_storage.up,
    down: migration_20261229_113537_blob_storage.down,
    name: '20261229_113537_blob_storage'
  },
];
