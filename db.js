const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const { examStore } = require('./exam');

const FIELDS = [
  'session', 'class', 'section', 'grp', 'roll', 'registration',
  'name_bn', 'name_en', 'father', 'mother', 'dob', 'gender',
  'religion', 'mobile', 'address', 'fourth', 'photo'
];

// বেছে নেওয়া ফাইলটি এই সফটওয়্যারের ব্যাকআপ কি না যাচাই করে
function isBackup(file) {
  let db;
  try {
    db = new DatabaseSync(file, { readOnly: true });
    const check = db.prepare('PRAGMA integrity_check').get().integrity_check;
    db.prepare('SELECT id, name_bn, roll FROM students LIMIT 1').all();
    db.prepare('SELECT key, value FROM settings LIMIT 1').all();
    return check === 'ok';
  } catch {
    return false;
  } finally {
    if (db) db.close();
  }
}

function openDatabase(file) {
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ${FIELDS.map((f) => f + " TEXT NOT NULL DEFAULT ''").join(', ')},
    UNIQUE (session, class, section, grp, roll)
  )`);

  // পুরোনো ডাটাবেসে নতুন ঘর যোগ করা
  const columns = db.prepare('PRAGMA table_info(students)').all().map((c) => c.name);
  for (const name of FIELDS) {
    if (!columns.includes(name)) db.exec(`ALTER TABLE students ADD COLUMN ${name} TEXT NOT NULL DEFAULT ''`);
  }

  db.exec(`CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
  )`);

  const SCHOOL_FIELDS = ['name_bn', 'name_en', 'eiin', 'established', 'head', 'phone', 'email', 'address', 'logo'];

  return {
    exam: examStore(db),

    // চলমান ডাটাবেসের পূর্ণ ও নিরাপদ কপি বানায়
    backup(target) {
      const temp = target + '.tmp';
      fs.rmSync(temp, { force: true });
      db.prepare('VACUUM INTO ?').run(temp);
      fs.renameSync(temp, target);
    },

    close() {
      db.close();
    },

    getSchool() {
      const school = {};
      for (const row of db.prepare('SELECT key, value FROM settings').all()) {
        school[row.key] = row.value;
      }
      return school;
    },

    saveSchool(school) {
      const statement = db.prepare(`INSERT INTO settings (key, value) VALUES (?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value`);
      for (const field of SCHOOL_FIELDS) {
        statement.run(field, String(school[field] ?? '').trim());
      }
    },

    list({ cls = '', search = '' } = {}) {
      const like = '%' + search + '%';
      return db.prepare(`SELECT * FROM students
        WHERE (? = '' OR class = ?)
          AND (name_bn LIKE ? OR name_en LIKE ? OR roll LIKE ? OR registration LIKE ?)
        ORDER BY session DESC, CAST(class AS INTEGER), section, grp, CAST(roll AS INTEGER)`)
        .all(cls, cls, like, like, like, like)
        .map((row) => ({ ...row }));
    },

    save(student) {
      const values = FIELDS.map((f) => String(student[f] ?? '').trim());
      const data = Object.fromEntries(FIELDS.map((f, i) => [f, values[i]]));
      if (!data.session || !data.class || !data.roll || !data.name_bn) {
        return { ok: false, error: 'শিক্ষাবর্ষ, শ্রেণি, রোল ও বাংলা নাম অবশ্যই দিন।' };
      }
      try {
        if (student.id) {
          db.prepare(`UPDATE students SET ${FIELDS.map((f) => f + ' = ?').join(', ')} WHERE id = ?`)
            .run(...values, Number(student.id));
        } else {
          db.prepare(`INSERT INTO students (${FIELDS.join(', ')}) VALUES (${FIELDS.map(() => '?').join(', ')})`)
            .run(...values);
        }
        return { ok: true };
      } catch (error) {
        if (error.message.includes('UNIQUE')) {
          return { ok: false, error: 'এই শ্রেণি, শাখা ও বিভাগে এই রোল আগে থেকেই আছে।' };
        }
        return { ok: false, error: 'সংরক্ষণ করা যায়নি: ' + error.message };
      }
    },

    remove(id) {
      db.prepare('DELETE FROM marks WHERE student_id = ?').run(Number(id));
      db.prepare('DELETE FROM promotions WHERE old_id = ? OR new_id = ?').run(Number(id), Number(id));
      db.prepare('DELETE FROM students WHERE id = ?').run(Number(id));
    }
  };
};

module.exports = { openDatabase, isBackup };
