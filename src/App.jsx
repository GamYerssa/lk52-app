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
  BookOpen,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Plus,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  FileText,
  FlaskConical,
  Presentation,
  Info,
  Trash2,
  Pencil,
  Users,
  X,
  Link as LinkIcon,
  Award,
  ListChecks,
  BarChart3,
  StickyNote,
  Search
} from 'lucide-react';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const ROOT_ADMIN_USERNAMES = ['calverique'];

const GROUPS = [
  { id: 'lk52', label: 'ЛК-52' },
  { id: 'lk51', label: 'ЛК-51' }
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
    id: 'local-admin',
    first_name: 'Адмін',
    last_name: '',
    username: ROOT_ADMIN_USERNAMES[0] || 'admin'
  });

  const [rolePreview, setRolePreview] = useState('admin');
  const [activeGroup, setActiveGroup] = useState(() => localStorage.getItem('uniflow_group') || 'lk52');
  const [dbError, setDbError] = useState('');

  const [semesters, setSemesters] = useState([]);
  const [activeSemesterId, setActiveSemesterId] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [members, setMembers] = useState([]);
  const [customLists, setCustomLists] = useState([]);
  const [allProgress, setAllProgress] = useState({});
  const [loading, setLoading] = useState(true);
  const [membersLoaded, setMembersLoaded] = useState(false);

  const [localNotes, setLocalNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('uniflow_notes') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('uniflow_notes', JSON.stringify(localNotes));
  }, [localNotes]);

  useEffect(() => {
    localStorage.setItem('uniflow_group', activeGroup);
  }, [activeGroup]);

  // 1. Инициализация Telegram WebApp
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      if (tg.initDataUnsafe?.user) {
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

  // 2. Подписка на все коллекции Firestore
  useEffect(() => {
    const fallbackTimer = setTimeout(() => setLoading(false), 3000);

    const unsubSem = onSnapshot(
      collection(db, 'semesters'),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, group: 'lk52', ...d.data() }))
          .sort((a, b) => (a.order || 0) - (b.order || 0));

        if (!list.some((s) => (s.group || 'lk52') === 'lk52')) {
          setDoc(doc(db, 'semesters', 'sem-3'), {
            group: 'lk52',
            name: '3 семестр',
            startDate: '2026-09-01',
            order: 1
          }).catch(() => {});
        }
        if (!list.some((s) => s.group === 'lk51')) {
          setDoc(doc(db, 'semesters', 'sem-lk51-3'), {
            group: 'lk51',
            name: '3 семестр',
            startDate: '2026-09-01',
            order: 1
          }).catch(() => {});
        }
        setSemesters(list);
        setLoading(false);
        clearTimeout(fallbackTimer);
      },
      (err) => {
        setDbError('Помилка підключення до бази: ' + err.message);
        setLoading(false);
        clearTimeout(fallbackTimer);
      }
    );

    const unsubSubj = onSnapshot(collection(db, 'subjects'), (snap) => {
      setSubjects(snap.docs.map((d) => ({ id: d.id, group: 'lk52', ...d.data() })));
    });

    const unsubTasks = onSnapshot(collection(db, 'tasks'), (snap) => {
      setTasks(snap.docs.map((d) => ({ id: d.id, group: 'lk52', ...d.data() })));
    });

    const unsubSched = onSnapshot(collection(db, 'schedule'), (snap) => {
      setSchedule(snap.docs.map((d) => ({ id: d.id, group: 'lk52', ...d.data() })));
    });

    const unsubMembers = onSnapshot(
      collection(db, 'members'),
      (snap) => {
        setMembers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setMembersLoaded(true);
      },
      (err) => {
        setDbError('Помилка завантаження учасників: ' + err.message);
        setMembersLoaded(true);
      }
    );

    const unsubLists = onSnapshot(collection(db, 'lists'), (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, group: 'lk52', ...d.data() }))
        .sort((a, b) => (a.order || 0) - (b.order || 0));

      if (!list.some((l) => l.id === 'group-list')) {
        setDoc(doc(db, 'lists', 'group-list'), {
          group: 'lk52',
          title: 'Список групи ЛК-52',
          isMain: true,
          order: 0,
          items: []
        }).catch(() => {});
      }
      if (!list.some((l) => l.id === 'group-list-lk51')) {
        setDoc(doc(db, 'lists', 'group-list-lk51'), {
          group: 'lk51',
          title: 'Список групи ЛК-51',
          isMain: true,
          order: 0,
          items: []
        }).catch(() => {});
      }
      setCustomLists(list);
    });

    const unsubProg = onSnapshot(collection(db, 'progress'), (snap) => {
      const map = {};
      snap.docs.forEach((d) => {
        map[d.id] = d.data();
      });
      setAllProgress(map);
    });

    return () => {
      clearTimeout(fallbackTimer);
      unsubSem();
      unsubSubj();
      unsubTasks();
      unsubSched();
      unsubMembers();
      unsubLists();
      unsubProg();
    };
  }, []);

  // 3. Авторегистрация и сохранение ролей при входе
  useEffect(() => {
    if (!membersLoaded || !tgUser.id || tgUser.id === 'local-admin') return;

    const uname = (tgUser.username || '').toLowerCase();
    const isRoot = ROOT_ADMIN_USERNAMES.includes(uname);
    const fullName = `${tgUser.first_name} ${tgUser.last_name}`.trim();

    const existingById = members.find((m) => m.id === tgUser.id);
    const existingByUname = uname
      ? members.find((m) => m.id !== tgUser.id && (m.username || '').toLowerCase() === uname)
      : null;

    if (existingById) {
      const patch = {};
      if (fullName && existingById.name !== fullName) patch.name = fullName;
      if (uname && existingById.username !== uname) patch.username = uname;
      if (isRoot && existingById.role !== 'admin') patch.role = 'admin';
      if (Object.keys(patch).length > 0) {
        setDoc(doc(db, 'members', tgUser.id), patch, { merge: true }).catch(() => {});
      }
      return;
    }

    if (existingByUname) {
      const inheritedRole = isRoot ? 'admin' : existingByUname.role || 'student';
      if (existingByUname.id.startsWith('pre-')) {
        deleteDoc(doc(db, 'members', existingByUname.id)).catch(() => {});
      }
      setDoc(
        doc(db, 'members', tgUser.id),
        {
          id: tgUser.id,
          name: fullName,
          username: uname,
          role: inheritedRole,
          group: existingByUname.group || activeGroup,
          joinedAt: new Date().toLocaleDateString('uk-UA')
        },
        { merge: true }
      ).catch(() => {});
      return;
    }

    setDoc(
      doc(db, 'members', tgUser.id),
      {
        id: tgUser.id,
        name: fullName,
        username: uname,
        role: isRoot ? 'admin' : 'student',
        group: activeGroup,
        joinedAt: new Date().toLocaleDateString('uk-UA')
      },
      { merge: true }
    ).catch(() => {});
  }, [membersLoaded, tgUser, members]);

  const realRole = useMemo(() => {
    const uname = (tgUser.username || '').toLowerCase();
    if (ROOT_ADMIN_USERNAMES.includes(uname)) return 'admin';
    const byId = members.find((m) => m.id === tgUser.id);
    if (byId?.role) return byId.role;
    const byUname = uname ? members.find((m) => (m.username || '').toLowerCase() === uname) : null;
    if (byUname?.role) return byUname.role;
    return 'student';
  }, [tgUser, members]);

  const realIsAdmin = realRole === 'admin';
  const effectiveRole = realIsAdmin ? rolePreview : realRole;
  const isAdmin = effectiveRole === 'admin';
  const canEdit = effectiveRole === 'admin' || effectiveRole === 'editor';

  const [activeTab, setActiveTab] = useState('today');
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [subjectSection, setSubjectSection] = useState('lab');
  const [showDoneDeadlines, setShowDoneDeadlines] = useState(false);

  const [selectedDay, setSelectedDay] = useState(() => {
    const d = new Date().getDay();
    return d === 0 ? 1 : d;
  });
  const [weekParity, setWeekParity] = useState('1');
  const [weekAutoSet, setWeekAutoSet] = useState(false);

  const [activeListId, setActiveListId] = useState('');
  const [adminGradeSubjectId, setAdminGradeSubjectId] = useState('');
  const [memberSearch, setMemberSearch] = useState('');
  const [memberRoleFilter, setMemberRoleFilter] = useState('all');
  const [modal, setModal] = useState(null);
  const [editingItemId, setEditingItemId] = useState(null);

  const [semForm, setSemForm] = useState({ name: '', startDate: '2026-09-01' });
  const [subjForm, setSubjForm] = useState({ name: '', teacher: '', meetLink: '', controlType: 'credit' });
  const [taskForm, setTaskForm] = useState({ type: 'lab', title: '', description: '', deadline: '', maxScore: 10, link: '' });
  const [lessonForm, setLessonForm] = useState({
    day: 1,
    week: 'all',
    time: '08:30 – 10:05',
    subjectId: '',
    type: 'Лекція',
    room: 'Онлайн',
    meetLink: ''
  });
  const [syllabusForm, setSyllabusForm] = useState({ description: '', rso: '', contacts: '', linkTitle: '', linkUrl: '', links: [] });
  const [newEditorUsername, setNewEditorUsername] = useState('');
  const [newListTitle, setNewListTitle] = useState('');
  const [listItemForm, setListItemForm] = useState({ number: '', fullName: '', extra: '', tgUsername: '' });

  const groupSemesters = useMemo(
    () => semesters.filter((s) => (s.group || 'lk52') === activeGroup),
    [semesters, activeGroup]
  );
  const groupLists = useMemo(
    () => customLists.filter((l) => (l.group || 'lk52') === activeGroup),
    [customLists, activeGroup]
  );

  useEffect(() => {
    if (groupSemesters.length === 0) {
      setActiveSemesterId('');
      return;
    }
    if (!groupSemesters.some((s) => s.id === activeSemesterId)) {
      setActiveSemesterId(groupSemesters[0].id);
      setSelectedSubjectId(null);
      setWeekAutoSet(false);
    }
  }, [groupSemesters, activeSemesterId]);

  useEffect(() => {
    if (groupLists.length === 0) {
      setActiveListId('');
      return;
    }
    if (!groupLists.some((l) => l.id === activeListId)) {
      const main = groupLists.find((l) => l.isMain) || groupLists[0];
      setActiveListId(main.id);
    }
  }, [groupLists, activeListId]);

  const activeSemester = useMemo(
    () => groupSemesters.find((s) => s.id === activeSemesterId),
    [groupSemesters, activeSemesterId]
  );
  const semSubjects = useMemo(
    () => subjects.filter((s) => (s.group || 'lk52') === activeGroup && s.semesterId === activeSemesterId),
    [subjects, activeGroup, activeSemesterId]
  );
  const semTasks = useMemo(
    () => tasks.filter((t) => (t.group || 'lk52') === activeGroup && t.semesterId === activeSemesterId),
    [tasks, activeGroup, activeSemesterId]
  );
  const semSchedule = useMemo(
    () => schedule.filter((s) => (s.group || 'lk52') === activeGroup && s.semesterId === activeSemesterId),
    [schedule, activeGroup, activeSemesterId]
  );
  const selectedSubject = useMemo(
    () => semSubjects.find((s) => s.id === selectedSubjectId),
    [semSubjects, selectedSubjectId]
  );

  const myProgressDoc = useMemo(
    () => allProgress[tgUser.id] || { tasks: {}, bonuses: {}, exams: {} },
    [allProgress, tgUser.id]
  );
  const userProgress = myProgressDoc.tasks || {};
  const userBonuses = myProgressDoc.bonuses || {};
  const userExams = myProgressDoc.exams || {};

  useEffect(() => {
    if (!activeSemester || weekAutoSet) return;
    if (activeSemester.startDate) {
      const diffWeeks = Math.floor((new Date() - new Date(activeSemester.startDate)) / (1000 * 60 * 60 * 24 * 7));
      if (diffWeeks >= 0) {
        setWeekParity(diffWeeks % 2 === 0 ? '1' : '2');
      }
      setWeekAutoSet(true);
    }
  }, [activeSemester, weekAutoSet]);

  useEffect(() => {
    if (!isAdmin && (activeTab === 'members' || activeTab === 'grades')) {
      setActiveTab('today');
    }
  }, [isAdmin, activeTab]);

  const handleSwitchGroup = (grpId) => {
    setActiveGroup(grpId);
    setSelectedSubjectId(null);
    setWeekAutoSet(false);
    const nextSem = semesters.find((s) => (s.group || 'lk52') === grpId);
    if (nextSem) setActiveSemesterId(nextSem.id);
    if (tgUser.id && tgUser.id !== 'local-admin') {
      setDoc(doc(db, 'members', tgUser.id), { group: grpId }, { merge: true }).catch(() => {});
    }
  };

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
    if (diffDays <= 7) return { text: `Через ${diffDays} дн.`, color: 'bg-amber-500/10 text-amber-200 border-amber-500/20' };
    return { text: target.toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' }), color: 'bg-gray-800 text-gray-300 border-gray-700' };
  };

  const saveMyProgressField = async (patch) => {
    try {
      await setDoc(
        doc(db, 'progress', tgUser.id),
        {
          name: `${tgUser.first_name} ${tgUser.last_name}`.trim(),
          username: (tgUser.username || '').toLowerCase(),
          tasks: myProgressDoc.tasks || {},
          bonuses: myProgressDoc.bonuses || {},
          exams: myProgressDoc.exams || {},
          ...patch
        },
        { merge: true }
      );
    } catch (err) {
      setDbError('Помилка збереження прогресу: ' + err.message);
    }
  };

  const toggleTaskDone = async (taskId) => {
    const current = userProgress[taskId] || { done: false, score: '' };
    await saveMyProgressField({
      tasks: { ...userProgress, [taskId]: { ...current, done: !current.done } }
    });
  };

  const updateTaskScore = async (taskId, rawVal, maxScore) => {
    const current = userProgress[taskId] || { done: false, score: '' };
    if (rawVal === '') {
      await saveMyProgressField({ tasks: { ...userProgress, [taskId]: { ...current, score: '' } } });
      return;
    }
    let num = Number(rawVal);
    if (Number.isNaN(num)) return;
    num = Math.max(0, Math.min(Number(maxScore) || 0, num));
    await saveMyProgressField({ tasks: { ...userProgress, [taskId]: { ...current, score: num } } });
  };

  const updateBonusScore = async (subjId, rawVal) => {
    if (rawVal === '') {
      await saveMyProgressField({ bonuses: { ...userBonuses, [subjId]: '' } });
      return;
    }
    let num = Number(rawVal);
    if (!Number.isNaN(num)) {
      await saveMyProgressField({ bonuses: { ...userBonuses, [subjId]: Math.max(0, Math.min(100, num)) } });
    }
  };

  const updateExamScore = async (subjId, rawVal) => {
    if (rawVal === '') {
      await saveMyProgressField({ exams: { ...userExams, [subjId]: '' } });
      return;
    }
    let num = Number(rawVal);
    if (!Number.isNaN(num)) {
      await saveMyProgressField({ exams: { ...userExams, [subjId]: Math.max(0, Math.min(50, num)) } });
    }
  };

  const handleSaveSemester = async (e) => {
    e.preventDefault();
    if (!semForm.name.trim()) return;
    try {
      const newId = 'sem-' + Date.now();
      await setDoc(doc(db, 'semesters', newId), {
        group: activeGroup,
        name: semForm.name.trim(),
        startDate: semForm.startDate || '2026-09-01',
        order: groupSemesters.length + 1
      });
      setActiveSemesterId(newId);
      setSelectedSubjectId(null);
      setWeekAutoSet(false);
      setSemForm({ name: '', startDate: '2026-09-01' });
      setModal(null);
    } catch (err) {
      setDbError('Помилка створення семестру: ' + err.message);
    }
  };

  const handleSaveSubject = async (e) => {
    e.preventDefault();
    if (!subjForm.name.trim()) return;
    try {
      const maxSemPoints = subjForm.controlType === 'exam' ? 50 : 100;
      if (modal === 'editSubject' && selectedSubjectId) {
        await setDoc(
          doc(db, 'subjects', selectedSubjectId),
          {
            group: activeGroup,
            name: subjForm.name.trim(),
            teacher: subjForm.teacher.trim() || 'Викладача не вказано',
            meetLink: subjForm.meetLink.trim(),
            controlType: subjForm.controlType,
            targetScore: maxSemPoints
          },
          { merge: true }
        );
      } else {
        await setDoc(doc(db, 'subjects', 'subj-' + Date.now()), {
          group: activeGroup,
          semesterId: activeSemesterId,
          name: subjForm.name.trim(),
          teacher: subjForm.teacher.trim() || 'Викладача не вказано',
          meetLink: subjForm.meetLink.trim(),
          controlType: subjForm.controlType,
          targetScore: maxSemPoints,
          syllabus: { description: '', rso: '', contacts: '', links: [] }
        });
      }
      setModal(null);
    } catch (err) {
      setDbError('Помилка збереження предмета: ' + err.message);
    }
  };

  const handleDeleteSubject = async (id) => {
    try {
      await deleteDoc(doc(db, 'subjects', id));
      semTasks.filter((t) => t.subjectId === id).forEach((t) => deleteDoc(doc(db, 'tasks', t.id)));
      semSchedule.filter((l) => l.subjectId === id).forEach((l) => deleteDoc(doc(db, 'schedule', l.id)));
      if (selectedSubjectId === id) setSelectedSubjectId(null);
    } catch (err) {
      setDbError('Помилка видалення предмета: ' + err.message);
    }
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim() || !selectedSubjectId) return;
    try {
      const payload = {
        group: activeGroup,
        semesterId: activeSemesterId,
        subjectId: selectedSubjectId,
        type: taskForm.type,
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        deadline: taskForm.type === 'lecture' ? '' : taskForm.deadline,
        maxScore: taskForm.type === 'lecture' ? 0 : Math.max(0, Number(taskForm.maxScore) || 0),
        link: taskForm.link.trim()
      };
      if (modal === 'editTask' && editingItemId) {
        await setDoc(doc(db, 'tasks', editingItemId), payload, { merge: true });
      } else {
        await setDoc(doc(db, 'tasks', 'task-' + Date.now()), payload);
        if (payload.type !== 'lecture') {
          const grpLabel = GROUPS.find((g) => g.id === activeGroup)?.label || 'ЛК-52';
          fetch('/api/notify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              subjectName: `[${grpLabel}] ${selectedSubject?.name || 'Дисципліна'}`,
              title: payload.title,
              deadline: payload.deadline
            })
          }).catch(() => {});
        }
      }
      setEditingItemId(null);
      setModal(null);
    } catch (err) {
      setDbError('Помилка збереження завдання: ' + err.message);
    }
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    const targetSubj = lessonForm.subjectId || (semSubjects[0] && semSubjects[0].id);
    if (!targetSubj) return;
    try {
      const payload = {
        group: activeGroup,
        semesterId: activeSemesterId,
        day: Number(lessonForm.day),
        week: lessonForm.week,
        time: lessonForm.time.trim() || '08:30 – 10:05',
        subjectId: targetSubj,
        type: lessonForm.type,
        room: lessonForm.room.trim() || 'Онлайн',
        meetLink: (lessonForm.meetLink || '').trim()
      };
      if (modal === 'editLesson' && editingItemId) {
        await setDoc(doc(db, 'schedule', editingItemId), payload, { merge: true });
      } else {
        await setDoc(doc(db, 'schedule', 'les-' + Date.now()), payload);
      }
      setEditingItemId(null);
      setModal(null);
    } catch (err) {
      setDbError('Помилка збереження пари: ' + err.message);
    }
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

  const handleSaveSyllabus = async (e) => {
    e.preventDefault();
    if (!selectedSubjectId) return;
    try {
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
    } catch (err) {
      setDbError('Помилка збереження силабусу: ' + err.message);
    }
  };

  const handleAddEditorByUsername = async (e) => {
    e.preventDefault();
    setDbError('');
    const clean = newEditorUsername.trim().replace(/^@/, '').toLowerCase();
    if (!clean) return;
    try {
      const found = members.find((m) => (m.username || '').toLowerCase() === clean);
      if (found) {
        await setDoc(doc(db, 'members', found.id), { role: 'editor', username: clean }, { merge: true });
      } else {
        await setDoc(doc(db, 'members', 'pre-' + clean), {
          id: 'pre-' + clean,
          name: '@' + clean,
          username: clean,
          role: 'editor',
          group: activeGroup,
          joinedAt: 'Очікує входу'
        });
      }
      setNewEditorUsername('');
    } catch (err) {
      setDbError('Помилка додавання редактора: ' + err.message);
    }
  };

  const handleSetMemberRole = async (memberId, role) => {
    setDbError('');
    try {
      await setDoc(doc(db, 'members', memberId), { role }, { merge: true });
    } catch (err) {
      setDbError('Помилка зміни ролі: ' + err.message);
    }
  };

  const handleSetMemberGroup = async (memberId, group) => {
    setDbError('');
    try {
      await setDoc(doc(db, 'members', memberId), { group }, { merge: true });
    } catch (err) {
      setDbError('Помилка зміни групи: ' + err.message);
    }
  };

  const handleCreateCustomList = async (e) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;
    try {
      const newId = 'list-' + Date.now();
      await setDoc(doc(db, 'lists', newId), {
        group: activeGroup,
        title: newListTitle.trim(),
        isMain: false,
        order: groupLists.length + 1,
        items: []
      });
      setActiveListId(newId);
      setNewListTitle('');
      setModal(null);
    } catch (err) {
      setDbError('Помилка створення списку: ' + err.message);
    }
  };

  const handleDeleteCustomList = async (id) => {
    const target = groupLists.find((l) => l.id === id);
    if (!target || target.isMain) return;
    try {
      await deleteDoc(doc(db, 'lists', id));
      const mainList = groupLists.find((l) => l.isMain);
      setActiveListId(mainList ? mainList.id : '');
    } catch (err) {
      setDbError('Помилка видалення списку: ' + err.message);
    }
  };

  const handleSaveListItem = async (e) => {
    e.preventDefault();
    const currentList = groupLists.find((l) => l.id === activeListId);
    if (!currentList || !listItemForm.fullName.trim()) return;
    try {
      const cleanUname = listItemForm.tgUsername.trim().replace(/^@/, '').toLowerCase();
      const items = [...(currentList.items || [])];
      if (modal === 'editListItem' && editingItemId) {
        const idx = items.findIndex((i) => i.id === editingItemId);
        if (idx !== -1) {
          items[idx] = {
            ...items[idx],
            number: listItemForm.number.trim(),
            fullName: listItemForm.fullName.trim(),
            extra: listItemForm.extra.trim(),
            tgUsername: cleanUname
          };
        }
      } else {
        items.push({
          id: 'item-' + Date.now(),
          number: listItemForm.number.trim() || String(items.length + 1),
          fullName: listItemForm.fullName.trim(),
          extra: listItemForm.extra.trim(),
          tgUsername: cleanUname
        });
      }
      await setDoc(doc(db, 'lists', currentList.id), { items }, { merge: true });
      setEditingItemId(null);
      setModal(null);
    } catch (err) {
      setDbError('Помилка збереження запису: ' + err.message);
    }
  };

  const handleDeleteListItem = async (itemId) => {
    const currentList = groupLists.find((l) => l.id === activeListId);
    if (!currentList) return;
    try {
      await setDoc(
        doc(db, 'lists', currentList.id),
        { items: (currentList.items || []).filter((i) => i.id !== itemId) },
        { merge: true }
      );
    } catch (err) {
      setDbError('Помилка видалення запису: ' + err.message);
    }
  };

  const calcSubjectStats = (subj, progressObj = userProgress, bonusesObj = userBonuses, examsObj = userExams) => {
    const sTasks = semTasks.filter((t) => t.subjectId === subj.id && t.type !== 'lecture');
    let earnedTasks = 0;
    let maxTasks = 0;
    sTasks.forEach((t) => {
      maxTasks += Number(t.maxScore) || 0;
      const p = progressObj[t.id];
      if (p && p.score !== '' && p.score !== undefined) {
        earnedTasks += Number(p.score) || 0;
      }
    });
    const bonus = Number(bonusesObj[subj.id]) || 0;
    const exam = subj.controlType === 'exam' ? Number(examsObj[subj.id]) || 0 : 0;
    const semesterTotal = earnedTasks + bonus;
    return {
      earnedTasks,
      maxTasks,
      bonus,
      exam,
      semesterTotal,
      finalTotal: semesterTotal + exam,
      doneCount: sTasks.filter((t) => progressObj[t.id]?.done).length,
      totalCount: sTasks.length
    };
  };

  const activeDeadlines = useMemo(
    () =>
      semTasks
        .filter((t) => t.type !== 'lecture' && t.deadline && !userProgress[t.id]?.done)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline)),
    [semTasks, userProgress]
  );

  const doneDeadlines = useMemo(
    () =>
      semTasks
        .filter((t) => t.type !== 'lecture' && t.deadline && userProgress[t.id]?.done)
        .sort((a, b) => new Date(b.deadline) - new Date(a.deadline)),
    [semTasks, userProgress]
  );

  const todayLessons = useMemo(
    () =>
      semSchedule
        .filter((l) => l.day === selectedDay && (l.week === 'all' || l.week === weekParity))
        .sort((a, b) => a.time.localeCompare(b.time)),
    [semSchedule, selectedDay, weekParity]
  );

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return members.filter((m) => {
      if (memberRoleFilter !== 'all' && (m.role || 'student') !== memberRoleFilter) return false;
      if (!q) return true;
      return (
        (m.name || '').toLowerCase().includes(q) ||
        (m.username || '').toLowerCase().includes(q) ||
        (m.id || '').toLowerCase().includes(q)
      );
    });
  }, [members, memberSearch, memberRoleFilter]);

  const activeGroupLabel = GROUPS.find((g) => g.id === activeGroup)?.label || 'ЛК-52';

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-gray-200 flex items-center justify-center text-sm">
        Завантаження бази даних {activeGroupLabel}...
      </div>
    );
  }

  const currentCustomList = groupLists.find((l) => l.id === activeListId) || groupLists[0];
// === КОНЕЦ ЧАСТИ 1 ===  
  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 pb-24 font-sans select-none">
      {/* Верхня панель: Група + Семестри + Роль */}
      <div className="sticky top-0 z-20 bg-[#0B0F19]/95 backdrop-blur-md border-b border-gray-800/80 px-4 pt-3 pb-2.5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center bg-[#131B2E] border border-gray-800 rounded-xl p-0.5">
            {GROUPS.map((grp) => (
              <button
                key={grp.id}
                onClick={() => handleSwitchGroup(grp.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  activeGroup === grp.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {grp.label}
              </button>
            ))}
          </div>

          {realIsAdmin ? (
            <button
              onClick={() =>
                setRolePreview((prev) =>
                  prev === 'admin' ? 'editor' : prev === 'editor' ? 'student' : 'admin'
                )
              }
              className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 whitespace-nowrap"
            >
              Режим: {effectiveRole === 'admin' ? 'Адмін' : effectiveRole === 'editor' ? 'Редактор' : 'Студент'}
            </button>
          ) : (
            <span className="text-[11px] text-gray-400 bg-gray-800/80 px-2.5 py-1 rounded-full whitespace-nowrap">
              {effectiveRole === 'editor' ? 'Редактор' : 'Студент'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {groupSemesters.map((sem) => (
            <button
              key={sem.id}
              onClick={() => {
                setActiveSemesterId(sem.id);
                setSelectedSubjectId(null);
                setWeekAutoSet(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition ${
                sem.id === activeSemesterId
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#131B2E] text-gray-400 hover:text-gray-200'
              }`}
            >
              {sem.name}
            </button>
          ))}
          {isAdmin && (
            <button
              onClick={() => setModal('newSemester')}
              className="p-1.5 rounded-xl bg-[#131B2E] text-blue-400 hover:bg-blue-500/10 border border-gray-800 shrink-0"
              title="Додати семестр"
            >
              <Plus size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Сповіщення про помилки бази */}
      {dbError && (
        <div className="mx-4 mt-3 bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs rounded-xl p-3 flex items-center justify-between gap-2">
          <span>{dbError}</span>
          <button onClick={() => setDbError('')} className="shrink-0">
            <X size={14} />
          </button>
        </div>
      )}

      {/* ОСНОВНИЙ КОНТЕНТ */}
      <div className="px-4 pt-4 max-w-xl mx-auto">
        {/* ================= ВКЛАДКА 1: СЬОГОДНІ ================= */}
        {activeTab === 'today' && (
          <div className="space-y-5">
            <div className="bg-[#131B2E] border border-gray-800/80 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-base font-semibold text-white">Пари сьогодні • {activeGroupLabel}</h2>
                  <p className="text-xs text-gray-400">
                    {DAYS_UA.find((d) => d.id === selectedDay)?.full} •{' '}
                    <span className="text-blue-400 font-medium">{weekParity}-й тиждень</span>
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('schedule')}
                  className="text-xs text-blue-400 hover:underline flex items-center gap-1"
                >
                  Весь тиждень <ChevronRight size={14} />
                </button>
              </div>

              {todayLessons.length === 0 ? (
                <div className="text-xs text-gray-400 py-4 text-center bg-[#0B0F19]/60 rounded-xl">
                  На цей день занять немає
                </div>
              ) : (
                <div className="space-y-2.5">
                  {todayLessons.map((les) => {
                    const subj = semSubjects.find((s) => s.id === les.subjectId);
                    const finalMeetLink = les.meetLink || subj?.meetLink;
                    return (
                      <div
                        key={les.id}
                        className="flex items-center justify-between gap-3 bg-[#0B0F19]/80 border border-gray-800/70 rounded-xl p-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-blue-400 font-medium">
                            <Clock size={12} />
                            <span>{les.time}</span>
                            <span className="text-gray-500">•</span>
                            <span className="text-gray-300">{les.type}</span>
                          </div>
                          <div className="text-sm font-medium text-white truncate mt-0.5">
                            {subj?.name || 'Дисципліна'}
                          </div>
                          <div className="text-xs text-gray-400 truncate">
                            {subj?.teacher} • {les.room}
                          </div>
                        </div>
                        {finalMeetLink && (
                          <a
                            href={finalMeetLink}
                            target="_blank"
                            rel="noreferrer"
                            className="shrink-0 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5"
                          >
                            Увійти <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-base font-semibold text-white flex items-center gap-2">
                  <AlertTriangle size={16} className="text-amber-400" />
                  Найближчі дедлайни ({activeDeadlines.length})
                </h2>
                <span className="text-xs text-gray-400">Особистий прогрес</span>
              </div>

              {activeDeadlines.length === 0 ? (
                <div className="bg-[#131B2E] border border-gray-800/80 rounded-2xl p-6 text-center text-sm text-gray-400">
                  Усі завдання виконано!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeDeadlines.map((task) => {
                    const subj = semSubjects.find((s) => s.id === task.subjectId);
                    const badge = getDeadlineBadge(task.deadline);
                    const p = userProgress[task.id] || { done: false, score: '' };

                    return (
                      <div
                        key={task.id}
                        className="bg-[#131B2E] border border-gray-800/80 rounded-2xl p-3.5 flex items-start gap-3"
                      >
                        <button
                          onClick={() => toggleTaskDone(task.id)}
                          className="mt-0.5 text-gray-400 hover:text-emerald-400 shrink-0"
                        >
                          <Circle size={20} />
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-blue-400 truncate">
                              {subj?.name || 'Предмет'}
                            </span>
                            {badge && (
                              <span className={`text-[11px] px-2 py-0.5 rounded-full border shrink-0 ${badge.color}`}>
                                {badge.text}
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-medium text-white mt-0.5">{task.title}</div>
                          {task.description && (
                            <p className="text-xs text-gray-400 mt-1 line-clamp-2">{task.description}</p>
                          )}
                          <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-gray-800/70">
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                              <span>Бал:</span>
                              <input
                                type="number"
                                min="0"
                                max={task.maxScore}
                                step="0.5"
                                placeholder="0"
                                value={p.score ?? ''}
                                onChange={(e) => updateTaskScore(task.id, e.target.value, task.maxScore)}
                                className="w-14 bg-[#0B0F19] border border-gray-700 rounded-lg px-2 py-1 text-center text-white text-xs focus:outline-none focus:border-blue-500"
                              />
                              <span>/ {task.maxScore}</span>
                            </div>
                            {task.link && (
                              <a
                                href={task.link}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-blue-400 hover:underline flex items-center gap-1"
                              >
                                Матеріал <ExternalLink size={11} />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {doneDeadlines.length > 0 && (
                <div className="mt-4">
                  <button
                    onClick={() => setShowDoneDeadlines(!showDoneDeadlines)}
                    className="w-full flex items-center justify-between bg-[#131B2E]/60 border border-gray-800/70 rounded-xl px-3.5 py-2.5 text-xs text-gray-400 hover:text-gray-200"
                  >
                    <span>Виконані дедлайни ({doneDeadlines.length})</span>
                    <ChevronDown
                      size={15}
                      className={`transition-transform ${showDoneDeadlines ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {showDoneDeadlines && (
                    <div className="space-y-2 mt-2">
                      {doneDeadlines.map((task) => {
                        const subj = semSubjects.find((s) => s.id === task.subjectId);
                        const p = userProgress[task.id] || { done: true, score: '' };
                        return (
                          <div
                            key={task.id}
                            className="bg-[#131B2E]/40 border border-gray-800/50 rounded-xl p-3 flex items-center gap-3 opacity-80"
                          >
                            <button
                              onClick={() => toggleTaskDone(task.id)}
                              className="text-emerald-400 shrink-0"
                            >
                              <CheckCircle2 size={18} />
                            </button>
                            <div className="flex-1 min-w-0">
                              <div className="text-[11px] text-gray-400 truncate">{subj?.name}</div>
                              <div className="text-xs text-gray-300 line-through truncate">{task.title}</div>
                            </div>
                            <div className="text-xs text-emerald-400 font-medium shrink-0">
                              {p.score !== '' && p.score !== undefined ? `${p.score}/${task.maxScore}` : 'Здано'}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= ВКЛАДКА 2: ПРЕДМЕТИ ================= */}
        {activeTab === 'subjects' && !selectedSubject && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Дисципліни ({activeGroupLabel})</h2>
              {canEdit && (
                <button
                  onClick={() => {
                    setSubjForm({ name: '', teacher: '', meetLink: '', controlType: 'credit' });
                    setModal('newSubject');
                  }}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 rounded-xl flex items-center gap-1"
                >
                  <Plus size={14} /> Предмет
                </button>
              )}
            </div>

            {semSubjects.length === 0 ? (
              <div className="bg-[#131B2E] border border-gray-800/80 rounded-2xl p-6 text-center text-sm text-gray-400">
                У цьому семестрі для групи {activeGroupLabel} ще немає предметів
              </div>
            ) : (
              semSubjects.map((subj) => {
                const st = calcSubjectStats(subj);
                const pct = Math.min(100, Math.round((st.finalTotal / 100) * 100));

                return (
                  <div
                    key={subj.id}
                    onClick={() => {
                      setSelectedSubjectId(subj.id);
                      setSubjectSection('lab');
                    }}
                    className="bg-[#131B2E] border border-gray-800/80 hover:border-gray-700 rounded-2xl p-4 cursor-pointer transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-white">{subj.name}</h3>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-800 text-gray-300">
                            {subj.controlType === 'exam' ? 'Екзамен' : 'Залік'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{subj.teacher}</p>
                      </div>
                      <ChevronRight size={16} className="text-gray-500 shrink-0 mt-1" />
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-gray-400">
                          Здано робіт: {st.doneCount}/{st.totalCount}
                        </span>
                        <span className="text-blue-400 font-semibold">
                          {st.finalTotal} / 100 балів
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[#0B0F19] rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ДЕТАЛІ ПРЕДМЕТА */}
        {activeTab === 'subjects' && selectedSubject && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => setSelectedSubjectId(null)}
                className="flex items-center gap-1 text-xs text-blue-400 hover:underline"
              >
                <ChevronLeft size={16} /> Назад до предметів
              </button>
              {canEdit && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSubjForm({
                        name: selectedSubject.name,
                        teacher: selectedSubject.teacher,
                        meetLink: selectedSubject.meetLink || '',
                        controlType: selectedSubject.controlType || 'credit'
                      });
                      setModal('editSubject');
                    }}
                    className="p-1.5 rounded-lg bg-[#131B2E] text-gray-300 border border-gray-800"
                  >
                    <Pencil size={13} />
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => handleDeleteSubject(selectedSubject.id)}
                      className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="bg-[#131B2E] border border-gray-800/80 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white">{selectedSubject.name}</h2>
                  <p className="text-xs text-gray-400 mt-0.5">{selectedSubject.teacher}</p>
                </div>
                {selectedSubject.meetLink && (
                  <a
                    href={selectedSubject.meetLink}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-blue-600/20 text-blue-300 border border-blue-500/30 px-2.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1 shrink-0"
                  >
                    Пара <ExternalLink size={12} />
                  </a>
                )}
              </div>

              {(() => {
                const st = calcSubjectStats(selectedSubject);
                const isExam = selectedSubject.controlType === 'exam';
                return (
                  <div className="mt-3 pt-3 border-t border-gray-800/80 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-[#0B0F19] rounded-xl p-2.5 border border-gray-800/70">
                        <div className="text-gray-400">За роботи</div>
                        <div className="text-sm font-semibold text-white mt-0.5">
                          {st.earnedTasks} <span className="text-gray-500 text-xs">/ {st.maxTasks}</span>
                        </div>
                      </div>
                      <div className="bg-[#0B0F19] rounded-xl p-2.5 border border-gray-800/70">
                        <div className="text-gray-400">Додаткові бали</div>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.5"
                          placeholder="0"
                          value={userBonuses[selectedSubject.id] ?? ''}
                          onChange={(e) => updateBonusScore(selectedSubject.id, e.target.value)}
                          className="w-full bg-transparent text-sm font-semibold text-emerald-400 focus:outline-none mt-0.5"
                        />
                      </div>
                    </div>

                    {isExam && (
                      <div className="bg-[#0B0F19] rounded-xl p-2.5 border border-gray-800/70 flex items-center justify-between text-xs">
                        <span className="text-gray-300">Бал за екзамен (макс. 50):</span>
                        <input
                          type="number"
                          min="0"
                          max="50"
                          step="0.5"
                          placeholder="0"
                          value={userExams[selectedSubject.id] ?? ''}
                          onChange={(e) => updateExamScore(selectedSubject.id, e.target.value)}
                          className="w-16 bg-[#131B2E] border border-gray-700 rounded-lg px-2 py-1 text-center text-white font-semibold"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs bg-blue-500/10 border border-blue-500/20 rounded-xl px-3 py-2">
                      <span className="text-blue-200">
                        {isExam ? `Семестр: ${st.semesterTotal}/50 • Разом з екзаменом:` : 'Підсумковий бал за семестр:'}
                      </span>
                      <span className="text-sm font-bold text-blue-400">{st.finalTotal} / 100</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { id: 'lab', label: 'Лаби', icon: FlaskConical },
                { id: 'prac', label: 'Практики', icon: FileText },
                { id: 'lecture', label: 'Лекції', icon: Presentation },
                { id: 'info', label: 'Інфо / РСО', icon: Info }
              ].map((sec) => {
                const Icon = sec.icon;
                return (
                  <button
                    key={sec.id}
                    onClick={() => setSubjectSection(sec.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition ${
                      subjectSection === sec.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-[#131B2E] text-gray-400 border border-gray-800'
                    }`}
                  >
                    <Icon size={13} />
                    {sec.label}
                  </button>
                );
              })}
            </div>

            {subjectSection !== 'info' ? (
              <div className="space-y-2.5">
                {canEdit && (
                  <button
                    onClick={() => {
                      setEditingItemId(null);
                      setTaskForm({
                        type: subjectSection,
                        title: '',
                        description: '',
                        deadline: '',
                        maxScore: subjectSection === 'lecture' ? 0 : 10,
                        link: ''
                      });
                      setModal('newTask');
                    }}
                    className="w-full py-2.5 rounded-xl border border-dashed border-blue-500/40 text-blue-400 text-xs font-medium hover:bg-blue-500/10 flex items-center justify-center gap-1.5"
                  >
                    <Plus size={14} /> Додати запис у розділ
                  </button>
                )}

                {semTasks
                  .filter((t) => t.subjectId === selectedSubject.id && t.type === subjectSection)
                  .map((task) => {
                    const p = userProgress[task.id] || { done: false, score: '' };
                    const badge = getDeadlineBadge(task.deadline);
                    return (
                      <div key={task.id} className="bg-[#131B2E] border border-gray-800/80 rounded-2xl p-3.5">
                        <div className="flex items-start gap-3">
                          {task.type !== 'lecture' && (
                            <button
                              onClick={() => toggleTaskDone(task.id)}
                              className={`mt-0.5 shrink-0 ${p.done ? 'text-emerald-400' : 'text-gray-400'}`}
                            >
                              {p.done ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                            </button>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className={`text-sm font-medium ${p.done ? 'line-through text-gray-400' : 'text-white'}`}>
                                {task.title}
                              </h4>
                              {canEdit && (
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={() => {
                                      setEditingItemId(task.id);
                                      setTaskForm({
                                        type: task.type,
                                        title: task.title,
                                        description: task.description || '',
                                        deadline: task.deadline || '',
                                        maxScore: task.maxScore || 0,
                                        link: task.link || ''
                                      });
                                      setModal('editTask');
                                    }}
                                    className="p-1 text-gray-400 hover:text-white"
                                  >
                                    <Pencil size={13} />
                                  </button>
                                  <button
                                    onClick={() => deleteDoc(doc(db, 'tasks', task.id))}
                                    className="p-1 text-gray-400 hover:text-rose-400"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              )}
                            </div>

                            {task.description && (
                              <p className="text-xs text-gray-400 mt-1 whitespace-pre-line">{task.description}</p>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2 border-t border-gray-800/70">
                              {task.type !== 'lecture' ? (
                                <div className="flex items-center gap-2 text-xs text-gray-400">
                                  <span>Бал:</span>
                                  <input
                                    type="number"
                                    min="0"
                                    max={task.maxScore}
                                    step="0.5"
                                    placeholder="0"
                                    value={p.score ?? ''}
                                    onChange={(e) => updateTaskScore(task.id, e.target.value, task.maxScore)}
                                    className="w-14 bg-[#0B0F19] border border-gray-700 rounded-lg px-2 py-1 text-center text-white text-xs"
                                  />
                                  <span>/ {task.maxScore}</span>
                                </div>
                              ) : (
                                <span className="text-[11px] text-gray-500">Конспект / матеріали</span>
                              )}

                              <div className="flex items-center gap-2">
                                {badge && (
                                  <span className={`text-[11px] px-2 py-0.5 rounded-full border ${badge.color}`}>
                                    {badge.text}
                                  </span>
                                )}
                                {task.link && (
                                  <a
                                    href={task.link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-xs text-blue-400 hover:underline flex items-center gap-1"
                                  >
                                    Відкрити <ExternalLink size={11} />
                                  </a>
                                )}
                              </div>
                            </div>

                            <div className="mt-2.5">
                              <div className="flex items-center gap-1 text-[11px] text-gray-500 mb-1">
                                <StickyNote size={11} /> Моя нотатка (локально):
                              </div>
                              <input
                                type="text"
                                placeholder="Варіант, коментар..."
                                value={localNotes[task.id] || ''}
                                onChange={(e) => setLocalNotes({ ...localNotes, [task.id]: e.target.value })}
                                className="w-full bg-[#0B0F19]/80 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-blue-500/50"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="bg-[#131B2E] border border-gray-800/80 rounded-2xl p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Силабус та правила оцінювання</h3>
                  {canEdit && (
                    <button onClick={openEditSyllabus} className="text-blue-400 hover:underline flex items-center gap-1">
                      <Pencil size={12} /> Редагувати
                    </button>
                  )}
                </div>
                <div>
                  <div className="text-gray-400 mb-0.5">Опис курсу:</div>
                  <div className="text-gray-200 whitespace-pre-line">
                    {selectedSubject.syllabus?.description || 'Не заповнено'}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 mb-0.5">РСО (розподіл балів):</div>
                  <div className="text-gray-200 whitespace-pre-line">
                    {selectedSubject.syllabus?.rso || 'Не заповнено'}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 mb-0.5">Контакти викладача:</div>
                  <div className="text-gray-200 whitespace-pre-line">
                    {selectedSubject.syllabus?.contacts || 'Не заповнено'}
                  </div>
                </div>
                {(selectedSubject.syllabus?.links || []).length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-gray-400">Корисні посилання:</div>
                    {selectedSubject.syllabus.links.map((lk, idx) => (
                      <a
                        key={idx}
                        href={lk.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between bg-[#0B0F19] border border-gray-800 rounded-xl px-3 py-2 text-blue-400"
                      >
                        <span>{lk.title || lk.url}</span>
                        <LinkIcon size={12} />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ================= ВКЛАДКА 3: РОЗКЛАД ================= */}
        {activeTab === 'schedule' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Розклад • {activeGroupLabel}</h2>
              <div className="flex bg-[#131B2E] border border-gray-800 rounded-xl p-0.5">
                {['1', '2'].map((w) => (
                  <button
                    key={w}
                    onClick={() => setWeekParity(w)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                      weekParity === w ? 'bg-blue-600 text-white' : 'text-gray-400'
                    }`}
                  >
                    {w}-й тиждень
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {DAYS_UA.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setSelectedDay(d.id)}
                  className={`py-2 rounded-xl text-xs font-medium transition ${
                    selectedDay === d.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-[#131B2E] text-gray-400 border border-gray-800/80'
                  }`}
                >
                  {d.short}
                </button>
              ))}
            </div>

            {canEdit && (
              <button
                onClick={() => {
                  setEditingItemId(null);
                  setLessonForm({
                    day: selectedDay,
                    week: 'all',
                    time: '08:30 – 10:05',
                    subjectId: semSubjects[0]?.id || '',
                    type: 'Лекція',
                    room: 'Онлайн',
                    meetLink: ''
                  });
                  setModal('newLesson');
                }}
                className="w-full py-2.5 rounded-xl border border-dashed border-blue-500/40 text-blue-400 text-xs font-medium hover:bg-blue-500/10 flex items-center justify-center gap-1.5"
              >
                <Plus size={14} /> Додати пару ({DAYS_UA.find((d) => d.id === selectedDay)?.short})
              </button>
            )}

            {todayLessons.length === 0 ? (
              <div className="bg-[#131B2E] border border-gray-800/80 rounded-2xl p-6 text-center text-sm text-gray-400">
                На цей день пар немає
              </div>
            ) : (
              <div className="space-y-2.5">
                {todayLessons.map((les) => {
                  const subj = semSubjects.find((s) => s.id === les.subjectId);
                  const finalMeetLink = les.meetLink || subj?.meetLink;

                  return (
                    <div key={les.id} className="bg-[#131B2E] border border-gray-800/80 rounded-2xl p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-blue-400 font-medium">
                            <Clock size={12} />
                            <span>{les.time}</span>
                            <span className="text-gray-500">•</span>
                            <span className="text-gray-300">{les.type}</span>
                            {les.week !== 'all' && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-300">
                                {les.week} тиж.
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-semibold text-white mt-1">
                            {subj?.name || 'Дисципліна'}
                          </div>
                          <div className="text-xs text-gray-400 mt-0.5">
                            {subj?.teacher} • {les.room}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {finalMeetLink && (
                            <a
                              href={finalMeetLink}
                              target="_blank"
                              rel="noreferrer"
                              className="bg-blue-500/15 text-blue-300 border border-blue-500/25 px-3 py-2 rounded-xl text-xs font-medium"
                            >
                              Увійти
                            </a>
                          )}
                          {canEdit && (
                            <>
                              <button
                                onClick={() => {
                                  setEditingItemId(les.id);
                                  setLessonForm({
                                    day: les.day,
                                    week: les.week,
                                    time: les.time,
                                    subjectId: les.subjectId,
                                    type: les.type,
                                    room: les.room || 'Онлайн',
                                    meetLink: les.meetLink || ''
                                  });
                                  setModal('editLesson');
                                }}
                                className="p-2 rounded-xl bg-[#0B0F19] text-gray-400 hover:text-white border border-gray-800"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                onClick={() => deleteDoc(doc(db, 'schedule', les.id))}
                                className="p-2 rounded-xl bg-[#0B0F19] text-gray-400 hover:text-rose-400 border border-gray-800"
                              >
                                <Trash2 size={13} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= ВКЛАДКА 4: СПИСКИ ГРУПИ ================= */}
        {activeTab === 'lists' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Списки • {activeGroupLabel}</h2>
              {canEdit && (
                <button
                  onClick={() => setModal('newList')}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 rounded-xl flex items-center gap-1"
                >
                  <Plus size={14} /> Новий список
                </button>
              )}
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {groupLists.map((lst) => (
                <button
                  key={lst.id}
                  onClick={() => setActiveListId(lst.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap ${
                    lst.id === activeListId
                      ? 'bg-blue-600 text-white'
                      : 'bg-[#131B2E] text-gray-400 border border-gray-800'
                  }`}
                >
                  {lst.title}
                </button>
              ))}
            </div>

            {currentCustomList && (
              <div className="bg-[#131B2E] border border-gray-800/80 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">{currentCustomList.title}</h3>
                  <div className="flex items-center gap-2">
                    {canEdit && (
                      <button
                        onClick={() => {
                          setEditingItemId(null);
                          setListItemForm({
                            number: String((currentCustomList.items || []).length + 1),
                            fullName: '',
                            extra: '',
                            tgUsername: ''
                          });
                          setModal('newListItem');
                        }}
                        className="text-xs text-blue-400 hover:underline flex items-center gap-1"
                      >
                        <Plus size={13} /> Додати
                      </button>
                    )}
                    {canEdit && !currentCustomList.isMain && (
                      <button
                        onClick={() => handleDeleteCustomList(currentCustomList.id)}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {(currentCustomList.items || []).length === 0 ? (
                  <div className="text-xs text-gray-400 py-4 text-center">Список порожній</div>
                ) : (
                  <div className="space-y-2">
                    {(currentCustomList.items || []).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 bg-[#0B0F19]/80 border border-gray-800/70 rounded-xl px-3 py-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xs font-bold text-blue-400 w-6 shrink-0">{item.number}.</span>
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-white truncate">{item.fullName}</div>
                            {(item.extra || item.tgUsername) && (
                              <div className="text-[11px] text-gray-400 truncate">
                                {item.extra}
                                {item.extra && item.tgUsername ? ' • ' : ''}
                                {item.tgUsername ? `@${item.tgUsername}` : ''}
                              </div>
                            )}
                          </div>
                        </div>

                        {canEdit && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => {
                                setEditingItemId(item.id);
                                setListItemForm({
                                  number: item.number || '',
                                  fullName: item.fullName || '',
                                  extra: item.extra || '',
                                  tgUsername: item.tgUsername || ''
                                });
                                setModal('editListItem');
                              }}
                              className="p-1 text-gray-400 hover:text-white"
                            >
                              <Pencil size={12} />
                            </button>
                            <button
                              onClick={() => handleDeleteListItem(item.id)}
                              className="p-1 text-gray-400 hover:text-rose-400"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ================= ВКЛАДКА 5: УСПІШНІСТЬ (АДМІН) ================= */}
        {activeTab === 'grades' && isAdmin && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-white">Успішність • {activeGroupLabel}</h2>

            <select
              value={adminGradeSubjectId || semSubjects[0]?.id || ''}
              onChange={(e) => setAdminGradeSubjectId(e.target.value)}
              className="w-full bg-[#131B2E] border border-gray-800 rounded-xl px-3 py-2.5 text-xs text-white"
            >
              {semSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            {(() => {
              const targetSubj = semSubjects.find((s) => s.id === (adminGradeSubjectId || semSubjects[0]?.id));
              if (!targetSubj) return <div className="text-xs text-gray-400">Оберіть предмет</div>;

              const groupMembers = members.filter((m) => (m.group || 'lk52') === activeGroup);

              return (
                <div className="space-y-2">
                  {groupMembers.map((m) => {
                    const prog = allProgress[m.id] || { tasks: {}, bonuses: {}, exams: {} };
                    const st = calcSubjectStats(targetSubj, prog.tasks || {}, prog.bonuses || {}, prog.exams || {});
                    return (
                      <div
                        key={m.id}
                        className="bg-[#131B2E] border border-gray-800/80 rounded-xl px-3.5 py-2.5 flex items-center justify-between"
                      >
                        <div>
                          <div className="text-xs font-medium text-white">{m.name}</div>
                          <div className="text-[11px] text-gray-400">
                            Здано: {st.doneCount}/{st.totalCount} • Дод.: {st.bonus}
                          </div>
                        </div>
                        <div className="text-sm font-bold text-blue-400">{st.finalTotal} б.</div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}

        {/* ================= ВКЛАДКА 6: ДОСТУП (АДМІН — УСІ КОРИСТУВАЧІ) ================= */}
        {activeTab === 'members' && isAdmin && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Керування доступом</h2>
              <span className="text-[11px] text-gray-400 bg-[#131B2E] px-2.5 py-1 rounded-full border border-gray-800">
                Всього в базі: {members.length}
              </span>
            </div>

            <form onSubmit={handleAddEditorByUsername} className="flex gap-2">
              <input
                type="text"
                placeholder="@username нового редактора"
                value={newEditorUsername}
                onChange={(e) => setNewEditorUsername(e.target.value)}
                className="flex-1 bg-[#131B2E] border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3.5 py-2 rounded-xl shrink-0"
              >
                Додати
              </button>
            </form>

            {/* Пошук та фільтр ролей */}
            <div className="space-y-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="text"
                  placeholder="Пошук за ім'ям або @username..."
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  className="w-full bg-[#131B2E] border border-gray-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-1.5">
                {[
                  { id: 'all', label: `Усі (${members.length})` },
                  { id: 'editor', label: `Редактори (${members.filter((m) => m.role === 'editor').length})` },
                  { id: 'student', label: `Студенти (${members.filter((m) => (m.role || 'student') === 'student').length})` }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setMemberRoleFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                      memberRoleFilter === f.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-[#131B2E] text-gray-400 border border-gray-800'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredMembers.length === 0 ? (
              <div className="bg-[#131B2E] border border-gray-800/80 rounded-2xl p-6 text-center text-xs text-gray-400">
                Користувачів не знайдено
              </div>
            ) : (
              <div className="space-y-2">
                {filteredMembers.map((m) => {
                  const isRoot = ROOT_ADMIN_USERNAMES.includes((m.username || '').toLowerCase());
                  return (
                    <div
                      key={m.id}
                      className="bg-[#131B2E] border border-gray-800/80 rounded-xl p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-white truncate">
                          {m.name || m.username || m.id}
                        </div>
                        <div className="text-[11px] text-gray-400 truncate mt-0.5">
                          {m.username ? `@${m.username}` : `ID: ${m.id}`} •{' '}
                          <span className="text-blue-400 font-medium">{m.role || 'student'}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() =>
                            handleSetMemberGroup(m.id, (m.group || 'lk52') === 'lk52' ? 'lk51' : 'lk52')
                          }
                          className="bg-[#0B0F19] text-gray-300 border border-gray-700 px-2 py-1 rounded-lg text-[10px] font-semibold"
                          title="Змінити групу"
                        >
                          {(m.group || 'lk52').toUpperCase()}
                        </button>

                        {!isRoot && (
                          <>
                            {m.role !== 'editor' ? (
                              <button
                                onClick={() => handleSetMemberRole(m.id, 'editor')}
                                className="bg-blue-600/20 text-blue-300 border border-blue-500/30 px-2.5 py-1 rounded-lg text-[11px]"
                              >
                                Редактор
                              </button>
                            ) : (
                              <button
                                onClick={() => handleSetMemberRole(m.id, 'student')}
                                className="bg-rose-500/15 text-rose-300 border border-rose-500/30 px-2.5 py-1 rounded-lg text-[11px]"
                              >
                                Зняти
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ================= МОДАЛЬНІ ВІКНА ================= */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-[#161F33] border border-gray-800 rounded-2xl w-full max-w-md p-4 space-y-3 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                {modal === 'newSemester' && `Новий семестр (${activeGroupLabel})`}
                {(modal === 'newSubject' || modal === 'editSubject') && 'Дисципліна'}
                {(modal === 'newTask' || modal === 'editTask') && 'Завдання / Матеріал'}
                {(modal === 'newLesson' || modal === 'editLesson') && 'Пара в розкладі'}
                {modal === 'editSyllabus' && 'Інформація та РСО'}
                {modal === 'newList' && `Новий список (${activeGroupLabel})`}
                {(modal === 'newListItem' || modal === 'editListItem') && 'Запис у списку'}
              </h3>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            {modal === 'newSemester' && (
              <form onSubmit={handleSaveSemester} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Назва (напр. 4 семестр)"
                  value={semForm.name}
                  onChange={(e) => setSemForm({ ...semForm, name: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Дата початку 1-го тижня:</label>
                  <input
                    type="date"
                    value={semForm.startDate}
                    onChange={(e) => setSemForm({ ...semForm, startDate: e.target.value })}
                    className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <button type="submit" className="w-full bg-blue-600 py-2.5 rounded-xl text-sm font-medium text-white">
                  Створити семестр
                </button>
              </form>
            )}

            {(modal === 'newSubject' || modal === 'editSubject') && (
              <form onSubmit={handleSaveSubject} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Назва дисципліни"
                  value={subjForm.name}
                  onChange={(e) => setSubjForm({ ...subjForm, name: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="ПІБ викладача"
                  value={subjForm.teacher}
                  onChange={(e) => setSubjForm({ ...subjForm, teacher: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <input
                  type="url"
                  placeholder="Резервне посилання на Zoom / Meet (необов'язково)"
                  value={subjForm.meetLink}
                  onChange={(e) => setSubjForm({ ...subjForm, meetLink: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <select
                  value={subjForm.controlType}
                  onChange={(e) => setSubjForm({ ...subjForm, controlType: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                >
                  <option value="credit">Залік (100 балів за семестр)</option>
                  <option value="exam">Екзамен (50 семестр + 50 екзамен)</option>
                </select>
                <button type="submit" className="w-full bg-blue-600 py-2.5 rounded-xl text-sm font-medium text-white">
                  Зберегти
                </button>
              </form>
            )}

            {(modal === 'newTask' || modal === 'editTask') && (
              <form onSubmit={handleSaveTask} className="space-y-3">
                <select
                  value={taskForm.type}
                  onChange={(e) => setTaskForm({ ...taskForm, type: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                >
                  <option value="lab">Лабораторна робота</option>
                  <option value="prac">Практична / МКР / РГР</option>
                  <option value="lecture">Лекція / Матеріал</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Назва роботи (напр. Лабораторна №1)"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <textarea
                  rows={2}
                  placeholder="Опис / вимоги (необов'язково)"
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                {taskForm.type !== 'lecture' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Дедлайн:</label>
                      <input
                        type="date"
                        value={taskForm.deadline}
                        onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                        className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Макс. бал:</label>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={taskForm.maxScore}
                        onChange={(e) => setTaskForm({ ...taskForm, maxScore: e.target.value })}
                        className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                      />
                    </div>
                  </div>
                )}
                <input
                  type="url"
                  placeholder="Посилання на завдання / методичку"
                  value={taskForm.link}
                  onChange={(e) => setTaskForm({ ...taskForm, link: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <button type="submit" className="w-full bg-blue-600 py-2.5 rounded-xl text-sm font-medium text-white">
                  Зберегти
                </button>
              </form>
            )}

            {(modal === 'newLesson' || modal === 'editLesson') && (
              <form onSubmit={handleSaveLesson} className="space-y-3">
                <select
                  value={lessonForm.subjectId}
                  onChange={(e) => setLessonForm({ ...lessonForm, subjectId: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                >
                  {semSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={lessonForm.day}
                    onChange={(e) => setLessonForm({ ...lessonForm, day: Number(e.target.value) })}
                    className="bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                  >
                    {DAYS_UA.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.full}
                      </option>
                    ))}
                  </select>
                  <select
                    value={lessonForm.week}
                    onChange={(e) => setLessonForm({ ...lessonForm, week: e.target.value })}
                    className="bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                  >
                    <option value="all">Щотижня</option>
                    <option value="1">1-й тиждень</option>
                    <option value="2">2-й тиждень</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Час (08:30 – 10:05)"
                    value={lessonForm.time}
                    onChange={(e) => setLessonForm({ ...lessonForm, time: e.target.value })}
                    className="bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                  <select
                    value={lessonForm.type}
                    onChange={(e) => setLessonForm({ ...lessonForm, type: e.target.value })}
                    className="bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                  >
                    <option value="Лекція">Лекція</option>
                    <option value="Практика">Практика</option>
                    <option value="Лабораторна">Лабораторна</option>
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="Аудиторія або Онлайн"
                  value={lessonForm.room}
                  onChange={(e) => setLessonForm({ ...lessonForm, room: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <input
                  type="url"
                  placeholder="Посилання на цю пару (Zoom / Meet)"
                  value={lessonForm.meetLink}
                  onChange={(e) => setLessonForm({ ...lessonForm, meetLink: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <button type="submit" className="w-full bg-blue-600 py-2.5 rounded-xl text-sm font-medium text-white">
                  Зберегти пару
                </button>
              </form>
            )}

            {modal === 'editSyllabus' && (
              <form onSubmit={handleSaveSyllabus} className="space-y-3">
                <textarea
                  rows={2}
                  placeholder="Опис курсу"
                  value={syllabusForm.description}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, description: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <textarea
                  rows={3}
                  placeholder="РСО (розподіл балів)"
                  value={syllabusForm.rso}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, rso: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <textarea
                  rows={2}
                  placeholder="Контакти викладача"
                  value={syllabusForm.contacts}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, contacts: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <div className="space-y-2 pt-1 border-t border-gray-800">
                  <div className="text-xs text-gray-400">Посилання:</div>
                  {syllabusForm.links.map((lk, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs bg-[#111827] px-2.5 py-1.5 rounded-lg">
                      <span className="truncate">{lk.title || lk.url}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSyllabusForm({
                            ...syllabusForm,
                            links: syllabusForm.links.filter((_, i) => i !== idx)
                          })
                        }
                        className="text-rose-400 ml-2"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="Назва"
                      value={syllabusForm.linkTitle}
                      onChange={(e) => setSyllabusForm({ ...syllabusForm, linkTitle: e.target.value })}
                      className="w-1/3 bg-[#111827] border border-gray-700 rounded-lg px-2 py-1.5 text-xs text-white"
                    />
                    <input
                      type="url"
                      placeholder="https://..."
                      value={syllabusForm.linkUrl}
                      onChange={(e) => setSyllabusForm({ ...syllabusForm, linkUrl: e.target.value })}
                      className="flex-1 bg-[#111827] border border-gray-700 rounded-lg px-2 py-1.5 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!syllabusForm.linkUrl.trim()) return;
                        setSyllabusForm({
                          ...syllabusForm,
                          links: [
                            ...syllabusForm.links,
                            { title: syllabusForm.linkTitle.trim() || 'Посилання', url: syllabusForm.linkUrl.trim() }
                          ],
                          linkTitle: '',
                          linkUrl: ''
                        });
                      }}
                      className="bg-gray-800 px-2.5 rounded-lg text-xs text-blue-400"
                    >
                      +
                    </button>
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 py-2.5 rounded-xl text-sm font-medium text-white">
                  Зберегти
                </button>
              </form>
            )}

            {modal === 'newList' && (
              <form onSubmit={handleCreateCustomList} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Назва списку (напр. Підгрупа 1)"
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <button type="submit" className="w-full bg-blue-600 py-2.5 rounded-xl text-sm font-medium text-white">
                  Створити список
                </button>
              </form>
            )}

            {(modal === 'newListItem' || modal === 'editListItem') && (
              <form onSubmit={handleSaveListItem} className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="№"
                    value={listItemForm.number}
                    onChange={(e) => setListItemForm({ ...listItemForm, number: e.target.value })}
                    className="bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder="ПІБ студента"
                    value={listItemForm.fullName}
                    onChange={(e) => setListItemForm({ ...listItemForm, fullName: e.target.value })}
                    className="col-span-2 bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Додатково (варіант, підгрупа)"
                  value={listItemForm.extra}
                  onChange={(e) => setListItemForm({ ...listItemForm, extra: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Telegram @username (необов'язково)"
                  value={listItemForm.tgUsername}
                  onChange={(e) => setListItemForm({ ...listItemForm, tgUsername: e.target.value })}
                  className="w-full bg-[#111827] border border-gray-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <button type="submit" className="w-full bg-blue-600 py-2.5 rounded-xl text-sm font-medium text-white">
                  Зберегти
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ================= НИЖНЯ НАВІГАЦІЯ ================= */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-[#0B0F19]/95 backdrop-blur-md border-t border-gray-800/80 px-2 py-1.5">
        <div className="max-w-xl mx-auto flex items-center justify-around">
          {[
            { id: 'today', label: 'Сьогодні', icon: Award },
            { id: 'subjects', label: 'Предмети', icon: BookOpen },
            { id: 'schedule', label: 'Розклад', icon: Calendar },
            { id: 'lists', label: 'Списки', icon: ListChecks },
            ...(isAdmin
              ? [
                  { id: 'grades', label: 'Бали', icon: BarChart3 },
                  { id: 'members', label: 'Доступ', icon: Users }
                ]
              : [])
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'subjects') setSelectedSubjectId(null);
                }}
                className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl transition ${
                  active ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <Icon size={18} />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
