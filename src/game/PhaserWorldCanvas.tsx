import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Compass, MapPin, MessageSquare, Sparkles, Swords } from 'lucide-react';
import { NPCS } from '@/data/npcs';
import { getMissionById } from '@/data/missions';
import { REGIONS } from '@/data/regions';
import { GAME_MAPS } from '@/game/maps/regionMaps';
import { BootScene, type WorldBridgeCallbacks } from '@/game/scenes/BootScene';
import { WorldScene } from '@/game/scenes/WorldScene';
import { useAppStore } from '@/stores/useAppStore';
import type { NpcDefinition } from '@/types';

export const PhaserWorldCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const navigate = useNavigate();

  const {
    profile,
    gameProgress,
    missionAttempts,
    settings,
    updateGameProgress,
    recordNpcInteraction,
    openMissionInStudio,
  } = useAppStore();

  const [nearbyPrompt, setNearbyPrompt] = useState<{ kind: 'npc' | 'portal'; label: string; id: string } | null>(null);
  const [activeNpc, setActiveNpc] = useState<NpcDefinition | null>(null);
  const [dialogueIndex, setDialogueIndex] = useState(0);

  // Keep latest state accessible to Phaser callbacks without re-creating game instance
  const latestRef = useRef({ profile, gameProgress, missionAttempts });
  latestRef.current = { profile, gameProgress, missionAttempts };

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;

    const bridge: WorldBridgeCallbacks = {
      getInitialState: () => {
        const s = latestRef.current;
        const passedMissions: Record<string, boolean> = {};
        for (const [mid, att] of Object.entries(s.missionAttempts)) {
          if (att.passed) passedMissions[mid] = true;
        }
        return {
          mapId: s.gameProgress.currentMapId || 'logic-village',
          playerX: s.gameProgress.playerX || 14 * 32,
          playerY: s.gameProgress.playerY || 12 * 32,
          facing: s.gameProgress.facing || 'down',
          avatar: s.profile?.avatar ?? {
            style: 'byte-knight',
            hairColor: '#38bdf8',
            jacketColor: '#1e293b',
            accentColor: '#10b981',
          },
          passedMissions,
        };
      },
      onSavePosition: (pos) => {
        void updateGameProgress({
          currentMapId: pos.mapId,
          currentRegionId: pos.regionId as typeof gameProgress.currentRegionId,
          playerX: pos.x,
          playerY: pos.y,
          facing: pos.facing,
        });
      },
      onNearbyPromptChange: (prompt) => {
        setNearbyPrompt(prompt);
      },
      onInteractNpc: (npcId) => {
        const npc = NPCS.find((n) => n.id === npcId);
        if (!npc) return;
        setActiveNpc(npc);
        setDialogueIndex(0);
        void recordNpcInteraction(npcId);
      },
    };

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: 960,
      height: 540,
      backgroundColor: '#0b101b',
      pixelArt: true,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [BootScene, WorldScene],
    };

    const game = new Phaser.Game(config);
    game.registry.set('bridge', bridge);
    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  // Refresh quest markers & avatar whenever state changes
  useEffect(() => {
    if (gameRef.current) {
      gameRef.current.events.emit('devquest:refreshMarkers');
    }
  }, [missionAttempts]);

  useEffect(() => {
    if (gameRef.current && profile?.avatar) {
      gameRef.current.events.emit('devquest:updateAvatar', profile.avatar);
    }
  }, [profile?.avatar]);

  const handleWarpRegion = (regionId: string) => {
    if (!gameRef.current) return;
    gameRef.current.events.emit('devquest:warp', { mapId: regionId });
  };

  const setVirtualMove = (x: number, y: number) => {
    gameRef.current?.events.emit('devquest:virtualMove', { x, y });
  };

  const triggerAction = () => {
    gameRef.current?.events.emit('devquest:action');
  };

  const currentMap = GAME_MAPS[gameProgress.currentMapId] ?? GAME_MAPS['logic-village'];
  const activeNpcMission = activeNpc?.missionId ? getMissionById(activeNpc.missionId) : undefined;
  const activeNpcMissionPassed = activeNpcMission ? Boolean(missionAttempts[activeNpcMission.id]?.passed) : false;
  const dialogueLines = activeNpc
    ? activeNpcMissionPassed && activeNpc.completedDialogue
      ? activeNpc.completedDialogue
      : activeNpc.dialogue
    : [];
  const isLastDialogueLine = dialogueIndex >= dialogueLines.length - 1;

  const handleAcceptMissionFromNpc = async () => {
    if (!activeNpcMission) return;
    await openMissionInStudio(activeNpcMission.id);
    setActiveNpc(null);
    navigate(`/studio?mission=${activeNpcMission.id}`);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Top World HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">{currentMap.name}</span>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-mono text-cyan-300">
                {Math.round(gameProgress.playerX / 32)}, {Math.round(gameProgress.playerY / 32)}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Move: WASD or Arrow Keys · Interact / Enter Doors: E or Space
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-emerald-400" /> Fast Travel:
          </span>
          {REGIONS.filter((r) => r.playableInRelease).map((region) => (
            <button
              key={region.id}
              onClick={() => handleWarpRegion(region.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                gameProgress.currentRegionId === region.id
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {region.name}
            </button>
          ))}
        </div>
      </div>

      {/* Phaser Viewport Container */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-slate-800 bg-[#0b101b] shadow-2xl">
        <div ref={containerRef} className="aspect-video w-full max-h-[65vh]" />

        {/* Proximity Interaction Pill */}
        {nearbyPrompt && !activeNpc && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
            <button
              onClick={triggerAction}
              className="flex items-center gap-2 rounded-full border border-cyan-400/60 bg-slate-950/90 px-4 py-2 text-xs font-semibold text-cyan-200 shadow-lg backdrop-blur hover:bg-slate-900"
            >
              <MessageSquare className="h-4 w-4 text-cyan-400" />
              {nearbyPrompt.label}
            </button>
          </div>
        )}

        {/* RPG Dialogue Box Overlay */}
        {activeNpc && (
          <div className="absolute inset-x-4 bottom-4 z-20 mx-auto max-w-2xl rounded-xl p-4 rpg-dialogue-box">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-xs font-bold text-cyan-300">
                  {activeNpc.name}
                </span>
                <span className="text-xs text-slate-400">{activeNpc.role}</span>
                {activeNpc.isBoss && (
                  <span className="flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                    <Swords className="h-3 w-3" /> Gym Leader
                  </span>
                )}
              </div>
              <button
                onClick={() => setActiveNpc(null)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close [ESC]
              </button>
            </div>

            <p className="min-h-[3rem] text-sm leading-relaxed text-slate-100">
              {dialogueLines[dialogueIndex]}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
              <div className="text-xs text-slate-400">
                {activeNpcMission ? (
                  <span>
                    Quest: <strong className="text-emerald-300">{activeNpcMission.title}</strong> ({activeNpcMission.reward.xp} XP)
                  </span>
                ) : (
                  <span>Devoria Lore</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {!isLastDialogueLine ? (
                  <button
                    onClick={() => setDialogueIndex((i) => i + 1)}
                    className="rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500"
                  >
                    Next
                  </button>
                ) : (
                  <>
                    {activeNpcMission && (
                      <button
                        onClick={handleAcceptMissionFromNpc}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {activeNpcMissionPassed
                          ? 'Review Mission in Studio'
                          : activeNpc.isBoss
                            ? 'Enter Boss Studio'
                            : 'Accept & Open Studio'}
                      </button>
                    )}
                    <button
                      onClick={() => setActiveNpc(null)}
                      className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
                    >
                      Goodbye
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Touch / Mobile D-Pad + Action Controls */}
      <div
        className={`items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3 ${
          settings.showMobileControls ? 'flex' : 'flex md:hidden'
        }`}
      >
        <div className="grid grid-cols-3 gap-1.5">
          <div />
          <button
            onPointerDown={() => setVirtualMove(0, -1)}
            onPointerUp={() => setVirtualMove(0, 0)}
            onPointerLeave={() => setVirtualMove(0, 0)}
            aria-label="Move Up"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-slate-200 active:bg-emerald-600"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <div />
          <button
            onPointerDown={() => setVirtualMove(-1, 0)}
            onPointerUp={() => setVirtualMove(0, 0)}
            onPointerLeave={() => setVirtualMove(0, 0)}
            aria-label="Move Left"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-slate-200 active:bg-emerald-600"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            onPointerDown={() => setVirtualMove(0, 1)}
            onPointerUp={() => setVirtualMove(0, 0)}
            onPointerLeave={() => setVirtualMove(0, 0)}
            aria-label="Move Down"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-slate-200 active:bg-emerald-600"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
          <button
            onPointerDown={() => setVirtualMove(1, 0)}
            onPointerUp={() => setVirtualMove(0, 0)}
            onPointerLeave={() => setVirtualMove(0, 0)}
            aria-label="Move Right"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-slate-200 active:bg-emerald-600"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <button
          onClick={triggerAction}
          className="rounded-xl bg-cyan-600 px-5 py-3 text-xs font-bold uppercase tracking-wide text-white active:bg-cyan-500"
        >
          Interact (A)
        </button>
      </div>
    </div>
  );
};
