import React, { useEffect, useState } from 'react';
import { ShieldAlert, Users, Trash2, Megaphone, History, RefreshCw } from 'lucide-react';
import {
  AnnouncementRecord,
  AuditLogRecord,
  createAnnouncementDoc,
  CustomQuestionRecord,
  deleteCustomQuestionAdmin,
  fetchAllUsersAdmin,
  fetchAnnouncements,
  fetchApprovedCustomQuestions,
  fetchAuditLogs,
  updateUserRoleAdmin,
  UserProfile,
  UserRole,
  writeAuditLog,
} from '../../services/firebaseClient';
import { AppLanguage, t } from '../../i18n/translations';

interface AdminPanelProps {
  lang: AppLanguage;
  profile: UserProfile;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ lang, profile }) => {
  const tr = t(lang);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [questions, setQuestions] = useState<CustomQuestionRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [loading, setLoading] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [u, q, a, l] = await Promise.all([
        fetchAllUsersAdmin(),
        fetchApprovedCustomQuestions(40),
        fetchAnnouncements(),
        fetchAuditLogs(),
      ]);
      setUsers(u);
      setQuestions(q);
      setAnnouncements(a);
      setAuditLogs(l);
    } catch {
      // Partial failures handled safely
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile.role === 'admin') loadAll();
  }, [profile.role]);

  if (profile.role !== 'admin') {
    return (
      <div className="p-8 rounded-2xl bg-white dark:bg-[#08203D] border border-rose-400/35 text-center space-y-2">
        <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
        <h3 className="font-display text-lg font-bold">Kirish taqiqlangan</h3>
        <p className="text-xs text-slate-500 dark:text-slate-300">
          Ushbu boshqaruv paneli faqat tizim administratori uchun ochiq.
        </p>
      </div>
    );
  }

  const handleRoleChange = async (targetUid: string, nextRole: UserRole) => {
    await updateUserRoleAdmin(targetUid, nextRole);
    setUsers((prev) => prev.map((u) => (u.uid === targetUid ? { ...u, role: nextRole } : u)));
    await writeAuditLog({
      actorId: profile.uid,
      actorName: profile.displayName,
      action: 'UPDATE_ROLE',
      targetCollection: 'users',
      targetId: targetUid,
      summary: `Rol ${nextRole} ga o‘zgartirildi`,
    });
  };

  const handleDeleteQuestion = async (id: string) => {
    await deleteCustomQuestionAdmin(id);
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    await writeAuditLog({
      actorId: profile.uid,
      actorName: profile.displayName,
      action: 'DELETE_QUESTION',
      targetCollection: 'customQuestions',
      targetId: id,
      summary: 'Savol moderatsiya orqali o‘chirildi',
    });
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    const rec = await createAnnouncementDoc({
      title: annTitle,
      body: annBody,
      authorId: profile.uid,
      pinned: true,
    });
    setAnnouncements((prev) => [rec, ...prev]);
    setAnnTitle('');
    setAnnBody('');
  };

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold">{tr.adminPanelTitle}</h2>
          <p className="text-xs text-slate-500 dark:text-cyan-200/75">
            Foydalanuvchilar, AI savollar moderatsiyasi, e’lonlar va audit jurnali
          </p>
        </div>
        <button
          type="button"
          onClick={loadAll}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Users & RBAC */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-3">
          <div className="flex items-center gap-2 font-display font-bold text-sm">
            <Users className="w-4 h-4 text-cyan-500" /> Foydalanuvchilar ({users.length})
          </div>
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {users.map((u) => (
              <div key={u.uid} className="flex items-center justify-between py-2 text-xs">
                <div>
                  <div className="font-bold">{u.displayName}</div>
                  <div className="text-[11px] text-slate-400">{u.uid.slice(0, 12)}...</div>
                </div>
                <select
                  value={u.role}
                  onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                  className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                >
                  <option value="student">student</option>
                  <option value="teacher">teacher</option>
                  <option value="admin">admin</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Announcements */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-3">
          <div className="flex items-center gap-2 font-display font-bold text-sm">
            <Megaphone className="w-4 h-4 text-amber-500" /> Platforma E’lonlari ({announcements.length})
          </div>
          <form onSubmit={handleCreateAnnouncement} className="space-y-2">
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="E’lon sarlavhasi"
              className="w-full px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs outline-none"
            />
            <textarea
              required
              rows={2}
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="E’lon matni..."
              className="w-full px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs outline-none"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer"
            >
              E’lon chiqarish
            </button>
          </form>
        </div>
      </div>

      {/* Custom Questions & Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-2.5">
          <h3 className="font-display text-sm font-bold">
            Nashr qilingan AI/O‘qituvchi savollari ({questions.length})
          </h3>
          <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {questions.map((q) => (
              <div key={q.id} className="flex items-start justify-between gap-2 py-2 text-xs">
                <div>
                  <div className="font-bold">{q.prompt}</div>
                  <div className="text-[11px] text-slate-400">
                    {q.authorName} · {q.categoryId}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteQuestion(q.id)}
                  className="p-1 text-rose-500 hover:bg-rose-500/10 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-2.5">
          <div className="flex items-center gap-2 font-display text-sm font-bold">
            <History className="w-4 h-4 text-emerald-500" /> Audit Jurnali ({auditLogs.length})
          </div>
          <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-2 text-xs">
                <span className="font-mono font-bold text-cyan-600 dark:text-cyan-300">
                  [{log.action}]
                </span>{' '}
                {log.actorName}: {log.summary}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
