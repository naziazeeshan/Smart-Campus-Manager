import { Link, Navigate } from 'react-router-dom';
import {
  GraduationCap, Users, CalendarCheck, Wallet, FileText, Clock, Megaphone, BarChart3,
  ShieldCheck, BookOpen, MessageSquare, Smartphone, ArrowRight, CheckCircle2,
  UserPlus, Settings, Rocket, Mail, MessageCircle, ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { CampusScene } from '../components/Illustrations.jsx';
import siteConfig from '../siteConfig.js';
import usePublicSettings from '../utils/usePublicSettings.js';

const features = [
  { icon: GraduationCap, title: 'Student Management', text: 'Admissions, profiles, auto admission numbers and complete academic records.' },
  { icon: Users, title: 'Teachers & Staff', text: 'Staff profiles, departments, designations and subject assignments.' },
  { icon: BookOpen, title: 'Courses & Classes', text: 'Departments, courses, sections and subjects with enrollment limits.' },
  { icon: CalendarCheck, title: 'Smart Attendance', text: 'Mark a whole class in seconds and track attendance percentages.' },
  { icon: Wallet, title: 'Fees & Receipts', text: 'Fee structures, dues, partial payments and printable receipts.' },
  { icon: FileText, title: 'Exams & Results', text: 'Marks entry with automatic grades, GPA and result cards.' },
  { icon: Clock, title: 'Timetable', text: 'Class and teacher schedules with automatic clash detection.' },
  { icon: Megaphone, title: 'Announcements', text: 'Instant notices and notifications for students and teachers.' },
  { icon: BarChart3, title: 'Reports & Charts', text: 'Visual reports for students, attendance, fees and results.' },
];

const steps = [
  { icon: Settings, title: 'Set up your institution', text: 'Add your name, departments, courses, classes and subjects.' },
  { icon: UserPlus, title: 'Add students and staff', text: 'Register students and teachers and give each their own login.' },
  { icon: Rocket, title: 'Run daily operations', text: 'Take attendance, collect fees, enter marks and share notices.' },
];

const roles = [
  { title: 'Administrators', text: 'Full control over students, staff, fees, reports and user accounts.' },
  { title: 'Teachers', text: 'Take attendance, enter marks, share announcements and message students.' },
  { title: 'Students', text: 'See attendance, fees, timetable and results anytime, even from a phone.' },
];

const faqs = [
  { q: 'Can students and teachers use it on their phones?', a: 'Yes. The whole system is responsive and works in any modern browser on phones, tablets and computers.' },
  { q: 'Who can see what?', a: 'Every user has a separate login. Admins manage everything, teachers handle their classes, and students only see their own records.' },
  { q: 'Is our data safe?', a: 'Passwords are encrypted, every request needs a secure login token, and access is controlled by role.' },
  { q: 'Can it be set up with our institution name and data?', a: 'Yes. Your institution name appears across the system, and we can set it up with your own classes, students and fee structures.' },
];

const preview = [40, 62, 48, 80, 66, 92, 74];

export default function Landing() {
  const { user, loading } = useAuth();
  const pub = usePublicSettings();
  if (!loading && user) return <Navigate to="/dashboard" replace />;

  const wa = siteConfig.whatsapp
    ? `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(`Hello, I would like a demo of ${siteConfig.productName}.`)}`
    : null;

  return (
    <div className="lp">
      <header className="lp-nav">
        <Link to="/" className="lp-brand"><span className="lp-logo"><GraduationCap size={20} /></span> {siteConfig.productName}</Link>
        <nav>
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
          <Link to="/login" className="lp-btn lp-btn-ghost">Sign In</Link>
          {pub.allowRegistration && <Link to="/register" className="lp-btn lp-btn-primary">Get Started</Link>}
        </nav>
      </header>

      <section className="lp-hero">
        <div className="lp-hero-text">
          <span className="lp-pill"><ShieldCheck size={14} /> Secure · Role based · Mobile friendly</span>
          <h1>Manage your entire campus <span>in one place</span></h1>
          <p>{siteConfig.tagline}. Students, attendance, fees, exams, timetable and reports, all in one simple and beautiful system.</p>
          <div className="lp-cta">
            <Link to={pub.allowRegistration ? '/register' : '/login'} className="lp-btn lp-btn-primary lp-btn-lg">{pub.allowRegistration ? 'Get Started' : 'Sign In'} <ArrowRight size={18} /></Link>
            <a href="#features" className="lp-btn lp-btn-ghost lp-btn-lg">See Features</a>
          </div>
          <ul className="lp-checks">
            <li><CheckCircle2 size={16} /> Works on phone and computer</li>
            <li><CheckCircle2 size={16} /> Separate logins for admin, teacher and student</li>
          </ul>
        </div>

        <div className="lp-hero-visual">
          {siteConfig.heroImage
            ? <img src={siteConfig.heroImage} alt="Campus" className="lp-hero-img" />
            : <CampusScene className="lp-scene" />}
          <div className="lp-float lp-float-1"><CalendarCheck size={16} /> Attendance saved</div>
          <div className="lp-float lp-float-2"><Wallet size={16} /> Payment received</div>
        </div>
      </section>

      <section className="lp-stats">
        {[['12', 'Modules'], ['3', 'User roles'], ['100%', 'Mobile friendly'], ['1', 'Dashboard for everything']].map(([n, l]) => (
          <div key={l}><strong>{n}</strong><span>{l}</span></div>
        ))}
      </section>

      <section id="features" className="lp-section">
        <h2>Everything you need to run a campus</h2>
        <p className="lp-sub">Modules that work together, so you stop juggling registers, spreadsheets and paper.</p>
        <div className="lp-features">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="lp-feature">
              <div className="lp-feature-icon"><Icon size={22} /></div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section lp-preview-sec">
        <h2>See it in action</h2>
        <p className="lp-sub">A clean dashboard with live numbers, charts and quick access to everything.</p>
        <div className="lp-mock flat" aria-hidden="true">
          <div className="lp-mock-bar"><i /><i /><i /></div>
          <div className="lp-mock-stats">
            <div><small>Students</small><strong>1,248</strong></div>
            <div><small>Attendance</small><strong>92%</strong></div>
            <div><small>Fees collected</small><strong>Rs 2.3M</strong></div>
            <div><small>Teachers</small><strong>86</strong></div>
          </div>
          <div className="lp-mock-chart">{preview.map((h, i) => <span key={i} style={{ height: `${h}%` }} />)}</div>
        </div>
      </section>

      <section id="how" className="lp-section">
        <h2>Up and running in three steps</h2>
        <div className="lp-steps">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="lp-step">
              <span className="lp-step-n">{i + 1}</span>
              <Icon size={26} />
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-roles">
        <h2>Built for everyone on campus</h2>
        <div className="lp-role-grid">
          {roles.map((r) => (
            <div key={r.title} className="lp-role"><h3>{r.title}</h3><p>{r.text}</p></div>
          ))}
        </div>
        <div className="lp-mini">
          <span><MessageSquare size={16} /> Built-in messaging</span>
          <span><Smartphone size={16} /> Mobile responsive</span>
          <span><ShieldCheck size={16} /> Encrypted passwords</span>
        </div>
      </section>

      <section id="faq" className="lp-section lp-faq-sec">
        <h2>Frequently asked questions</h2>
        <div className="lp-faq">
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q} <ChevronDown size={18} /></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="contact" className="lp-final">
        <h2>Want this for your school or college?</h2>
        <p>Get in touch and we will set it up with your institution's name, classes and data.</p>
        <div className="lp-cta center">
          {siteConfig.email && <a href={`mailto:${siteConfig.email}`} className="lp-btn lp-btn-white lp-btn-lg"><Mail size={18} /> Email Us</a>}
          {wa && <a href={wa} target="_blank" rel="noreferrer" className="lp-btn lp-btn-outline-white lp-btn-lg"><MessageCircle size={18} /> WhatsApp</a>}
          <Link to="/login" className="lp-btn lp-btn-outline-white lp-btn-lg">Sign In <ArrowRight size={18} /></Link>
        </div>
      </section>

      <footer className="lp-footer">
        <span className="lp-brand"><span className="lp-logo"><GraduationCap size={16} /></span> {siteConfig.productName}</span>
        <span>© 2026 {siteConfig.productName}. Developed by {siteConfig.developer}.</span>
      </footer>
    </div>
  );
}
