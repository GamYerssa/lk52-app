import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  Calendar,
  BookOpen,
  Clock,
  Users,
  Plus,
  CheckCircle2,
  Circle,
  ExternalLink,
  Trash2,
  FileText,
  FlaskConical,
  Presentation,
  Award,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  X,
  Link as LinkIcon,
  Info,
  Pencil
} from 'lucide-react';

const firebaseConfig = {
  apiKey: "AIzaSyCNDsmKsbtUG37tKDr4w5Y39F9BUIOocHk",
  authDomain: "lk52-app.firebaseapp.com",
  projectId: "lk52-app",
  storageBucket: "lk52-app.firebasestorage.app",
  messagingSenderId: "172948636499",
  appId: "1:172948636499:web:281e21f1f7cdb3c80517a6"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const ROOT_ADMIN_USERNAMES = ['calverique'];

const DAYS_UA = [
  { id: 1, short: 'Пн', full: 'Понеділок' },
  { id: 2, short: 'Вт', full: 'Вівторок' },
  { id: 3, short: 'Ср', full: 'Середа' },
  { id: 4, short: 'Чт', full: 'Четвер' },
  { id: 5, short: 'Пт', full: 'П’ятниця' },
  { id: 6, short: 'Сб', full: 'Субота' }
];

export default function App() {
  const [tgUser, setTgUser] = useState({
    id: 'local-admin',
    first_name: 'Єгор',
    last_name: 'П’ятецький',
    username: 'calverique'
  });

  useEffect(() => {
    if (window.Telegram && window.Telegram.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
        const u = tg.initDataUnsafe.user;
        setTgUser({
          id: String(u.id),
          first_name: u.first_name || 'Студент',
          last_name: u.last_name || '',
          username: (u.username || '').toLowerCase()
        });
      }
    }
  }, []);

  const [semesters, setSemesters] = useState([]);
  const [activeSemesterId, setActiveSemesterId] = useState('sem-3');
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [userProgress, setUserProgress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('lk52_progress') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('lk52_progress', JSON.stringify(userProgress));
  }, [userProgress]);

  // Підписка на колекції Firestore у реальному часі
  useEffect(() => {
    const unsubSem = onSnapshot(collection(db, 'semesters'), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (list.length === 0) {
        setDoc(doc(db, 'semesters', 'sem-3'), { name: '3 семестр (Осінь 2026)', order: 3 });
      } else {
        list.sort((a, b) => (a.order || 0) - (b.order || 0));
        setSemesters(list);
        setActiveSemesterId((prev) => (list.some((s) => s.id === prev) ? prev : list[list.length - 1].id));
      }
      setLoading(false);
    });

    const unsubSubj = onSnapshot(collection(db, 'subjects'), (snap) => {
      setSubjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubTasks = onSnapshot(collection(db, 'tasks'), (snap) => {
      setTasks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubSched = onSnapshot(collection(db, 'schedule'), (snap) => {
      setSchedule(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubMembers = onSnapshot(collection(db, 'members'), (snap) => {
      setMembers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubSem();
      unsubSubj();
      unsubTasks();
      unsubSched();
      unsubMembers();
    };
  }, []);

  // Реєстрація користувача при вході та перевірка прав Адміна
  useEffect(() => {
    if (!tgUser.id || tgUser.id === 'local-admin') return;
    const uname = (tgUser.username || '').toLowerCase();
    const isRoot = ROOT_ADMIN_USERNAMES.includes(uname);

    const existing = members.find((m) => m.id === tgUser.id);
    const preInvited = uname ? members.find((m) => m.id.startsWith('pre-') && m.username === uname) : null;

    if (preInvited) {
      deleteDoc(doc(db, 'members', preInvited.id));
      setDoc(doc(db, 'members', tgUser.id), {
        name: `${tgUser.first_name} ${tgUser.last_name}`.trim(),
        username: uname,
        role: isRoot ? 'admin' : preInvited.role || 'editor',
        joinedAt: new Date().toLocaleDateString('uk-UA')
      });
    } else if (!existing) {
      setDoc(doc(db, 'members', tgUser.id), {
        name: `${tgUser.first_name} ${tgUser.last_name}`.trim(),
        username: uname,
        role: isRoot ? 'admin' : 'student',
        joinedAt: new Date().toLocaleDateString('uk-UA')
      });
    } else if (isRoot && existing.role !== 'admin') {
      setDoc(doc(db, 'members', tgUser.id), { ...existing, role: 'admin', username: uname }, { merge: true });
    }
  }, [tgUser, members]);

  const currentMember = useMemo(() => {
    const uname = (tgUser.username || '').toLowerCase();
    if (ROOT_ADMIN_USERNAMES.includes(uname)) return { role: 'admin' };
    return members.find((m) => m.id === tgUser.id) || { role: 'student' };
  }, [members, tgUser]);

  const realIsAdmin = currentMember.role === 'admin';
  const [rolePreview, setRolePreview] = useState('admin');
  const effectiveRole = realIsAdmin ? rolePreview : currentMember.role;

  const isAdmin = effectiveRole === 'admin';
  const canEdit = effectiveRole === 'admin' || effectiveRole === 'editor';
    const [activeTab, setActiveTab] = useState('today');
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [subjectSection, setSubjectSection] = useState('lab');

  const [selectedDay, setSelectedDay] = useState(() => {
    const d = new Date().getDay();
    return d === 0 ? 1 : d;
  });
  const [weekParity, setWeekParity] = useState('1');
  const [modal, setModal] = useState(null);

  const [semName, setSemName] = useState('');
  const [subjForm, setSubjForm] = useState({ name: '', teacher: '', meetLink: '', targetScore: 75 });
  const [taskForm, setTaskForm] = useState({ type: 'lab', title: '', description: '', deadline: '', maxScore: 10, link: '' });
  const [lessonForm, setLessonForm] = useState({ day: 1, week: 'all', time: '08:30 – 10:05', subjectId: '', type: 'Лекція', room: 'Онлайн' });
  const [syllabusForm, setSyllabusForm] = useState({ description: '', rso: '', contacts: '', linkTitle: '', linkUrl: '', links: [] });
  const [newEditorUsername, setNewEditorUsername] = useState('');

  const semSubjects = useMemo(() => subjects.filter((s) => s.semesterId === activeSemesterId), [subjects, activeSemesterId]);
  const semTasks = useMemo(() => tasks.filter((t) => t.semesterId === activeSemesterId), [tasks, activeSemesterId]);
  const semSchedule = useMemo(() => schedule.filter((s) => s.semesterId === activeSemesterId), [schedule, activeSemesterId]);
  const selectedSubject = useMemo(() => semSubjects.find((s) => s.id === selectedSubjectId), [semSubjects, selectedSubjectId]);

  const getDeadlineBadge = (dateStr) => {
    if (!dateStr) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    target.setHours(0, 0, 0, 0);
    const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { text: `Прострочено (${Math.abs(diffDays)} дн.)`, color: 'bg-rose-500/15 text-rose-300 border-rose-500/30' };
    if (diffDays === 0) return { text: 'Сьогодні', color: 'bg-rose-500/15 text-rose-300 border-rose-500/30' };
    if (diffDays === 1) return { text: 'Завтра', color: 'bg-amber-500/15 text-amber-300 border-amber-500/30' };
    if (diffDays <= 3) return { text: `Через ${diffDays} дн.`, color: 'bg-amber-500/10 text-amber-200 border-amber-500/20' };
    return { text: target.toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' }), color: 'bg-gray-800 text-gray-300 border-gray-700' };
  };

  const toggleTaskDone = (taskId) => {
    setUserProgress((prev) => {
      const current = prev[taskId] || { done: false, score: '' };
      return { ...prev, [taskId]: { ...current, done: !current.done } };
    });
  };

  const updateTaskScore = (taskId, score) => {
    setUserProgress((prev) => {
      const current = prev[taskId] || { done: false, score: '' };
      return { ...prev, [taskId]: { ...current, score } };
    });
  };

  const handleAddSemester = async (e) => {
    e.preventDefault();
    if (!semName.trim()) return;
    const newId = 'sem-' + Date.now();
    await setDoc(doc(db, 'semesters', newId), {
      name: semName.trim(),
      order: semesters.length + 1
    });
    setActiveSemesterId(newId);
    setSelectedSubjectId(null);
    setSemName('');
    setModal(null);
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!subjForm.name.trim()) return;
    const newId = 'subj-' + Date.now();
    await setDoc(doc(db, 'subjects', newId), {
      semesterId: activeSemesterId,
      name: subjForm.name.trim(),
      teacher: subjForm.teacher.trim() || 'Викладача не вказано',
      meetLink: subjForm.meetLink.trim(),
      targetScore: Number(subjForm.targetScore) || 75,
      syllabus: {
        description: '',
        rso: '',
        contacts: '',
        links: []
      }
    });
    setSubjForm({ name: '', teacher: '', meetLink: '', targetScore: 75 });
    setModal(null);
  };

  const openEditSubject = () => {
    if (!selectedSubject) return;
    setSubjForm({
      name: selectedSubject.name || '',
      teacher: selectedSubject.teacher || '',
      meetLink: selectedSubject.meetLink || '',
      targetScore: selectedSubject.targetScore || 75
    });
    setModal('editSubject');
  };

  const handleSaveSubjectEdit = async (e) => {
    e.preventDefault();
    if (!subjForm.name.trim() || !selectedSubjectId) return;
    await setDoc(
      doc(db, 'subjects', selectedSubjectId),
      {
        name: subjForm.name.trim(),
        teacher: subjForm.teacher.trim() || 'Викладача не вказано',
        meetLink: subjForm.meetLink.trim(),
        targetScore: Number(subjForm.targetScore) || 75
      },
      { merge: true }
    );
    setModal(null);
  };

  const handleDeleteSubject = async (id) => {
    await deleteDoc(doc(db, 'subjects', id));
    semTasks.filter((t) => t.subjectId === id).forEach((t) => deleteDoc(doc(db, 'tasks', t.id)));
    semSchedule.filter((l) => l.subjectId === id).forEach((l) => deleteDoc(doc(db, 'schedule', l.id)));
    if (selectedSubjectId === id) setSelectedSubjectId(null);
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim() || !selectedSubjectId) return;
    const newId = 'task-' + Date.now();
    await setDoc(doc(db, 'tasks', newId), {
      semesterId: activeSemesterId,
      subjectId: selectedSubjectId,
      type: taskForm.type,
      title: taskForm.title.trim(),
      description: taskForm.description.trim(),
      deadline: taskForm.type === 'lecture' ? '' : taskForm.deadline,
      maxScore: taskForm.type === 'lecture' ? 0 : Number(taskForm.maxScore) || 0,
      link: taskForm.link.trim()
    });
    setTaskForm({ type: subjectSection === 'syllabus' ? 'lab' : subjectSection, title: '', description: '', deadline: '', maxScore: 10, link: '' });
    setModal(null);
  };

  const handleDeleteTask = async (taskId) => {
    await deleteDoc(doc(db, 'tasks', taskId));
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    const targetSubj = lessonForm.subjectId || (semSubjects[0] && semSubjects[0].id);
    if (!targetSubj) return;
    const newId = 'les-' + Date.now();
    await setDoc(doc(db, 'schedule', newId), {
      semesterId: activeSemesterId,
      day: Number(lessonForm.day),
      week: lessonForm.week,
      time: lessonForm.time.trim() || '08:30 – 10:05',
      subjectId: targetSubj,
      type: lessonForm.type,
      room: lessonForm.room.trim() || 'Онлайн'
    });
    setModal(null);
  };

  const openEditSyllabus = () => {
    if (!selectedSubject) return;
    const syl = selectedSubject.syllabus || {};
    setSyllabusForm({
      description: syl.description || '',
      rso: syl.rso || '',
      contacts: syl.contacts || '',
      linkTitle: '',
      linkUrl: '',
      links: [...(syl.links || [])]
    });
    setModal('editSyllabus');
  };

  const handleAddSyllabusLink = () => {
    if (!syllabusForm.linkTitle.trim() || !syllabusForm.linkUrl.trim()) return;
    setSyllabusForm((prev) => ({
      ...prev,
      links: [...prev.links, { title: prev.linkTitle.trim(), url: prev.linkUrl.trim() }],
      linkTitle: '',
      linkUrl: ''
    }));
  };

  const handleSaveSyllabus = async (e) => {
    e.preventDefault();
    if (!selectedSubjectId) return;
    await setDoc(
      doc(db, 'subjects', selectedSubjectId),
      {
        syllabus: {
          description: syllabusForm.description,
          rso: syllabusForm.rso,
          contacts: syllabusForm.contacts,
          links: syllabusForm.links
        }
      },
      { merge: true }
    );
    setModal(null);
  };

  const toggleMemberRole = async (member) => {
    if (member.role === 'admin') return;
    const nextRole = member.role === 'editor' ? 'student' : 'editor';
    await setDoc(doc(db, 'members', member.id), { ...member, role: nextRole }, { merge: true });
  };

  const handlePreAddEditor = async (e) => {
    e.preventDefault();
    const clean = newEditorUsername.replace('@', '').trim().toLowerCase();
    if (!clean) return;
    await setDoc(doc(db, 'members', 'pre-' + clean), {
      name: `@${clean}`,
      username: clean,
      role: 'editor',
      joinedAt: 'Очікує входу'
    });
    setNewEditorUsername('');
    setModal(null);
  };

  const upcomingDeadlines = useMemo(() => {
    return semTasks
      .filter((t) => t.type !== 'lecture' && t.deadline)
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  }, [semTasks]);

  const dayLessons = useMemo(() => {
    return semSchedule
      .filter((l) => l.day === selectedDay && (l.week === 'all' || l.week === weekParity))
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [semSchedule, selectedDay, weekParity]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111827] text-gray-300 flex items-center justify-center text-sm">
        Завантаження даних групи...
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 pb-24 font-sans">
      <header className="sticky top-0 z-30 bg-[#17212b]/95 backdrop-blur-md border-b border-gray-800 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-base text-gray-100">UniFlow</span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-300 border border-blue-500/20">
                ЛК-52
              </span>
            </div>
            <p className="text-[11px] text-gray-400">
              {tgUser.first_name} • {effectiveRole === 'admin' ? 'Адмін' : effectiveRole === 'editor' ? 'Редактор' : 'Студент'}
            </p>
          </div>

          {realIsAdmin && (
            <div className="flex items-center bg-[#111827] p-1 rounded-xl border border-gray-800">
              {[
                { id: 'admin', label: 'Адмін' },
                { id: 'editor', label: 'Редактор' },
                { id: 'student', label: 'Студент' }
              ].map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRolePreview(r.id)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium transition ${
                    rolePreview === r.id
                      ? 'bg-[#2b5278] text-white'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="max-w-lg mx-auto mt-3 flex items-center gap-2 overflow-x-auto pb-0.5">
          {semesters.map((sem) => (
            <button
              key={sem.id}
              onClick={() => {
                setActiveSemesterId(sem.id);
                setSelectedSubjectId(null);
              }}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                activeSemesterId === sem.id
                  ? 'bg-[#2b5278] text-white border-blue-400/30'
                  : 'bg-[#1f2937] text-gray-300 border-gray-700/70 hover:bg-gray-800'
              }`}
            >
              {sem.name}
            </button>
          ))}
          {isAdmin && (
            <button
              onClick={() => setModal('newSemester')}
              className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium bg-gray-800 text-blue-300 border border-gray-700 hover:bg-gray-700 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Новий семестр
            </button>
          )}
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pt-4">
        {activeTab === 'today' && !selectedSubjectId && (
          <div className="space-y-4">
            <div className="bg-[#17212b] border border-gray-800 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs">Активний семестр</p>
                  <h2 className="text-gray-100 font-semibold text-base mt-0.5">
                    {semesters.find((s) => s.id === activeSemesterId)?.name || '3 семестр'}
                  </h2>
                </div>
                <div className="bg-[#111827] border border-gray-800 rounded-xl px-3 py-2 text-right">
                  <div className="text-base font-semibold text-blue-300 leading-none">
                    {upcomingDeadlines.filter((t) => !userProgress[t.id]?.done).length}
                  </div>
                  <div className="text-[10px] text-gray-400 mt-1">активних завдань</div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400/80" />
                  Найближчі дедлайни
                </h3>
                <span className="text-xs text-gray-500">Особисті відмітки</span>
              </div>

              {upcomingDeadlines.length === 0 ? (
                <div className="bg-[#17212b] border border-gray-800 rounded-2xl p-6 text-center text-gray-400 text-xs">
                  У цьому семестрі поки немає завдань із дедлайнами. Додайте дисципліну та завдання у вкладці «Предмети».
                </div>
              ) : (
                <div className="space-y-2.5">
                  {upcomingDeadlines.map((task) => {
                    const subj = semSubjects.find((s) => s.id === task.subjectId);
                    const badge = getDeadlineBadge(task.deadline);
                    const isDone = !!userProgress[task.id]?.done;

                    return (
                      <div
                        key={task.id}
                        className={`bg-[#17212b] border rounded-2xl p-3.5 transition ${
                          isDone ? 'border-gray-800/60 opacity-60' : 'border-gray-800'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => toggleTaskDone(task.id)}
                            className="mt-0.5 shrink-0"
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-400/80" />
                            ) : (
                              <Circle className="w-5 h-5 text-gray-500" />
                            )}
                          </button>

                          <div
                            className="flex-1 min-w-0 cursor-pointer"
                            onClick={() => {
                              if (subj) {
                                setSelectedSubjectId(subj.id);
                                setSubjectSection(task.type);
                              }
                            }}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-[11px] font-medium text-blue-300 truncate">
                                {subj ? subj.name : 'Дисципліна'}
                              </span>
                              {badge && (
                                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border shrink-0 ${badge.color}`}>
                                  {badge.text}
                                </span>
                              )}
                            </div>
                            <h4 className={`text-sm font-medium leading-snug ${isDone ? 'line-through text-gray-400' : 'text-gray-100'}`}>
                              {task.title}
                            </h4>
                            {task.description && (
                              <p className="text-xs text-gray-400 mt-1 line-clamp-2">{task.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'subjects' && !selectedSubjectId && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-100">Дисципліни семестру</h2>
              {canEdit && (
                <button
                  onClick={() => {
                    setSubjForm({ name: '', teacher: '', meetLink: '', targetScore: 75 });
                    setModal('newSubject');
                  }}
                  className="flex items-center gap-1.5 bg-[#2b5278] hover:bg-[#34628f] text-white text-xs font-medium px-3 py-2 rounded-xl transition"
                >
                  <Plus className="w-4 h-4" />
                  Додати дисципліну
                </button>
              )}
            </div>

            {semSubjects.length === 0 ? (
              <div className="bg-[#17212b] border border-gray-800 rounded-2xl p-8 text-center">
                <BookOpen className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                <p className="text-sm text-gray-300 font-medium">Дисциплін ще немає</p>
                <p className="text-xs text-gray-500 mt-1">
                  Натисніть «Додати дисципліну», щоб створити предмети для цього семестру.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {semSubjects.map((subj) => {
                  const subjTasks = semTasks.filter((t) => t.subjectId === subj.id && t.type !== 'lecture');
                  const doneCount = subjTasks.filter((t) => userProgress[t.id]?.done).length;
                  const earnedScore = subjTasks.reduce((sum, t) => sum + (Number(userProgress[t.id]?.score) || 0), 0);

                  return (
                    <div
                      key={subj.id}
                      onClick={() => {
                        setSelectedSubjectId(subj.id);
                        setSubjectSection('lab');
                      }}
                      className="bg-[#17212b] hover:bg-[#1c2834] border border-gray-800 rounded-2xl p-4 cursor-pointer transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-gray-100 text-base">{subj.name}</h3>
                          <p className="text-xs text-gray-400 mt-0.5">{subj.teacher}</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
                      </div>

                      <div className="mt-4 flex items-center justify-between text-xs">
                        <span className="text-gray-400">
                          Здано робіт: <strong className="text-gray-200">{doneCount}/{subjTasks.length}</strong>
                        </span>
                        <span className="text-blue-300 font-medium">
                          Бали: {earnedScore} / {subj.targetScore}
                        </span>
                      </div>

                      <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden mt-2">
                        <div
                          className="h-full bg-blue-400/80 rounded-full transition-all"
                          style={{
                            width: `${subjTasks.length ? Math.round((doneCount / subjTasks.length) * 100) : 0}%`
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )} 
             {selectedSubjectId && selectedSubject && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => setSelectedSubjectId(null)}
                className="flex items-center gap-1 text-xs font-medium text-blue-300 hover:text-blue-200 py-1"
              >
                <ChevronLeft className="w-4 h-4" />
                До предметів
              </button>

              <div className="flex items-center gap-2">
                {canEdit && (
                  <button
                    onClick={openEditSubject}
                    className="text-xs text-gray-300 hover:text-white flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#17212b] border border-gray-800"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Редагувати
                  </button>
                )}
                {isAdmin && (
                  <button
                    onClick={() => handleDeleteSubject(selectedSubject.id)}
                    className="text-xs text-rose-300/80 hover:text-rose-200 flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="bg-[#17212b] border border-gray-800 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-gray-100">{selectedSubject.name}</h2>
                  <p className="text-xs text-gray-400 mt-0.5">{selectedSubject.teacher}</p>
                </div>
                {selectedSubject.meetLink && (
                  <a
                    href={selectedSubject.meetLink}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 px-3 py-1.5 rounded-xl text-xs font-medium hover:bg-emerald-500/25 transition shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    На пару
                  </a>
                )}
              </div>

              {(() => {
                const subjTasks = semTasks.filter((t) => t.subjectId === selectedSubject.id && t.type !== 'lecture');
                const currentPoints = subjTasks.reduce((sum, t) => sum + (Number(userProgress[t.id]?.score) || 0), 0);
                const left = Math.max(0, selectedSubject.targetScore - currentPoints);
                return (
                  <div className="mt-3 pt-3 border-t border-gray-800 flex items-center justify-between text-xs">
                    <span className="text-gray-400 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-400/80" />
                      Мої бали: <strong className="text-gray-100">{currentPoints}</strong>
                    </span>
                    <span className="text-gray-400">
                      {left > 0 ? `До цілі (${selectedSubject.targetScore}): ще ${left} б.` : 'Цільовий бал набрано'}
                    </span>
                  </div>
                );
              })()}
            </div>

            <div className="grid grid-cols-4 gap-1 bg-[#17212b] p-1 rounded-xl border border-gray-800">
              {[
                { id: 'lab', label: 'Лаби', icon: FlaskConical },
                { id: 'practice', label: 'Практика', icon: FileText },
                { id: 'lecture', label: 'Лекції', icon: Presentation },
                { id: 'syllabus', label: 'Силлабус', icon: Info }
              ].map((sec) => {
                const Icon = sec.icon;
                return (
                  <button
                    key={sec.id}
                    onClick={() => setSubjectSection(sec.id)}
                    className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-[11px] font-medium transition ${
                      subjectSection === sec.id
                        ? 'bg-[#2b5278] text-white'
                        : 'text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-1" />
                    {sec.label}
                  </button>
                );
              })}
            </div>

            {subjectSection === 'syllabus' ? (
              <div className="bg-[#17212b] border border-gray-800 rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm text-gray-100">Силлабус та правила курсу</h3>
                  {canEdit && (
                    <button
                      onClick={openEditSyllabus}
                      className="text-xs font-medium text-blue-300 bg-blue-500/10 px-3 py-1.5 rounded-xl border border-blue-500/20"
                    >
                      Редагувати
                    </button>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-medium text-gray-400 mb-1">Опис дисципліни</h4>
                  <p className="text-sm text-gray-200 whitespace-pre-line leading-relaxed">
                    {selectedSubject.syllabus?.description || 'Не вказано'}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-800">
                  <h4 className="text-xs font-medium text-gray-400 mb-1">РСО (Критерії оцінювання)</h4>
                  <p className="text-sm text-gray-200 whitespace-pre-line leading-relaxed bg-[#111827] p-3 rounded-xl border border-gray-800">
                    {selectedSubject.syllabus?.rso || 'Не вказано'}
                  </p>
                </div>

                {selectedSubject.syllabus?.contacts && (
                  <div className="pt-3 border-t border-gray-800">
                    <h4 className="text-xs font-medium text-gray-400 mb-1">Контакти та чати</h4>
                    <p className="text-sm text-gray-200 whitespace-pre-line">{selectedSubject.syllabus.contacts}</p>
                  </div>
                )}

                {selectedSubject.syllabus?.links && selectedSubject.syllabus.links.length > 0 && (
                  <div className="pt-3 border-t border-gray-800 space-y-2">
                    <h4 className="text-xs font-medium text-gray-400">Методички та матеріали</h4>
                    {selectedSubject.syllabus.links.map((lnk, idx) => (
                      <a
                        key={idx}
                        href={lnk.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between bg-[#111827] hover:bg-gray-800 border border-gray-800 p-3 rounded-xl text-xs font-medium text-blue-300 transition"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <LinkIcon className="w-3.5 h-3.5 shrink-0" />
                          {lnk.title}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 text-gray-500" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-200">
                    {subjectSection === 'lab'
                      ? 'Лабораторні роботи'
                      : subjectSection === 'practice'
                      ? 'Практичні роботи, МКР та РГР'
                      : 'Матеріали лекцій'}
                  </h3>
                  {canEdit && (
                    <button
                      onClick={() => {
                        setTaskForm({
                          type: subjectSection,
                          title: '',
                          description: '',
                          deadline: '',
                          maxScore: 10,
                          link: ''
                        });
                        setModal('newTask');
                      }}
                      className="flex items-center gap-1 bg-[#2b5278] hover:bg-[#34628f] text-white text-xs font-medium px-3 py-1.5 rounded-xl transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Додати
                    </button>
                  )}
                </div>

                {(() => {
                  const sectionItems = semTasks.filter(
                    (t) => t.subjectId === selectedSubject.id && t.type === subjectSection
                  );
                  if (sectionItems.length === 0) {
                    return (
                      <div className="bg-[#17212b] border border-gray-800 rounded-2xl p-6 text-center text-xs text-gray-400">
                        У цьому розділі поки порожньо.
                      </div>
                    );
                  }
                  return sectionItems.map((item) => {
                    const badge = getDeadlineBadge(item.deadline);
                    const prog = userProgress[item.id] || { done: false, score: '' };

                    return (
                      <div
                        key={item.id}
                        className="bg-[#17212b] border border-gray-800 rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5">
                            {item.type !== 'lecture' && (
                              <button
                                onClick={() => toggleTaskDone(item.id)}
                                className="mt-0.5 shrink-0"
                              >
                                {prog.done ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-400/80" />
                                ) : (
                                  <Circle className="w-5 h-5 text-gray-500" />
                                )}
                              </button>
                            )}
                            <div>
                              <h4 className={`text-sm font-medium ${prog.done ? 'line-through text-gray-400' : 'text-gray-100'}`}>
                                {item.title}
                              </h4>
                              {badge && (
                                <span className={`inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full border ${badge.color}`}>
                                  Дедлайн: {badge.text}
                                </span>
                              )}
                            </div>
                          </div>

                          {canEdit && (
                            <button
                              onClick={() => handleDeleteTask(item.id)}
                              className="text-gray-500 hover:text-rose-400 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {item.description && (
                          <p className="text-xs text-gray-300 leading-relaxed">{item.description}</p>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-800">
                          {item.link ? (
                            <a
                              href={item.link}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-300 hover:text-blue-200"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              Відкрити матеріали
                            </a>
                          ) : (
                            <span className="text-[11px] text-gray-500">Без посилання</span>
                          )}

                          {item.type !== 'lecture' && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] text-gray-400">Мій бал:</span>
                              <input
                                type="number"
                                placeholder="0"
                                value={prog.score}
                                onChange={(e) => updateTaskScore(item.id, e.target.value)}
                                className="w-14 bg-[#111827] border border-gray-700 rounded-lg px-2 py-1 text-xs text-center text-gray-100 focus:outline-none focus:border-blue-400"
                              />
                              <span className="text-[11px] text-gray-500">/ {item.maxScore}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            )}
          </div>
        )}

        {activeTab === 'schedule' && !selectedSubjectId && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-100">Розклад занять</h2>
              <div className="flex items-center bg-[#17212b] p-1 rounded-xl border border-gray-800">
                <button
                  onClick={() => setWeekParity('1')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                    weekParity === '1' ? 'bg-[#2b5278] text-white' : 'text-gray-400'
                  }`}
                >
                  1 тиждень
                </button>
                <button
                  onClick={() => setWeekParity('2')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                    weekParity === '2' ? 'bg-[#2b5278] text-white' : 'text-gray-400'
                  }`}
                >
                  2 тиждень
                </button>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {DAYS_UA.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setSelectedDay(d.id)}
                  className={`py-2.5 rounded-xl text-xs font-medium border transition ${
                    selectedDay === d.id
                      ? 'bg-[#2b5278] text-white border-blue-400/30'
                      : 'bg-[#17212b] text-gray-400 border-gray-800 hover:text-gray-200'
                  }`}
                >
                  {d.short}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-400">
                {DAYS_UA.find((d) => d.id === selectedDay)?.full} ({weekParity}-й тиждень)
              </span>
              {canEdit && (
                <button
                  onClick={() => {
                    setLessonForm({
                      day: selectedDay,
                      week: 'all',
                      time: '08:30 – 10:05',
                      subjectId: semSubjects[0]?.id || '',
                      type: 'Лекція',
                      room: 'Онлайн'
                    });
                    setModal('newLesson');
                  }}
                  className="flex items-center gap-1 text-xs font-medium text-blue-300 hover:text-blue-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Додати пару
                </button>
              )}
            </div>

            {dayLessons.length === 0 ? (
              <div className="bg-[#17212b] border border-gray-800 rounded-2xl p-6 text-center text-xs text-gray-400">
                У цей день пар немає.
              </div>
            ) : (
              <div className="space-y-2.5">
                {dayLessons.map((les) => {
                  const subj = semSubjects.find((s) => s.id === les.subjectId);
                  return (
                    <div
                      key={les.id}
                      className="bg-[#17212b] border border-gray-800 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-blue-300 font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{les.time}</span>
                          <span className="px-2 py-0.5 rounded-md bg-gray-800 text-gray-300 text-[10px]">
                            {les.type}
                          </span>
                        </div>
                        <h4 className="font-semibold text-sm text-gray-100 mt-1 truncate">
                          {subj ? subj.name : 'Предмет'}
                        </h4>
                        <p className="text-xs text-gray-400 mt-0.5">{les.room}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {subj?.meetLink && (
                          <a
                            href={subj.meetLink}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-blue-500/15 text-blue-300 border border-blue-500/25 px-3 py-2 rounded-xl text-xs font-medium"
                          >
                            Увійти
                          </a>
                        )}
                        {canEdit && (
                          <button
                            onClick={() => deleteDoc(doc(db, 'schedule', les.id))}
                            className="text-gray-500 hover:text-rose-400 p-1.5"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'members' && !selectedSubjectId && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-gray-100">Учасники групи</h2>
                <p className="text-xs text-gray-400">Усі, хто заходив у міні-апп</p>
              </div>
              {isAdmin && (
                <button
                  onClick={() => setModal('addMember')}
                  className="flex items-center gap-1 bg-[#2b5278] hover:bg-[#34628f] text-white text-xs font-medium px-3 py-2 rounded-xl"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Додати за @нік
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="bg-[#17212b] border border-gray-800 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-gray-100 truncate">{m.name}</span>
                      {m.role === 'admin' && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/25">
                          Адмін
                        </span>
                      )}
                      {m.role === 'editor' && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/25">
                          Редактор
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {m.username ? `@${m.username}` : `ID: ${m.id}`} • {m.joinedAt}
                    </p>
                  </div>

                  {isAdmin && m.role !== 'admin' && (
                    <button
                      onClick={() => toggleMemberRole(m)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition shrink-0 ${
                        m.role === 'editor'
                          ? 'bg-gray-800 text-gray-300 border-gray-700'
                          : 'bg-[#2b5278] text-white border-blue-400/30'
                      }`}
                    >
                      {m.role === 'editor' ? 'Забрати права' : 'Зробити редактором'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-30 bg-[#17212b]/95 backdrop-blur-md border-t border-gray-800 px-2 py-2">
        <div className="max-w-lg mx-auto grid grid-cols-4 gap-1">
          {[
            { id: 'today', label: 'Дедлайни', icon: AlertTriangle },
            { id: 'subjects', label: 'Предмети', icon: BookOpen },
            { id: 'schedule', label: 'Розклад', icon: Calendar },
            { id: 'members', label: 'Учасники', icon: Users }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id && !selectedSubjectId;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedSubjectId(null);
                }}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition ${
                  active ? 'text-blue-300 bg-blue-500/10' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-[#17212b] border border-gray-800 rounded-2xl w-full max-w-md p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base text-gray-100">
                {modal === 'newSemester' && 'Новий семестр'}
                {modal === 'newSubject' && 'Нова дисципліна'}
                {modal === 'editSubject' && 'Редагувати дисципліну'}
                {modal === 'newTask' && 'Додати запис у розділ'}
                {modal === 'newLesson' && 'Додати пару в розклад'}
                {modal === 'editSyllabus' && 'Редагування силлабусу'}
                {modal === 'addMember' && 'Видати доступ за @username'}
              </h3>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modal === 'newSemester' && (
              <form onSubmit={handleAddSemester} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Наприклад: 4 семестр (Весна 2027)"
                  value={semName}
                  onChange={(e) => setSemName(e.target.value)}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100"
                />
                <button type="submit" className="w-full bg-[#2b5278] text-white font-medium py-2.5 rounded-xl text-sm">
                  Створити семестр
                </button>
              </form>
            )}

            {(modal === 'newSubject' || modal === 'editSubject') && (
              <form onSubmit={modal === 'newSubject' ? handleAddSubject : handleSaveSubjectEdit} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Назва дисципліни *"
                  value={subjForm.name}
                  onChange={(e) => setSubjForm({ ...subjForm, name: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100"
                />
                <input
                  type="text"
                  placeholder="Викладач"
                  value={subjForm.teacher}
                  onChange={(e) => setSubjForm({ ...subjForm, teacher: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100"
                />
                <input
                  type="url"
                  placeholder="Посилання на пару (Zoom / Meet)"
                  value={subjForm.meetLink}
                  onChange={(e) => setSubjForm({ ...subjForm, meetLink: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100"
                />
                <input
                  type="number"
                  placeholder="Цільовий бал (напр. 75)"
                  value={subjForm.targetScore}
                  onChange={(e) => setSubjForm({ ...subjForm, targetScore: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100"
                />
                <button type="submit" className="w-full bg-[#2b5278] text-white font-medium py-2.5 rounded-xl text-sm">
                  {modal === 'newSubject' ? 'Додати дисципліну' : 'Зберегти зміни'}
                </button>
              </form>
            )}

            {modal === 'newTask' && (
              <form onSubmit={handleAddTask} className="space-y-3">
                <select
                  value={taskForm.type}
                  onChange={(e) => setTaskForm({ ...taskForm, type: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100"
                >
                  <option value="lab">Лабораторна робота</option>
                  <option value="practice">Практика / МКР / РГР</option>
                  <option value="lecture">Лекція / Конспект</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Назва *"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100"
                />
                <textarea
                  rows={3}
                  placeholder="Опис / вимоги"
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-100"
                />
                {taskForm.type !== 'lecture' && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={taskForm.deadline}
                      onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                      className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-100"
                    />
                    <input
                      type="number"
                      placeholder="Макс. балів"
                      value={taskForm.maxScore}
                      onChange={(e) => setTaskForm({ ...taskForm, maxScore: e.target.value })}
                      className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-100"
                    />
                  </div>
                )}
                <input
                  type="url"
                  placeholder="Посилання на методичку / файл"
                  value={taskForm.link}
                  onChange={(e) => setTaskForm({ ...taskForm, link: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100"
                />
                <button type="submit" className="w-full bg-[#2b5278] text-white font-medium py-2.5 rounded-xl text-sm">
                  Зберегти
                </button>
              </form>
            )}

            {modal === 'newLesson' && (
              <form onSubmit={handleAddLesson} className="space-y-3">
                <select
                  value={lessonForm.subjectId}
                  onChange={(e) => setLessonForm({ ...lessonForm, subjectId: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100"
                >
                  {semSubjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={lessonForm.day}
                    onChange={(e) => setLessonForm({ ...lessonForm, day: Number(e.target.value) })}
                    className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100"
                  >
                    {DAYS_UA.map((d) => (
                      <option key={d.id} value={d.id}>{d.full}</option>
                    ))}
                  </select>
                  <select
                    value={lessonForm.week}
                    onChange={(e) => setLessonForm({ ...lessonForm, week: e.target.value })}
                    className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100"
                  >
                    <option value="all">Щотижня</option>
                    <option value="1">1-й тиждень</option>
                    <option value="2">2-й тиждень</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={lessonForm.time}
                    onChange={(e) => setLessonForm({ ...lessonForm, time: e.target.value })}
                    className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-100"
                  />
                  <select
                    value={lessonForm.type}
                    onChange={(e) => setLessonForm({ ...lessonForm, type: e.target.value })}
                    className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-100"
                  >
                    <option value="Лекція">Лекція</option>
                    <option value="Практика">Практика</option>
                    <option value="Лабораторна">Лабораторна</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-[#2b5278] text-white font-medium py-2.5 rounded-xl text-sm">
                  Додати в розклад
                </button>
              </form>
            )}

            {modal === 'editSyllabus' && (
              <form onSubmit={handleSaveSyllabus} className="space-y-3">
                <textarea
                  rows={2}
                  placeholder="Опис дисципліни"
                  value={syllabusForm.description}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, description: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-100"
                />
                <textarea
                  rows={3}
                  placeholder="РСО (бали за роботи та автомат)"
                  value={syllabusForm.rso}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, rso: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-100"
                />
                <textarea
                  rows={2}
                  placeholder="Контакти викладача / код Classroom"
                  value={syllabusForm.contacts}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, contacts: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-100"
                />
                <div className="pt-2 border-t border-gray-800 space-y-2">
                  <input
                    type="text"
                    placeholder="Назва посилання"
                    value={syllabusForm.linkTitle}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, linkTitle: e.target.value })}
                    className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-xs text-gray-100"
                  />
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://..."
                      value={syllabusForm.linkUrl}
                      onChange={(e) => setSyllabusForm({ ...syllabusForm, linkUrl: e.target.value })}
                      className="flex-1 bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-xs text-gray-100"
                    />
                    <button
                      type="button"
                      onClick={handleAddSyllabusLink}
                      className="bg-gray-800 px-3 py-2 rounded-xl text-xs font-medium text-blue-300"
                    >
                      + Додати
                    </button>
                  </div>
                </div>
                <button type="submit" className="w-full bg-[#2b5278] text-white font-medium py-2.5 rounded-xl text-sm">
                  Зберегти силлабус
                </button>
              </form>
            )}

            {modal === 'addMember' && (
              <form onSubmit={handlePreAddEditor} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="@username одногрупника"
                  value={newEditorUsername}
                  onChange={(e) => setNewEditorUsername(e.target.value)}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100"
                />
                <button type="submit" className="w-full bg-[#2b5278] text-white font-medium py-2.5 rounded-xl text-sm">
                  Видати права редактора
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}   
        
