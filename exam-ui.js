// বিষয়, নম্বর এন্ট্রি ও ফলাফল পর্দা
const el = (id) => document.getElementById(id);
const PART_KEYS = ['cq', 'mcq', 'prac'];

for (let i = 1; i <= 12; i++) {
  for (const id of ['subClass', 'exClass']) el(id).add(new Option(i.toLocaleString('bn-BD') + ' শ্রেণি', i));
}
el('subClass').value = el('exClass').value = '9';
el('exSession').value = new Date().getFullYear();

const filter = () => ({
  session: el('exSession').value.trim(), cls: el('exClass').value, grp: el('exGroup').value,
  section: el('exSection').value.trim(), exam: el('exName').value, subject: el('exSubject').value
});

function cells(tr, values) {
  for (const value of values) tr.insertCell().textContent = value;
}

// ---- বিষয় ----
async function loadSubjects() {
  const cls = el('subClass').value;
  const list = await window.api.subjects({ cls, grp: el('subGroup').value });
  el('subRows').replaceChildren();
  for (const s of list) {
    const tr = el('subRows').insertRow();
    cells(tr, [s.name, s.combine, s.grp || 'সবার',
      ...PART_KEYS.map((p) => (s[p + '_full'] ? s[p + '_full'] + ' (পাস ' + s[p + '_pass'] + ')' : '—'))]);
    const b = document.createElement('button');
    b.textContent = 'মুছুন';
    b.onclick = async () => { if (await window.api.removeSubject(s.id, s.name)) loadSubjects(); };
    tr.insertCell().append(b);
  }
}

el('subForm').onsubmit = async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(el('subForm')));
  const result = await window.api.addSubject({ ...data, class: el('subClass').value, grp: el('subGroup').value });
  el('subMessage').textContent = result.ok ? 'বিষয় যোগ হয়েছে।' : result.error;
  if (result.ok) { el('subForm').reset(); loadSubjects(); }
};

el('addScience').onclick = async () => {
  const cls = el('subClass').value;
  if (cls !== '9' && cls !== '10') {
    el('subMessage').textContent = 'এই তালিকা শুধু ৯ম ও ১০ম শ্রেণির জন্য।';
    return;
  }
  await window.api.addScience(cls);
  el('subGroup').value = 'বিজ্ঞান';
  el('subMessage').textContent = 'বিজ্ঞান বিভাগের বিষয়গুলো যোগ হয়েছে।';
  loadSubjects();
};
el('subClass').onchange = el('subGroup').onchange = loadSubjects;

// ---- নম্বর এন্ট্রি ----
async function loadExamSubjects() {
  const old = el('exSubject').value;
  const list = await window.api.subjects(filter());
  el('exSubject').replaceChildren(...list.map((s) => Object.assign(new Option(s.name, s.id), { subject: s })));
  if (list.some((s) => String(s.id) === old)) el('exSubject').value = old;
  await loadSheet();
}

async function loadSheet() {
  el('markRows').replaceChildren();
  el('resultRows').replaceChildren();
  el('markMessage').textContent = '';
  const option = el('exSubject').selectedOptions[0];
  if (!option) {
    el('markMessage').textContent = 'আগে "বিষয়" ট্যাবে এই শ্রেণির বিষয় যোগ করুন।';
    return;
  }
  const s = option.subject;
  const rows = await window.api.sheet(filter());
  for (const row of rows) {
    const tr = el('markRows').insertRow();
    tr.student = row;
    cells(tr, [row.roll, row.name]);
    for (const part of PART_KEYS) {
      const input = document.createElement('input');
      Object.assign(input, { type: 'number', min: 0, max: s[part + '_full'], step: 'any', name: part });
      input.disabled = !s[part + '_full'];
      input.placeholder = s[part + '_full'] ? 'পূর্ণমান ' + s[part + '_full'] : '—';
      input.value = row.marks[part] ?? '';
      input.onwheel = () => input.blur(); // মাউস ঘোরালে নম্বর যেন না বদলায়
      tr.insertCell().append(input);
    }
  }
  if (!rows.length) el('markMessage').textContent = 'এই বাছাইয়ে কোনো শিক্ষার্থী নেই।';
}

el('saveMarks').onclick = async () => {
  const rows = [...el('markRows').rows].map((tr) => ({
    id: tr.student.id, roll: tr.student.roll,
    ...Object.fromEntries([...tr.querySelectorAll('input')].map((i) => [i.name, i.validity.badInput ? 'x' : i.value]))
  }));
  const result = await window.api.saveMarks({ ...filter(), rows });
  el('markMessage').textContent = result.ok ? 'নম্বর সংরক্ষণ হয়েছে।' : result.error;
};

// ---- ফলাফল ----
el('showResult').onclick = async () => {
  const rows = await window.api.result(filter());
  el('resultRows').replaceChildren();
  el('resultTitle').textContent = `${el('exName').value} পরীক্ষা ${el('exSession').value}, ${el('exClass').selectedOptions[0].text} ${el('exGroup').value}`;
  for (const r of rows) {
    const tr = el('resultRows').insertRow();
    cells(tr, r.complete
      ? [r.position, r.roll, r.section, r.name, r.total, r.gpa.toFixed(2), r.letter, r.failed.join(', ') || 'পাস']
      : ['—', r.roll, r.section, r.name, '—', '—', '—', 'নম্বর/বিষয় অসম্পূর্ণ']);
  }
};
el('printResult').onclick = () => window.print();

for (const id of ['exSession', 'exClass', 'exGroup', 'exSection']) el(id).onchange = loadExamSubjects;
el('exName').onchange = el('exSubject').onchange = loadSheet;

el('tabSubjects').onclick = () => { openTab('subjects'); loadSubjects(); };
el('tabMarks').onclick = () => { openTab('marks'); loadExamSubjects(); };
