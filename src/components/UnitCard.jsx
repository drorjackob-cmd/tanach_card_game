import { useState } from 'react';

export default function UnitCard({
  unit,
  slot,
  color,
  mark,
  showRef,
  selected,
  dragging,
  locked,
  disabled,
  onTap,
  onDragStart,
  onDragOver,
  onDragEnd,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = `${import.meta.env.BASE_URL}images/${unit.id}.png`;

  const classes = [
    'unit-card',
    mark && `mark-${mark}`,
    selected && 'selected',
    dragging && 'dragging',
    locked && 'locked',
  ]
    .filter(Boolean)
    .join(' ');

  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!disabled) onTap(unit.id);
    }
  }

  return (
    <div
      className={classes}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-disabled={locked || disabled}
      aria-label={`${unit.title}, מיקום ${slot}${locked ? ', נעולה במקום הנכון' : ''}`}
      draggable={!disabled && !locked}
      onClick={() => !disabled && onTap(unit.id)}
      onKeyDown={handleKeyDown}
      onDragStart={(e) => onDragStart(e, unit.id)}
      onDragOver={(e) => onDragOver(e, unit.id)}
      onDragEnd={onDragEnd}
      onDrop={(e) => e.preventDefault()}
    >
      <span className="slot-badge">{slot}</span>
      {mark === 'ok' && <span className="mark-icon mark-icon-ok">{locked ? '🔒' : '✓'}</span>}
      {mark === 'wrong' && <span className="mark-icon mark-icon-wrong">✗</span>}

      <div className="card-media">
        {imgFailed ? (
          <div className="card-placeholder" style={{ backgroundColor: color }}>
            <span className="placeholder-icon">📜</span>
          </div>
        ) : (
          <img
            src={src}
            alt={unit.title}
            loading="lazy"
            draggable={false}
            onError={() => setImgFailed(true)}
          />
        )}
      </div>

      <div className="card-body">
        <span className="card-title">{unit.title}</span>
        {showRef && <span className="card-ref">{unit.ref}</span>}
      </div>
    </div>
  );
}
