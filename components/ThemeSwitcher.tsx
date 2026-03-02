
import React from 'react';
import { themes } from '../themes';

interface ThemeSwitcherProps {
  currentTheme: string;
  onThemeChange: (theme: string) => void;
}

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ currentTheme, onThemeChange }) => {
  return (
    <div className="flex space-x-2">
      {Object.keys(themes).map(themeKey => (
        <button
          key={themeKey}
          onClick={() => onThemeChange(themeKey)}
          className={`w-7 h-7 rounded-full border-2 transition ${currentTheme === themeKey ? 'border-[var(--accent-color)]' : 'border-transparent'}`}
          style={{ backgroundColor: themes[themeKey]['--bg-secondary'] }}
          aria-label={`Select ${themeKey} theme`}
        >
          <div className="w-full h-full rounded-full border-2 border-[var(--bg-primary)] flex items-center justify-center p-0.5" style={{ borderColor: themes[themeKey]['--bg-primary'] }}>
            <div className="w-full h-full rounded-full" style={{ backgroundColor: themes[themeKey]['--accent-color'] }}></div>
          </div>
        </button>
      ))}
    </div>
  );
};

export default React.memo(ThemeSwitcher);
