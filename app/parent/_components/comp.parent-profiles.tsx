"use client";

import { useState } from "react";
import { Avatar } from "@/components/comp.avatar";
import { AVATARS } from "@/content/avatars";
import { newId, updateSaved } from "@/lib/storage/progress";
import {
  cleanNickname,
  MAX_PROFILES,
  NICKNAME_LENGTH,
  withoutProfile,
  withProfile,
  withProfileChange,
  type Profile,
} from "@/lib/storage/state";
import { useSaved } from "@/lib/storage/use-saved";
import { useFamily } from "@/lib/sync/use-family";

const OUTLINE_BUTTON = "min-h-12 rounded-full border-2 border-ink px-4";

export function ParentProfiles() {
  const saved = useSaved();
  const family = useFamily();
  const [editingId, setEditingId] = useState<string | null>(null);
  if (!saved) return null;
  const { profiles } = saved;

  function add() {
    const id = newId();
    const free = AVATARS.find((avatar) => !profiles.some((profile) => profile.avatar === avatar.id)) ?? AVATARS[0];
    updateSaved((state) => withProfile(state, { id, nickname: `Anak ${profiles.length + 1}`, avatar: free.id }, Date.now()));
    setEditingId(id);
  }

  return (
    <section aria-labelledby="profiles-title" className="mb-4">
      <h2 id="profiles-title" className="mb-1 text-[20px] font-extrabold">
        Anak
      </h2>
      <p className="mb-2">{family
          ? "Cukup nama panggilan. Data tersimpan di perangkat ini dan di akun keluargamu."
          : "Cukup nama panggilan. Data hanya tersimpan di perangkat ini."}</p>
      <ul className="grid gap-2">
        {profiles.map((profile) => (
          <li key={profile.id} className="rounded-tile bg-empty p-2">
            {profile.id === editingId ? (
              <ProfileEditor profile={profile} canRemove={profiles.length > 1} onClose={() => setEditingId(null)} />
            ) : (
              <div className="flex items-center gap-3">
                <Avatar id={profile.avatar} className="size-12 flex-none" />
                <p className="min-w-0 flex-1">
                  <span className="block truncate font-extrabold">{profile.nickname}</span>
                  <span className="block text-[15px]">{Object.keys(profile.done).length} level selesai</span>
                </p>
                <button
                  type="button"
                  aria-label={`Ubah ${profile.nickname}`}
                  onClick={() => setEditingId(profile.id)}
                  className={OUTLINE_BUTTON}
                >
                  Ubah
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {profiles.length < MAX_PROFILES && (
        <button type="button" onClick={add} className={`${OUTLINE_BUTTON} mt-2 w-full`}>
          Tambah anak
        </button>
      )}
    </section>
  );
}

function ProfileEditor({ profile, canRemove, onClose }: { profile: Profile; canRemove: boolean; onClose: () => void }) {
  const [name, setName] = useState(profile.nickname);
  const [avatar, setAvatar] = useState(profile.avatar);
  const family = useFamily();
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="p-1">
        <p className="mb-2">
          Hapus {profile.nickname} dan {Object.keys(profile.done).length} level yang selesai{family && " di semua perangkat"}? Ini tidak bisa
          dibatalkan.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className={`${OUTLINE_BUTTON} flex-1`}
            onClick={() => {
              updateSaved((state) => withoutProfile(state, profile.id));
              onClose();
            }}
          >
            Hapus
          </button>
          <button type="button" className="min-h-12 flex-1 rounded-full bg-ink text-paper" onClick={() => setConfirming(false)}>
            Batal
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="p-1"
      onSubmit={(event) => {
        event.preventDefault();
        const nickname = cleanNickname(name, profile.nickname);
        updateSaved((state) => withProfileChange(state, profile.id, { nickname, avatar }, Date.now()));
        onClose();
      }}
    >
      <label className="block">
        Nama panggilan
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={NICKNAME_LENGTH}
          autoComplete="off"
          className="mt-1 block min-h-12 w-full rounded-xl border-2 border-ink bg-white px-3"
        />
      </label>
      <fieldset className="mt-2">
        <legend>Gambar</legend>
        <div className="grid grid-cols-6 gap-1">
          {AVATARS.map(({ id, name: animal }) => (
            <label
              key={id}
              className="grid aspect-square cursor-pointer place-items-center rounded-full border-4 border-transparent has-checked:border-action has-focus-visible:outline-4 has-focus-visible:outline-ink"
            >
              <input
                type="radio"
                name="avatar"
                value={id}
                aria-label={animal}
                checked={avatar === id}
                onChange={() => setAvatar(id)}
                className="sr-only"
              />
              <Avatar id={id} className="size-full" />
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-3 flex gap-2">
        <button type="submit" className="min-h-12 flex-1 rounded-full bg-ink text-paper">
          Simpan
        </button>
        {canRemove && (
          <button type="button" onClick={() => setConfirming(true)} className={OUTLINE_BUTTON}>
            Hapus
          </button>
        )}
      </div>
    </form>
  );
}
