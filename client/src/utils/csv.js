// Small CSV reader (handles quotes, commas inside quotes, CRLF and Excel's BOM)
export function parseCsv(text) {
  const src = String(text).replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') { field += '"'; i += 1; } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i += 1;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const ALIASES = {
  name: 'name', 'full name': 'name', 'student name': 'name',
  fathername: 'fatherName', 'father name': 'fatherName', "father's name": 'fatherName',
  email: 'email', phone: 'phone', mobile: 'phone', gender: 'gender',
  dob: 'dob', 'date of birth': 'dob', address: 'address',
  coursecode: 'courseCode', 'course code': 'courseCode', course: 'courseCode',
  classname: 'className', 'class name': 'className', class: 'className',
  admissionno: 'admissionNo', 'admission no': 'admissionNo',
};

// CSV text -> array of objects keyed by the standard column names
export function csvToObjects(text) {
  const rows = parseCsv(text).filter((r) => r.some((c) => c.trim() !== ''));
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => ALIASES[h.trim().toLowerCase()] || h.trim());
  return rows.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, (r[i] ?? '').trim()])));
}

export const STUDENT_TEMPLATE =
  'name,fatherName,email,phone,gender,dob,address,courseCode,className\n' +
  'Ali Khan,Ahmed Khan,ali.khan@example.com,03001234567,Male,2005-03-14,"House 5, Street 2, Lahore",BSCS,BSCS-1A\n';
