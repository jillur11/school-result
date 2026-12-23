// শ্রেণি উত্তীর্ণ
for (let i = 1; i <= 12; i++) {
  for (const id of ['fromClass', 'toClass']) el(id).add(new Option(i.toLocaleString('bn-BD') + ' শ্রেণি', i));
}
el('fromSession').value = new Date().getFullYear();

const source = () => ({
  session: el('fromSession').value.trim(), cls: el('fromClass').value, grp: el('fromGroup').value,
  section: el('fromSection').value.trim(), exam: el('fromExam').value
});

function defaultTarget() {
  el('toSession').value = Number(el('fromSession').value) + 1 || '';
  el('toClass').value = Math.min(12, Number(el('fromClass').value) + 1);
  el('toGroup').value = el('fromGroup').value;
}

async function loadPromote() {
  el('promoteRows').replaceChildren();
  const rows = await window.api.promoteList(source());
  for (const r of rows) {
    const tr = el('promoteRows').insertRow();
    const box = Object.assign(document.createElement('input'), { type: 'checkbox' });
    box.value = r.id;
    box.checked = r.complete && !r.failed.length && !r.promoted; // পাস করা শিক্ষার্থী আগে থেকেই বাছাই থাকে
    box.disabled = r.promoted;
    tr.insertCell().append(box);
    let status = 'নম্বর অসম্পূর্ণ';
    if (r.complete) status = r.failed.length ? 'ফেল: ' + r.failed.join(', ') : 'পাস, GPA ' + r.gpa.toFixed(2);
    cells(tr, [r.roll, r.section, r.name, r.promoted ? 'আগেই উত্তীর্ণ করা হয়েছে' : status]);
  }
  el('promoteMessage').textContent = rows.length ? '' : 'এই বাছাইয়ে কোনো শিক্ষার্থী নেই।';
}

el('doPromote').onclick = async () => {
  const ids = [...el('promoteRows').querySelectorAll('input:checked')].map((b) => Number(b.value));
  const result = await window.api.promote({
    source: source(), ids, rollMode: el('rollMode').value,
    target: { session: el('toSession').value.trim(), cls: el('toClass').value, grp: el('toGroup').value, section: el('toSection').value.trim() }
  });
  if (result.ok) {
    await loadPromote();
    load(); // শিক্ষার্থী তালিকা হালনাগাদ
  }
  el('promoteMessage').textContent = result.ok ? result.count.toLocaleString('bn-BD') + ' জন উত্তীর্ণ হয়েছে।' : result.error;
};

for (const id of ['fromSession', 'fromClass', 'fromGroup']) el(id).addEventListener('change', () => { defaultTarget(); loadPromote(); });
el('fromSection').onchange = el('fromExam').onchange = loadPromote;
el('tabPromote').onclick = () => { openTab('promote'); loadPromote(); };
// ট্যাবে ক্লিক করলে পুরোনো প্রিন্ট প্রিভিউ সরে যায়
el('tabPromote').addEventListener('click', clearDocs);
defaultTarget();
