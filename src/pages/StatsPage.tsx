import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { categoryShare, monthlyDone } from "../utils/stats";
import { STATUS_LABELS } from "../types/book";
import type { LibraryBook, ReadingStatus } from "../types/book";

const COLORS = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

interface Props {
  library: LibraryBook[];
}

export default function StatsPage({ library }: Props) {
  const months = monthlyDone(library);
  const categories = categoryShare(library);
  const statuses = Object.keys(STATUS_LABELS) as ReadingStatus[];

  if (library.length === 0) {
    return (
      <main className="page">
        <h1>閱讀統計</h1>
        <p>書單還是空的，先加入幾本書吧。</p>
      </main>
    );
  }

  return (
    <main className="page">
      <h1>閱讀統計</h1>

      <ul className="stats-summary">
        <li>
          <strong>{library.length}</strong>
          <span>全部</span>
        </li>
        {statuses.map((s) => (
          <li key={s}>
            <strong>{library.filter((b) => b.status === s).length}</strong>
            <span>{STATUS_LABELS[s]}</span>
          </li>
        ))}
      </ul>

      <section className="chart-block">
        <h2>每月讀完幾本</h2>
        {months.length === 0 ? (
          <p>還沒有讀完的書。</p>
        ) : (
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={months}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="本數" fill="#4f46e5" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="chart-block">
        <h2>分類占比</h2>
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={categories} dataKey="value" nameKey="name" outerRadius={90}>
                {categories.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
    </main>
  );
}
