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
  form.elements['session'].value = new Date().getFullYear();
}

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
        message.textContent = '';
        window.scrollTo(0, 0);
      }),
      button('মুছুন', async () => {
        if (await window.api.remove(s.id, s.name_bn)) {
          if (form.elements['id'].value === String(s.id)) clearForm();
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

clearForm();
load();
