// Demo data for presentations.
//   npm run seed         -> creates demo logins + full demo data (only if the database is empty)
//   npm run seed:fresh   -> DELETES ALL DATA first, then rebuilds the demo (never use on real data!)
import 'dotenv/config';
import crypto from 'crypto';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Teacher from './models/Teacher.js';
import Student from './models/Student.js';
import Setting from './models/Setting.js';
import Attendance from './models/Attendance.js';
import Timetable from './models/Timetable.js';
import { Department, Course, ClassSection, Subject } from './models/Academic.js';
import { FeeStructure, FeeRecord, Payment } from './models/Finance.js';
import { Exam, Result } from './models/Exam.js';
import { Announcement, Message, Notification } from './models/Comms.js';
import { gradeFor } from './utils/grade.js';
import { ymd } from './utils/helpers.js';

const args = process.argv.slice(2);
const fresh = args.includes('--fresh');
await connectDB();

if (fresh) {
  if (!args.includes('--yes')) {
    console.log('Refusing to wipe data. Use: npm run seed:fresh');
    process.exit(1);
  }
  const models = [User, Teacher, Student, Setting, Attendance, Timetable, Department, Course, ClassSection, Subject,
    FeeStructure, FeeRecord, Payment, Exam, Result, Announcement, Message, Notification];
  await Promise.all(models.map((M) => M.deleteMany({})));
  console.log(`All data deleted from "${mongoose.connection.name}".`);
}

// deterministic pseudo-random so the demo looks the same every time
let st = 20260101;
const rnd = () => {
  st = (st + 0x6D2B79F5) | 0;
  let t = Math.imul(st ^ (st >>> 15), 1 | st);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pad = (n, l = 4) => String(n).padStart(l, '0');
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

// Passwords come from .env (SEED_*_PASSWORD) or are generated randomly and printed once.
const genPass = () => `${crypto.randomBytes(6).toString('base64url')}#9`;
const createdLogins = [];
const ensureUser = async (name, email, password, role) => {
  const u = await User.findOne({ email });
  if (u) return u;
  const created = await User.create({ name, email, password, role });
  createdLogins.push([role, email, password]);
  return created;
};

const admin = await ensureUser('Administrator', 'admin@campus.com', process.env.SEED_ADMIN_PASSWORD || genPass(), 'admin');
const teacherUser = await ensureUser('Dr. Ayesha Malik', 'teacher@campus.com', process.env.SEED_TEACHER_PASSWORD || genPass(), 'teacher');
const studentUser = await ensureUser('Ali Raza', 'student@campus.com', process.env.SEED_STUDENT_PASSWORD || genPass(), 'student');

if (!(await Setting.findOne())) {
  await Setting.create({
    institutionName: 'Greenwood College', address: '123 College Road, Lahore', phone: '042-1234567',
    email: 'info@greenwood.example', academicYear: '2026-2027', currency: 'Rs', attendanceThreshold: 75,
  });
}

if ((await Department.countDocuments()) > 0) {
  console.log('\nDemo data already exists, nothing more to add. (Use "npm run seed:fresh" to rebuild it.)');
} else {
  // ---- structure
  const depts = await Department.insertMany([
    { name: 'Computer Science', code: 'CS' }, { name: 'Business Administration', code: 'BA' }, { name: 'Electrical Engineering', code: 'EE' },
  ]);
  const courses = await Course.insertMany([
    { name: 'BS Computer Science', code: 'BSCS', department: depts[0]._id, durationSemesters: 8 },
    { name: 'Bachelor of Business Administration', code: 'BBA', department: depts[1]._id, durationSemesters: 8 },
    { name: 'BS Electrical Engineering', code: 'BSEE', department: depts[2]._id, durationSemesters: 8 },
  ]);

  const subjectDefs = [
    [0, 'Programming Fundamentals', 'CS101'], [0, 'Data Structures', 'CS201'], [0, 'Database Systems', 'CS301'], [0, 'Calculus', 'MT101'],
    [1, 'Principles of Management', 'BA101'], [1, 'Financial Accounting', 'BA102'], [1, 'Marketing', 'BA201'], [1, 'Business Mathematics', 'MT102'],
    [2, 'Circuit Analysis', 'EE101'], [2, 'Digital Logic Design', 'EE102'], [2, 'Engineering Physics', 'PH101'], [2, 'Linear Algebra', 'MT103'],
  ];
  const teacherDefs = [
    ['Dr. Ayesha Malik', 'Female', 'Professor', 'teacher@campus.com'], ['Prof. Imran Siddiqui', 'Male', 'Professor'],
    ['Ms. Sana Tariq', 'Female', 'Lecturer'], ['Mr. Bilal Hussain', 'Male', 'Lecturer'],
    ['Dr. Farah Naeem', 'Female', 'Assistant Professor'], ['Mr. Usman Ghani', 'Male', 'Lecturer'],
    ['Ms. Hina Raza', 'Female', 'Lecturer'], ['Dr. Kamran Yousuf', 'Male', 'Associate Professor'],
    ['Ms. Rabia Anwar', 'Female', 'Lecturer'], ['Mr. Adeel Farooq', 'Male', 'Assistant Professor'],
    ['Ms. Mehwish Shah', 'Female', 'Lecturer'], ['Mr. Talha Mehmood', 'Male', 'Lecturer'],
  ];
  const teachers = await Teacher.insertMany([
    ...teacherDefs.map(([name, gender, designation, email], i) => ({
      employeeId: `EMP-${pad(i + 1)}`, name, gender, designation, email, category: 'teacher',
      department: depts[subjectDefs[i][0]]._id, qualification: i % 3 === 0 ? 'PhD' : 'MS', joiningDate: daysAgo(400 + i * 37),
    })),
    { employeeId: 'EMP-0013', name: 'Mr. Shahid Latif', gender: 'Male', designation: 'Accountant', category: 'staff' },
    { employeeId: 'EMP-0014', name: 'Ms. Nadia Perveen', gender: 'Female', designation: 'Office Assistant', category: 'staff' },
  ]);
  const subjects = await Subject.insertMany(subjectDefs.map(([c, name, code], i) => ({
    name, code, course: courses[c]._id, semester: 1, creditHours: i % 4 === 3 ? 3 : 4, teacher: teachers[i]._id,
  })));

  const classDefs = [['BSCS-1A', 0, 1, 'R-101', 0], ['BSCS-3A', 0, 3, 'R-102', 1], ['BBA-2A', 1, 2, 'R-201', 4], ['BSEE-1A', 2, 1, 'R-301', 8]];
  const classes = await ClassSection.insertMany(classDefs.map(([name, c, sem, room, t]) => ({
    name, course: courses[c]._id, semester: sem, section: 'A', room, capacity: 40, classTeacher: teachers[t]._id,
  })));

  // ---- students (12 per class)
  const males = ['Ali', 'Hamza', 'Usman', 'Bilal', 'Hassan', 'Zain', 'Ahmed', 'Saad', 'Omar', 'Faisal', 'Talha', 'Danish', 'Asad', 'Waleed', 'Shahzaib', 'Arslan', 'Hammad', 'Junaid', 'Rehan', 'Fahad', 'Haris', 'Daniyal', 'Moiz', 'Taimoor'];
  const females = ['Ayesha', 'Sara', 'Fatima', 'Hira', 'Maryam', 'Zainab', 'Amna', 'Noor', 'Iqra', 'Sana', 'Laiba', 'Mahnoor', 'Areeba', 'Hafsa', 'Khadija', 'Rida', 'Anum', 'Alishba', 'Eman', 'Minahil', 'Sidra', 'Tooba', 'Aleena', 'Komal'];
  const lasts = ['Raza', 'Khan', 'Ahmed', 'Malik', 'Sheikh', 'Butt', 'Chaudhry', 'Qureshi', 'Siddiqui', 'Mirza', 'Hussain', 'Javed', 'Iqbal', 'Akhtar', 'Rehman', 'Nawaz'];
  const year = new Date().getFullYear();
  const studentDocs = Array.from({ length: 48 }, (_, i) => {
    const female = i % 2 === 1;
    const first = (female ? females : males)[Math.floor(i / 2) % 24];
    const last = i === 0 ? 'Raza' : lasts[(i * 5 + 3) % 16];
    const cls = classDefs[i % 4];
    return {
      admissionNo: `CT-${year}-${pad(i + 1)}`, name: `${first} ${last}`, fatherName: `${males[(i * 7 + 5) % 24]} ${last}`,
      email: i === 0 ? 'student@campus.com' : `${first}.${last}${i}@example.com`.toLowerCase(),
      phone: `0300${String(1000000 + Math.floor(rnd() * 8999999))}`, gender: female ? 'Female' : 'Male',
      dob: new Date(2003 + Math.floor(rnd() * 4), Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 27)),
      address: `House ${10 + i}, Street ${1 + (i % 9)}, Lahore`, course: courses[cls[1]]._id, classSection: classes[i % 4]._id,
      admissionDate: new Date(year - 1, 8, 1), status: 'active',
    };
  });
  const students = await Student.insertMany(studentDocs);
  const classOf = (i) => i % 4;

  // ---- fees + payments
  const structures = await FeeStructure.insertMany([
    ...[45000, 38000, 52000].map((amount, c) => ({ name: 'Semester Tuition Fee', course: courses[c]._id, semester: 1, amount })),
    ...[5000, 4000, 6000].map((amount, c) => ({ name: 'Library & Lab Fee', course: courses[c]._id, semester: 1, amount })),
  ]);
  const feeDocs = []; const plan = [];
  students.forEach((s, i) => {
    const c = classDefs[classOf(i)][1];
    [[structures[c], 20 * -1], [structures[3 + c], 20]].forEach(([stc, dueOffset], k) => {
      const discount = rnd() < 0.1 ? Math.round(stc.amount * 0.1) : 0;
      const net = stc.amount - discount;
      const r = rnd();
      const paid = k === 0 ? (r < 0.55 ? net : r < 0.8 ? Math.round((net * (0.4 + rnd() * 0.3)) / 100) * 100 : 0) : (r < 0.7 ? net : 0);
      feeDocs.push({
        student: s._id, structure: stc._id, title: stc.name, amount: stc.amount, discount, amountPaid: paid,
        dueDate: daysAgo(dueOffset), status: paid >= net ? 'paid' : paid > 0 ? 'partial' : 'pending',
      });
      plan.push(paid);
    });
  });
  const feeRecords = await FeeRecord.insertMany(feeDocs);
  const methods = ['cash', 'bank', 'online', 'cheque'];
  const payments = [];
  feeRecords.forEach((f, i) => {
    if (plan[i] > 0) {
      payments.push({
        feeRecord: f._id, student: f.student, amount: plan[i], method: methods[Math.floor(rnd() * 4)],
        receiptNo: `RCP-DEMO${pad(payments.length + 1, 5)}`, paidOn: daysAgo(Math.floor(rnd() * 150)), receivedBy: admin._id,
      });
    }
  });
  await Payment.insertMany(payments);

  // ---- attendance (last 14 days, weekdays only)
  const attendance = [];
  for (let d = 1; d <= 14; d += 1) {
    const day = daysAgo(d);
    if (day.getDay() === 0 || day.getDay() === 6) continue;
    const adj = rnd() * 0.08 - 0.04;
    students.forEach((s, i) => {
      const base = i % 11 === 5 ? 0.6 : 0.88 + adj;
      const r = rnd();
      const status = r < base ? 'present' : r < base + 0.05 ? 'late' : r < base + 0.1 ? 'leave' : 'absent';
      attendance.push({ student: s._id, classSection: classes[classOf(i)]._id, date: ymd(day), status, markedBy: teacherUser._id });
    });
  }
  await Attendance.insertMany(attendance);

  // ---- exams + results
  const subjectsOfCourse = (c) => subjects.filter((s) => String(s.course) === String(courses[c]._id));
  const examDocs = [];
  classDefs.forEach(([, c], ci) => {
    subjectsOfCourse(c).forEach((sub) => examDocs.push({
      name: 'Mid-term Exam', type: 'midterm', classSection: classes[ci]._id, subject: sub._id, date: daysAgo(18), totalMarks: 100, passingMarks: 40,
    }));
    examDocs.push({ name: 'Final Term Exam', type: 'final', classSection: classes[ci]._id, subject: subjectsOfCourse(c)[0]._id, date: daysAgo(-40), totalMarks: 100, passingMarks: 40 });
  });
  const exams = await Exam.insertMany(examDocs);
  const results = [];
  exams.filter((e) => e.type === 'midterm').forEach((e) => {
    students.forEach((s, i) => {
      if (String(s.classSection) !== String(e.classSection)) return;
      const marks = Math.max(22, Math.min(99, Math.round(46 + rnd() * 42 + (i % 7) * 2 - (i % 11 === 5 ? 12 : 0))));
      const { grade, gradePoint } = gradeFor(marks);
      results.push({ exam: e._id, student: s._id, marksObtained: marks, percentage: marks, grade, gradePoint });
    });
  });
  await Result.insertMany(results);

  // ---- timetable (Mon-Fri, 4 lectures a day)
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const slots = [['08:30', '09:30'], ['09:45', '10:45'], ['11:00', '12:00'], ['12:15', '13:15']];
  const timetable = [];
  classDefs.forEach(([, c, , room], ci) => {
    const subs = subjectsOfCourse(c);
    const shift = ci === 1 ? 2 : 0; // BSCS-3A uses a shifted pattern so teachers never clash with BSCS-1A
    days.forEach((day, di) => slots.forEach(([startTime, endTime], k) => {
      const sub = subs[(di + k + shift) % 4];
      timetable.push({ classSection: classes[ci]._id, subject: sub._id, teacher: sub.teacher, day, startTime, endTime, room });
    }));
  });
  await Timetable.insertMany(timetable);

  // ---- announcements + messages
  await Announcement.insertMany([
    { title: 'Welcome to the new academic session', message: 'We wish all students and staff a productive semester. Please check your timetable and update your profile details.', audience: 'all', priority: 'normal', createdBy: admin._id },
    { title: 'Mid-term results published', message: 'Mid-term results are now available. Students can view their result cards from the Exams & Results page.', audience: 'students', priority: 'important', createdBy: admin._id },
    { title: 'Fee submission deadline', message: 'The last date to submit semester tuition fee is this Friday. Late fee will be applied after the deadline.', audience: 'students', priority: 'urgent', createdBy: admin._id },
    { title: 'Staff meeting on Friday', message: 'All teachers are requested to attend the staff meeting at 2:00 PM in the conference room.', audience: 'teachers', priority: 'normal', createdBy: admin._id },
  ]);
  await Message.insertMany([
    { from: studentUser._id, to: teacherUser._id, subject: 'Question about assignment', body: 'Assalam o Alaikum, could you please share the submission date for the Data Structures assignment?' },
    { from: teacherUser._id, to: studentUser._id, subject: 'Re: Question about assignment', body: 'Walaikum Assalam, the assignment is due next Monday. Please submit it before class.', read: false },
  ]);
  await Notification.insertMany([
    { user: studentUser._id, title: 'Mid-term results published', message: 'Check your result card.', link: '/exams' },
    { user: studentUser._id, title: 'Fee submission deadline', message: 'Last date is this Friday.', link: '/fees' },
    { user: teacherUser._id, title: 'Staff meeting on Friday', message: 'Conference room, 2:00 PM.', link: '/announcements' },
  ]);

  console.log(`\nDemo data created: ${students.length} students, ${teachers.length} teachers/staff, ${classes.length} classes, ` +
    `${subjects.length} subjects, ${attendance.length} attendance records, ${payments.length} payments, ${results.length} results.`);
}

if (createdLogins.length) {
  console.log('\nNEW LOGINS CREATED. Save these passwords now, they are not shown again:');
  createdLogins.forEach(([role, email, pw]) => console.log(`  ${role.padEnd(8)} ${email}   ${pw}`));
  console.log('');
} else {
  console.log('\nDemo users already existed. Their passwords were not changed.\n');
}
await mongoose.disconnect();
