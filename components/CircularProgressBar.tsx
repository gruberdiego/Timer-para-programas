

import React from 'react';

interface CircularProgressBarProps {
  progress: number; // 0 to 100
  colorClassName?: string;
  size?: number; // radius of the whole SVG element
}

const CircularProgressBar: React.FC<CircularProgressBarProps> = ({ progress, colorClassName = 'text-blue-500', size = 85 }) => {
  const radius = size;
  const stroke = radius > 100 ? 18 : 12;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
      <circle
        stroke="currentColor"
        fill="transparent"
        strokeWidth={stroke}
        strokeDasharray={circumference + ' ' + circumference}
        style={{ strokeDashoffset: 0 }}
        r={normalizedRadius}
        cx={radius}
        cy={radius}
        className="text-[var(--border-color)]"
      />
      <circle
        stroke="currentColor"
        fill="transparent"
        strokeWidth={stroke}
        strokeDasharray={circumference + ' ' + circumference}
        style={{ strokeDashoffset }}
        r={normalizedRadius}
        cx={radius}
        cy={radius}
        className={`${colorClassName} transition-all duration-1000 ease-linear`}
        strokeLinecap="round"
      />
    </svg>
  );
};

export default CircularProgressBar;
