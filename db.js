const { DatabaseSync } = require('node:sqlite');

const FIELDS = [
  'session', 'class', 'section', 'grp', 'roll', 'registration',
  'name_bn', 'name_en', 'father', 'mother', 'dob', 'gender',
  'religion', 'mobile', 'address'
];

module.exports = function openDatabase(file) {
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ${FIELDS.map((f) => f + " TEXT NOT NULL DEFAULT ''").join(', ')},
    UNIQUE (session, class, section, grp, roll)
  )`);

  return {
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
      db.prepare('DELETE FROM students WHERE id = ?').run(Number(id));
    }
  };
};
