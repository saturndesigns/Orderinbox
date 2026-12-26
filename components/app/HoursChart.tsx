"use client";

// Orders by half hour or by day, drawn with Recharts. Loaded on its own (see Overview) so the library only
// arrives with the screen that shows a chart.
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import type { Slot } from "@/lib/app/logic";

/** Axis text wears the same muted ink as other small print. Recharts sets the colour inline, so it is passed in. */
const INK = { fill: "var(--muted)" };

/** The band behind the half hour under the pointer: a faint see-through tint, so the grid lines still show. */
const HOVER = { fill: "var(--ink)", fillOpacity: 0.035, stroke: "none" };

type Names = { received: string; sent: string };

/** Round axis steps: 1, 2 or 4 orders apart, so the scale never shows a fraction of an order. */
function scale(rows: Slot[]) {
  const most = Math.max(1, ...rows.map((r) => Math.max(r.received, r.sent)));
  const step = most <= 4 ? 1 : most <= 8 ? 2 : 4 * Math.ceil(most / 16);
  const top = Math.ceil(most / step) * step;
  return Array.from({ length: top / step + 1 }, (_, i) => i * step);
}

/** One readout for the half hour under the pointer: the figure first, then what it counts. */
function Readout({ row, names }: { row: Slot | undefined; names: Names }) {
  if (!row) return null;
  return (
    <div className="oi-tip">
      <span className="oi-tip-when oi-num">{row.span}</span>
      <span>
        <i className="is-received" />
        <b className="oi-num">{row.received}</b>
        {names.received}
      </span>
      <span>
        <i className="is-sent" />
        <b className="oi-num">{row.sent}</b>
        {names.sent}
      </span>
    </div>
  );
}

export default function HoursChart({
  rows,
  names,
  narrow = false,
}: {
  rows: Slot[];
  names: Names;
  /** A phone-wide chart: fuller bars, a slimmer scale, and a readout that stays where it was tapped. */
  narrow?: boolean;
}) {
  const ticks = scale(rows);
  return (
    <BarChart
      responsive
      data={rows}
      barGap={2}
      barCategoryGap={narrow ? "18%" : "24%"}
      margin={{ top: 6, right: 16, bottom: 0, left: 0 }}
      style={{ width: "100%", height: "100%" }}
    >
      <defs>
        <linearGradient id="oi-sent-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5d8340" />
          <stop offset="1" stopColor="#46682c" />
        </linearGradient>
      </defs>
      <CartesianGrid vertical={false} />
      <XAxis
        dataKey="label"
        tickLine={false}
        tickMargin={8}
        minTickGap={narrow ? 2 : 6}
        interval={narrow ? "preserveStartEnd" : undefined}
        tick={INK}
      />
      <YAxis
        width={narrow ? 22 : 30}
        tickLine={false}
        axisLine={false}
        allowDecimals={false}
        tick={INK}
        ticks={ticks}
        domain={[0, ticks[ticks.length - 1]]}
      />
      <Tooltip
        cursor={HOVER}
        isAnimationActive={false}
        allowEscapeViewBox={{ x: false, y: true }}
        offset={narrow ? 8 : 10}
        content={({ active, payload }) => (
          <Readout row={active ? (payload?.[0]?.payload as Slot | undefined) : undefined} names={names} />
        )}
      />
      <Bar
        dataKey="received"
        name={names.received}
        fill="var(--track)"
        radius={narrow ? [4, 4, 0, 0] : [6, 6, 0, 0]}
        maxBarSize={16}
      />
      <Bar dataKey="sent" name={names.sent} fill="url(#oi-sent-fill)" radius={[6, 6, 0, 0]} maxBarSize={16} />
    </BarChart>
  );
}
