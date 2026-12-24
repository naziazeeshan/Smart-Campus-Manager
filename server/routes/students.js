import Student from '../models/Student.js';
import { ClassSection, Course } from '../models/Academic.js';
import Attendance from '../models/Attendance.js';
import { FeeRecord, Payment } from '../models/Finance.js';
import { Result } from '../models/Exam.js';
import { crud, mountCrud } from '../utils/crud.js';
import { authorize } from '../middleware/auth.js';
import { asyncHandler, httpError, oid } from '../utils/helpers.js';
import { studentSnapshot } from '../utils/snapshot.js';
import { checkPhoto } from '../utils/photo.js';

// Returns a function that hands out admission numbers one after another
async function admissionCounter() {
  const prefix = `CT-${new Date().getFullYear()}-`;
  const last = await Student.findOne({ admissionNo: new RegExp(`^${prefix}`) }).sort('-admissionNo');
  let n = last ? parseInt(last.admissionNo.slice(prefix.length), 10) + 1 : 1;
  return () => prefix + String(n++).padStart(4, '0');
}
async function nextAdmissionNo() {
  return (await admissionCounter())();
}

const populate = [
  { path: 'course', select: 'name code' },
  { path: 'classSection', select: 'name' },
];

const c = crud(Student, {
  populate,
  searchFields: ['name', 'admissionNo', 'email', 'phone', 'fatherName'],
  sort: 'admissionNo',
  validate: async (req, body, doc) => {
    if (body.email) body.email = String(body.email).toLowerCase();
    checkPhoto(body);
    // Enrollment rules: class must exist and have free seats
    if (body.classSection && (!doc || String(doc.classSection) !== String(body.classSection))) {
      const cls = await ClassSection.findById(body.classSection);
      if (!cls) throw httpError(400, 'Selected class does not exist');
      const count = await Student.countDocuments({ classSection: cls._id });
      if (cls.capacity && count >= cls.capacity) throw httpError(400, `Class ${cls.name} is full (${cls.capacity} seats)`);
      if (!body.course && !(doc && doc.course)) body.course = cls.course;
    }
  },
  beforeCreate: async (req, body) => {
    if (!body.admissionNo) body.admissionNo = await nextAdmissionNo();
    return body;
  },
  beforeDelete: async (req, doc) => {
    const payments = await Payment.countDocuments({ student: doc._id });
    if (payments > 0) throw httpError(409, 'This student has payment records. Mark the student as inactive instead of deleting.');
  },
  afterDelete: async (req, doc) => {
    await Promise.all([
      Attendance.deleteMany({ student: doc._id }),
      FeeRecord.deleteMany({ student: doc._id }),
      Result.deleteMany({ student: doc._id }),
    ]);
  },
});

export default mountCrud(c, {
  read: ['admin', 'teacher'],
  write: ['admin'],
  extra: (router) => {
    // Bulk import from CSV (rows are parsed in the browser)
    router.post('/import', authorize('admin'), asyncHandler(async (req, res) => {
      const { rows } = req.body;
      if (!Array.isArray(rows) || !rows.length) throw httpError(400, 'No students to import');
      if (rows.length > 1000) throw httpError(400, 'Please import at most 1000 students at a time');

      const [courses, classes] = await Promise.all([
        Course.find().select('code'), ClassSection.find().select('name course capacity'),
      ]);
      const courseByCode = new Map(courses.map((c) => [c.code.toLowerCase(), c]));
      const classByName = new Map(classes.map((c) => [c.name.toLowerCase(), c]));
      const counts = new Map(
        (await Student.aggregate([{ $match: { classSection: { $ne: null } } }, { $group: { _id: '$classSection', n: { $sum: 1 } } }]))
          .map((r) => [String(r._id), r.n])
      );
      const takenEmails = new Set((await Student.find({ email: { $exists: true } }).select('email')).map((s) => s.email));
      const providedNos = rows.map((r) => String(r?.admissionNo || '').trim()).filter(Boolean);
      const takenNos = new Set((await Student.find({ admissionNo: { $in: providedNos } }).select('admissionNo')).map((s) => s.admissionNo));
      const nextNo = await admissionCounter();

      const str = (v) => (v === undefined || v === null ? '' : String(v).trim());
      const genders = { male: 'Male', m: 'Male', female: 'Female', f: 'Female', other: 'Other' };
      const docs = [];
      const errors = [];
      const fail = (row, message) => errors.push({ row, message });

      rows.forEach((r, i) => {
        const row = i + 1;
        const x = r || {};
        const name = str(x.name);
        if (!name) return fail(row, 'Name is required');

        const email = str(x.email).toLowerCase();
        if (email) {
          if (!/^\S+@\S+\.\S+$/.test(email)) return fail(row, `Invalid email: ${email}`);
          if (takenEmails.has(email)) return fail(row, `Email already exists: ${email}`);
        }
        let gender;
        if (str(x.gender)) {
          gender = genders[str(x.gender).toLowerCase()];
          if (!gender) return fail(row, `Gender must be Male, Female or Other (got "${str(x.gender)}")`);
        }
        let dob;
        if (str(x.dob)) {
          dob = new Date(str(x.dob));
          if (Number.isNaN(dob.getTime())) return fail(row, 'Invalid date of birth. Use YYYY-MM-DD');
        }
        let cls;
        let course;
        if (str(x.className)) {
          cls = classByName.get(str(x.className).toLowerCase());
          if (!cls) return fail(row, `Class "${str(x.className)}" was not found`);
        }
        if (str(x.courseCode)) {
          course = courseByCode.get(str(x.courseCode).toLowerCase());
          if (!course) return fail(row, `Course code "${str(x.courseCode)}" was not found`);
        }
        const given = str(x.admissionNo);
        if (given && takenNos.has(given)) return fail(row, `Admission number already exists: ${given}`);
        if (cls) {
          const used = counts.get(String(cls._id)) || 0;
          if (cls.capacity && used >= cls.capacity) return fail(row, `Class ${cls.name} is full`);
          counts.set(String(cls._id), used + 1);
          if (!course && cls.course) course = { _id: cls.course };
        }

        const admissionNo = given || nextNo();
        takenNos.add(admissionNo);
        if (email) takenEmails.add(email);
        docs.push({
          admissionNo, name, fatherName: str(x.fatherName) || undefined, email: email || undefined,
          phone: str(x.phone) || undefined, gender, dob, address: str(x.address) || undefined,
          course: course?._id, classSection: cls?._id, status: 'active',
        });
      });

      if (docs.length) await Student.insertMany(docs);
      res.json({ created: docs.length, skipped: errors.length, errors: errors.slice(0, 100) });
    }));

    // Logged-in student's own record
    router.get('/me', authorize('student'), asyncHandler(async (req, res) => {
      if (!req.studentId) throw httpError(404, 'No student record is linked to your account yet. Please contact the administrator.');
      res.json(await Student.findById(req.studentId).populate(populate));
    }));

    // Full student profile with attendance / fees / academic summary
    router.get('/:id/profile', authorize('admin', 'teacher'), asyncHandler(async (req, res) => {
      const sid = oid(req.params.id, 'student');
      const student = await Student.findById(sid).populate(populate);
      if (!student) throw httpError(404, 'Student not found');
      const snapshot = await studentSnapshot(sid, req.user.role === 'admin');
      res.json({ student, ...snapshot });
    }));
  },
});
