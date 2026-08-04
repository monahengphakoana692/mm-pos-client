import type { ChartDatum } from "../mockData";

type SimpleBarChartProps = {
  data: ChartDatum[];
  height?: number;
  color?: string;
  formatValue?: (value: number) => string;
};

export default function SimpleBarChart({
  data,
  height = 220,
  color = "#2563eb",
  formatValue
}: SimpleBarChartProps) {
  const max = Math.max(...data.map((datum) => datum.value), 1);

  return (
    <div className="m-chart" style={{ height }}>
      {data.map((datum) => (
        <div className="m-chart-col" key={datum.label}>
          <div className="m-chart-track">
            <div
              className="m-chart-bar"
              style={{ height: `${(datum.value / max) * 100}%`, backgroundColor: color }}
              title={`${datum.label}: ${formatValue ? formatValue(datum.value) : datum.value}`}
            >
              <span className="m-chart-value">
                {formatValue ? formatValue(datum.value) : datum.value}
              </span>
            </div>
          </div>
          <span className="m-chart-label">{datum.label}</span>
        </div>
      ))}
    </div>
  );
}
