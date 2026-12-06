import Phaser from 'phaser';
import { getNpcsForMap } from '@/data/npcs';
import { GAME_MAPS, SOLID_TILES, TILE_TO_TEXTURE, getMapById, type GameMapDefinition } from '@/game/maps/regionMaps';
import { createPlayerTextures } from '@/game/textures/pixelTextures';
import type { WorldBridgeCallbacks } from '@/game/scenes/BootScene';
import type { AvatarConfig, NpcDefinition } from '@/types';

const TILE_SIZE = 32;

interface NpcEntity {
  def: NpcDefinition;
  sprite: Phaser.GameObjects.Sprite;
  marker?: Phaser.GameObjects.Sprite;
  label: Phaser.GameObjects.Text;
}

export class WorldScene extends Phaser.Scene {
  private bridge!: WorldBridgeCallbacks;
  private currentMap!: GameMapDefinition;
  private player!: Phaser.GameObjects.Sprite;
  private facing: 'up' | 'down' | 'left' | 'right' = 'down';
  private walkAnimTimer = 0;
  private walkFrame = 0;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private spaceKey!: Phaser.Input.Keyboard.Key;

  private npcs: NpcEntity[] = [];
  private mapLayerGroup!: Phaser.GameObjects.Group;
  private virtualInput = { x: 0, y: 0 };
  private lastSaveAt = 0;
  private lastPromptId: string | null = null;
  private portalCooldownUntil = 0;

  constructor() {
    super({ key: 'WorldScene' });
  }

  init(data: { bridge?: WorldBridgeCallbacks }) {
    this.bridge = data?.bridge ?? this.registry.get('bridge');
  }

  create() {
    const initial = this.bridge.getInitialState();
    this.facing = initial.facing ?? 'down';

    this.mapLayerGroup = this.add.group();
    this.loadMap(initial.mapId, initial.playerX, initial.playerY);

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
      this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    // Listen to external React events (region warp, avatar recolor, mission pass refresh)
    this.game.events.on('devquest:warp', this.handleExternalWarp, this);
    this.game.events.on('devquest:refreshMarkers', this.refreshQuestMarkers, this);
    this.game.events.on('devquest:updateAvatar', this.handleAvatarUpdate, this);
    this.game.events.on('devquest:virtualMove', (vec: { x: number; y: number }) => {
      this.virtualInput = vec;
    });
    this.game.events.on('devquest:action', () => {
      this.triggerNearestInteraction();
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off('devquest:warp', this.handleExternalWarp, this);
      this.game.events.off('devquest:refreshMarkers', this.refreshQuestMarkers, this);
      this.game.events.off('devquest:updateAvatar', this.handleAvatarUpdate, this);
    });
  }

  private handleAvatarUpdate(avatar: AvatarConfig) {
    createPlayerTextures(this, avatar);
    if (this.player) {
      this.player.setTexture(`player-${this.facing}-0`);
    }
  }

  private handleExternalWarp(payload: { mapId: string; tileX?: number; tileY?: number }) {
    const map = getMapById(payload.mapId);
    const tx = payload.tileX ?? map.defaultSpawnX;
    const ty = payload.tileY ?? map.defaultSpawnY;
    this.loadMap(map.id, tx * TILE_SIZE, ty * TILE_SIZE);
    this.bridge.onSavePosition({
      mapId: map.id,
      regionId: map.regionId,
      x: tx * TILE_SIZE,
      y: ty * TILE_SIZE,
      facing: this.facing,
    });
  }

  private loadMap(mapId: string, spawnPxX?: number, spawnPxY?: number) {
    this.mapLayerGroup.clear(true, true);
    for (const n of this.npcs) {
      n.sprite.destroy();
      n.marker?.destroy();
      n.label.destroy();
    }
    this.npcs = [];
    this.player?.destroy();

    const map = GAME_MAPS[mapId] ?? GAME_MAPS['logic-village'];
    this.currentMap = map;

    const worldWidth = map.width * TILE_SIZE;
    const worldHeight = map.height * TILE_SIZE;

    for (let y = 0; y < map.height; y++) {
      const row = map.rows[y] ?? '';
      for (let x = 0; x < map.width; x++) {
        const ch = row[x] ?? '.';
        const texKey = TILE_TO_TEXTURE[ch] ?? 'tile-grass';
        const tile = this.add.image(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, texKey);
        tile.setDepth(0);
        this.mapLayerGroup.add(tile);
      }
    }

    // Spawn NPCs for this map
    const mapNpcs = getNpcsForMap(map.id);
    const passedMap = this.bridge.getInitialState().passedMissions;

    for (const npcDef of mapNpcs) {
      const nx = npcDef.tileX * TILE_SIZE + TILE_SIZE / 2;
      const ny = npcDef.tileY * TILE_SIZE + TILE_SIZE / 2;
      const sprite = this.add.sprite(nx, ny, npcDef.spriteKey).setDepth(5);
      const label = this.add
        .text(nx, ny - 26, npcDef.name, {
          fontSize: '10px',
          fontFamily: 'Inter, sans-serif',
          color: npcDef.isBoss ? '#fbbf24' : '#e2e8f0',
          backgroundColor: 'rgba(11,16,27,0.78)',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(12);

      let marker: Phaser.GameObjects.Sprite | undefined;
      if (npcDef.missionId) {
        const isDone = Boolean(passedMap[npcDef.missionId]);
        marker = this.add
          .sprite(nx, ny - 40, isDone ? 'quest-marker-done' : 'quest-marker-avail')
          .setDepth(13);
        this.tweens.add({
          targets: marker,
          y: ny - 44,
          duration: 750,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }

      this.npcs.push({ def: npcDef, sprite, marker, label });
    }

    // Spawn player safely inside bounds
    const startX =
      spawnPxX !== undefined
        ? Phaser.Math.Clamp(spawnPxX, TILE_SIZE * 1.5, worldWidth - TILE_SIZE * 1.5)
        : map.defaultSpawnX * TILE_SIZE;
    const startY =
      spawnPxY !== undefined
        ? Phaser.Math.Clamp(spawnPxY, TILE_SIZE * 1.5, worldHeight - TILE_SIZE * 1.5)
        : map.defaultSpawnY * TILE_SIZE;

    const finalPos = this.findNearestWalkable(startX, startY);
    this.player = this.add.sprite(finalPos.x, finalPos.y, `player-${this.facing}-0`).setDepth(8);

    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);
    this.cameras.main.setZoom(1.45);
    this.cameras.main.fadeIn(180, 11, 16, 27);
  }

  private refreshQuestMarkers() {
    const passedMap = this.bridge.getInitialState().passedMissions;
    for (const n of this.npcs) {
      if (n.def.missionId && n.marker) {
        const isDone = Boolean(passedMap[n.def.missionId]);
        n.marker.setTexture(isDone ? 'quest-marker-done' : 'quest-marker-avail');
      }
    }
  }

  private isTileSolid(tx: number, ty: number): boolean {
    if (tx < 0 || ty < 0 || tx >= this.currentMap.width || ty >= this.currentMap.height) {
      return true;
    }
    const ch = this.currentMap.rows[ty]?.[tx] ?? '#';
    if (SOLID_TILES.has(ch)) return true;

    for (const n of this.npcs) {
      if (n.def.tileX === tx && n.def.tileY === ty) return true;
    }
    return false;
  }

  private isBoxWalkable(pxX: number, pxY: number): boolean {
    const halfW = 10;
    const halfH = 10;
    const corners = [
      { x: pxX - halfW, y: pxY - halfH },
      { x: pxX + halfW, y: pxY - halfH },
      { x: pxX - halfW, y: pxY + halfH },
      { x: pxX + halfW, y: pxY + halfH },
    ];
    for (const c of corners) {
      const tx = Math.floor(c.x / TILE_SIZE);
      const ty = Math.floor(c.y / TILE_SIZE);
      if (this.isTileSolid(tx, ty)) return false;
    }
    return true;
  }

  private findNearestWalkable(pxX: number, pxY: number): { x: number; y: number } {
    if (this.isBoxWalkable(pxX, pxY)) return { x: pxX, y: pxY };
    return {
      x: this.currentMap.defaultSpawnX * TILE_SIZE + TILE_SIZE / 2,
      y: this.currentMap.defaultSpawnY * TILE_SIZE + TILE_SIZE / 2,
    };
  }

  private getNearestInteractable():
    | { kind: 'npc'; npc: NpcEntity; label: string; id: string }
    | { kind: 'portal'; portal: GameMapDefinition['portals'][number]; label: string; id: string }
    | null {
    const pxX = this.player.x;
    const pxY = this.player.y;

    for (const npc of this.npcs) {
      const dist = Phaser.Math.Distance.Between(pxX, pxY, npc.sprite.x, npc.sprite.y);
      if (dist <= 46) {
        return { kind: 'npc', npc, label: `Talk to ${npc.def.name} (E / Space)`, id: `npc:${npc.def.id}` };
      }
    }

    for (const portal of this.currentMap.portals) {
      const cx = portal.tileX * TILE_SIZE + TILE_SIZE / 2;
      const cy = portal.tileY * TILE_SIZE + TILE_SIZE / 2;
      const dist = Phaser.Math.Distance.Between(pxX, pxY, cx, cy);
      if (dist <= 30) {
        return { kind: 'portal', portal, label: `${portal.label} (E / Space)`, id: `portal:${portal.targetMapId}` };
      }
    }

    return null;
  }

  private triggerNearestInteraction() {
    const target = this.getNearestInteractable();
    if (!target) return;
    if (target.kind === 'npc') {
      this.bridge.onInteractNpc(target.npc.def.id);
    } else if (target.kind === 'portal') {
      this.enterPortal(target.portal);
    }
  }

  private enterPortal(portal: GameMapDefinition['portals'][number]) {
    if (this.time.now < this.portalCooldownUntil) return;
    this.portalCooldownUntil = this.time.now + 700;
    const tx = portal.targetTileX * TILE_SIZE + TILE_SIZE / 2;
    const ty = portal.targetTileY * TILE_SIZE + TILE_SIZE / 2;
    this.loadMap(portal.targetMapId, tx, ty);
    this.bridge.onSavePosition({
      mapId: portal.targetMapId,
      regionId: portal.targetRegionId,
      x: tx,
      y: ty,
      facing: this.facing,
    });
  }

  update(time: number, delta: number) {
    if (!this.player) return;

    // Ignore movement keys if user is typing in an HTML input/textarea
    const activeTag = document.activeElement?.tagName;
    const typingInUi = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';

    let vx = this.virtualInput.x;
    let vy = this.virtualInput.y;

    if (!typingInUi && this.cursors && this.wasd) {
      if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
      if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1;

      if (Phaser.Input.Keyboard.JustDown(this.interactKey) || Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
        this.triggerNearestInteraction();
      }
    }

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;

      if (Math.abs(vx) > Math.abs(vy)) {
        this.facing = vx < 0 ? 'left' : 'right';
      } else {
        this.facing = vy < 0 ? 'up' : 'down';
      }

      const speed = 150;
      const dx = vx * speed * (delta / 1000);
      const dy = vy * speed * (delta / 1000);

      if (this.isBoxWalkable(this.player.x + dx, this.player.y)) {
        this.player.x += dx;
      }
      if (this.isBoxWalkable(this.player.x, this.player.y + dy)) {
        this.player.y += dy;
      }

      this.walkAnimTimer += delta;
      if (this.walkAnimTimer > 140) {
        this.walkAnimTimer = 0;
        this.walkFrame = (this.walkFrame + 1) % 3;
      }
      this.player.setTexture(`player-${this.facing}-${this.walkFrame}`);

      if (time - this.lastSaveAt > 600) {
        this.lastSaveAt = time;
        this.bridge.onSavePosition({
          mapId: this.currentMap.id,
          regionId: this.currentMap.regionId,
          x: Math.round(this.player.x),
          y: Math.round(this.player.y),
          facing: this.facing,
        });
      }
    } else {
      this.walkFrame = 0;
      this.player.setTexture(`player-${this.facing}-0`);
    }

    // Auto-enter portal if standing directly inside tile center & cooldown elapsed
    const nearest = this.getNearestInteractable();
    const promptId = nearest?.id ?? null;
    if (promptId !== this.lastPromptId) {
      this.lastPromptId = promptId;
      this.bridge.onNearbyPromptChange(
        nearest ? { kind: nearest.kind, label: nearest.label, id: nearest.id } : null,
      );
    }
  }
}
