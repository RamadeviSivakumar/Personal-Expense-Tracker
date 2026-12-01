import { useMemo, useState } from "react";
import { BarChart3, Download, FileText, Scale, Tag, TrendingDown, TrendingUp } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import StatCard from "../components/common/StatCard";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import ReportFilters from "../components/reports/ReportFilters";
import MonthlyBarChart from "../components/reports/MonthlyBarChart";
import DailyLineChart from "../components/reports/DailyLineChart";
import CategoryPieChart from "../components/reports/CategoryPieChart";
import SavingsChart from "../components/reports/SavingsChart";
import { useFinance } from "../context/FinanceContext";
import { useToast } from "../context/ToastContext";
import {
  bucketsByDay,
  bucketsByMonth,
  bucketsByWeek,
  bucketsByYear,
  categoryTotals,
  inRange,
  monthSavings,
  round2,
  summarize,
} from "../utils/calculations";
import { currentMonth, currentYear, daySpan, formatDate, formatDay, formatMonth, monthEnd, monthStart, todayISO } from "../utils/dateUtils";
import { downloadFile, toCSV } from "../services/backupService";

const MAX_CUSTOM_DAYS = 366;
const UNIT = { daily: "Day", weekly: "Week", monthly: "Month", yearly: "Year", custom: "Day" };

export default function Reports() {
  const { transactions, getBudget, formatMoney, currency } = useFinance();
  const toast = useToast();

  const [view, setView] = useState("monthly");
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const [range, setRange] = useState({ from: monthStart(currentMonth()), to: todayISO() });

  const years = useMemo(() => {
    const set = new Set(transactions.map((t) => Number(t.date.slice(0, 4))));
    set.add(currentYear());
    set.add(year);
    return [...set].sort((a, b) => b - a);
  }, [transactions, year]);

  const rangeInvalid = view === "custom" && (!range.from || !range.to || range.from > range.to);
  const rangeTooLong = view === "custom" && !rangeInvalid && daySpan(range.from, range.to) > MAX_CUSTOM_DAYS;

  const report = useMemo(() => {
    let from;
    let to;
    let buckets;
    let title;
    const allYears = view === "yearly";

    if (view === "daily" || view === "weekly") {
      from = monthStart(month);
      to = monthEnd(month);
      title = formatMonth(month);
      buckets = view === "daily" ? bucketsByDay(transactions, from, to) : bucketsByWeek(transactions, month);
    } else if (view === "monthly") {
      from = `${year}-01-01`;
      to = `${year}-12-31`;
      title = String(year);
      buckets = bucketsByMonth(transactions, year);
    } else if (view === "yearly") {
      buckets = bucketsByYear(transactions);
      from = `${buckets[0].key}-01-01`;
      to = `${buckets[buckets.length - 1].key}-12-31`;
      title = "All years";
    } else {
      from = range.from;
      to = range.to;
      title = rangeInvalid || rangeTooLong ? "" : `${formatDate(from)} – ${formatDate(to)}`;
      buckets = rangeInvalid || rangeTooLong ? [] : bucketsByDay(transactions, from, to);
    }

    const list = allYears ? transactions : inRange(transactions, from, to);
    const expenseRows = categoryTotals(list, "expense");
    const incomeRows = categoryTotals(list, "income");

    // Savings report: 12 months of the relevant year.
    const savingsYear = view === "monthly" ? year : view === "yearly" ? currentYear() : Number((view === "custom" ? from : month).slice(0, 4)) || currentYear();
    const savings = Array.from({ length: 12 }, (_, i) => {
      const m = `${savingsYear}-${String(i + 1).padStart(2, "0")}`;
      const s = monthSavings(transactions, m, getBudget(m));
      return { key: m, label: formatMonth(m).slice(0, 3), actual: s.actual, target: s.target };
    });

    return { from, to, title, buckets, list, summary: summarize(list), expenseRows, incomeRows, savings, savingsYear };
  }, [view, month, year, range, rangeInvalid, rangeTooLong, transactions, getBudget]);

  const { summary, buckets, expenseRows } = report;
  const top = expenseRows[0];
  const isDaily = view === "daily" || view === "custom";
  const hasData = report.list.length > 0;

  const trendData = buckets.map((b) => ({
    key: b.key,
    label: b.label,
    title: b.range ? `${b.label} (${b.range})` : view === "daily" || view === "custom" ? formatDay(b.key) : b.label,
    value: b.expense,
  }));

  const totals = {
    income: round2(buckets.reduce((s, b) => s + b.income, 0)),
    expense: round2(buckets.reduce((s, b) => s + b.expense, 0)),
  };

  const periodLabel = (b) => (b.range ? `${b.label} (${b.range})` : view === "daily" || view === "custom" ? formatDay(b.key) : b.label);

  const exportSummary = () => {
    const rows = [
      ["Expense Tracker report"],
      ["Period", report.title],
      ["Currency", currency],
      [],
      ["Total income", summary.income],
      ["Total expenses", summary.expense],
      ["Net savings", summary.balance],
      ["Highest spending category", top ? `${top.category} (${top.total})` : "—"],
      [],
      [`By ${UNIT[view].toLowerCase()}`],
      [UNIT[view], "Income", "Expenses", "Net"],
      ...buckets.map((b) => [periodLabel(b), b.income, b.expense, b.net]),
      [],
      ["Expenses by category"],
      ["Category", "Amount", "Share %", "Entries"],
      ...expenseRows.map((r) => [r.category, r.total, round2(r.percent), r.count]),
      [],
      ["Income by category"],
      ["Category", "Amount", "Share %", "Entries"],
      ...report.incomeRows.map((r) => [r.category, r.total, round2(r.percent), r.count]),
    ];
    downloadFile(`report-${view}-${todayISO()}.csv`, toCSV(rows), "text/csv");
    toast.success("Report downloaded.");
  };

  const exportTransactions = () => {
    const rows = [
      ["Date", "Title", "Type", "Category", "Payment method", "Amount", "Notes"],
      ...[...report.list].sort((a, b) => a.date.localeCompare(b.date)).map((t) => [t.date, t.title, t.type, t.category, t.paymentMethod, t.amount, t.notes]),
    ];
    downloadFile(`transactions-${view}-${todayISO()}.csv`, toCSV(rows), "text/csv");
    toast.success("Transactions downloaded.");
  };

  return (
    <div className="page">
      <PageHeader title="Reports" subtitle="Understand where your money comes from and where it goes.">
        <Button variant="secondary" icon={FileText} onClick={exportTransactions} disabled={!hasData}>
          Export transactions
        </Button>
        <Button icon={Download} onClick={exportSummary} disabled={!hasData}>
          Export report (CSV)
        </Button>
      </PageHeader>

      <ReportFilters
        view={view}
        onView={setView}
        month={month}
        onMonth={setMonth}
        year={year}
        onYear={setYear}
        years={years}
        from={range.from}
        to={range.to}
        onFrom={(from) => setRange((r) => ({ ...r, from }))}
        onTo={(to) => setRange((r) => ({ ...r, to }))}
      />

      {rangeInvalid && <div className="alert alert-warning">Choose a start date that is on or before the end date.</div>}
      {rangeTooLong && <div className="alert alert-warning">Please choose a range of {MAX_CUSTOM_DAYS} days or fewer.</div>}

      <div className="grid grid-4">
        <StatCard title="Income" value={formatMoney(summary.income)} icon={TrendingUp} tone="success" sub={report.title} />
        <StatCard title="Expenses" value={formatMoney(summary.expense)} icon={TrendingDown} tone="danger" sub={report.title} />
        <StatCard title="Net savings" value={formatMoney(summary.balance)} icon={Scale} tone={summary.balance >= 0 ? "primary" : "warning"} sub={`${summary.savingsRate}% of income`} />
        <StatCard title="Highest spending" value={top ? top.category : "—"} icon={Tag} tone="warning" sub={top ? `${formatMoney(top.total)} · ${Math.round(top.percent)}% of spending` : "No expenses in this period"} />
      </div>

      {!hasData ? (
        <div className="card">
          <EmptyState icon={BarChart3} title="No data for this period" message="Pick another period or add transactions to see charts and reports." />
        </div>
      ) : (
        <>
          <div className="split">
            <div className="card section-card">
              <h3>{isDaily ? "Daily expenses" : "Income vs expenses"}</h3>
              {isDaily ? <DailyLineChart data={trendData} /> : <MonthlyBarChart data={buckets} />}
            </div>
            <div className="card section-card">
              <h3>Expenses by category</h3>
              {expenseRows.length ? <CategoryPieChart rows={expenseRows} centerLabel="Spent" /> : <p className="muted small">No expenses in this period.</p>}
            </div>
          </div>

          <div className="grid grid-2">
            <div className="card section-card">
              <h3>{isDaily ? "Income vs expenses" : "Spending trend"}</h3>
              {isDaily ? (
                <MonthlyBarChart data={[{ key: "total", label: report.title, income: summary.income, expense: summary.expense }]} height={220} />
              ) : (
                <DailyLineChart data={trendData} height={220} />
              )}
            </div>
            <div className="card section-card">
              <h3>Savings report · {report.savingsYear}</h3>
              <SavingsChart data={report.savings} height={220} />
            </div>
          </div>

          <div className="card section-card">
            <h3>
              {isDaily ? "Daily" : UNIT[view] + "ly"} breakdown
              {report.title ? ` · ${report.title}` : ""}
            </h3>
            <div className={`table-wrap ${buckets.length > 12 ? "scroll-y" : ""}`}>
              <table className="data-table compact">
                <thead>
                  <tr>
                    <th>{UNIT[view]}</th>
                    <th className="num">Income</th>
                    <th className="num">Expenses</th>
                    <th className="num">Net</th>
                  </tr>
                </thead>
                <tbody>
                  {buckets.map((b) => (
                    <tr key={b.key}>
                      <td>{periodLabel(b)}</td>
                      <td className="num">{formatMoney(b.income)}</td>
                      <td className="num">{formatMoney(b.expense)}</td>
                      <td className={`num ${b.net < 0 ? "text-danger" : ""}`}>{formatMoney(b.net)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th>Total</th>
                    <th className="num">{formatMoney(totals.income)}</th>
                    <th className="num">{formatMoney(totals.expense)}</th>
                    <th className="num">{formatMoney(round2(totals.income - totals.expense))}</th>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
