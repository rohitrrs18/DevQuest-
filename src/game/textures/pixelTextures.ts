import Phaser from 'phaser';
import type { AvatarConfig } from '@/types';

function makeCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }
  const tex = scene.textures.createCanvas(key, width, height);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  tex.refresh();
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function createTerrainTextures(scene: Phaser.Scene) {
  const S = 32;

  // Grass
  makeCanvasTexture(scene, 'tile-grass', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#1f4d36');
    px(ctx, 4, 6, 3, 2, '#286446');
    px(ctx, 18, 12, 4, 2, '#286446');
    px(ctx, 10, 24, 3, 2, '#286446');
    px(ctx, 25, 22, 2, 3, '#183d2b');
  });

  // Flower grass
  makeCanvasTexture(scene, 'tile-flower', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#1f4d36');
    px(ctx, 8, 8, 4, 4, '#fbbf24');
    px(ctx, 9, 9, 2, 2, '#ef4444');
    px(ctx, 20, 20, 4, 4, '#38bdf8');
    px(ctx, 21, 21, 2, 2, '#f8fafc');
  });

  // Dirt Path
  makeCanvasTexture(scene, 'tile-path', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#8c6d46');
    px(ctx, 3, 5, 4, 3, '#785c3a');
    px(ctx, 19, 14, 5, 3, '#9c7b52');
    px(ctx, 10, 24, 4, 3, '#785c3a');
  });

  // Cobblestone (HTML Village / CSS City)
  makeCanvasTexture(scene, 'tile-cobble', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#334155');
    px(ctx, 2, 2, 12, 12, '#475569');
    px(ctx, 16, 2, 14, 12, '#3e4c60');
    px(ctx, 2, 16, 14, 14, '#3e4c60');
    px(ctx, 18, 16, 12, 14, '#475569');
  });

  // Neon Grid Floor (CSS City)
  makeCanvasTexture(scene, 'tile-neon-floor', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#0f172a');
    px(ctx, 0, 0, S, 1, '#0891b2');
    px(ctx, 0, 0, 1, S, '#0891b2');
    px(ctx, 14, 14, 4, 4, '#164e63');
  });

  // Water
  makeCanvasTexture(scene, 'tile-water', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#0e4c75');
    px(ctx, 4, 8, 10, 2, '#38bdf8');
    px(ctx, 16, 20, 11, 2, '#38bdf8');
    px(ctx, 6, 26, 6, 2, '#0284c7');
  });

  // Tree (solid)
  makeCanvasTexture(scene, 'tile-tree', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#1f4d36');
    px(ctx, 12, 20, 8, 12, '#5c3d24');
    px(ctx, 4, 4, 24, 18, '#14532d');
    px(ctx, 6, 2, 20, 14, '#166534');
    px(ctx, 8, 5, 14, 8, '#22c55e');
  });

  // Brick/Stone Wall
  makeCanvasTexture(scene, 'tile-wall', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#1e293b');
    px(ctx, 1, 2, 14, 12, '#334155');
    px(ctx, 17, 2, 14, 12, '#475569');
    px(ctx, 1, 17, 14, 13, '#475569');
    px(ctx, 17, 17, 14, 13, '#334155');
  });

  // Interior Wood Floor
  makeCanvasTexture(scene, 'tile-wood-floor', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#6b4423');
    px(ctx, 0, 15, S, 1, '#4a2e16');
    px(ctx, 16, 0, 1, 15, '#4a2e16');
    px(ctx, 8, 16, 1, 16, '#4a2e16');
  });

  // Arena Floor
  makeCanvasTexture(scene, 'tile-arena-floor', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#1e1b4b');
    px(ctx, 1, 1, S - 2, S - 2, '#312e81');
    px(ctx, 12, 12, 8, 8, '#4338ca');
  });

  // Door / Portal
  makeCanvasTexture(scene, 'tile-door', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#475569');
    px(ctx, 5, 2, 22, 28, '#92400e');
    px(ctx, 7, 4, 18, 24, '#b45309');
    px(ctx, 21, 16, 3, 3, '#fbbf24');
  });

  // Region Teleport Pad
  makeCanvasTexture(scene, 'tile-portal', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#0f172a');
    px(ctx, 3, 3, 26, 26, '#06b6d4');
    px(ctx, 7, 7, 18, 18, '#0b101b');
    px(ctx, 11, 11, 10, 10, '#10b981');
  });

  // Building Roof / Facade block
  makeCanvasTexture(scene, 'tile-roof-red', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#991b1b');
    px(ctx, 0, 26, S, 6, '#7f1d1d');
    px(ctx, 2, 4, 28, 4, '#dc2626');
  });

  makeCanvasTexture(scene, 'tile-roof-cyan', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#0e7490');
    px(ctx, 0, 26, S, 6, '#155e75');
    px(ctx, 2, 4, 28, 4, '#22d3ee');
  });

  makeCanvasTexture(scene, 'tile-building-wall', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#cbd5e1');
    px(ctx, 6, 8, 20, 14, '#0ea5e9');
    px(ctx, 8, 10, 16, 10, '#38bdf8');
    px(ctx, 0, 28, S, 4, '#64748b');
  });

  // Desk / Terminal
  makeCanvasTexture(scene, 'tile-desk', S, S, (ctx) => {
    px(ctx, 0, 0, S, S, '#6b4423');
    px(ctx, 2, 4, 28, 22, '#334155');
    px(ctx, 6, 6, 20, 12, '#0f172a');
    px(ctx, 8, 8, 16, 8, '#10b981');
  });

  // Quest Markers
  makeCanvasTexture(scene, 'quest-marker-avail', 16, 18, (ctx) => {
    px(ctx, 2, 0, 12, 14, '#f59e0b');
    px(ctx, 6, 2, 4, 7, '#0b101b');
    px(ctx, 6, 10, 4, 3, '#0b101b');
  });

  makeCanvasTexture(scene, 'quest-marker-done', 16, 18, (ctx) => {
    px(ctx, 2, 0, 12, 14, '#10b981');
    px(ctx, 4, 7, 3, 3, '#0b101b');
    px(ctx, 7, 5, 5, 3, '#0b101b');
  });
}

function drawCharacterSprite(
  ctx: CanvasRenderingContext2D,
  opts: {
    hairColor: string;
    jacketColor: string;
    accentColor: string;
    skinColor?: string;
    facing: 'down' | 'up' | 'left' | 'right';
    step?: number;
    isBoss?: boolean;
  },
) {
  const skin = opts.skinColor ?? '#fcd3a1';
  const stepShift = opts.step === 1 ? 1 : opts.step === 2 ? -1 : 0;

  // Shadow
  px(ctx, 6, 27, 20, 4, 'rgba(0,0,0,0.45)');

  // Boots
  px(ctx, 9, 24 + (stepShift > 0 ? 1 : 0), 5, 5, '#0f172a');
  px(ctx, 18, 24 + (stepShift < 0 ? 1 : 0), 5, 5, '#0f172a');

  // Jacket / Torso
  px(ctx, 7, 15, 18, 10, opts.jacketColor);
  px(ctx, 13, 16, 6, 8, opts.accentColor);

  // Arms
  px(ctx, 4, 16 + stepShift, 3, 7, opts.jacketColor);
  px(ctx, 25, 16 - stepShift, 3, 7, opts.jacketColor);

  // Head
  px(ctx, 8, 4, 16, 12, skin);

  // Hair / Helmet
  px(ctx, 7, 2, 18, 5, opts.hairColor);
  if (opts.facing === 'up') {
    px(ctx, 7, 4, 18, 11, opts.hairColor);
  } else if (opts.facing === 'left') {
    px(ctx, 9, 9, 3, 3, '#0f172a');
    px(ctx, 15, 2, 10, 12, opts.hairColor);
  } else if (opts.facing === 'right') {
    px(ctx, 20, 9, 3, 3, '#0f172a');
    px(ctx, 7, 2, 10, 12, opts.hairColor);
  } else {
    // Eyes facing down
    px(ctx, 10, 9, 3, 3, '#0f172a');
    px(ctx, 19, 9, 3, 3, '#0f172a');
  }

  if (opts.isBoss) {
    // Crown / Visor glow
    px(ctx, 9, 0, 14, 3, '#fbbf24');
  }
}

export function createPlayerTextures(scene: Phaser.Scene, avatar: AvatarConfig) {
  const dirs: Array<'down' | 'up' | 'left' | 'right'> = ['down', 'up', 'left', 'right'];
  for (const dir of dirs) {
    for (let step = 0; step < 3; step++) {
      makeCanvasTexture(scene, `player-${dir}-${step}`, 32, 32, (ctx) => {
        drawCharacterSprite(ctx, {
          hairColor: avatar.hairColor,
          jacketColor: avatar.jacketColor,
          accentColor: avatar.accentColor,
          facing: dir,
          step,
        });
      });
    }
  }
}

export function createNpcTextures(scene: Phaser.Scene) {
  const npcs = [
    { key: 'npc-professor', hairColor: '#e2e8f0', jacketColor: '#f8fafc', accentColor: '#10b981' },
    { key: 'npc-bit', hairColor: '#38bdf8', jacketColor: '#4f46e5', accentColor: '#fbbf24' },
    { key: 'npc-rex', hairColor: '#f97316', jacketColor: '#065f46', accentColor: '#34d399' },
    { key: 'npc-villager', hairColor: '#7c2d12', jacketColor: '#b45309', accentColor: '#fde68a' },
    { key: 'npc-boss', hairColor: '#f43f5e', jacketColor: '#312e81', accentColor: '#fbbf24', isBoss: true },
  ];

  for (const n of npcs) {
    makeCanvasTexture(scene, n.key, 32, 32, (ctx) => {
      drawCharacterSprite(ctx, {
        hairColor: n.hairColor,
        jacketColor: n.jacketColor,
        accentColor: n.accentColor,
        facing: 'down',
        isBoss: n.isBoss,
      });
    });
  }
}
