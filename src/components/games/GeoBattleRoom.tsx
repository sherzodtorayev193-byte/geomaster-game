import React, { useEffect, useMemo, useState } from 'react';
import { Swords, Users, RefreshCw, Trophy, LogIn } from 'lucide-react';
import { COUNTRIES } from '../../data/countries';
import {
  createGeoBattleRoom,
  GeoBattleRoom as GeoBattleRoomData,
  joinGeoBattleRoom,
  listWaitingGeoBattles,
  subscribeGeoBattleRoom,
  updateGeoBattleProgress,
  UserProfile,
} from '../../services/firebaseClient';
import { pickFourOptions, shuffleArray } from '../../utils/geography';
import { soundEngine } from '../../audio/soundEngine';

interface GeoBattleRoomProps {
  profile: UserProfile | null;
  onTriggerSignIn: () => void;
  onBack: () => void;
}

export const GeoBattleRoom: React.FC<GeoBattleRoomProps> = ({
  profile,
  onTriggerSignIn,
  onBack,
}) => {
  const [mode, setMode] = useState<'lobby' | 'online' | 'local'>('lobby');
  const [waitingRooms, setWaitingRooms] = useState<GeoBattleRoomData[]>([]);
  const [activeRoom, setActiveRoom] = useState<GeoBattleRoomData | null>(null);
  const [roomRole, setRoomRole] = useState<'host' | 'guest'>('host');
  const [localQIdx, setLocalQIdx] = useState(0);
  const [localTurn, setLocalTurn] = useState<1 | 2>(1);
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [onlineScore, setOnlineScore] = useState(0);
  const [onlineAnswered, setOnlineAnswered] = useState(0);
  const [loading, setLoading] = useState(false);

  const deck = useMemo(() => {
    return shuffleArray(COUNTRIES).slice(0, 8).map((c) => ({
      id: c.numericId,
      prompt: `${c.name} davlatining poytaxti qaysi?`,
      options: pickFourOptions(c, COUNTRIES).map((x) => x.capital),
      correct: c.capital,
    }));
  }, [mode]);

  const loadRooms = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const list = await listWaitingGeoBattles();
      setWaitingRooms(list.filter((r) => r.hostId !== profile.uid));
    } catch {
      setWaitingRooms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile && mode === 'lobby') loadRooms();
  }, [profile, mode]);

  useEffect(() => {
    if (mode !== 'online' || !activeRoom?.id) return;
    const unsub = subscribeGeoBattleRoom(activeRoom.id, (updated) => {
      if (updated) setActiveRoom(updated);
    });
    return () => unsub();
  }, [mode, activeRoom?.id]);

  const handleCreateRoom = async () => {
    if (!profile) return;
    const room = await createGeoBattleRoom({
      hostId: profile.uid,
      hostName: profile.displayName,
      topic: 'Dunyo poytaxtlari',
      difficulty: 2,
      questionIds: deck.map((q) => q.id),
    });
    setRoomRole('host');
    setActiveRoom(room);
    setOnlineScore(0);
    setOnlineAnswered(0);
    setMode('online');
  };

  const handleJoinRoom = async (room: GeoBattleRoomData) => {
    if (!profile) return;
    await joinGeoBattleRoom(room.id, { uid: profile.uid, displayName: profile.displayName });
    setRoomRole('guest');
    setActiveRoom(room);
    setOnlineScore(0);
    setOnlineAnswered(0);
    setMode('online');
  };

  const handleOnlineAnswer = async (opt: string) => {
    if (!activeRoom || onlineAnswered >= deck.length) return;
    const q = deck[onlineAnswered];
    const nextScore = opt === q.correct ? onlineScore + 100 : onlineScore;
    if (opt === q.correct) soundEngine.playCorrect();
    else soundEngine.playIncorrect();
    const nextAns = onlineAnswered + 1;
    setOnlineScore(nextScore);
    setOnlineAnswered(nextAns);

    const finished = nextAns >= deck.length;
    await updateGeoBattleProgress(activeRoom.id, roomRole, {
      score: nextScore,
      answered: nextAns,
      currentIndex: nextAns,
      status: finished ? 'finished' : 'active',
    });
  };

  const handleLocalAnswer = (opt: string) => {
    const q = deck[localQIdx];
    const ok = opt === q.correct;
    if (ok) soundEngine.playCorrect();
    else soundEngine.playIncorrect();

    if (localTurn === 1) {
      if (ok) setP1Score((s) => s + 100);
      setLocalTurn(2);
    } else {
      if (ok) setP2Score((s) => s + 100);
      setLocalTurn(1);
      setLocalQIdx((i) => i + 1);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25">
        <div className="flex items-center gap-2.5">
          <Swords className="w-5 h-5 text-rose-500" />
          <div>
            <h3 className="font-display text-lg font-bold">Geo Bellashuv (Geo Battle)</h3>
            <p className="text-xs text-slate-500 dark:text-cyan-200/75">
              Real vaqtli Firestore xonasi yoki bir qurilmada 2 o‘yinchi mashqi
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
        >
          Orqaga
        </button>
      </div>

      {mode === 'lobby' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Online Multiplayer Card */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-3">
            <h4 className="font-display font-bold text-base">Onlayn Bellashuv Xonasi</h4>
            {!profile ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Do‘stingiz bilan real vaqtda bellashish uchun Google hisobingiz bilan kiring.
                </p>
                <button
                  type="button"
                  onClick={onTriggerSignIn}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold cursor-pointer"
                >
                  <LogIn className="w-4 h-4" /> Google orqali kirish
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCreateRoom}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                  >
                    + Yangi xona ochish
                  </button>
                  <button
                    type="button"
                    onClick={loadRooms}
                    className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {waitingRooms.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Hozircha kutayotgan ochiq xonalar yo‘q. Yangi xona ochib do‘stingizni kuting.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {waitingRooms.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleJoinRoom(r)}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20 text-xs font-bold cursor-pointer"
                      >
                        <span>{r.hostName} xonasi</span>
                        <span className="text-cyan-600 dark:text-cyan-300">Qo‘shilish →</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Local Pass-and-Play Practice Card (Transparently labeled, NO fake bots) */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-500" />
              <h4 className="font-display font-bold text-base">Mahalliy 2 o‘yinchi (Navbatma-navbat)</h4>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Internet yoki akkauntsiz ham bir ekranda ikki o‘quvchi navbatma-navbat bellashishi mumkin.
            </p>
            <button
              type="button"
              onClick={() => {
                setLocalQIdx(0);
                setLocalTurn(1);
                setP1Score(0);
                setP2Score(0);
                setMode('local');
              }}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
            >
              Mahalliy duelni boshlash
            </button>
          </div>
        </div>
      )}

      {mode === 'online' && activeRoom && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-4">
          <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
            <span>{activeRoom.hostName}: {activeRoom.hostScore} ball</span>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
              {activeRoom.status === 'waiting' ? 'Raqib kutilmoqda...' : 'Bellashuv faol'}
            </span>
            <span>{activeRoom.guestName || 'Kutilmoqda'}: {activeRoom.guestScore} ball</span>
          </div>

          {onlineAnswered >= deck.length ? (
            <div className="text-center py-6 space-y-2">
              <Trophy className="w-10 h-10 text-amber-500 mx-auto" />
              <div className="font-display text-xl font-bold">Sizning natijangiz: {onlineScore} ball</div>
              <button
                type="button"
                onClick={() => setMode('lobby')}
                className="px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold cursor-pointer"
              >
                Lobbiiga qaytish
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="font-display text-lg font-bold">{deck[onlineAnswered].prompt}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {deck[onlineAnswered].options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleOnlineAnswer(opt)}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/25 hover:border-cyan-500 text-left font-bold text-sm cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'local' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-4">
          <div className="flex items-center justify-between text-sm font-bold">
            <span className={localTurn === 1 ? 'text-cyan-500' : ''}>1-o‘yinchi: {p1Score} ball</span>
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 text-xs">
              Navbat: {localTurn}-o‘yinchi
            </span>
            <span className={localTurn === 2 ? 'text-emerald-500' : ''}>2-o‘yinchi: {p2Score} ball</span>
          </div>

          {localQIdx >= deck.length ? (
            <div className="text-center py-6 space-y-3">
              <Trophy className="w-10 h-10 text-amber-500 mx-auto" />
              <div className="font-display text-xl font-bold">
                {p1Score > p2Score
                  ? '1-o‘yinchi g‘olib bo‘ldi!'
                  : p2Score > p1Score
                    ? '2-o‘yinchi g‘olib bo‘ldi!'
                    : 'Durang!'}
              </div>
              <button
                type="button"
                onClick={() => setMode('lobby')}
                className="px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold cursor-pointer"
              >
                Qayta o‘ynash
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="font-display text-lg font-bold">{deck[localQIdx].prompt}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {deck[localQIdx].options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleLocalAnswer(opt)}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/25 hover:border-cyan-500 text-left font-bold text-sm cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
