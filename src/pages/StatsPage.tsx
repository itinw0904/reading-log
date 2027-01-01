import { useState } from "react";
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
import EmptyState from "../components/EmptyState";
import PageTitle from "../components/PageTitle";
import { booksRow, openBookYellow } from "../assets/illustrations";
import { categoryShare, doneYears, monthlyDone } from "../utils/stats";
import type { LibraryBook } from "../types/book";

// 螢光綠色票系列：從 #D6FB61 漸層到深綠，相鄰的扇形用明度拉開
const COLORS = ["#d6fb61", "#a8d630", "#78ae1c", "#4d8a1a", "#2f6318", "#1b3d12"];
const OUTLINE = "#57595b";

interface Props {
  library: LibraryBook[];
}

export default function StatsPage({ library }: Props) {
  const [year, setYear] = useState(() => new Date().getFullYear());

  if (library.length === 0) {
    return (
      <main className="page">
        <PageTitle icon={booksRow}>閱讀統計</PageTitle>
        <EmptyState image={openBookYellow}>書單還是空的，先加入幾本書吧。</EmptyState>
      </main>
    );
  }

  const years = doneYears(library);
  const selectedYear = years.includes(year) ? year : years[0];
  const months = monthlyDone(library, selectedYear);
  const yearTotal = months.reduce((sum, m) => sum + m.count, 0);
  const categories = categoryShare(library);

  return (
    <main className="page">
      <PageTitle icon={booksRow}>閱讀統計</PageTitle>

      <section className="chart-block">
        <h2>每月讀完幾本</h2>
        <label className="year-picker">
          年份
          <select value={selectedYear} onChange={(e) => setYear(Number(e.target.value))}>
            {years.map((y) => (
              <option key={y} value={y}>
                {y} 年
              </option>
            ))}
          </select>
        </label>
        <p className="chart-range">{selectedYear} 年共讀完 {yearTotal} 本</p>
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={months}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tickFormatter={(m: string) => `${Number(m.slice(5))}月`} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" name="本數" fill="#d6fb61" stroke={OUTLINE} strokeWidth={1.5} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {yearTotal === 0 && <p>這一年還沒有讀完的書。</p>}
      </section>

      <section className="chart-block">
        <h2>分類占比</h2>
        <p className="chart-range">書櫃中全部 {library.length} 本書</p>
        <div className="chart chart--pie">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categories}
                dataKey="value"
                nameKey="name"
                cy="42%"
                outerRadius="70%"
                stroke={OUTLINE}
                strokeWidth={1.5}
              >
                {categories.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend
                formatter={(value: string) => (
                  <span style={{ color: "var(--ink)" }}>{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
    </main>
  );
}
