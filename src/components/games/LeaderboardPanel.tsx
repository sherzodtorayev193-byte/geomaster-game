import React, { useEffect, useState } from 'react';
import { Trophy, Award, RefreshCw, Globe2 } from 'lucide-react';
import {
  computeRankForXp,
  fetchGlobalLeaderboard,
  LeaderboardRecord,
  XP_RANKS,
} from '../../services/firebaseClient';
import { CONTINENTS } from '../../data/continents';
import { AppLanguage, t } from '../../i18n/translations';
import { FlagGraphic } from '../FlagGraphic';

interface LeaderboardPanelProps {
  lang: AppLanguage;
  userXp: number;
}

export const LeaderboardPanel: React.FC<LeaderboardPanelProps> = ({ lang, userXp }) => {
  const tr = t(lang);
  const [entries, setEntries] = useState<LeaderboardRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'totalScore' | 'weeklyScore' | 'monthlyScore'>('totalScore');
  const [continentFilter, setContinentFilter] = useState('All');

  const loadLeaderboard = async () => {
    setLoading(true);
    try {
      const data = await fetchGlobalLeaderboard(100);
      setEntries(data);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const currentRank = computeRankForXp(userXp);
  const nextRankObj = XP_RANKS.find((r) => r.minXp > userXp) || null;
  const pct = nextRankObj
    ? Math.min(100, Math.round((userXp / nextRankObj.minXp) * 100))
    : 100;

  const displayed = entries
    .filter((e) => continentFilter === 'All' || e.continent === continentFilter)
    .slice()
    .sort((a, b) => (b[period] || 0) - (a[period] || 0));

  return (
    <div className="space-y-4">
      {/* XP & 9 Ranks Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-cyan-300">
                Sizning joriy XP unvoningiz
              </div>
              <div className="font-display text-lg font-bold text-amber-600 dark:text-amber-300">
                {currentRank} ({userXp.toLocaleString('en-US')} XP)
              </div>
            </div>
          </div>
          {nextRankObj && (
            <div className="text-xs font-mono text-slate-600 dark:text-slate-300">
              Keyingi unvon ({nextRankObj.titleUz}): {nextRankObj.minXp.toLocaleString('en-US')} XP
            </div>
          )}
        </div>
        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-emerald-500 to-amber-500 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {XP_RANKS.map((r) => (
            <span
              key={r.titleUz}
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                userXp >= r.minXp
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                  : 'bg-slate-100 dark:bg-slate-800/60 text-slate-400 border-slate-200 dark:border-slate-700'
              }`}
            >
              {r.titleUz} ({r.minXp})
            </span>
          ))}
        </div>
      </div>

      {/* Global TOP 100 Leaderboard */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h3 className="font-display text-base sm:text-lg font-bold">{tr.leaderboardTitle}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['totalScore', 'Barcha vaqt'],
                ['weeklyScore', 'Haftalik'],
                ['monthlyScore', 'Oylik'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setPeriod(k)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  period === k
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {lbl}
              </button>
            ))}

            <select
              value={continentFilter}
              onChange={(e) => setContinentFilter(e.target.value)}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              <option value="All">Global (TOP 100)</option>
              {CONTINENTS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={loadLeaderboard}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 cursor-pointer"
              title="Yangilash"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-slate-500">{tr.loading}</div>
        ) : displayed.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400 space-y-1">
            <Globe2 className="w-8 h-8 mx-auto text-cyan-500 opacity-60" />
            <div>Hozircha reytingda yozuvlar yo‘q. Google orqali kirib o‘yin o‘ynang va birinchi bo‘ling!</div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
            {displayed.map((row, idx) => (
              <div key={row.uid} className="flex items-center justify-between py-2.5 px-1 text-xs sm:text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 text-center font-mono font-bold ${
                      idx === 0
                        ? 'text-amber-500'
                        : idx === 1
                          ? 'text-slate-400'
                          : idx === 2
                            ? 'text-orange-500'
                            : 'text-slate-500'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <FlagGraphic iso2={row.countryIso2 || 'uz'} countryName={row.displayName} size="xs" />
                  <div className="min-w-0">
                    <div className="font-bold truncate">{row.displayName}</div>
                    <div className="text-[11px] text-slate-500 dark:text-cyan-300/75">
                      {row.rankTitle} · {row.bestAccuracy}% eng yuqori aniqlik
                    </div>
                  </div>
                </div>
                <div className="text-right font-mono font-bold text-cyan-600 dark:text-cyan-300 shrink-0">
                  {(row[period] || 0).toLocaleString('en-US')} ball
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
