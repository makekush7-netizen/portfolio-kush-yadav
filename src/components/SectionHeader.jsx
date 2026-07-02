import './SectionHeader.css';

export default function SectionHeader({ sub, title, right }) {
  return (
    <div className="section-header">
      <div className="hud-brackets">
        <div className="hud-bracket hud-bracket-tl visible" />
        <div className="hud-bracket hud-bracket-tr visible" />
        <div className="hud-bracket hud-bracket-bl visible" />
        <div className="hud-bracket hud-bracket-br visible" />
      </div>
      <div className="section-header-left">
        <span className="section-header-subtitle">{sub}</span>
        <h2 className="section-header-title">{title}</h2>
      </div>
      {right && <div className="section-header-right">{right}</div>}
    </div>
  );
}
