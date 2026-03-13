import { useEffect, useRef, useState, useCallback } from 'react';
import type { Star } from '@/lib/supabase';
import { randomBetween } from '@/lib/utils';
import StarNode from './StarNode';

interface NightSkyProps {
  stars: Star[];
  isAdmin: boolean;
  onDelete: (id: string) => void;
  onUpdate: (updated: Star) => void;
}

interface StarPosition {
  id: string;
  x: number;
  y: number;
  size: number;
  twinkleDuration: number;
  twinkleDelay: number;
}

// Deterministic positions based on star id so they don't jump on re-render
function getStarPosition(id: string, index: number): StarPosition {
  // Use a simple hash of id for deterministic but scattered placement
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash + id.charCodeAt(i)) | 0;
  }
  const x = (Math.abs(hash * 1234567) % 880) + 5;
  const y = (Math.abs(hash * 7654321) % 700) + 5;
  const size = (Math.abs(hash * 999) % 4) + 6;
  const twinkleDuration = (Math.abs(hash) % 3000) / 1000 + 2;
  const twinkleDelay = (index * 173 % 2000) / 1000;
  return { id, x, y, size, twinkleDuration, twinkleDelay };
}

export default function NightSky({ stars, isAdmin, onDelete, onUpdate }: NightSkyProps) {
  const skyRef = useRef<HTMLDivElement>(null);
  const [bgStars] = useState(() =>
    Array.from({ length: 120 }, (_, i) => ({
      id: i,
      x: randomBetween(0, 100),
      y: randomBetween(0, 100),
      size: randomBetween(1, 3),
      dur: randomBetween(2, 5),
      delay: randomBetween(0, 3),
    }))
  );

  const starPositions = stars.map((s, i) => getStarPosition(s.id, i));

  return (
    <div ref={skyRef} className="sky-container">
      {/* Background static stars */}
      <svg className="bg-stars-svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        {bgStars.map((s) => (
          <circle
            key={s.id}
            cx={s.x}
            cy={s.y}
            r={s.size * 0.15}
            fill="white"
            opacity={0.6}
            style={{
              animation: `twinkle ${s.dur}s ${s.delay}s ease-in-out infinite alternate`,
            }}
          />
        ))}
      </svg>

      {/* Leaves / wind particles */}
      <div className="leaves-container">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="leaf"
            style={{
              left: `${10 + i * 12}%`,
              animationDelay: `${i * 1.1}s`,
              animationDuration: `${8 + (i % 3) * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Rotating sky overlay */}
      <div className="sky-rotate-overlay" />

      {/* User stars */}
      {starPositions.map((pos, i) => (
        <StarNode
          key={pos.id}
          star={stars[i]}
          style={{
            position: 'absolute',
            left: `${pos.x / 9}%`,
            top: `${pos.y / 8}%`,
            '--twinkle-duration': `${pos.twinkleDuration}s`,
            '--twinkle-delay': `${pos.twinkleDelay}s`,
          } as React.CSSProperties}
          isAdmin={isAdmin}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}

      {/* Forest silhouette bottom */}
      <div className="forest-bottom">
        <svg viewBox="0 0 1440 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path
            d="M0,200 L0,120 L40,80 L80,120 L100,60 L130,100 L160,40 L190,90 L220,30 L250,80 L280,50 L310,100 L340,20 L370,80 L400,50 L430,100 L460,30 L490,90 L520,10 L550,70 L580,40 L610,100 L640,60 L670,110 L700,50 L730,100 L760,30 L790,80 L820,50 L850,100 L880,60 L910,110 L940,40 L970,90 L1000,20 L1030,70 L1060,50 L1090,90 L1120,30 L1150,80 L1180,50 L1210,100 L1240,60 L1270,110 L1300,40 L1330,80 L1360,50 L1390,100 L1440,80 L1440,200 Z"
            fill="#050510"
          />
          <path
            d="M0,200 L0,140 L60,100 L100,130 L140,90 L180,130 L220,80 L260,120 L300,90 L340,130 L380,100 L420,140 L460,90 L500,130 L540,100 L580,140 L620,110 L660,150 L700,100 L740,140 L780,110 L820,150 L860,110 L900,150 L940,120 L980,160 L1020,110 L1060,150 L1100,120 L1140,160 L1180,120 L1220,160 L1260,120 L1300,160 L1340,130 L1380,170 L1440,130 L1440,200 Z"
            fill="#0a0a1a"
          />
        </svg>
      </div>
    </div>
  );
}
