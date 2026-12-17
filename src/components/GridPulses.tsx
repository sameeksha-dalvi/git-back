
"use client";

import { useEffect, useState } from "react";

interface PulseTrack {
  position: number;
  direction: "forward" | "backward";
  delay: number;
}

interface PulseTracks {
  horizontal: PulseTrack[];
  vertical: PulseTrack[];
}

const GRID_SIZE = 45;

export default function GridPulses() {
  const [tracks, setTracks] = useState<PulseTracks>({
    horizontal: [],
    vertical: [],
  });

  useEffect(() => {
    const generateTracks = () => {
      const horizontal: PulseTrack[] = [];
      const vertical: PulseTrack[] = [];

      for (let y = GRID_SIZE; y < window.innerHeight; y += GRID_SIZE) {
        if (Math.random() > 0.90) {
          horizontal.push({
            position: y,
            direction: Math.random() > 0.5 ? "forward" : "backward",
            delay: -Math.random() * 9,
          });
        }
      }

      for (let x = GRID_SIZE; x < window.innerWidth; x += GRID_SIZE) {
        if (Math.random() > 0.90) {
          vertical.push({
            position: x,
            direction: Math.random() > 0.5 ? "forward" : "backward",
            delay: -Math.random() * 9,
          });
        }
      }

      setTracks({ horizontal, vertical });
    };

    generateTracks();

    window.addEventListener("resize", generateTracks);

    return () => {
      window.removeEventListener("resize", generateTracks);
    };
  }, []);

  return (
    <div className="grid-pulses" aria-hidden="true">
      {tracks.horizontal.map((track) => (
        <span
          key={`horizontal-${track.position}`}
          className={`pulse pulse-horizontal pulse-${track.direction}`}
          style={{
            top: track.position,
            animationDelay: `${track.delay}s`,
          }}
        />
      ))}

      {tracks.vertical.map((track) => (
        <span
          key={`vertical-${track.position}`}
          className={`pulse pulse-vertical pulse-${track.direction}`}
          style={{
            left: track.position,
            animationDelay: `${track.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
