/**
 * The plan on a chart of the gulf. The coastline is the one the club's front page already draws
 * (Natural Earth, 1:10 million, in src/data/chartMap.ts): true in outline, but too coarse for the
 * bays themselves, so a bay that falls on its land is drawn just off the nearest bit of coast.
 */
import { aegean } from '../../data/chartMap';
import { project, type Pt } from '../../lib/chart';
import { days, places, type Day, type PlaceId } from './content';
import { along, boxAround, inTheWater, parseRings, smoothPath, type Box } from './gokova';

export const P = (lat: number, lon: number): Pt => project(aegean, lon, lat);

export const land = aegean.land;
export const rings = parseRings(aegean.land);

/** Where each place is drawn. */
export const drawnAt = Object.fromEntries(
  Object.values(places).map((p) => [p.id, inTheWater(P(p.lat, p.lon), rings)]),
) as Record<PlaceId, Pt>;

/** Each day's line on the chart: from the night's bay to the next, through the points that keep it on the water. */
export function legPoints(day: Day): Pt[] {
  return [drawnAt[day.from], ...day.via.map(([lat, lon]) => P(lat, lon)), drawnAt[day.to]];
}

export const legs = days.map((day) => {
  const pts = legPoints(day);
  // the day's number goes on its line, short of halfway: halfway round a loop it would hide the turn
  const run = along(pts, 0.5);
  return { day, pts, d: smoothPath(pts), mid: run[Math.floor(run.length * 0.4)] };
});

/** The bays of the plan, in the order they are reached. */
export const route: PlaceId[] = [days[0].from, ...days.map((d) => d.to)].filter((id, i, all) => all.indexOf(id) === i);

/** Every bay of the plan, close framed. */
export const routeBox: Box = boxAround(
  route.map((id) => drawnAt[id]),
  0.14,
  70,
);

/** The hero's frame: the plan, with room for the names on its east side. */
export const heroBox: Box = { ...routeBox, w: routeBox.w * 1.04 };

/** The whole gulf, Bodrum to its head. */
export const gulfBox: Box = (() => {
  const a = P(37.06, 27.38);
  const b = P(36.76, 28.32);
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
})();

/** The frame for one day: its line and its other bays. */
export function dayBox(day: Day): Box {
  const pts = [...legPoints(day), ...(day.others ?? []).map((id) => drawnAt[id])];
  return boxAround(pts, 0.22, 70);
}

/** Lines of latitude and longitude every ten minutes, across the chart's data. */
export const graticule = (() => {
  const lines: string[] = [];
  for (let lon = 27; lon <= 28.75; lon += 1 / 6) {
    const a = P(37.6, lon);
    const b = P(36.3, lon);
    lines.push(`M${a.x.toFixed(1)},${a.y.toFixed(1)}V${b.y.toFixed(1)}`);
  }
  for (let lat = 36.3; lat <= 37.6; lat += 1 / 6) {
    const a = P(lat, 26.8);
    const b = P(lat, 29.4);
    lines.push(`M${a.x.toFixed(1)},${a.y.toFixed(1)}H${b.x.toFixed(1)}`);
  }
  return lines.join('');
})();

/** Chart units for a nautical mile here: a minute of latitude. */
export const unitsPerMile = P(36.9, 28).y - P(36.9 + 1 / 60, 28).y;
