export interface Square {
  x: number;
  y: number;
  side: number;
  round: number;
}

/** Position of an hour on a clock centred at (100, 100), with 0 at the top. */
export function clockPoint(hour: number, mod: number, radius = 80): { x: number; y: number } {
  const angle = (2 * Math.PI * hour) / mod - Math.PI / 2;
  return { x: 100 + radius * Math.cos(angle), y: 100 + radius * Math.sin(angle) };
}

/** Euclid as geometry: each round cuts off as many largest squares as fit. */
export function cutSquares(a: number, b: number, rounds: number): Square[] {
  const squares: Square[] = [];
  let [x, y, width, height] = [0, 0, a, b];
  for (let round = 0; round < rounds && width && height; round++) {
    const side = Math.min(width, height);
    const wide = width >= height;
    for (let left = Math.floor(Math.max(width, height) / side); left > 0; left--) {
      squares.push({ x, y, side, round });
      if (wide) [x, width] = [x + side, width - side];
      else [y, height] = [y + side, height - side];
    }
  }
  return squares;
}

/** Circle and number positions for a two or three set diagram. */
export function vennSpots(sets: number) {
  const point = (x: number, y: number) => ({ x, y });
  if (sets === 2) {
    return {
      circles: [
        { x: 90, y: 95, labelX: 55, labelY: 20 },
        { x: 150, y: 95, labelX: 185, labelY: 20 }
      ],
      regions: [point(60, 100), point(120, 100), point(180, 100)]
    };
  }
  return {
    circles: [
      { x: 92, y: 72, labelX: 22, labelY: 20 },
      { x: 148, y: 72, labelX: 218, labelY: 20 },
      { x: 120, y: 120, labelX: 120, labelY: 188 }
    ],
    regions: [
      point(62, 62),
      point(178, 62),
      point(120, 160),
      point(120, 52),
      point(82, 115),
      point(158, 115),
      point(120, 92)
    ]
  };
}
