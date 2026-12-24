export default function Avatar({ name = '', src, size = 36 }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) };
  if (src) return <img src={src} alt={name} className="avatar-img" style={style} />;
  return <div className="avatar" style={style}>{(name.trim().charAt(0) || '?').toUpperCase()}</div>;
}
