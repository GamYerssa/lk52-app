import React, { useState, useEffect, useMemo } from 'react';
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
  Info
} from 'lucide-react';

const INITIAL_SEMESTERS = [
  { id: 'sem-3', name: '3 семестр (Осінь 2026)' }
];

const INITIAL_SUBJECTS = [
  {
    id: 'subj-el',
    semesterId: 'sem-3',
    name: 'Електроніка',
    teacher: 'Доц. Коваленко О.В.',
    meetLink: 'https://zoom.us',
    targetScore: 90,
    syllabus: {
      description: 'Аналогова та цифрова схемотехніка, операційні підсилювачі, випрямлячі та логічні елементи.',
      rso: 'Лабораторні роботи (1–5) — по 8 балів (разом 40)\nРГР (2 частини) — 20 балів\nКонтрольні роботи — 20 балів\nЕкзамен / Автомат — 20 балів (автомат від 75 балів)',
      contacts: 'Telegram викладача: @electronics_kpi',
      links: [
        { title: 'Методичка до лабораторних (Google Drive)', url: 'https://drive.google.com' }
      ]
    }
  },
  {
    id: 'subj-tza',
    semesterId: 'sem-3',
    name: 'Технічні засоби автоматизації',
    teacher: 'Ст. викл. Мельник І.П.',
    meetLink: 'https://meet.google.com',
    targetScore: 85,
    syllabus: {
      description: 'Датчики технологічних параметрів, регулятори ІТМ-11, виконавчі механізми та контури керування.',
      rso: 'Лабораторні роботи (1–5) — 45 балів\nРГР — 25 балів\nМКР №1 та МКР №2 — по 15 балів',
      contacts: 'Google Classroom: код курсу tza2026',
      links: [
        { title: 'Конспект лекцій (1–12)', url: 'https://drive.google.com' }
      ]
    }
  },
  {
    id: 'subj-vm',
    semesterId: 'sem-3',
    name: 'Вища математика',
    teacher: 'Проф. Бондаренко С.М.',
    meetLink: 'https://zoom.us',
    targetScore: 75,
    syllabus: {
      description: 'Кратні, криволінійні та поверхневі інтеграли, теорія поля, ряди.',
      rso: 'МКР №1 та МКР №2 — по 20 балів\nІСЗ — 20 балів\nЕкзамен — 40 балів',
      contacts: 'Консультації щочетверга о 16:00 в Zoom',
      links: [
        { title: 'Збірник задач', url: 'https://drive.google.com' }
      ]
    }
  }
];

const getRelativeDate = (daysOffset) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
};

const INITIAL_TASKS = [
  {
    id: 't-1',
    semesterId: 'sem-3',
    subjectId: 'subj-el',
    type: 'lab',
    title: 'Лабораторна робота №5: Дослідження тригерів',
    description: 'Зібрати схему в LTspice, зняти часові діаграми та оформити протокол.',
    deadline: getRelativeDate(1),
    maxScore: 8,
    link: 'https://drive.google.com'
  },
  {
    id: 't-2',
    semesterId: 'sem-3',
    subjectId: 'subj-tza',
    type: 'practice',
    title: 'РГР: Контури регулювання пастеризації молока',
    description: 'Перевірити позначення на схемі, таблицю приладів, рамки та автозміст у Word.',
    deadline: getRelativeDate(3),
    maxScore: 25,
    link: ''
  },
  {
    id: 't-3',
    semesterId: 'sem-3',
    subjectId: 'subj-vm',
    type: 'practice',
    title: 'Захист ІСЗ (осінній семестр)',
    description: 'Підготувати розв’язки всіх задач та теорію по криволінійних інтегралах.',
    deadline: getRelativeDate(5),
    maxScore: 20,
    link: ''
  },
  {
    id: 't-4',
    semesterId: 'sem-3',
    subjectId: 'subj-tza',
    type: 'lecture',
    title: 'Лекція 10: Схеми керування електродвигунами',
    description: 'Схема реверсивного пуску та блокування для підготовки до МКР.',
    deadline: '',
    maxScore: 0,
    link: 'https://drive.google.com'
  }
];

const INITIAL_SCHEDULE = [
  { id: 's-1', semesterId: 'sem-3', day: 1, week: 'all', time: '08:30 – 10:05', subjectId: 'subj-el', type: 'Лекція', room: 'Онлайн (Zoom)' },
  { id: 's-2', semesterId: 'sem-3', day: 1, week: '1', time: '10:25 – 12:00', subjectId: 'subj-tza', type: 'Лабораторна', room: 'Онлайн (Meet)' },
  { id: 's-3', semesterId: 'sem-3', day: 2, week: 'all', time: '10:25 – 12:00', subjectId: 'subj-vm', type: 'Практика', room: 'Онлайн (Zoom)' },
  { id: 's-4', semesterId: 'sem-3', day: 3, week: '2', time: '12:20 – 13:55', subjectId: 'subj-el', type: 'Лабораторна', room: 'Онлайн (Zoom)' },
  { id: 's-5', semesterId: 'sem-3', day: 4, week: 'all', time: '08:30 – 10:05', subjectId: 'subj-tza', type: 'Лекція', room: 'Онлайн (Meet)' },
  { id: 's-6', semesterId: 'sem-3', day: 5, week: '1', time: '10:25 – 12:00', subjectId: 'subj-vm', type: 'Лекція', room: 'Онлайн (Zoom)' }
];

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
    id: 'admin-local',
    first_name: 'Єгор',
    last_name: 'П’ятецький',
    username: 'yehor_lk52'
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
          username: u.username || ''
        });
      }
    }
  }, []);

  const loadState = (key, fallback) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  };

  const [semesters, setSemesters] = useState(() => loadState('uf_semesters_v2', INITIAL_SEMESTERS));
  const [activeSemesterId, setActiveSemesterId] = useState(() => loadState('uf_active_sem_v2', 'sem-3'));
  const [subjects, setSubjects] = useState(() => loadState('uf_subjects_v2', INITIAL_SUBJECTS));
  const [tasks, setTasks] = useState(() => loadState('uf_tasks_v2', INITIAL_TASKS));
  const [schedule, setSchedule] = useState(() => loadState('uf_schedule_v2', INITIAL_SCHEDULE));
  const [userProgress, setUserProgress] = useState(() => loadState('uf_progress_v2', {}));
  const [members, setMembers] = useState(() =>
    loadState('uf_members_v2', [
      { id: 'admin-local', name: 'Єгор П’ятецький', username: 'yehor_lk52', role: 'admin', joinedAt: 'Сьогодні' }
    ])
  );

  const [roleOverride, setRoleOverride] = useState('admin');

  useEffect(() => {
    setMembers((prev) => {
      const exists = prev.find((m) => m.id === tgUser.id || (tgUser.username && m.username === tgUser.username));
      if (exists) {
        return prev.map((m) =>
          m.id === exists.id
            ? { ...m, id: tgUser.id, name: `${tgUser.first_name} ${tgUser.last_name}`.trim(), username: tgUser.username || m.username }
            : m
        );
      }
      const isFirst = prev.length === 0;
      return [
        ...prev,
        {
          id: tgUser.id,
          name: `${tgUser.first_name} ${tgUser.last_name}`.trim(),
          username: tgUser.username,
          role: isFirst ? 'admin' : 'student',
          joinedAt: new Date().toLocaleDateString('uk-UA')
        }
      ];
    });
  }, [tgUser]);

  useEffect(() => { localStorage.setItem('uf_semesters_v2', JSON.stringify(semesters)); }, [semesters]);
  useEffect(() => { localStorage.setItem('uf_active_sem_v2', JSON.stringify(activeSemesterId)); }, [activeSemesterId]);
  useEffect(() => { localStorage.setItem('uf_subjects_v2', JSON.stringify(subjects)); }, [subjects]);
  useEffect(() => { localStorage.setItem('uf_tasks_v2', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('uf_schedule_v2', JSON.stringify(schedule)); }, [schedule]);
  useEffect(() => { localStorage.setItem('uf_progress_v2', JSON.stringify(userProgress)); }, [userProgress]);
  useEffect(() => { localStorage.setItem('uf_members_v2', JSON.stringify(members)); }, [members]);

  const canEdit = roleOverride === 'admin' || roleOverride === 'editor';
  const isAdmin = roleOverride === 'admin';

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

    if (diffDays < 0) return { text: `Прострочено (${Math.abs(diffDays)} дн.)`, color: 'bg-red-500/20 text-red-300 border-red-500/40' };
    if (diffDays === 0) return { text: 'Сьогодні!', color: 'bg-red-500/20 text-red-300 border-red-500/40' };
    if (diffDays === 1) return { text: 'Завтра', color: 'bg-orange-500/20 text-orange-300 border-orange-500/40' };
    if (diffDays <= 3) return { text: `Через ${diffDays} дн.`, color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
    return { text: target.toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' }), color: 'bg-slate-800 text-slate-300 border-slate-700' };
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

  const handleAddSemester = (e) => {
    e.preventDefault();
    if (!semName.trim()) return;
    const newId = 'sem-' + Date.now();
    setSemesters((prev) => [...prev, { id: newId, name: semName.trim() }]);
    setActiveSemesterId(newId);
    setSelectedSubjectId(null);
    setSemName('');
    setModal(null);
  };

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!subjForm.name.trim()) return;
    const newSubj = {
      id: 'subj-' + Date.now(),
      semesterId: activeSemesterId,
      name: subjForm.name.trim(),
      teacher: subjForm.teacher.trim() || 'Викладача не вказано',
      meetLink: subjForm.meetLink.trim(),
      targetScore: Number(subjForm.targetScore) || 75,
      syllabus: {
        description: 'Опис курсу ще не заповнено.',
        rso: 'Критерії оцінювання (РСО) ще не додано.',
        contacts: '',
        links: []
      }
    };
    setSubjects((prev) => [...prev, newSubj]);
    setSubjForm({ name: '', teacher: '', meetLink: '', targetScore: 75 });
    setModal(null);
  };

  const handleDeleteSubject = (id) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    setTasks((prev) => prev.filter((t) => t.subjectId !== id));
    setSchedule((prev) => prev.filter((l) => l.subjectId !== id));
    if (selectedSubjectId === id) setSelectedSubjectId(null);
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!taskForm.title.trim() || !selectedSubjectId) return;
    const newTask = {
      id: 'task-' + Date.now(),
      semesterId: activeSemesterId,
      subjectId: selectedSubjectId,
      type: taskForm.type,
      title: taskForm.title.trim(),
      description: taskForm.description.trim(),
      deadline: taskForm.type === 'lecture' ? '' : taskForm.deadline,
      maxScore: taskForm.type === 'lecture' ? 0 : Number(taskForm.maxScore) || 0,
      link: taskForm.link.trim()
    };
    setTasks((prev) => [newTask, ...prev]);
    setTaskForm({ type: subjectSection === 'syllabus' ? 'lab' : subjectSection, title: '', description: '', deadline: '', maxScore: 10, link: '' });
    setModal(null);
  };

  const handleDeleteTask = (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleAddLesson = (e) => {
    e.preventDefault();
    const targetSubj = lessonForm.subjectId || (semSubjects[0] && semSubjects[0].id);
    if (!targetSubj) return;
    const newLesson = {
      id: 'les-' + Date.now(),
      semesterId: activeSemesterId,
      day: Number(lessonForm.day),
      week: lessonForm.week,
      time: lessonForm.time.trim() || '08:30 – 10:05',
      subjectId: targetSubj,
      type: lessonForm.type,
      room: lessonForm.room.trim() || 'Онлайн'
    };
    setSchedule((prev) => [...prev, newLesson]);
    setModal(null);
  };

  const openEditSyllabus = () => {
    if (!selectedSubject) return;
    setSyllabusForm({
      description: selectedSubject.syllabus.description || '',
      rso: selectedSubject.syllabus.rso || '',
      contacts: selectedSubject.syllabus.contacts || '',
      linkTitle: '',
      linkUrl: '',
      links: [...(selectedSubject.syllabus.links || [])]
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

  const handleSaveSyllabus = (e) => {
    e.preventDefault();
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === selectedSubjectId
          ? {
              ...s,
              syllabus: {
                description: syllabusForm.description,
                rso: syllabusForm.rso,
                contacts: syllabusForm.contacts,
                links: syllabusForm.links
              }
            }
          : s
      )
    );
    setModal(null);
  };

  const toggleMemberRole = (memberId) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId || m.role === 'admin') return m;
        return { ...m, role: m.role === 'editor' ? 'student' : 'editor' };
      })
    );
  };

  const handlePreAddEditor = (e) => {
    e.preventDefault();
    const clean = newEditorUsername.replace('@', '').trim();
    if (!clean) return;
    setMembers((prev) => [
      ...prev,
      {
        id: 'pre-' + Date.now(),
        name: `@${clean}`,
        username: clean,
        role: 'editor',
        joinedAt: 'Запрошений'
      }
    ]);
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
    return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24 font-sans selection:bg-indigo-500 selection:text-white">
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-white">UniFlow</span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                ЛК-52
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {tgUser.first_name} • {roleOverride === 'admin' ? 'Адмін' : roleOverride === 'editor' ? 'Редактор' : 'Студент'}
            </p>
          </div>

          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            {[
              { id: 'admin', label: 'Адмін' },
              { id: 'editor', label: 'Редактор' },
              { id: 'student', label: 'Студент' }
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => setRoleOverride(r.id)}
                className={`px-2 py-1 rounded-lg text-[11px] font-medium transition ${
                  roleOverride === r.id
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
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
                  ? 'bg-white text-slate-950 border-white shadow-sm'
                  : 'bg-slate-800/70 text-slate-300 border-slate-700/70 hover:bg-slate-800'
              }`}
            >
              {sem.name}
            </button>
          ))}
          {isAdmin && (
            <button
              onClick={() => setModal('newSemester')}
              className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 hover:bg-indigo-600/30 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Новий семестр
            </button>
          )}
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pt-4">
        {activeTab === 'today' && !selectedSubjectId && (
          <div className="space-y-5">
            <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-indigo-100 text-xs font-medium">Активний семестр</p>
                  <h2 className="text-white font-bold text-lg mt-0.5">
                    {semesters.find((s) => s.id === activeSemesterId)?.name}
                  </h2>
                </div>
                <div className="bg-white/15 backdrop-blur-sm rounded-xl px-3 py-2 text-right">
                  <div className="text-lg font-bold text-white leading-none">
                    {upcomingDeadlines.filter((t) => !userProgress[t.id]?.done).length}
                  </div>
                  <div className="text-[10px] text-indigo-100 mt-1">активних завдань</div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  Найближчі дедлайни
                </h3>
                <span className="text-xs text-slate-400">Особисті відмітки</span>
              </div>

              {upcomingDeadlines.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-slate-400 text-sm">
                  У цьому семестрі поки немає завдань із дедлайнами.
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
                        className={`bg-slate-900 border rounded-2xl p-3.5 transition ${
                          isDone ? 'border-slate-800/60 opacity-60' : 'border-slate-800'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => toggleTaskDone(task.id)}
                            className="mt-0.5 text-indigo-400 hover:text-indigo-300 shrink-0"
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-500" />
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
                              <span className="text-[11px] font-semibold text-indigo-400 truncate">
                                {subj ? subj.name : 'Дисципліна'}
                              </span>
                              {badge && (
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${badge.color}`}>
                                  {badge.text}
                                </span>
                              )}
                            </div>
                            <h4 className={`text-sm font-semibold leading-snug ${isDone ? 'line-through text-slate-400' : 'text-white'}`}>
                              {task.title}
                            </h4>
                            {task.description && (
                              <p className="text-xs text-slate-400 mt-1 line-clamp-2">{task.description}</p>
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
              <h2 className="text-base font-bold text-white">Дисципліни семестру</h2>
              {canEdit && (
                <button
                  onClick={() => setModal('newSubject')}
                  className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-2 rounded-xl transition"
                >
                  <Plus className="w-4 h-4" />
                  Додати дисципліну
                </button>
              )}
            </div>

            {semSubjects.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
                <BookOpen className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-300 font-medium">Дисциплін ще немає</p>
                <p className="text-xs text-slate-500 mt-1">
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
                      className="bg-slate-900 hover:bg-slate-900/80 border border-slate-800 rounded-2xl p-4 cursor-pointer transition active:scale-[0.99]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-white text-base">{subj.name}</h3>
                          <p className="text-xs text-slate-400 mt-0.5">{subj.teacher}</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                      </div>

                      <div className="mt-4 flex items-center justify-between text-xs">
                        <span className="text-slate-400">
                          Здано робіт: <strong className="text-slate-200">{doneCount}/{subjTasks.length}</strong>
                        </span>
                        <span className="text-indigo-400 font-semibold">
                          Бали: {earnedScore} / {subj.targetScore}
                        </span>
                      </div>

                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-2">
                        <div
                          className="h-full bg-indigo-500 rounded-full transition-all"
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
                className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 py-1"
              >
                <ChevronLeft className="w-4 h-4" />
                До списку предметів
              </button>

              {isAdmin && (
                <button
                  onClick={() => handleDeleteSubject(selectedSubject.id)}
                  className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Видалити предмет
                </button>
              )}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-white">{selectedSubject.name}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{selectedSubject.teacher}</p>
                </div>
                {selectedSubject.meetLink && (
                  <a
                    href={selectedSubject.meetLink}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-xs font-semibold hover:bg-emerald-600/30 transition shrink-0"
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
                  <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-400" />
                      Мої бали: <strong className="text-white">{currentPoints}</strong>
                    </span>
                    <span className="text-slate-400">
                      {left > 0 ? `До цілі (${selectedSubject.targetScore}): ще ${left} б.` : 'Цільовий бал набрано!'}
                    </span>
                  </div>
                );
              })()}
            </div>

            <div className="grid grid-cols-4 gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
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
                    className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-[11px] font-semibold transition ${
                      subjectSection === sec.id
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-1" />
                    {sec.label}
                  </button>
                );
              })}
            </div>

            {subjectSection === 'syllabus' ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-white">Силлабус та правила курсу</h3>
                  {canEdit && (
                    <button
                      onClick={openEditSyllabus}
                      className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 px-3 py-1.5 rounded-xl border border-indigo-500/30"
                    >
                      Редагувати
                    </button>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Опис дисципліни</h4>
                  <p className="text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                    {selectedSubject.syllabus.description || 'Не вказано'}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">РСО (Критерії оцінювання)</h4>
                  <p className="text-sm text-slate-200 whitespace-pre-line leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                    {selectedSubject.syllabus.rso || 'Не вказано'}
                  </p>
                </div>

                {selectedSubject.syllabus.contacts && (
                  <div className="pt-3 border-t border-slate-800">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Контакти та чати</h4>
                    <p className="text-sm text-slate-200 whitespace-pre-line">{selectedSubject.syllabus.contacts}</p>
                  </div>
                )}

                {selectedSubject.syllabus.links && selectedSubject.syllabus.links.length > 0 && (
                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Методички та матеріали</h4>
                    {selectedSubject.syllabus.links.map((lnk, idx) => (
                      <a
                        key={idx}
                        href={lnk.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between bg-slate-950 hover:bg-slate-800 border border-slate-800 p-3 rounded-xl text-xs font-medium text-indigo-300 transition"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <LinkIcon className="w-3.5 h-3.5 shrink-0" />
                          {lnk.title}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-200">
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
                      className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-1.5 rounded-xl transition"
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
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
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
                        className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5">
                            {item.type !== 'lecture' && (
                              <button
                                onClick={() => toggleTaskDone(item.id)}
                                className="mt-0.5 shrink-0"
                              >
                                {prog.done ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                ) : (
                                  <Circle className="w-5 h-5 text-slate-500" />
                                )}
                              </button>
                            )}
                            <div>
                              <h4 className={`text-sm font-bold ${prog.done ? 'line-through text-slate-400' : 'text-white'}`}>
                                {item.title}
                              </h4>
                              {badge && (
                                <span className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.color}`}>
                                  Дедлайн: {badge.text}
                                </span>
                              )}
                            </div>
                          </div>

                          {canEdit && (
                            <button
                              onClick={() => handleDeleteTask(item.id)}
                              className="text-slate-500 hover:text-red-400 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {item.description && (
                          <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                          {item.link ? (
                            <a
                              href={item.link}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              Відкрити матеріали
                            </a>
                          ) : (
                            <span className="text-[11px] text-slate-500">Без прикріпленого посилання</span>
                          )}

                          {item.type !== 'lecture' && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] text-slate-400">Мій бал:</span>
                              <input
                                type="number"
                                placeholder="0"
                                value={prog.score}
                                onChange={(e) => updateTaskScore(item.id, e.target.value)}
                                className="w-14 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-center text-white focus:outline-none focus:border-indigo-500"
                              />
                              <span className="text-[11px] text-slate-500">/ {item.maxScore}</span>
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
              <h2 className="text-base font-bold text-white">Розклад занять</h2>
              <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setWeekParity('1')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    weekParity === '1' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                  }`}
                >
                  1 тиждень
                </button>
                <button
                  onClick={() => setWeekParity('2')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    weekParity === '2' ? 'bg-indigo-600 text-white' : 'text-slate-400'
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
                  className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                    selectedDay === d.id
                      ? 'bg-white text-slate-950 border-white'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {d.short}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">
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
                  className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Додати пару
                </button>
              )}
            </div>

            {dayLessons.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
                У цей день пар немає — можна спокійно робити лаби.
              </div>
            ) : (
              <div className="space-y-2.5">
                {dayLessons.map((les) => {
                  const subj = semSubjects.find((s) => s.id === les.subjectId);
                  return (
                    <div
                      key={les.id}
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-indigo-400 font-semibold">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{les.time}</span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px]">
                            {les.type}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-white mt-1 truncate">
                          {subj ? subj.name : 'Видалений предмет'}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">{les.room}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {subj?.meetLink && (
                          <a
                            href={subj.meetLink}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-indigo-600/30"
                          >
                            Увійти
                          </a>
                        )}
                        {canEdit && (
                          <button
                            onClick={() => setSchedule((prev) => prev.filter((x) => x.id !== les.id))}
                            className="text-slate-500 hover:text-red-400 p-1.5"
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
                <h2 className="text-base font-bold text-white">Учасники групи</h2>
                <p className="text-xs text-slate-400">Усі, хто відкривав цей міні-апп</p>
              </div>
              {isAdmin && (
                <button
                  onClick={() => setModal('addMember')}
                  className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-2 rounded-xl"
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
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white truncate">{m.name}</span>
                      {m.role === 'admin' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          Адмін
                        </span>
                      )}
                      {m.role === 'editor' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          Редактор
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {m.username ? `@${m.username}` : `ID: ${m.id}`} • {m.joinedAt}
                    </p>
                  </div>

                  {isAdmin && m.role !== 'admin' && (
                    <button
                      onClick={() => toggleMemberRole(m.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition shrink-0 ${
                        m.role === 'editor'
                          ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                          : 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-500'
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
            <nav className="fixed bottom-0 inset-x-0 z-30 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-2 py-2">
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
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition ${
                  active ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-slate-200'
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
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white">
                {modal === 'newSemester' && 'Новий семестр'}
                {modal === 'newSubject' && 'Нова дисципліна'}
                {modal === 'newTask' && 'Додати запис у розділ'}
                {modal === 'newLesson' && 'Додати пару в розклад'}
                {modal === 'editSyllabus' && 'Редагування силлабусу'}
                {modal === 'addMember' && 'Видати доступ за @username'}
              </h3>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modal === 'newSemester' && (
              <form onSubmit={handleAddSemester} className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Назва семестру</label>
                  <input
                    type="text"
                    required
                    placeholder="Наприклад: 4 семестр (Весна 2027)"
                    value={semName}
                    onChange={(e) => setSemName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-sm">
                  Створити семестр
                </button>
              </form>
            )}

            {modal === 'newSubject' && (
              <form onSubmit={handleAddSubject} className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Назва дисципліни *</label>
                  <input
                    type="text"
                    required
                    placeholder="Наприклад: Метрологія"
                    value={subjForm.name}
                    onChange={(e) => setSubjForm({ ...subjForm, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Викладач</label>
                  <input
                    type="text"
                    placeholder="ПІБ викладача"
                    value={subjForm.teacher}
                    onChange={(e) => setSubjForm({ ...subjForm, teacher: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Посилання на пару (Zoom / Meet)</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={subjForm.meetLink}
                    onChange={(e) => setSubjForm({ ...subjForm, meetLink: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Цільовий бал (напр. 75 або 90 для автомата)</label>
                  <input
                    type="number"
                    value={subjForm.targetScore}
                    onChange={(e) => setSubjForm({ ...subjForm, targetScore: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-sm">
                  Додати дисципліну
                </button>
              </form>
            )}

            {modal === 'newTask' && (
              <form onSubmit={handleAddTask} className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Розділ</label>
                  <select
                    value={taskForm.type}
                    onChange={(e) => setTaskForm({ ...taskForm, type: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  >
                    <option value="lab">Лабораторна робота</option>
                    <option value="practice">Практика / МКР / РГР</option>
                    <option value="lecture">Лекція / Конспект</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Назва *</label>
                  <input
                    type="text"
                    required
                    placeholder="Наприклад: Лабораторна №4"
                    value={taskForm.title}
                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Опис / вимоги</label>
                  <textarea
                    rows={3}
                    placeholder="Що саме потрібно зробити..."
                    value={taskForm.description}
                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                {taskForm.type !== 'lecture' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Дедлайн</label>
                      <input
                        type="date"
                        value={taskForm.deadline}
                        onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Макс. балів</label>
                      <input
                        type="number"
                        value={taskForm.maxScore}
                        onChange={(e) => setTaskForm({ ...taskForm, maxScore: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                      />
                    </div>
                  </div>
                )}
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Посилання на методичку / файл</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={taskForm.link}
                    onChange={(e) => setTaskForm({ ...taskForm, link: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-sm">
                  Зберегти
                </button>
              </form>
            )}

            {modal === 'newLesson' && (
              <form onSubmit={handleAddLesson} className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Дисципліна</label>
                  <select
                    value={lessonForm.subjectId}
                    onChange={(e) => setLessonForm({ ...lessonForm, subjectId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  >
                    {semSubjects.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">День тижня</label>
                    <select
                      value={lessonForm.day}
                      onChange={(e) => setLessonForm({ ...lessonForm, day: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                    >
                      {DAYS_UA.map((d) => (
                        <option key={d.id} value={d.id}>{d.full}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Тиждень</label>
                    <select
                      value={lessonForm.week}
                      onChange={(e) => setLessonForm({ ...lessonForm, week: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                    >
                      <option value="all">Щотижня</option>
                      <option value="1">1-й (чисельник)</option>
                      <option value="2">2-й (знаменник)</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Час пари</label>
                    <input
                      type="text"
                      value={lessonForm.time}
                      onChange={(e) => setLessonForm({ ...lessonForm, time: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Тип</label>
                    <select
                      value={lessonForm.type}
                      onChange={(e) => setLessonForm({ ...lessonForm, type: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    >
                      <option value="Лекція">Лекція</option>
                      <option value="Практика">Практика</option>
                      <option value="Лабораторна">Лабораторна</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-sm">
                  Додати в розклад
                </button>
              </form>
            )}

            {modal === 'editSyllabus' && (
              <form onSubmit={handleSaveSyllabus} className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Опис дисципліни</label>
                  <textarea
                    rows={2}
                    value={syllabusForm.description}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, description: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">РСО (бали за роботи та автомат)</label>
                  <textarea
                    rows={3}
                    value={syllabusForm.rso}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, rso: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Контакти викладача / код Classroom</label>
                  <textarea
                    rows={2}
                    value={syllabusForm.contacts}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, contacts: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <label className="text-xs text-slate-400 block">Додати посилання (методичка, диск)</label>
                  <input
                    type="text"
                    placeholder="Назва посилання"
                    value={syllabusForm.linkTitle}
                    onChange={(e) => setSyllabusForm({ ...syllabusForm, linkTitle: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://..."
                      value={syllabusForm.linkUrl}
                      onChange={(e) => setSyllabusForm({ ...syllabusForm, linkUrl: e.target.value })}
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddSyllabusLink}
                      className="bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-xl text-xs font-semibold text-indigo-300"
                    >
                      + Додати
                    </button>
                  </div>
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-sm">
                  Зберегти силлабус
                </button>
              </form>
            )}

            {modal === 'addMember' && (
              <form onSubmit={handlePreAddEditor} className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Telegram @username одногрупника</label>
                  <input
                    type="text"
                    required
                    placeholder="@username"
                    value={newEditorUsername}
                    onChange={(e) => setNewEditorUsername(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-sm">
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
