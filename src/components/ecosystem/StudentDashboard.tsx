import React, { useState } from 'react';
import { BookOpen, CheckCircle2, KeyRound, Play, Trophy } from 'lucide-react';
import { queryQuestions } from '../../data/questionBank/buildQuestionBank';
import {
  AssignmentRecord,
  ClassroomRecord,
  fetchAssignmentsForClass,
  joinClassroomByCode,
  submitAssignmentScore,
  UserProfile,
} from '../../services/firebaseClient';
import { CategoryId, DifficultyTier, QuestionItem } from '../../types/game';
import { AppLanguage, t } from '../../i18n/translations';
import { soundEngine } from '../../audio/soundEngine';

interface StudentDashboardProps {
  lang: AppLanguage;
  profile: UserProfile;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ lang, profile }) => {
  const tr = t(lang);
  const [joinCode, setJoinCode] = useState('');
  const [joinedClasses, setJoinedClasses] = useState<ClassroomRecord[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Active assignment runner
  const [activeAsg, setActiveAsg] = useState<AssignmentRecord | null>(null);
  const [asgQuestions, setAsgQuestions] = useState<QuestionItem[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [doneBanner, setDoneBanner] = useState<string | null>(null);

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const cls = await joinClassroomByCode(joinCode, {
      uid: profile.uid,
      displayName: profile.displayName,
    });
    if (!cls) {
      setStatusMsg('Bunday sinf kodi topilmadi. Kodni qayta tekshiring.');
      return;
    }
    setJoinedClasses((prev) =>
      prev.some((c) => c.id === cls.id) ? prev : [cls, ...prev]
    );
    const asgList = await fetchAssignmentsForClass(cls.id);
    setAssignments((prev) => {
      const merged = [...prev];
      for (const a of asgList) {
        if (!merged.some((x) => x.id === a.id)) merged.push(a);
      }
      return merged;
    });
    setJoinCode('');
    setStatusMsg(`«${cls.name}» sinfiga muvaffaqiyatli qo‘shildingiz!`);
  };

  const handleStartAssignment = (asg: AssignmentRecord) => {
    const qs = queryQuestions({
      categoryId: asg.topic as CategoryId,
      maxDifficulty: Math.min(5, Math.max(1, asg.difficulty)) as DifficultyTier,
      format: 'multiple-choice',
      count: 6,
    });
    setActiveAsg(asg);
    setAsgQuestions(qs);
    setQIdx(0);
    setScore(0);
    setCorrect(0);
    setDoneBanner(null);
  };

  const handleAnswer = async (optIdx: number) => {
    const q = asgQuestions[qIdx];
    if (!q || q.payload.kind !== 'choice') return;
    const isOk = optIdx === q.payload.correctIndex;
    if (isOk) soundEngine.playCorrect();
    else soundEngine.playIncorrect();

    const nextScore = isOk ? score + 100 : score;
    const nextCorrect = isOk ? correct + 1 : correct;
    setScore(nextScore);
    setCorrect(nextCorrect);

    if (qIdx + 1 >= asgQuestions.length && activeAsg) {
      const acc = Math.round((nextCorrect / asgQuestions.length) * 100);
      await submitAssignmentScore({
        uid: profile.uid,
        studentName: profile.displayName,
        assignmentId: activeAsg.id,
        classId: activeAsg.classId,
        score: nextScore,
        correctCount: nextCorrect,
        totalQuestions: asgQuestions.length,
        accuracyPct: acc,
      });
      setDoneBanner(`Topshiriq yakunlandi va yuborildi! Natija: ${nextCorrect}/${asgQuestions.length} (${acc}%)`);
      setActiveAsg(null);
    } else {
      setQIdx((i) => i + 1);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-6 h-6 text-emerald-500" />
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold">{tr.studentDashboardTitle}</h2>
            <p className="text-xs text-slate-500 dark:text-cyan-200/75">
              Sinfga qo‘shilish va o‘qituvchi bergan geografiya topshiriqlarini bajarish
            </p>
          </div>
        </div>
      </div>

      {/* Join Classroom Form */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-3">
        <h3 className="font-display text-sm font-bold flex items-center gap-1.5">
          <KeyRound className="w-4 h-4 text-amber-500" /> Sinf kodini kiriting
        </h3>
        <form onSubmit={handleJoinClass} className="flex flex-wrap gap-2">
          <input
            type="text"
            required
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="Masalan: A7X9K2"
            className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-sm font-mono uppercase outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
          >
            Qo‘shilish
          </button>
        </form>
        {statusMsg && (
          <div className="text-xs font-bold text-cyan-600 dark:text-cyan-300">{statusMsg}</div>
        )}
      </div>

      {doneBanner && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-200">
          <Trophy className="w-5 h-5" />
          <span>{doneBanner}</span>
        </div>
      )}

      {/* Active Assignment Runner */}
      {activeAsg && asgQuestions[qIdx] && asgQuestions[qIdx].payload.kind === 'choice' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#08203D] border-2 border-cyan-500 space-y-4 shadow-xl">
          <div className="flex items-center justify-between text-xs font-bold text-cyan-600 dark:text-cyan-300">
            <span>Topshiriq: {activeAsg.title}</span>
            <span>
              Savol {qIdx + 1} / {asgQuestions.length}
            </span>
          </div>
          <div className="font-display text-base sm:text-lg font-bold">
            {asgQuestions[qIdx].prompt}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {asgQuestions[qIdx].payload.options.map((opt, oi) => (
              <button
                key={oi}
                type="button"
                onClick={() => handleAnswer(oi)}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A2546] hover:border-cyan-500 border border-slate-200 dark:border-cyan-400/25 text-left text-xs sm:text-sm font-bold cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Joined Classrooms & Assignments */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-3">
        <h3 className="font-display text-base font-bold">
          Faol topshiriqlar ({assignments.length})
        </h3>
        {joinedClasses.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hozircha sinfga ulanmagansiz. O‘qituvchingiz bergan 6 belgili kodni kiriting.
          </p>
        ) : assignments.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sinfingizda hozircha topshiriqlar yo‘q.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {assignments.map((a) => (
              <div
                key={a.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm">{a.title}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {a.difficulty}-daraja · Muddat: {a.dueDate}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleStartAssignment(a)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> Bajarish
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
