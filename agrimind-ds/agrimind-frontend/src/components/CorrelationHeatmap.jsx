import { prettify } from "../utils/stats";

// Diverging scale: negative = amber, positive = emerald.
function color(r) {
  if (r === null) return "#f3f4f6";
  const a = Math.min(Math.abs(r), 1);
  return r >= 0 ? `rgba(5,150,105,${0.12 + a * 0.88})` : `rgba(217,119,6,${0.12 + a * 0.88})`;
}

export default function CorrelationHeatmap({ columns, matrix }) {
  return (
    <div className="heatmap-wrap">
      <table className="heatmap">
        <thead>
          <tr><th />{columns.map((c) => <th key={c} scope="col"><span>{prettify(c)}</span></th>)}</tr>
        </thead>
        <tbody>
          {columns.map((row, i) => (
            <tr key={row}>
              <th scope="row">{prettify(row)}</th>
              {matrix[i].map((r, j) => (
                <td key={j} style={{ background: color(r), color: r !== null && Math.abs(r) > 0.55 ? "#fff" : "#1f2937" }}
                    title={`${prettify(row)} vs ${prettify(columns[j])}: ${r === null ? "n/a" : r.toFixed(2)}`}>
                  {r === null ? "–" : r.toFixed(2)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
