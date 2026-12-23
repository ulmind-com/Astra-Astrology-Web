import {
  EAST_LINES,
  RETROGRADE_MARK,
  degreeRise,
  type LabelInput,
  type LabelLayout,
  type Point,
} from "./chart-label-layout";

export interface HouseLabel extends LabelInput {
  /** Full planet name, shown on hover. */
  name: string;
  color: string;
}

interface HouseLabelsProps {
  labels: HouseLabel[];
  layout: LabelLayout;
  degreeColor?: string;
  selected?: string | null;
  onSelect?: (name: string) => void;
}

/** The planets of one house, drawn where `layoutHouseLabels` placed them. */
export function HouseLabels({ labels, layout, degreeColor = "#64748b", selected, onSelect }: HouseLabelsProps) {
  return layout.labels.map((pos, i) => {
    const label = labels[i];
    if (!label) return null;
    return (
      <text
        key={pos.key}
        x={pos.x}
        y={pos.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={layout.fontSize}
        fontWeight="800"
        fill={label.color}
        className={onSelect ? "cursor-pointer" : undefined}
        textDecoration={selected === label.name ? "underline" : undefined}
        onClick={onSelect ? () => onSelect(label.name) : undefined}
      >
        <title>{`${label.name}${label.retro ? " (R)" : ""}${label.degree ? ` ${label.degree}°` : ""}`}</title>
        {label.code}
        {label.retro && (
          <tspan fontSize={layout.degreeFontSize} fontWeight="bold">
            {RETROGRADE_MARK}
          </tspan>
        )}
        {label.degree && (
          <tspan
            dx="1"
            dy={degreeRise(layout.fontSize)}
            fontSize={layout.degreeFontSize}
            fontWeight="bold"
            fill={degreeColor}
          >
            {label.degree}
          </tspan>
        )}
      </text>
    );
  });
}

/** A sign number (1-12), centred on its position. */
export function SignNumber({ at, sign, size, color }: { at: Point; sign: number; size: number; color: string }) {
  return (
    <text
      x={at.x}
      y={at.y}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={size}
      fontWeight="800"
      fill={color}
    >
      {sign}
    </text>
  );
}

/** The lines of a North Indian chart in the shared 400 x 400 box. */
export function NorthChartLines({ stroke, width = 2.5 }: { stroke: string; width?: number }) {
  return (
    <g fill="none" stroke={stroke} strokeWidth={width}>
      <rect x="4" y="4" width="392" height="392" rx="4" />
      <line x1="4" y1="4" x2="396" y2="396" />
      <line x1="396" y1="4" x2="4" y2="396" />
      <polygon points="200,4 396,200 200,396 4,200" />
    </g>
  );
}

/** The lines of an East Indian chart in the shared 400 x 400 box. */
export function EastChartLines({ stroke, width = 2 }: { stroke: string; width?: number }) {
  return (
    <g fill="none" stroke={stroke} strokeWidth={width}>
      <rect x="4" y="4" width="392" height="392" rx="4" />
      {EAST_LINES.map(([x1, y1, x2, y2]) => (
        <line key={`${x1}-${y1}-${x2}-${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} />
      ))}
    </g>
  );
}
