import React, { useEffect, useState } from 'react';
import {
  GraduationCap,
  Plus,
  Copy,
  Check,
  BarChart3,
  Download,
  Printer,
  ClipboardList,
} from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import {
  AssignmentRecord,
  ClassroomRecord,
  createAssignmentDoc,
  createClassroomDoc,
  fetchAssignmentsForTeacher,
  fetchAssignmentSubmissions,
  fetchTeacherClassrooms,
  SubmissionRecord,
  UserProfile,
} from '../../services/firebaseClient';
import { CategoryId } from '../../types/game';
import { AppLanguage, t } from '../../i18n/translations';

interface TeacherCenterProps {
  lang: AppLanguage;
  profile: UserProfile;
}

export const TeacherCenter: React.FC<TeacherCenterProps> = ({ lang, profile }) => {
  const tr = t(lang);
  const [classrooms, setClassrooms] = useState<ClassroomRecord[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [selectedAsgId, setSelectedAsgId] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);

  // Create Classroom Form
  const [clsName, setClsName] = useState('');
  const [gradeLevel, setGradeLevel] = useState('7-sinf');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Create Assignment Form
  const [asgClassId, setAsgClassId] = useState('');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgTopic, setAsgTopic] = useState(CATEGORIES[0].id);
  const [asgDiff, setAsgDiff] = useState(2);
  const [asgDue, setAsgDue] = useState('2026-12-31');

  const refreshData = async () => {
    try {
      const [clsList, asgList] = await Promise.all([
        fetchTeacherClassrooms(profile.uid),
        fetchAssignmentsForTeacher(profile.uid),
      ]);
      setClassrooms(clsList);
      setAssignments(asgList);
      if (clsList.length && !asgClassId) setAsgClassId(clsList[0].id);
      if (asgList.length && !selectedAsgId) setSelectedAsgId(asgList[0].id);
    } catch {
      // Ignore transient errors
    }
  };

  useEffect(() => {
    refreshData();
  }, [profile.uid]);

  useEffect(() => {
    if (!selectedAsgId) {
      setSubmissions([]);
      return;
    }
    fetchAssignmentSubmissions(selectedAsgId)
      .then(setSubmissions)
      .catch(() => setSubmissions([]));
  }, [selectedAsgId]);

  const handleCreateClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clsName.trim()) return;
    const rec = await createClassroomDoc({
      name: clsName,
      subject: 'Geografiya',
      gradeLevel,
      teacherId: profile.uid,
      teacherName: profile.displayName,
    });
    setClassrooms((prev) => [rec, ...prev]);
    if (!asgClassId) setAsgClassId(rec.id);
    setClsName('');
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!asgClassId || !asgTitle.trim()) return;
    const rec = await createAssignmentDoc({
      classId: asgClassId,
      teacherId: profile.uid,
      title: asgTitle,
      topic: asgTopic,
      difficulty: asgDiff,
      dueDate: asgDue,
    });
    setAssignments((prev) => [rec, ...prev]);
    setSelectedAsgId(rec.id);
    setAsgTitle('');
  };

  const handleExportCsv = () => {
    const header = 'Student,Score,Correct,Total,AccuracyPct\n';
    const body = submissions
      .map((s) => `"${s.studentName}",${s.score},${s.correctCount},${s.totalQuestions},${s.accuracyPct}`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sinf-natijalari-${selectedAsgId || 'report'}.csv`;
    a.click();
  };

  const avgAccuracy =
    submissions.length > 0
      ? Math.round(submissions.reduce((a, b) => a + b.accuracyPct, 0) / submissions.length)
      : 0;

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="w-6 h-6 text-cyan-500" />
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold">{tr.teacherCenterTitle}</h2>
            <p className="text-xs text-slate-500 dark:text-cyan-200/75">
              Sinflar yaratish, topshiriq berish va o‘quvchilar natijalarini tahlil qilish
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!submissions.length}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Chop etish
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Create Classroom */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-3">
          <h3 className="font-display text-sm sm:text-base font-bold">1. Yangi Sinf Yaratish</h3>
          <form onSubmit={handleCreateClassroom} className="flex flex-wrap gap-2">
            <input
              type="text"
              required
              value={clsName}
              onChange={(e) => setClsName(e.target.value)}
              placeholder="Sinf nomi (masalan: 7-B Geografiya)"
              className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs sm:text-sm outline-none"
            />
            <input
              type="text"
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value)}
              placeholder="Daraja"
              className="w-24 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Yaratish
            </button>
          </form>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {classrooms.map((cls) => (
              <div
                key={cls.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20 text-xs"
              >
                <div>
                  <div className="font-bold">{cls.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {cls.gradeLevel} · {cls.subject}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard?.writeText(cls.joinCode);
                    setCopiedCode(cls.joinCode);
                    setTimeout(() => setCopiedCode(null), 1800);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-mono font-bold cursor-pointer"
                >
                  {copiedCode === cls.joinCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>Kod: {cls.joinCode}</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Assignment Builder */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-amber-500" />
            <h3 className="font-display text-sm sm:text-base font-bold">2. Topshiriq Yaratish</h3>
          </div>
          <form onSubmit={handleCreateAssignment} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={asgClassId}
                onChange={(e) => setAsgClassId(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs font-semibold"
              >
                <option value="">Sinfni tanlang...</option>
                {classrooms.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={asgTopic}
                onChange={(e) => setAsgTopic(e.target.value as CategoryId)}
                className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs font-semibold"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                required
                value={asgTitle}
                onChange={(e) => setAsgTitle(e.target.value)}
                placeholder="Topshiriq sarlavhasi"
                className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs sm:text-sm outline-none"
              />
              <select
                value={asgDiff}
                onChange={(e) => setAsgDiff(Number(e.target.value))}
                className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs font-bold"
              >
                {[1, 2, 3, 4, 5].map((d) => (
                  <option key={d} value={d}>
                    {d}-daraja
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={asgDue}
                onChange={(e) => setAsgDue(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs"
              />
              <button
                type="submit"
                disabled={!asgClassId}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
              >
                Berish
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Classroom Analytics & Submissions */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-500" />
            <h3 className="font-display text-base font-bold">
              3. Sinf Tahlili ({submissions.length} ta topshiriq · O‘rtacha {avgAccuracy}%)
            </h3>
          </div>
          <select
            value={selectedAsgId || ''}
            onChange={(e) => setSelectedAsgId(e.target.value || null)}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
          >
            <option value="">Topshiriqni tanlang</option>
            {assignments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title} ({a.dueDate})
              </option>
            ))}
          </select>
        </div>

        {submissions.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
            Tanlangan topshiriq bo‘yicha hozircha o‘quvchilar javoblari kelib tushmagan.
          </p>
        ) : (
          <div className="space-y-2.5">
            {submissions.map((sub) => (
              <div key={sub.uid} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{sub.studentName}</span>
                  <span className="font-mono text-cyan-600 dark:text-cyan-300">
                    {sub.correctCount}/{sub.totalQuestions} ({sub.accuracyPct}%) · {sub.score} ball
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500"
                    style={{ width: `${sub.accuracyPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
