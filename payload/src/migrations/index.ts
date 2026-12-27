import * as migration_20250929_111647 from './20250929_111647'
import * as migration_20260908_194006 from './20260908_194006'
import * as migration_20260908_201610 from './20260908_201610'
import * as migration_20261106_214957_api_keys from './20261106_214957_api_keys'
import * as migration_20261106_224114_mcp_api_keys from './20261106_224114_mcp_api_keys'

import * as migration_20261109_000001_redesign_content from './20261109_000001_redesign_content'
import * as migration_20261227_210000_event_artwork from './20261227_210000_event_artwork'
import * as migration_20261227_214814_speaker_sort_surname from './20261227_214814_speaker_sort_surname'

export const migrations = [
  {
    up: migration_20250929_111647.up,
    down: migration_20250929_111647.down,
    name: '20250929_111647',
  },
  {
    up: migration_20260908_194006.up,
    down: migration_20260908_194006.down,
    name: '20260908_194006',
  },
  {
    up: migration_20260908_201610.up,
    down: migration_20260908_201610.down,
    name: '20260908_201610',
  },
  {
    up: migration_20261106_214957_api_keys.up,
    down: migration_20261106_214957_api_keys.down,
    name: '20261106_214957_api_keys',
  },
  {
    up: migration_20261106_224114_mcp_api_keys.up,
    down: migration_20261106_224114_mcp_api_keys.down,
    name: '20261106_224114_mcp_api_keys',
  },
  {
    up: migration_20261109_000001_redesign_content.up,
    down: migration_20261109_000001_redesign_content.down,
    name: '20261109_000001_redesign_content',
  },
  {
    up: migration_20261227_210000_event_artwork.up,
    down: migration_20261227_210000_event_artwork.down,
    name: '20261227_210000_event_artwork',
  },
  {
    up: migration_20261227_214814_speaker_sort_surname.up,
    down: migration_20261227_214814_speaker_sort_surname.down,
    name: '20261227_214814_speaker_sort_surname',
  },
]
