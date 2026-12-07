import { useRef, type ReactNode } from 'react';

export interface TabOption<T extends string> {
  value: T;
  label: string;
  icon: ReactNode;
}

interface TabsProps<T extends string> {
  value: T;
  options: ReadonlyArray<TabOption<T>>;
  onChange: (value: T) => void;
}

export function Tabs<T extends string>({ value, options, onChange }: TabsProps<T>) {
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([]);

  const focusAt = (index: number) => {
    const next = (index + options.length) % options.length;
    onChange(options[next].value);
    buttonsRef.current[next]?.focus();
  };

  return (
    <div className="tabs" role="tablist" aria-label="Paneles de resultados">
      {options.map((option, index) => (
        <button
          key={option.value}
          ref={(node) => {
            buttonsRef.current[index] = node;
          }}
          type="button"
          role="tab"
          id={`tab-${option.value}`}
          aria-selected={option.value === value}
          tabIndex={option.value === value ? 0 : -1}
          className={`tabs__item${option.value === value ? ' is-active' : ''}`}
          onClick={() => onChange(option.value)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              focusAt(index + 1);
            } else if (event.key === 'ArrowLeft') {
              event.preventDefault();
              focusAt(index - 1);
            } else if (event.key === 'Home') {
              event.preventDefault();
              focusAt(0);
            } else if (event.key === 'End') {
              event.preventDefault();
              focusAt(options.length - 1);
            }
          }}
        >
          {option.icon}
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  );
}
