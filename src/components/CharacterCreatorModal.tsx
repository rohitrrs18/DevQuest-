import React, { useState } from 'react';
import { Sparkles, User } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import type { AvatarConfig, AvatarStyle } from '@/types';

const AVATAR_STYLES: Array<{ id: AvatarStyle; label: string; desc: string }> = [
  { id: 'byte-knight', label: 'Byte Knight', desc: 'Balanced full-stack explorer' },
  { id: 'cyber-mage', label: 'Cyber Mage', desc: 'Algorithm & logic specialist' },
  { id: 'pixel-ranger', label: 'Pixel Ranger', desc: 'UI & CSS layout craftsman' },
  { id: 'syntax-sage', label: 'Syntax Sage', desc: 'Debugger & data architect' },
];

const HAIR_COLORS = ['#38bdf8', '#f59e0b', '#f43f5e', '#a855f7', '#e2e8f0', '#78350f'];
const JACKET_COLORS = ['#1e293b', '#065f46', '#312e81', '#7f1d1d', '#0e7490'];
const ACCENT_COLORS = ['#10b981', '#06b6d4', '#fbbf24', '#f43f5e', '#a855f7'];

export const AvatarPreviewPixel: React.FC<{ avatar: AvatarConfig; size?: number }> = ({
  avatar,
  size = 64,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    className="pixel-canvas rounded-xl border border-slate-700 bg-slate-950 p-1"
  >
    <rect x="7" y="2" width="18" height="5" fill={avatar.hairColor} />
    <rect x="8" y="4" width="16" height="12" fill="#fcd3a1" />
    <rect x="7" y="2" width="18" height="4" fill={avatar.hairColor} />
    <rect x="10" y="9" width="3" height="3" fill="#0f172a" />
    <rect x="19" y="9" width="3" height="3" fill="#0f172a" />
    <rect x="7" y="15" width="18" height="10" fill={avatar.jacketColor} />
    <rect x="13" y="16" width="6" height="8" fill={avatar.accentColor} />
    <rect x="4" y="16" width="3" height="7" fill={avatar.jacketColor} />
    <rect x="25" y="16" width="3" height="7" fill={avatar.jacketColor} />
    <rect x="9" y="25" width="5" height="5" fill="#0f172a" />
    <rect x="18" y="25" width="5" height="5" fill="#0f172a" />
  </svg>
);

export const CharacterCreatorModal: React.FC<{
  open: boolean;
  onComplete?: () => void;
}> = ({ open, onComplete }) => {
  const { createProfile } = useAppStore();
  const [username, setUsername] = useState('NovaDev');
  const [title, setTitle] = useState('Code Apprentice');
  const [avatar, setAvatar] = useState<AvatarConfig>({
    style: 'byte-knight',
    hairColor: '#38bdf8',
    jacketColor: '#1e293b',
    accentColor: '#10b981',
  });
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createProfile({ username, title, avatar });
      onComplete?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Create Your Devoria Hero</h2>
            <p className="text-xs text-slate-400">
              Your character, skills, and code projects persist locally in IndexedDB.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-[140px_1fr]">
          <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <AvatarPreviewPixel avatar={avatar} size={88} />
            <span className="text-center text-xs font-semibold text-cyan-300">
              {AVATAR_STYLES.find((s) => s.id === avatar.style)?.label}
            </span>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Hero Name</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                maxLength={24}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Developer Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={36}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Class Archetype</label>
              <div className="grid grid-cols-2 gap-1.5">
                {AVATAR_STYLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setAvatar((a) => ({ ...a, style: s.id }))}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                      avatar.style === s.id
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200'
                        : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-semibold">{s.label}</div>
                    <div className="text-[10px] text-slate-400">{s.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div>
                <span className="mb-1 block text-[11px] text-slate-400">Hair</span>
                <div className="flex flex-wrap gap-1">
                  {HAIR_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAvatar((a) => ({ ...a, hairColor: c }))}
                      style={{ backgroundColor: c }}
                      className={`h-5 w-5 rounded-full border-2 ${
                        avatar.hairColor === c ? 'border-white' : 'border-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <span className="mb-1 block text-[11px] text-slate-400">Jacket</span>
                <div className="flex flex-wrap gap-1">
                  {JACKET_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAvatar((a) => ({ ...a, jacketColor: c }))}
                      style={{ backgroundColor: c }}
                      className={`h-5 w-5 rounded-full border-2 ${
                        avatar.jacketColor === c ? 'border-white' : 'border-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <span className="mb-1 block text-[11px] text-slate-400">Accent</span>
                <div className="flex flex-wrap gap-1">
                  {ACCENT_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAvatar((a) => ({ ...a, accentColor: c }))}
                      style={{ backgroundColor: c }}
                      className={`h-5 w-5 rounded-full border-2 ${
                        avatar.accentColor === c ? 'border-white' : 'border-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2 border-t border-slate-800 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {saving ? 'Creating Hero...' : 'Begin Adventure'}
          </button>
        </div>
      </form>
    </div>
  );
};
