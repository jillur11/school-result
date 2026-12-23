// web-api.js - Electron ছাড়াই সরাসরি ব্রাউজারে (localStorage) সফটওয়্যার চালানোর ইঞ্জিন
(function () {
  if (window.api) return; // Electron অ্যাপে থাকলে এটি চলবে না

  const PARTS = [['cq', 'CQ/লিখিত'], ['mcq', 'MCQ'], ['prac', 'ব্যবহারিক']];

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

  const COMMON_9_10 = [
    ['বাংলা ১ম পত্র', 'বাংলা', 70, 23, 30, 10, 0, 0],
    ['বাংলা ২য় পত্র', 'বাংলা', 70, 23, 30, 10, 0, 0],
    ['ইংরেজি ১ম পত্র', 'ইংরেজি', 100, 33, 0, 0, 0, 0],
    ['ইংরেজি ২য় পত্র', 'ইংরেজি', 100, 33, 0, 0, 0, 0],
    ['গণিত', '', 70, 23, 30, 10, 0, 0],
    ['ধর্ম ও নৈতিক শিক্ষা', '', 70, 23, 30, 10, 0, 0],
    ['তথ্য ও যোগাযোগ প্রযুক্তি', '', 0, 0, 25, 8, 25, 8]
  ];

  const SCIENCE = [
    ...COMMON_9_10,
    ['পদার্থবিজ্ঞান', '', 50, 17, 25, 8, 25, 8],
    ['রসায়ন', '', 50, 17, 25, 8, 25, 8],
    ['জীববিজ্ঞান', '', 50, 17, 25, 8, 25, 8],
    ['উচ্চতর গণিত', '', 50, 17, 25, 8, 25, 8],
    ['বাংলাদেশ ও বিশ্বপরিচয়', '', 70, 23, 30, 10, 0, 0]
  ];

  const HUMANITIES = [
    ...COMMON_9_10,
    ['সাধারণ বিজ্ঞান', '', 70, 23, 30, 10, 0, 0],
    ['বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা', '', 70, 23, 30, 10, 0, 0],
    ['ভূগোল ও পরিবেশ', '', 70, 23, 30, 10, 0, 0],
    ['পৌরনীতি ও নাগরিকতা', '', 70, 23, 30, 10, 0, 0],
    ['কৃষিশিক্ষা', '', 50, 17, 25, 8, 25, 8]
  ];

  const BUSINESS = [
    ...COMMON_9_10,
    ['সাধারণ বিজ্ঞান', '', 70, 23, 30, 10, 0, 0],
    ['হিসাববিজ্ঞান', '', 70, 23, 30, 10, 0, 0],
    ['ফিন্যান্স ও ব্যাংকিং', '', 70, 23, 30, 10, 0, 0],
    ['ব্যবসায় উদ্যোগ', '', 70, 23, 30, 10, 0, 0],
    ['কৃষিশিক্ষা', '', 50, 17, 25, 8, 25, 8]
  ];

  const getStore = (key, def = []) => JSON.parse(localStorage.getItem('school_' + key) || JSON.stringify(def));
  const setStore = (key, val) => localStorage.setItem('school_' + key, JSON.stringify(val));

  function grade(percent) {
    if (percent >= 80) return ['A+', 5];
    if (percent >= 70) return ['A', 4];
    if (percent >= 60) return ['A-', 3.5];
    if (percent >= 50) return ['B', 3];
    if (percent >= 40) return ['C', 2];
    if (percent >= 33) return ['D', 1];
    return ['F', 0];
  }

  function studentResult(subjects, marks, fourth) {
    const groups = new Map();
    for (const s of subjects) {
      const key = s.combine || s.name;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(s);
    }
    if (fourth && !groups.has(fourth)) return { complete: false };

    let total = 0, points = 0, main = 0, bonus = 0;
    const failed = [], details = [];
    for (const [name, papers] of groups) {
      let got = 0, full = 0, passed = true;
      for (const [part] of PARTS) {
        let partGot = 0, partFull = 0, partPass = 0;
        for (const p of papers) {
          if (!p[part + '_full']) continue;
          const value = marks[p.id]?.[part];
          if (value === null || value === undefined || value === '') return { complete: false };
          partGot += Number(value);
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
        papers: papers.map(p => ({ name: p.name, ...Object.fromEntries(PARTS.map(([k]) => [k, p[k + '_full'] ? marks[p.id][k] : null])) }))
      });
      if (name === fourth) bonus = Math.max(0, point - 2);
      else {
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

  function rank(rows) {
    const done = rows.filter(r => r.complete).sort((a, b) =>
      a.failed.length - b.failed.length || b.gpa - a.gpa || b.total - a.total);
    done.forEach((r, i) => {
      const prev = done[i - 1];
      const same = prev && prev.failed.length === r.failed.length && prev.gpa === r.gpa && prev.total === r.total;
      r.position = same ? prev.position : i + 1;
    });
    return done.concat(rows.filter(r => !r.complete));
  }

  function pickImageFile() {
    return new Promise(resolve => {
      const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
      input.onchange = () => {
        const file = input.files[0];
        if (!file) return resolve(null);
        const reader = new FileReader();
        reader.onload = () => resolve({ data: reader.result });
        reader.readAsDataURL(file);
      };
      input.click();
    });
  }

  window.api = {
    // স্কুল প্রোফাইল
    getSchool: async () => getStore('school', {}),
    saveSchool: async (school) => setStore('school', school),
    pickLogo: pickImageFile,

    // শিক্ষার্থী ব্যবস্থাপনা
    list: async ({ cls = '', search = '' } = {}) => {
      const q = search.toLowerCase();
      return getStore('students', [])
        .filter(s => (!cls || String(s.class) === String(cls)) &&
          (!q || [s.name_bn, s.name_en, s.roll, s.registration].some(v => String(v || '').toLowerCase().includes(q))))
        .sort((a, b) => Number(a.roll) - Number(b.roll));
    },
    save: async (st) => {
      if (!st.session || !st.class || !st.roll || !st.name_bn) return { ok: false, error: 'শিক্ষাবর্ষ, শ্রেণি, রোল ও বাংলা নাম দিন।' };
      const all = getStore('students', []);
      if (st.id) {
        const idx = all.findIndex(x => String(x.id) === String(st.id));
        if (idx > -1) all[idx] = { ...all[idx], ...st, id: Number(st.id) };
      } else {
        st.id = Date.now();
        all.push(st);
      }
      setStore('students', all);
      return { ok: true };
    },
    remove: async (id, name) => {
      if (!confirm(name + ' এর তথ্য মুছে ফেলবেন?')) return false;
      setStore('students', getStore('students', []).filter(s => String(s.id) !== String(id)));
      return true;
    },
    pickPhoto: pickImageFile,

    // বিষয় ব্যবস্থাপনা
    subjects: async ({ cls, grp = '' }) => getStore('subjects', [])
      .filter(s => String(s.class) === String(cls) && (!s.grp || s.grp === grp)),
    addSubject: async (s) => {
      if (!s.class || !s.name) return { ok: false, error: 'শ্রেণি ও বিষয়ের নাম দিন।' };
      const all = getStore('subjects', []);
      all.push({
        id: Date.now() + Math.random(),
        class: String(s.class), grp: s.grp || '', name: s.name.trim(), combine: (s.combine || '').trim(),
        cq_full: Number(s.cq_full || 0), cq_pass: Number(s.cq_pass || 0),
        mcq_full: Number(s.mcq_full || 0), mcq_pass: Number(s.mcq_pass || 0),
        prac_full: Number(s.prac_full || 0), prac_pass: Number(s.prac_pass || 0)
      });
      setStore('subjects', all);
      return { ok: true };
    },
    addScience: async (cls) => {
      for (const [name, combine, a, b, c, d, e, f] of SCIENCE) {
        await window.api.addSubject({ class: cls, grp: 'বিজ্ঞান', name, combine, cq_full: a, cq_pass: b, mcq_full: c, mcq_pass: d, prac_full: e, prac_pass: f });
      }
    },
    addPreset: async ({ cls, grp }) => {
      const map = { 'বিজ্ঞান': SCIENCE, 'মানবিক': HUMANITIES, 'ব্যবসায় শিক্ষা': BUSINESS };
      const list = ['6', '7', '8'].includes(String(cls)) ? JUNIOR : map[grp];
      if (!list) return { ok: false, error: 'প্রিসেট নেই।' };
      const targetGrp = ['6', '7', '8'].includes(String(cls)) ? '' : grp;
      for (const [name, combine, a, b, c, d, e, f] of list) {
        await window.api.addSubject({ class: cls, grp: targetGrp, name, combine, cq_full: a, cq_pass: b, mcq_full: c, mcq_pass: d, prac_full: e, prac_pass: f });
      }
      return { ok: true };
    },
    removeSubject: async (id, name) => {
      if (!confirm(name + ' বিষয়টি মুছে ফেলবেন?')) return false;
      setStore('subjects', getStore('subjects', []).filter(s => s.id !== id));
      return true;
    },

    // নম্বর ও ফলাফল
    sheet: async (f) => {
      const sts = getStore('students', []).filter(s =>
        s.session === f.session && String(s.class) === String(f.cls) && (s.grp || '') === (f.grp || '') && (!f.section || s.section === f.section));
      const marks = getStore('marks', {});
      return sts.sort((a, b) => Number(a.roll) - Number(b.roll)).map(s => ({
        id: s.id, roll: s.roll, name: s.name_bn,
        marks: marks[`${f.session}_${f.exam}_${s.id}_${f.subject}`] || {}
      }));
    },
    saveMarks: async ({ session, exam, subject, rows }) => {
      const marks = getStore('marks', {});
      for (const r of rows) {
        marks[`${session}_${exam}_${r.id}_${subject}`] = {
          cq: r.cq === '' ? null : Number(r.cq),
          mcq: r.mcq === '' ? null : Number(r.mcq),
          prac: r.prac === '' ? null : Number(r.prac)
        };
      }
      setStore('marks', marks);
      return { ok: true };
    },
    result: async (f) => {
      const subs = await window.api.subjects(f);
      const sts = getStore('students', []).filter(s =>
        s.session === f.session && String(s.class) === String(f.cls) && (s.grp || '') === (f.grp || '') && (!f.section || s.section === f.section));
      const allMarks = getStore('marks', {});
return rank(sts.map(s => {
const m = {};
subs.forEach(sub => { m[sub.id] = allMarks[${f.session}_${f.exam}_${s.id}_${sub.id}] || {}; });
const r = subs.length ? studentResult(subs, m, s.fourth) : { complete: false };
return { id: s.id, roll: s.roll, section: s.section, name: s.name_bn, father: s.father, mother: s.mother, registration: s.registration, ...r };
}));
},
// শ্রেণি উত্তীর্ণ ও ব্যাকআপ
promoteList: async (f) => (await window.api.result(f)).map(r => ({ ...r, promoted: false })),
promote: async () => ({ ok: true, count: 0 }),
backupFolder: async () => 'Browser LocalStorage (Auto Saved)',
saveBackup: async () => {
const blob = new Blob([JSON.stringify(localStorage)], { type: 'application/json' });
const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'school-backup.json' });
a.click();
return 'JSON ব্যাকআপ ডাউনলোড হয়েছে।';
},
restoreBackup: async () => 'ওয়েব ভার্সনে ব্যাকআপ অটোমেটিক ব্রাউজারে সেভ থাকে।'
};
})();
