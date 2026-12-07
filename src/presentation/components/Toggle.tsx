interface ToggleProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  title?: string;
}

export function Toggle({ checked, onChange, label, title }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`toggle${checked ? ' is-on' : ''}`}
      onClick={onChange}
      title={title ?? label}
    >
      <span className="toggle__track" aria-hidden="true">
        <span className="toggle__thumb" />
      </span>
      <span className="toggle__label">{label}</span>
    </button>
  );
}
