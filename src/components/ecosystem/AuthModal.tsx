import React, { useState } from 'react';
import { X, LogIn, UserCheck, Shield } from 'lucide-react';
import { CONTINENTS } from '../../data/continents';
import { COUNTRIES } from '../../data/countries';
import {
  signInWithGoogle,
  signOutAccount,
  updateUserProfileFields,
  UserProfile,
} from '../../services/firebaseClient';
import { AppLanguage, t } from '../../i18n/translations';
import { FlagGraphic } from '../FlagGraphic';

interface AuthModalProps {
  lang: AppLanguage;
  profile: UserProfile | null;
  preferredRole: 'student' | 'teacher';
  onChangePreferredRole: (r: 'student' | 'teacher') => void;
  onProfileUpdated: (next: UserProfile) => void;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  lang,
  profile,
  preferredRole,
  onChangePreferredRole,
  onProfileUpdated,
  onClose,
}) => {
  const tr = t(lang);
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [countryIso2, setCountryIso2] = useState(profile?.countryIso2 || 'uz');
  const [continent, setContinent] = useState(profile?.continent || 'Asia');
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [savedOk, setSavedOk] = useState(false);

  const handleGoogleLogin = async () => {
    setBusy(true);
    setErrMsg(null);
    try {
      await signInWithGoogle();
      onClose();
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Kirishda xatolik yuz berdi.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setBusy(true);
    setErrMsg(null);
    setSavedOk(false);
    try {
      await updateUserProfileFields(profile.uid, {
        displayName,
        countryIso2,
        continent,
      });
      onProfileUpdated({
        ...profile,
        displayName: displayName.trim() || profile.displayName,
        countryIso2,
        continent,
      });
      setSavedOk(true);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Saqlashda xatolik yuz berdi.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      await signOutAccount();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#071D38] border border-slate-200 dark:border-cyan-400/30 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-50 dark:bg-[#0A2546] border-b border-slate-200 dark:border-cyan-400/20">
          <h3 className="font-display text-lg font-bold">
            {profile ? 'Profil va Hisob Sozlamalari' : tr.signInGoogle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!profile ? (
            <>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Google orqali kiring — natijalaringiz bulutda saqlanadi, Global TOP-100 reytingda qatnashasiz hamda sinf va Geo Bellashuv xonalariga kirish ochiladi.
              </p>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-cyan-300">
                  Hisob turi (birinchi kirish uchun):
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['student', 'teacher'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onChangePreferredRole(r)}
                      className={`py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                        preferredRole === r
                          ? 'bg-cyan-600 text-white border-cyan-500'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {r === 'student' ? 'O‘quvchi' : 'O‘qituvchi'}
                    </button>
                  ))}
                </div>
              </div>

              {errMsg && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300">
                  {errMsg}
                </div>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleLogin}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-sm font-bold shadow-md cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{busy ? tr.loading : tr.signInGoogle}</span>
              </button>
            </>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20">
                <div className="flex items-center gap-3 min-w-0">
                  <FlagGraphic iso2={profile.countryIso2} countryName={profile.displayName} size="sm" />
                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate">{profile.displayName}</div>
                    <div className="text-[11px] text-slate-500 dark:text-cyan-300/80 truncate">
                      {profile.email || 'Google hisobi'}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold uppercase">
                  <Shield className="w-3 h-3" /> {profile.role}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Ko‘rinadigan ism</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-sm outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold mb-1">Davlat bayrog‘i</label>
                  <select
                    value={countryIso2}
                    onChange={(e) => setCountryIso2(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs font-semibold"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.numericId} value={c.iso2}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Materik</label>
                  <select
                    value={continent}
                    onChange={(e) => setContinent(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs font-semibold"
                  >
                    {CONTINENTS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {errMsg && (
                <div className="p-2.5 rounded-xl bg-rose-500/15 text-xs text-rose-500">{errMsg}</div>
              )}
              {savedOk && (
                <div className="p-2.5 rounded-xl bg-emerald-500/15 text-xs text-emerald-600 dark:text-emerald-300 flex items-center gap-1.5 font-bold">
                  <UserCheck className="w-4 h-4" /> Profil saqlandi!
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
                >
                  Saqlash
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleLogout}
                  className="px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-300 text-xs font-bold cursor-pointer"
                >
                  {tr.signOut}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
