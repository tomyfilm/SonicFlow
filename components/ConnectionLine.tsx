import React from 'react';
import { Position } from '../types';

interface ConnectionLineProps {
  start: Position;
  end: Position;
}

const ConnectionLine: React.FC<ConnectionLineProps> = ({ start, end }) => {
  // Calculate control points for a smooth bezier curve
  const dist = Math.abs(end.x - start.x);
  const cpOffset = Math.max(dist * 0.4, 40); 

  const cp1 = { x: start.x + cpOffset, y: start.y };
  const cp2 = { x: end.x - cpOffset, y: end.y };

  const pathDefinition = `M ${start.x} ${start.y} C ${cp1.x} ${cp1.y}, ${cp2.x} ${cp2.y}, ${end.x} ${end.y}`;

  return (
    <path
      d={pathDefinition}
      fill="none"
      stroke="#64748b" // Slate 500 - neutral, clean color
      strokeWidth="2"
      strokeOpacity="0.4" // Lower opacity to make it less distracting
      strokeLinecap="round"
      className="pointer-events-none"
    />
  );
};

export default ConnectionLine;