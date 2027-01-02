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
import { categoryShare, doneInYear, doneYears, monthlyDone } from "../utils/stats";
import type { LibraryBook } from "../types/book";

// 圓餅圖色票：前四個是指定的色票，後兩個是相鄰色的中間色
// 提示框裡的「本數」文字用深灰（預設會跟長條同色，螢光綠太淺看不清楚）
const TEXT_GRAY = "#57595b";

const COLORS = ["#355691", "#9dc0bc", "#b2edc5", "#baffdf", "#c1fff2", "#d6fb61"];

// 圓餅是圓的，最後一片會接到第一片；顏色循環時避免兩者同色
function sliceColor(i: number, total: number): string {
  const c = COLORS[i % COLORS.length];
  if (total > 1 && i === total - 1 && i % COLORS.length === 0) return COLORS[1];
  return c;
}

interface Props {
  library: LibraryBook[];
}

export default function StatsPage({ library }: Props) {
  const [year, setYear] = useState(() => new Date().getFullYear());

  if (library.length === 0) {
    return (
      <main className="page">
        <PageTitle icon={booksRow}>閱讀統計</PageTitle>
        <EmptyState image={openBookYellow}>書櫃還是空的，先加入幾本書吧。</EmptyState>
      </main>
    );
  }

  const years = doneYears(library);
  const selectedYear = years.includes(year) ? year : years[0];
  const months = monthlyDone(library, selectedYear);
  const yearTotal = months.reduce((sum, m) => sum + m.count, 0);
  const yearBooks = doneInYear(library, selectedYear);
  const categories = categoryShare(yearBooks);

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
              <Tooltip itemStyle={{ color: TEXT_GRAY }} />
              <Bar dataKey="count" name="本數" fill="#d6fb61" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {yearTotal === 0 && <p>這一年還沒有讀完的書。</p>}
      </section>

      <section className="chart-block">
        <h2>分類占比</h2>
        <p className="chart-range">{selectedYear} 年讀完的 {yearBooks.length} 本書</p>
        {yearBooks.length === 0 ? (
          <p>這一年還沒有讀完的書。</p>
        ) : (
        <div className="chart chart--pie">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categories}
                dataKey="value"
                nameKey="name"
                cy="42%"
                outerRadius="70%"
                stroke="#fff"
                strokeWidth={2}
              >
                {categories.map((_, i) => (
                  <Cell key={i} fill={sliceColor(i, categories.length)} />
                ))}
              </Pie>
              <Tooltip itemStyle={{ color: TEXT_GRAY }} />
              <Legend
                formatter={(value: string) => (
                  <span style={{ color: "var(--ink)" }}>{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        )}
      </section>
    </main>
  );
}
