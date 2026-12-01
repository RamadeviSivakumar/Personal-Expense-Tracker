import { ArrowLeftRight, Plus, Scale, TrendingDown, TrendingUp } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import StatCard from "../components/common/StatCard";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import TransactionFilters from "../components/transactions/TransactionFilters";
import TransactionList from "../components/transactions/TransactionList";
import TransactionModals from "../components/transactions/TransactionModals";
import { useTransactions } from "../hooks/useTransactions";
import { useTransactionFilters } from "../hooks/useTransactionFilters";
import { useTransactionEditor } from "../hooks/useTransactionEditor";
import { useFinance } from "../context/FinanceContext";
import { summarize } from "../utils/calculations";

export default function Transactions() {
  const { transactions } = useTransactions();
  const { formatMoney } = useFinance();
  const editor = useTransactionEditor();
  const { filters, setFilter, reset, filtered, isDirty } = useTransactionFilters(transactions);

  // Totals follow the filters, so they always match the rows shown.
  const totals = summarize(filtered);

  return (
    <div className="page">
      <PageHeader title="Transactions" subtitle="Every income and expense in one place.">
        <Button icon={Plus} onClick={() => editor.openAdd()}>
          Add transaction
        </Button>
      </PageHeader>

      <div className="grid grid-3">
        <StatCard title="Total income" value={formatMoney(totals.income)} icon={TrendingUp} tone="success" sub={isDirty ? "Matching filters" : "All time"} />
        <StatCard title="Total expenses" value={formatMoney(totals.expense)} icon={TrendingDown} tone="danger" sub={isDirty ? "Matching filters" : "All time"} />
        <StatCard
          title="Balance"
          value={formatMoney(totals.balance)}
          icon={Scale}
          tone={totals.balance >= 0 ? "primary" : "warning"}
          sub={`${filtered.length} ${filtered.length === 1 ? "transaction" : "transactions"}`}
        />
      </div>

      {transactions.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={ArrowLeftRight}
            title="No transactions yet"
            message="Add your salary and your first expense to get started."
            action={
              <Button icon={Plus} onClick={() => editor.openAdd()}>
                Add transaction
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <TransactionFilters filters={filters} setFilter={setFilter} onReset={reset} isDirty={isDirty} />
          <TransactionList
            transactions={filtered}
            onEdit={editor.openEdit}
            onDelete={editor.askDelete}
            emptyTitle="No transactions match"
            emptyMessage="Try a different search or reset the filters."
          />
        </>
      )}

      <TransactionModals editor={editor} />
    </div>
  );
}
