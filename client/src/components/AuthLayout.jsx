import { Link } from 'react-router-dom';
import { GraduationCap, CheckCircle2 } from 'lucide-react';
import { CampusScene } from './Illustrations.jsx';
import siteConfig from '../siteConfig.js';

const points = [
  'Students, teachers and staff records',
  'Daily attendance with percentage reports',
  'Fees, payments and printable receipts',
  'Exams, grades, GPA and result cards',
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-split">
      <aside className="auth-brand">
        <div className="auth-brand-inner">
          <Link to="/" className="auth-brand-logo"><GraduationCap size={26} /> {siteConfig.productName}</Link>
          <h2>Run your whole campus from one smart dashboard.</h2>
          <p>Simple for teachers, clear for students, powerful for administrators.</p>
          <ul>
            {points.map((p) => <li key={p}><CheckCircle2 size={18} /> {p}</li>)}
          </ul>
          <CampusScene className="auth-scene" />
        </div>
        <span className="orb orb-1" /><span className="orb orb-2" />
      </aside>
      <main className="auth-panel">
        <div className="auth-form">
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
          {children}
          <p className="auth-foot">{footer}</p>
        </div>
      </main>
    </div>
  );
}
