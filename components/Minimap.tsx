import React from 'react';
import { Node, Viewport } from '../types';

interface MinimapProps {
  nodes: Node[];
  viewport: Viewport;
  windowDimensions: { width: number; height: number };
  className?: string;
}

const Minimap: React.FC<MinimapProps> = ({ nodes, viewport, windowDimensions, className }) => {
  // Constants for minimap calculation
  const MINIMAP_SIZE = 150;
  const PADDING = 50;

  // Calculate bounding box of all nodes
  const xs = nodes.map(n => n.position.x);
  const ys = nodes.map(n => n.position.y);
  
  // Default bounds if no nodes
  let minX = Math.min(...xs, 0) - PADDING;
  let maxX = Math.max(...xs, 1000) + PADDING;
  let minY = Math.min(...ys, 0) - PADDING;
  let maxY = Math.max(...ys, 1000) + PADDING;

  const worldWidth = maxX - minX;
  const worldHeight = maxY - minY;
  const aspectRatio = worldWidth / worldHeight;

  // Calculate dimensions of the map view
  let mapWidth = MINIMAP_SIZE;
  let mapHeight = MINIMAP_SIZE;
  
  if (aspectRatio > 1) {
    mapHeight = MINIMAP_SIZE / aspectRatio;
  } else {
    mapWidth = MINIMAP_SIZE * aspectRatio;
  }

  // Helper to scale world coordinates to minimap coordinates
  const scaleX = (x: number) => ((x - minX) / worldWidth) * mapWidth;
  const scaleY = (y: number) => ((y - minY) / worldHeight) * mapHeight;

  // Viewport Indicator Calculation
  // The viewport (0,0) corresponds to -viewport.x / viewport.zoom in world space
  const viewX = -viewport.x / viewport.zoom;
  const viewY = -viewport.y / viewport.zoom;
  const viewW = windowDimensions.width / viewport.zoom;
  const viewH = windowDimensions.height / viewport.zoom;

  const indicatorX = scaleX(viewX);
  const indicatorY = scaleY(viewY);
  const indicatorW = (viewW / worldWidth) * mapWidth;
  const indicatorH = (viewH / worldHeight) * mapHeight;

  return (
    <div className={`bg-slate-800/90 border border-slate-600 rounded-lg shadow-xl overflow-hidden ${className}`} style={{ width: mapWidth, height: mapHeight }}>
      <div className="relative w-full h-full">
        {/* Nodes */}
        {nodes.map(node => (
          <div
            key={node.id}
            className={`absolute rounded-sm ${node.type === 'ANALYSIS' ? 'bg-indigo-500' : 'bg-slate-400'}`}
            style={{
              left: scaleX(node.position.x),
              top: scaleY(node.position.y),
              width: node.type === 'ANALYSIS' ? 12 : 8, // Scaled down relative size roughly
              height: node.type === 'ANALYSIS' ? 6 : 4,
              transform: 'translate(-50%, -50%)' // Center anchor
            }}
          />
        ))}

        {/* Viewport Indicator */}
        <div
          className="absolute border-2 border-green-400 bg-green-400/10 pointer-events-none"
          style={{
            left: indicatorX,
            top: indicatorY,
            width: Math.max(indicatorW, 0),
            height: Math.max(indicatorH, 0),
          }}
        />
      </div>
    </div>
  );
};

export default Minimap;