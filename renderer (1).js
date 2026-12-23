const form = document.getElementById('form');
const rows = document.getElementById('rows');
const message = document.getElementById('message');
const filterClass = document.getElementById('filterClass');
const search = document.getElementById('search');

// ১ম থেকে ১২শ শ্রেণির তালিকা
filterClass.add(new Option('সব শ্রেণি', ''));
form.elements['class'].add(new Option('বেছে নিন', ''));
for (let i = 1; i <= 12; i++) {
  const text = i.toLocaleString('bn-BD') + ' শ্রেণি';
  filterClass.add(new Option(text, i));
  form.elements['class'].add(new Option(text, i));
}

function clearForm() {
  form.reset();
  form.elements['id'].value = '';
  setPhoto('');
  form.elements['session'].value = new Date().getFullYear();
}

function setPhoto(data) {
  form.elements['photo'].value = data;
  const img = document.getElementById('photoPreview');
  img.hidden = !data;
  if (data) img.src = data;
}
document.getElementById('pickPhoto').onclick = async () => {
  const result = await window.api.pickPhoto();
  if (!result) return;
  if (result.error) message.textContent = result.error;
  else setPhoto(result.data);
};
document.getElementById('removePhoto').onclick = () => setPhoto('');

function button(text, onClick) {
  const b = document.createElement('button');
  b.textContent = text;
  b.onclick = onClick;
  return b;
}

async function load() {
  const students = await window.api.list({ cls: filterClass.value, search: search.value });
  rows.replaceChildren();

  for (const s of students) {
    const tr = rows.insertRow();
    for (const value of [s.session, s.class, s.section, s.grp, s.roll, s.name_bn, s.father, s.mobile]) {
      tr.insertCell().textContent = value;
    }
    tr.insertCell().append(
      button('সম্পাদনা', () => {
        for (const [key, value] of Object.entries(s)) {
          form.elements[key].value = value;
        }
        setPhoto(s.photo);
        message.textContent = '';
        window.scrollTo(0, 0);
      }),
      button('মুছুন', async () => {
        if (await window.api.remove(s.id, s.name_bn)) {
          if (form.elements['id'].value === String(s.id)) clearForm();
          message.textContent = 'মুছে ফেলা হয়েছে।';
          load();
        }
      })
    );
  }
  document.getElementById('count').textContent = 'মোট: ' + students.length.toLocaleString('bn-BD');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const result = await window.api.save(Object.fromEntries(new FormData(form)));
  message.textContent = result.ok ? 'সংরক্ষণ হয়েছে।' : result.error;
  if (result.ok) {
    // পরপর ভর্তি করতে শ্রেণি, শাখা ও বিভাগ রেখে দেওয়া হয়
    const keep = ['session', 'class', 'section', 'grp'].map((n) => [n, form.elements[n].value]);
    clearForm();
    for (const [name, value] of keep) form.elements[name].value = value;
    load();
  }
});

document.getElementById('clear').onclick = () => { clearForm(); message.textContent = ''; };
filterClass.onchange = load;
search.oninput = load;

// স্কুল প্রোফাইল
const schoolForm = document.getElementById('schoolForm');
const schoolMessage = document.getElementById('schoolMessage');

function showImage(id, data) {
  const img = document.getElementById(id);
  img.hidden = !data;
  if (data) img.src = data;
}

function showHeader(school) {
  document.getElementById('headerName').textContent = school.name_bn || 'স্কুলের নাম';
  document.getElementById('headerAddress').textContent = school.address || '';
  showImage('headerLogo', school.logo);
}

async function loadSchool() {
  const school = await window.api.getSchool();
  for (const [key, value] of Object.entries(school)) {
    if (schoolForm.elements[key]) schoolForm.elements[key].value = value;
  }
  showImage('logoPreview', school.logo);
  showHeader(school);
}

document.getElementById('pickLogo').onclick = async () => {
  const result = await window.api.pickLogo();
  if (!result) return;
  if (result.error) {
    schoolMessage.textContent = result.error;
    return;
  }
  schoolForm.elements['logo'].value = result.data;
  showImage('logoPreview', result.data);
  schoolMessage.textContent = 'লোগো রাখতে "প্রোফাইল সংরক্ষণ" চাপুন।';
};

document.getElementById('removeLogo').onclick = () => {
  schoolForm.elements['logo'].value = '';
  showImage('logoPreview', '');
  schoolMessage.textContent = 'পরিবর্তন রাখতে "প্রোফাইল সংরক্ষণ" চাপুন।';
};

schoolForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const school = Object.fromEntries(new FormData(schoolForm));
  await window.api.saveSchool(school);
  showHeader(school);
  schoolMessage.textContent = 'সংরক্ষণ হয়েছে।';
});

function openTab(name) {
  for (const [section, tab] of [['students', 'tabStudents'], ['school', 'tabSchool'], ['backup', 'tabBackup'], ['subjects', 'tabSubjects'], ['marks', 'tabMarks'], ['docs', 'tabDocs'], ['promote', 'tabPromote']]) {
    document.getElementById(section).hidden = section !== name;
    document.getElementById(tab).classList.toggle('active', section === name);
  }
}
document.getElementById('tabStudents').onclick = () => openTab('students');
document.getElementById('tabSchool').onclick = () => openTab('school');

// ব্যাকআপ
document.getElementById('tabBackup').onclick = () => openTab('backup');
window.api.backupFolder().then((folder) => {
  document.getElementById('backupFolder').textContent = folder;
});
for (const [id, action] of [['saveBackup', 'saveBackup'], ['restoreBackup', 'restoreBackup']]) {
  document.getElementById(id).onclick = async () => {
    const text = await window.api[action]();
    document.getElementById('backupMessage').textContent = text || '';
  };
}

clearForm();
load();
loadSchool();
