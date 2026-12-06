import type { RegionId } from '@/types';

export interface MapPortal {
  tileX: number;
  tileY: number;
  targetMapId: string;
  targetRegionId: RegionId;
  targetTileX: number;
  targetTileY: number;
  label: string;
}

export interface GameMapDefinition {
  id: string;
  regionId: RegionId;
  name: string;
  isInterior: boolean;
  width: number;
  height: number;
  defaultSpawnX: number;
  defaultSpawnY: number;
  /** Legend:
   *  '.' grass, 'f' flower, 'p' path, 'c' cobble, 'n' neon-floor,
   *  'w' water (solid), 'T' tree (solid), '#' wall (solid),
   *  'R' red roof (solid), 'B' cyan roof (solid), 'H' building wall (solid),
   *  'D' door/portal, 'P' region portal, 'W' wood floor, 'A' arena floor, 'K' terminal desk (solid)
   */
  rows: string[];
  portals: MapPortal[];
}

export const SOLID_TILES = new Set(['w', 'T', '#', 'R', 'B', 'H', 'K']);

export const TILE_TO_TEXTURE: Record<string, string> = {
  '.': 'tile-grass',
  f: 'tile-flower',
  p: 'tile-path',
  c: 'tile-cobble',
  n: 'tile-neon-floor',
  w: 'tile-water',
  T: 'tile-tree',
  '#': 'tile-wall',
  R: 'tile-roof-red',
  B: 'tile-roof-cyan',
  H: 'tile-building-wall',
  D: 'tile-door',
  P: 'tile-portal',
  W: 'tile-wood-floor',
  A: 'tile-arena-floor',
  K: 'tile-desk',
};

export const GAME_MAPS: Record<string, GameMapDefinition> = {
  'logic-village': {
    id: 'logic-village',
    regionId: 'logic-village',
    name: 'Logic Village',
    isInterior: false,
    width: 28,
    height: 20,
    defaultSpawnX: 14,
    defaultSpawnY: 12,
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T..f....RRRRRR........f....T',
      'T.......RRRRRR.............T',
      'T.......HHHHHH......BBBB...T',
      'T.......HHDDHH......BBBB...T',
      'T..f......pp........HHHH...T',
      'T.........pp........HHDH...T',
      'T.....pppppppppppppppppp...T',
      'T.....pp..............pp...T',
      'T..f..pp......f.......pp...T',
      'T.....pp..............pp...T',
      'T.....pppppppppppppppppp...T',
      'T.............pp..........PT',
      'T..RRRR.......pp......f....T',
      'T..HHHH.......pp...........T',
      'T..HHDHppppppppp...........T',
      'T........f......wwwwww.....T',
      'T...............wwwwww..f..T',
      'T....f.....................T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    portals: [
      {
        tileX: 10,
        tileY: 4,
        targetMapId: 'logic-village-academy',
        targetRegionId: 'logic-village',
        targetTileX: 9,
        targetTileY: 11,
        label: 'Enter Logic Academy',
      },
      {
        tileX: 11,
        tileY: 4,
        targetMapId: 'logic-village-academy',
        targetRegionId: 'logic-village',
        targetTileX: 9,
        targetTileY: 11,
        label: 'Enter Logic Academy',
      },
      {
        tileX: 26,
        tileY: 12,
        targetMapId: 'html-village',
        targetRegionId: 'html-village',
        targetTileX: 2,
        targetTileY: 10,
        label: 'East Bridge -> HTML Village',
      },
    ],
  },

  'logic-village-academy': {
    id: 'logic-village-academy',
    regionId: 'logic-village',
    name: 'Logic Academy Interior',
    isInterior: true,
    width: 18,
    height: 14,
    defaultSpawnX: 9,
    defaultSpawnY: 11,
    rows: [
      '##################',
      '#WWWWWWWWWWWWWWWW#',
      '#WWKKKKWWWWKKKKWW#',
      '#WWWWWWWWWWWWWWWW#',
      '#WWWWWWWWWWWWWWWW#',
      '#WWWWWWWWWWWWWWWW#',
      '#WWWWWWWWWWWWWWWW#',
      '#WWKKKKWWWWKKKKWW#',
      '#WWWWWWWWWWWWWWWW#',
      '#WWWWWWWWWWWWWWWW#',
      '#WWWWWWWWWWWWWWWW#',
      '#WWWWWWWWWWWWWWWW#',
      '#WWWWWWWWDDWWWWWW#',
      '##################',
    ],
    portals: [
      {
        tileX: 9,
        tileY: 12,
        targetMapId: 'logic-village',
        targetRegionId: 'logic-village',
        targetTileX: 10,
        targetTileY: 5,
        label: 'Exit to Logic Village',
      },
      {
        tileX: 10,
        tileY: 12,
        targetMapId: 'logic-village',
        targetRegionId: 'logic-village',
        targetTileX: 10,
        targetTileY: 5,
        label: 'Exit to Logic Village',
      },
    ],
  },

  'html-village': {
    id: 'html-village',
    regionId: 'html-village',
    name: 'HTML Village',
    isInterior: false,
    width: 28,
    height: 20,
    defaultSpawnX: 4,
    defaultSpawnY: 10,
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T..........BBBBBB..........T',
      'T..........BBBBBB..........T',
      'T..........HHHHHH..........T',
      'T..........HHDDHH..........T',
      'T..f.........cc.........f..T',
      'T............cc............T',
      'T....cccccccccccccccccc....T',
      'T....cc..............cc....T',
      'T....cc..RRRR........cc....T',
      'TPccccc..HHHH........cccccPT',
      'T....cc..HHDH........cc....T',
      'T....cc..............cc....T',
      'T....cccccccccccccccccc....T',
      'T............cc............T',
      'T..wwwwwwwwwwwwwwwwwwwwww..T',
      'T..wwwwwwwwwwwwwwwwwwwwww..T',
      'T..wwwwwwwwwwwwwwwwwwwwww..T',
      'T..........................T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    portals: [
      {
        tileX: 1,
        tileY: 10,
        targetMapId: 'logic-village',
        targetRegionId: 'logic-village',
        targetTileX: 25,
        targetTileY: 12,
        label: 'West Bridge -> Logic Village',
      },
      {
        tileX: 13,
        tileY: 4,
        targetMapId: 'html-village-arena',
        targetRegionId: 'html-village',
        targetTileX: 9,
        targetTileY: 11,
        label: 'Enter HTML Gym Arena',
      },
      {
        tileX: 14,
        tileY: 4,
        targetMapId: 'html-village-arena',
        targetRegionId: 'html-village',
        targetTileX: 9,
        targetTileY: 11,
        label: 'Enter HTML Gym Arena',
      },
      {
        tileX: 26,
        tileY: 10,
        targetMapId: 'css-city',
        targetRegionId: 'css-city',
        targetTileX: 2,
        targetTileY: 10,
        label: 'East Gate -> CSS City',
      },
    ],
  },

  'html-village-arena': {
    id: 'html-village-arena',
    regionId: 'html-village',
    name: 'HTML Gym Arena',
    isInterior: true,
    width: 18,
    height: 14,
    defaultSpawnX: 9,
    defaultSpawnY: 11,
    rows: [
      '##################',
      '#AAAAAAAAAAAAAAAA#',
      '#AAKKKKAAAAKKKKAA#',
      '#AAAAAAAAAAAAAAAA#',
      '#AAAAAAAAAAAAAAAA#',
      '#AAAAAAAAAAAAAAAA#',
      '#AAAAAAAAAAAAAAAA#',
      '#AAAAAAAAAAAAAAAA#',
      '#AAKKKKAAAAKKKKAA#',
      '#AAAAAAAAAAAAAAAA#',
      '#AAAAAAAAAAAAAAAA#',
      '#AAAAAAAAAAAAAAAA#',
      '#AAAAAAAADDAAAAAA#',
      '##################',
    ],
    portals: [
      {
        tileX: 9,
        tileY: 12,
        targetMapId: 'html-village',
        targetRegionId: 'html-village',
        targetTileX: 13,
        targetTileY: 5,
        label: 'Exit to HTML Village',
      },
      {
        tileX: 10,
        tileY: 12,
        targetMapId: 'html-village',
        targetRegionId: 'html-village',
        targetTileX: 13,
        targetTileY: 5,
        label: 'Exit to HTML Village',
      },
    ],
  },

  'css-city': {
    id: 'css-city',
    regionId: 'css-city',
    name: 'CSS City',
    isInterior: false,
    width: 28,
    height: 20,
    defaultSpawnX: 4,
    defaultSpawnY: 10,
    rows: [
      '############################',
      '#nnnnnnnnnnBBBBBBnnnnnnnnnn#',
      '#nnnnnnnnnnBBBBBBnnnnnnnnnn#',
      '#nnBBBBnnnnHHHHHHnnnnBBBBnn#',
      '#nnHHHHnnnnHHDDHHnnnnHHHHnn#',
      '#nnHHHHnnnnnnccnnnnnnHHHHnn#',
      '#nnnnnnnnnnnnccnnnnnnnnnnnn#',
      '#nnnnccccccccccccccccccnnnn#',
      '#nnnnccnnnnnnnnnnnnnnccnnnn#',
      '#nnnnccnnnnnnnnnnnnnnccnnnn#',
      '#Pccccc..............cccccc#',
      '#nnnncc..............ccnnnn#',
      '#nnnnccnnnnnnnnnnnnnnccnnnn#',
      '#nnnnccccccccccccccccccnnnn#',
      '#nnnnnnnnnnnnccnnnnnnnnnnnn#',
      '#nnRRRRnnnnnnccnnnnnnRRRRnn#',
      '#nnHHHHnnnnnnccnnnnnnHHHHnn#',
      '#nnnnnnnnnnnnnnnnnnnnnnnnnn#',
      '#nnnnnnnnnnnnnnnnnnnnnnnnnn#',
      '############################',
    ],
    portals: [
      {
        tileX: 1,
        tileY: 10,
        targetMapId: 'html-village',
        targetRegionId: 'html-village',
        targetTileX: 25,
        targetTileY: 10,
        label: 'West Gate -> HTML Village',
      },
      {
        tileX: 13,
        tileY: 4,
        targetMapId: 'css-city-spire',
        targetRegionId: 'css-city',
        targetTileX: 10,
        targetTileY: 11,
        label: 'Enter CSS City Spire',
      },
      {
        tileX: 14,
        tileY: 4,
        targetMapId: 'css-city-spire',
        targetRegionId: 'css-city',
        targetTileX: 10,
        targetTileY: 11,
        label: 'Enter CSS City Spire',
      },
    ],
  },

  'css-city-spire': {
    id: 'css-city-spire',
    regionId: 'css-city',
    name: 'CSS City Spire Arena',
    isInterior: true,
    width: 20,
    height: 14,
    defaultSpawnX: 10,
    defaultSpawnY: 11,
    rows: [
      '####################',
      '#nnnnnnnnnnnnnnnnnn#',
      '#nnKKKKnnnnnnKKKKnn#',
      '#nnnnnnnnnnnnnnnnnn#',
      '#nnnnnnAAAAAAAnnnnn#',
      '#nnnnnnAAAAAAAnnnnn#',
      '#nnnnnnAAAAAAAnnnnn#',
      '#nnnnnnnnnnnnnnnnnn#',
      '#nnKKKKnnnnnnKKKKnn#',
      '#nnnnnnnnnnnnnnnnnn#',
      '#nnnnnnnnnnnnnnnnnn#',
      '#nnnnnnnnnnnnnnnnnn#',
      '#nnnnnnnnDDnnnnnnnn#',
      '####################',
    ],
    portals: [
      {
        tileX: 9,
        tileY: 12,
        targetMapId: 'css-city',
        targetRegionId: 'css-city',
        targetTileX: 13,
        targetTileY: 5,
        label: 'Exit to CSS City',
      },
      {
        tileX: 10,
        tileY: 12,
        targetMapId: 'css-city',
        targetRegionId: 'css-city',
        targetTileX: 13,
        targetTileY: 5,
        label: 'Exit to CSS City',
      },
    ],
  },
};

export function getMapById(mapId: string): GameMapDefinition {
  return GAME_MAPS[mapId] ?? GAME_MAPS['logic-village'];
}
