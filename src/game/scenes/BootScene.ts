import Phaser from 'phaser';
import { createNpcTextures, createPlayerTextures, createTerrainTextures } from '@/game/textures/pixelTextures';
import type { AvatarConfig } from '@/types';

export interface WorldBridgeCallbacks {
  getInitialState: () => {
    mapId: string;
    playerX: number;
    playerY: number;
    facing: 'up' | 'down' | 'left' | 'right';
    avatar: AvatarConfig;
    passedMissions: Record<string, boolean>;
  };
  onSavePosition: (data: { mapId: string; regionId: string; x: number; y: number; facing: 'up' | 'down' | 'left' | 'right' }) => void;
  onNearbyPromptChange: (prompt: { kind: 'npc' | 'portal'; label: string; id: string } | null) => void;
  onInteractNpc: (npcId: string) => void;
}

export class BootScene extends Phaser.Scene {
  private bridge?: WorldBridgeCallbacks;

  constructor() {
    super({ key: 'BootScene' });
  }

  init(data: { bridge?: WorldBridgeCallbacks }) {
    this.bridge = data?.bridge ?? this.registry.get('bridge');
  }

  create() {
    const initial = this.bridge?.getInitialState();
    createTerrainTextures(this);
    createNpcTextures(this);
    createPlayerTextures(
      this,
      initial?.avatar ?? {
        style: 'byte-knight',
        hairColor: '#38bdf8',
        jacketColor: '#1e293b',
        accentColor: '#10b981',
      },
    );

    this.scene.start('WorldScene', { bridge: this.bridge });
  }
}
