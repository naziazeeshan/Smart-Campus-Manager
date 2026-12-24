import Avatar from './Avatar.jsx';
import { resizeImage } from '../../utils/image.js';

export default function FormField({ field, value, onChange, options }) {
  if (field.type === 'image') {
    const pick = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try { onChange(field.name, await resizeImage(file)); } catch (err) { window.alert(err.message); }
      e.target.value = '';
    };
    return (
      <div className={`form-group ${field.full ? 'full' : ''}`}>
        <label>{field.label}</label>
        <div className="photo-field">
          <Avatar name="" src={value} size={64} />
          <div>
            <input type="file" accept="image/*" onChange={pick} />
            {value && <button type="button" className="link-btn" onClick={() => onChange(field.name, '')}>Remove photo</button>}
          </div>
        </div>
      </div>
    );
  }

  const common = {
    id: field.name,
    name: field.name,
    value: value ?? '',
    required: field.required,
    disabled: field.disabled,
    onChange: (e) => onChange(field.name, e.target.value),
  };
  let input;
  if (field.type === 'select') {
    input = (
      <select {...common}>
        <option value="">{field.placeholder || 'Select...'}</option>
        {(field.options || options || []).map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    );
  } else if (field.type === 'textarea') {
    input = <textarea rows={3} placeholder={field.placeholder} {...common} />;
  } else {
    input = (
      <input
        type={field.type || 'text'}
        min={field.min}
        step={field.step}
        placeholder={field.placeholder}
        autoComplete={field.type === 'password' ? 'new-password' : undefined}
        {...common}
      />
    );
  }
  return (
    <div className={`form-group ${field.full ? 'full' : ''}`}>
      <label htmlFor={field.name}>
        {field.label}{field.required && <span className="req"> *</span>}
      </label>
      {input}
    </div>
  );
}
