// বিষয়, নম্বর ও ফলাফল হিসাব
const PARTS = [['cq', 'CQ/লিখিত'], ['mcq', 'MCQ'], ['prac', 'ব্যবহারিক']];

// ৬ষ্ঠ–৮ম শ্রেণির সাধারণ বিষয়সমূহ
const JUNIOR = [
  ['বাংলা ১ম পত্র', 'বাংলা', 70, 23, 30, 10, 0, 0],
  ['বাংলা ২য় পত্র', 'বাংলা', 50, 17, 0, 0, 0, 0],
  ['ইংরেজি ১ম পত্র', 'ইংরেজি', 100, 33, 0, 0, 0, 0],
  ['ইংরেজি ২য় পত্র', 'ইংরেজি', 50, 17, 0, 0, 0, 0],
  ['গণিত', '', 70, 23, 30, 10, 0, 0],
  ['বিজ্ঞান', '', 70, 23, 30, 10, 0, 0],
  ['বাংলাদেশ ও বিশ্বপরিচয়', '', 70, 23, 30, 10, 0, 0],
  ['ধর্ম ও নৈতিক শিক্ষা', '', 70, 23, 30, 10, 0, 0],
  ['তথ্য ও যোগাযোগ প্রযুক্তি', '', 0, 0, 25, 8, 25, 8]
];

// ৯ম-১০ম সাধারণ বিষয় (সবার জন্য কমন)
const COMMON_9_10 = [
  ['বাংলা ১ম পত্র', 'বাংলা', 70, 23, 30, 10, 0, 0],
  ['বাংলা ২য় পত্র', 'বাংলা', 70, 23, 30, 10, 0, 0],
  ['ইংরেজি ১ম পত্র', 'ইংরেজি', 100, 33, 0, 0, 0, 0],
  ['ইংরেজি ২য় পত্র', 'ইংরেজি', 100, 33, 0, 0, 0, 0],
  ['গণিত', '', 70, 23, 30, 10, 0, 0],
  ['ধর্ম ও নৈতিক শিক্ষা', '', 70, 23, 30, 10, 0, 0],
  ['তথ্য ও যোগাযোগ প্রযুক্তি', '', 0, 0, 25, 8, 25, 8]
];

// ৯ম-১০ম বিজ্ঞান: [বিষয়, ফলাফলে যে নামে যুক্ত হবে, CQ পূর্ণ, পাস, MCQ পূর্ণ, পাস, ব্যবহারিক পূর্ণ, পাস]
const SCIENCE = [
  ...COMMON_9_10,
  ['পদার্থবিজ্ঞান', '', 50, 17, 25, 8, 25, 8],
  ['রসায়ন', '', 50, 17, 25, 8, 25, 8],
  ['জীববিজ্ঞান', '', 50, 17, 25, 8, 25, 8],
  ['উচ্চতর গণিত', '', 50, 17, 25, 8, 25, 8],
  ['বাংলাদেশ ও বিশ্বপরিচয়', '', 70, 23, 30, 10, 0, 0]
];

// ৯ম-১০ম মানবিক বিভাগ
const HUMANITIES = [
  ...COMMON_9_10,
  ['সাধারণ বিজ্ঞান', '', 70, 23, 30, 10, 0, 0],
  ['বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা', '', 70, 23, 30, 10, 0, 0],
  ['ভূগোল ও পরিবেশ', '', 70, 23, 30, 10, 0, 0],
  ['পৌরনীতি ও নাগরিকতা', '', 70, 23, 30, 10, 0, 0],
  ['কৃষিশিক্ষা', '', 50, 17, 25, 8, 25, 8]
];

// ৯ম-১০ম ব্যবসায় শিক্ষা বিভাগ
const BUSINESS = [
  ...COMMON_9_10,
  ['সাধারণ বিজ্ঞান', '', 70, 23, 30, 10, 0, 0],
  ['হিসাববিজ্ঞান', '', 70, 23, 30, 10, 0, 0],
  ['ফিন্যান্স ও ব্যাংকিং', '', 70, 23, 30, 10, 0, 0],
  ['ব্যবসায় উদ্যোগ', '', 70, 23, 30, 10, 0, 0],
  ['কৃষিশিক্ষা', '', 50, 17, 25, 8, 25, 8]
];

function grade(percent) {
  if (percent >= 80) return ['A+', 5];
  if (percent >= 70) return ['A', 4];
  if (percent >= 60) return ['A-', 3.5];
  if (percent >= 50) return ['B', 3];
  if (percent >= 40) return ['C', 2];
  if (percent >= 33) return ['D', 1];
  return ['F', 0];
}

// একজন শিক্ষার্থীর ফলাফল। marks: বিষয়ের id -> {cq, mcq, prac}
function studentResult(subjects, marks, fourth) {
  const groups = new Map(); // দুই পত্রের বিষয় একসাথে ধরা হয়
  for (const s of subjects) {
    const key = s.combine || s.name;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  if (fourth && !groups.has(fourth)) return { complete: false };

  let total = 0, points = 0, main = 0, bonus = 0;
  const failed = [];
  const details = []; // মার্কশিটের জন্য বিষয়ভিত্তিক নম্বর
  for (const [name, papers] of groups) {
    let got = 0, full = 0, passed = true;
    for (const [part] of PARTS) {
      let partGot = 0, partFull = 0, partPass = 0;
      for (const p of papers) {
        if (!p[part + '_full']) continue;
        const value = marks[p.id]?.[part];
        if (value === null || value === undefined) return { complete: false };
        partGot += value;
        partFull += p[part + '_full'];
        partPass += p[part + '_pass'];
      }
      if (partFull && partGot < partPass) passed = false;
      got += partGot;
      full += partFull;
    }
    const point = passed ? grade((got / full) * 100)[1] : 0;
    total += got;
    details.push({
      name, full, total: got, point, optional: name === fourth,
      letter: passed ? grade((got / full) * 100)[0] : 'F',
      papers: papers.map((p) => ({ name: p.name, ...Object.fromEntries(PARTS.map(([k]) => [k, p[k + '_full'] ? marks[p.id][k] : null])) }))
    });
    if (name === fourth) {
      bonus = Math.max(0, point - 2);
    } else {
      main++;
      points += point;
      if (point === 0) failed.push(name);
    }
  }
  if (!main) return { complete: false };

  const gpa = failed.length ? 0 : Math.round(Math.min(5, (points + bonus) / main) * 100) / 100;
  let letter = 'F';
  if (!failed.length) {
    letter = gpa >= 5 ? 'A+' : gpa >= 4 ? 'A' : gpa >= 3.5 ? 'A-' : gpa >= 3 ? 'B' : gpa >= 2 ? 'C' : 'D';
  }
  return { complete: true, total, gpa, letter, failed, details };
}

// মেধাক্রম: পাস করা আগে, তারপর GPA, তারপর মোট নম্বর। সমান হলে একই ক্রম।
function rank(rows) {
  const done = rows.filter((r) => r.complete).sort((a, b) =>
    a.failed.length - b.failed.length || b.gpa - a.gpa || b.total - a.total);
  done.forEach((r, i) => {
    const prev = done[i - 1];
    const same = prev && prev.failed.length === r.failed.length && prev.gpa === r.gpa && prev.total === r.total;
    r.position = same ? prev.position : i + 1;
  });
  return done.concat(rows.filter((r) => !r.complete));
}

function examStore(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class TEXT NOT NULL, grp TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL, combine TEXT NOT NULL DEFAULT '',
    cq_full INTEGER, cq_pass INTEGER, mcq_full INTEGER, mcq_pass INTEGER, prac_full INTEGER, prac_pass INTEGER,
    UNIQUE (class, grp, name)
  );
  CREATE TABLE IF NOT EXISTS marks (
    session TEXT NOT NULL, exam TEXT NOT NULL,
    student_id INTEGER NOT NULL, subject_id INTEGER NOT NULL,
    cq REAL, mcq REAL, prac REAL,
    PRIMARY KEY (session, exam, student_id, subject_id)
  );
  CREATE TABLE IF NOT EXISTS promotions (old_id INTEGER PRIMARY KEY, new_id INTEGER NOT NULL)`);

  const plain = (rows) => rows.map((r) => ({ ...r }));

  const subjects = ({ cls, grp = '' }) => plain(db.prepare(
    "SELECT * FROM subjects WHERE class = ? AND (grp = '' OR grp = ?) ORDER BY id").all(cls, grp));

  const students = ({ session, cls, grp = '', section = '' }) => plain(db.prepare(
    `SELECT * FROM students WHERE session = ? AND class = ? AND grp = ? AND (? = '' OR section = ?)
     ORDER BY section, CAST(roll AS INTEGER)`).all(session, cls, grp, section, section));

  function addSubject(s) {
    const name = String(s.name || '').trim();
    if (!s.class || !name) return { ok: false, error: 'শ্রেণি ও বিষয়ের নাম দিন।' };
    const numbers = [];
    for (const [part, label] of PARTS) {
      const full = Number(s[part + '_full'] || 0);
      const pass = Number(s[part + '_pass'] || 0);
      if (!(full >= 0 && pass >= 0 && pass <= full)) return { ok: false, error: label + ' এর পূর্ণমান বা পাস নম্বর ভুল।' };
      numbers.push(full, pass);
    }
    if (!(numbers[0] + numbers[2] + numbers[4])) return { ok: false, error: 'পূর্ণমান দিন।' };
    try {
      db.prepare('INSERT INTO subjects (class, grp, name, combine, cq_full, cq_pass, mcq_full, mcq_pass, prac_full, prac_pass) VALUES (?,?,?,?,?,?,?,?,?,?)')
        .run(s.class, s.grp || '', name, String(s.combine || '').trim(), ...numbers);
      return { ok: true };
    } catch {
      return { ok: false, error: 'বিষয়টি আগে থেকেই আছে।' };
    }
  }

  function result(filter) {
    const list = subjects(filter);
    const get = db.prepare('SELECT subject_id, cq, mcq, prac FROM marks WHERE session = ? AND exam = ? AND student_id = ?');
    return rank(students(filter).map((s) => {
      const marks = Object.fromEntries(get.all(filter.session, filter.exam, s.id).map((m) => [m.subject_id, m]));
      const r = list.length ? studentResult(list, marks, s.fourth) : { complete: false };
      return {
        id: s.id, roll: s.roll, section: s.section, name: s.name_bn, father: s.father, mother: s.mother,
        registration: s.registration, ...r
      };
    }));
  }

  // উত্তীর্ণের তালিকা: ফলাফলের সাথে আগে উত্তীর্ণ হয়েছে কি না
  function promoteList(filter) {
    const done = db.prepare('SELECT 1 FROM promotions WHERE old_id = ?');
    return result(filter).map((r) => ({ ...r, promoted: Boolean(done.get(r.id)) }));
  }

  // পুরোনো তথ্য রেখে নতুন শিক্ষাবর্ষে শিক্ষার্থীর নতুন কপি বানানো হয়
  function promote({ source, target, ids, rollMode }) {
    if (!target.session || target.session === source.session) return { ok: false, error: 'নতুন শিক্ষাবর্ষ আলাদা হতে হবে।' };
    const rows = promoteList(source).filter((r) => ids.includes(r.id) && !r.promoted); // মেধাক্রম অনুযায়ী সাজানো
    if (!rows.length) return { ok: false, error: 'কোনো শিক্ষার্থী বাছাই করা হয়নি।' };
    const taken = db.prepare('SELECT 1 FROM students WHERE session = ? AND class = ? AND section = ? AND grp = ? AND roll = ?');
    let next = 1;
    db.exec('BEGIN');
    try {
      for (const row of rows) {
        const { id, ...copy } = db.prepare('SELECT * FROM students WHERE id = ?').get(row.id);
        copy.session = target.session;
        if (copy.class !== target.cls || copy.grp !== target.grp) copy.fourth = target.cls === '10' || target.cls === '12' ? copy.fourth : '';
        copy.class = target.cls;
        copy.grp = target.grp;
        copy.section = target.section || copy.section;
        const exists = (roll) => taken.get(copy.session, copy.class, copy.section, copy.grp, roll);
        if (rollMode === 'merit') {
          while (exists(String(next))) next++;
          copy.roll = String(next++);
        } else if (exists(copy.roll)) {
          throw new Error(`রোল ${copy.roll} নতুন শ্রেণিতে আগে থেকেই আছে।`);
        }
        const names = Object.keys(copy);
        const added = db.prepare(`INSERT INTO students (${names.join(', ')}) VALUES (${names.map(() => '?').join(', ')})`)
          .run(...names.map((n) => copy[n]));
        db.prepare('INSERT INTO promotions VALUES (?, ?)').run(id, added.lastInsertRowid);
      }
      db.exec('COMMIT');
      return { ok: true, count: rows.length };
    } catch (error) {
      db.exec('ROLLBACK');
      return { ok: false, error: error.message };
    }
  }

  return {
    result,
    promoteList,
    promote,
    subjects,
    addSubject,
    addScience(cls) {
      for (const [name, combine, a, b, c, d, e, f] of SCIENCE) {
addSubject({ class: cls, grp: 'বিজ্ঞান', name, combine, cq_full: a, cq_pass: b, mcq_full: c, mcq_pass: d, prac_full: e, prac_pass: f });
}
},
addPreset({ cls, grp }) {
const map = { 'বিজ্ঞান': SCIENCE, 'মানবিক': HUMANITIES, 'ব্যবসায় শিক্ষা': BUSINESS };
const list = ['6', '7', '8'].includes(String(cls)) ? JUNIOR : map[grp];
if (!list) return { ok: false, error: 'এই শ্রেণি বা বিভাগের প্রিসেট নেই।' };
const targetGrp = ['6', '7', '8'].includes(String(cls)) ? '' : grp;
for (const [name, combine, a, b, c, d, e, f] of list) {
addSubject({ class: cls, grp: targetGrp, name, combine, cq_full: a, cq_pass: b, mcq_full: c, mcq_pass: d, prac_full: e, prac_pass: f });
}
return { ok: true };
},
removeSubject(id) {
db.prepare('DELETE FROM marks WHERE subject_id = ?').run(Number(id));
db.prepare('DELETE FROM subjects WHERE id = ?').run(Number(id));
},
sheet(filter) {
const get = db.prepare('SELECT cq, mcq, prac FROM marks WHERE session = ? AND exam = ? AND student_id = ? AND subject_id = ?');
return students(filter).map((s) => ({
id: s.id, roll: s.roll, name: s.name_bn,
marks: { ...get.get(filter.session, filter.exam, s.id, Number(filter.subject)) }
}));
},
saveMarks({ session, exam, subject, rows }) {
const s = db.prepare('SELECT * FROM subjects WHERE id = ?').get(Number(subject));
if (!s || !session || !exam) return { ok: false, error: 'বিষয় ও পরীক্ষা বেছে নিন।' };
const clean = [];
for (const row of rows) {
const values = [];
for (const [part, label] of PARTS) {
const raw = String(row[part] ?? '').trim();
const value = raw === '' || !s[part + '_full'] ? null : Number(raw);
if (value !== null && !(value >= 0 && value <= s[part + '_full'])) {
return { ok: false, error: রোল ${row.roll}: ${label} ০ থেকে ${s[part + '_full']} এর মধ্যে দিন। };
}
values.push(value);
}
clean.push([session, exam, row.id, s.id, ...values]);
}
const statement = db.prepare('INSERT OR REPLACE INTO marks VALUES (?,?,?,?,?,?,?)');
db.exec('BEGIN');
for (const values of clean) statement.run(...values);
db.exec('COMMIT');
return { ok: true };
}
};
}
module.exports = { examStore, studentResult, rank, SCIENCE, JUNIOR, HUMANITIES, BUSINESS };
