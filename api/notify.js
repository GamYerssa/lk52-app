const PROJECT_ID = 'lk52-app';
const FIRESTORE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

async function sendTelegram(botToken, chatId, text) {
  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML'
    })
  });
}

function parseDoc(doc) {
  const fields = doc.fields || {};
  const obj = { id: doc.name.split('/').pop() };
  for (const [k, v] of Object.entries(fields)) {
    if ('stringValue' in v) obj[k] = v.stringValue;
    else if ('integerValue' in v) obj[k] = Number(v.integerValue);
    else if ('doubleValue' in v) obj[k] = Number(v.doubleValue);
    else if ('booleanValue' in v) obj[k] = v.booleanValue;
    else if ('mapValue' in v && v.mapValue.fields) {
      obj[k] = parseDoc({ name: '', fields: v.mapValue.fields });
    }
  }
  return obj;
}

async function getCollection(name) {
  const res = await fetch(`${FIRESTORE_URL}/${name}?pageSize=300`);
  if (!res.ok) return [];
  const data = await res.json();
  return (data.documents || []).map(parseDoc);
}

export default async function handler(req, res) {
  const botToken = process.env.BOT_TOKEN;
  if (!botToken) {
    return res.status(500).json({ error: 'BOT_TOKEN не налаштовано у Vercel' });
  }

  try {
    const [members, subjects, tasks, progressDocs] = await Promise.all([
      getCollection('members'),
      getCollection('subjects'),
      getCollection('tasks'),
      getCollection('progress')
    ]);

    const realMembers = members.filter((m) => /^\d+$/.test(m.id));
    const subjectMap = Object.fromEntries(subjects.map((s) => [s.id, s.name]));
    const progressMap = Object.fromEntries(progressDocs.map((p) => [p.id, p.tasks || {}]));

    if (req.method === 'POST') {
      const { subjectName, title, deadline } = req.body || {};
      if (!title) return res.status(400).json({ error: 'Немає назви завдання' });

      const dateText = deadline
        ? new Date(deadline).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })
        : 'Без дедлайну';

      const msg =
        `📌 <b>Нове завдання!</b>\n\n` +
        `📚 <b>Дисципліна:</b> ${subjectName || 'Предмет'}\n` +
        `📝 <b>Завдання:</b> ${title}\n` +
        `⏰ <b>Дедлайн:</b> ${dateText}`;

      await Promise.all(realMembers.map((m) => sendTelegram(botToken, m.id, msg)));
      return res.status(200).json({ ok: true, sent: realMembers.length });
    }

    const nowKyiv = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Kyiv' }));
    nowKyiv.setHours(0, 0, 0, 0);

    let notificationsSent = 0;

    for (const task of tasks) {
      if (task.type === 'lecture' || !task.deadline) continue;
      const target = new Date(task.deadline);
      target.setHours(0, 0, 0, 0);
      const diffDays = Math.round((target - nowKyiv) / (1000 * 60 * 60 * 24));

      if (diffDays !== 7 && diffDays !== 1) continue;

      const subjName = subjectMap[task.subjectId] || 'Дисципліна';
      const label = diffDays === 1
        ? '🔥 <b>Дедлайн вже ЗАВТРА!</b>'
        : '⏳ <b>До дедлайну залишився 1 тиждень (7 днів):</b>';

      for (const m of realMembers) {
        const userTasks = progressMap[m.id] || {};
        if (userTasks[task.id]?.done) continue;

        const msg =
          `${label}\n\n` +
          `📚 <b>${subjName}</b>\n` +
          `📝 ${task.title}\n` +
          `📅 Здати до: ${target.toLocaleDateString('uk-UA')}`;

        await sendTelegram(botToken, m.id, msg);
        notificationsSent++;
      }
    }

    return res.status(200).json({ ok: true, notificationsSent });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
