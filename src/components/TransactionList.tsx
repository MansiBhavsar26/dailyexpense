import { Transaction } from '../lib/supabase';
import { supabase } from '../lib/supabase';
import { Trash2, Calendar, Tag } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  onUpdate: () => void;
}

export default function TransactionList({ transactions, onUpdate }: TransactionListProps) {
  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this transaction?')) {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id);

      if (!error) {
        onUpdate();
      }
    }
  };

  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-8 text-center">
        <p className="text-gray-500">
          No transactions yet. Add your first transaction above!
        </p>
      </div>
    );
  }

  // Group transactions by month
  const groupedTransactions = transactions.reduce((acc, transaction) => {
    const date = new Date(transaction.transaction_date);
    const monthKey = date.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });

    if (!acc[monthKey]) {
      acc[monthKey] = [];
    }

    acc[monthKey].push(transaction);
    return acc;
  }, {} as Record<string, Transaction[]>);

  // Sort months (latest first)
  const sortedMonths = Object.entries(groupedTransactions).sort(
    ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
  );

  const renderTransactionSection = (
    title: string,
    items: Transaction[],
    total?: number
  ) => (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="p-6 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
        {total !== undefined && (
          <span className="text-lg font-bold text-green-600">
            ₹{total.toFixed(2)}
          </span>
        )}
      </div>

      <div className="divide-y divide-gray-200">
        {items.map((transaction) => (
          <div key={transaction.id} className="p-4 hover:bg-gray-50 transition">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800">
                  {transaction.description}
                </h3>

                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Tag size={14} />
                    <span>{transaction.category}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    <span>
                      {new Date(transaction.transaction_date).toLocaleDateString(
                        'en-US',
                        {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        }
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-lg font-bold text-gray-800">
                  ₹{Number(transaction.amount).toFixed(2)}
                </span>

                <button
                  onClick={() => handleDelete(transaction.id)}
                  className="text-red-500 hover:text-red-700 transition p-1"
                  title="Delete transaction"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {sortedMonths.map(([month, items]) => {
        const savingsTransactions = items.filter((t) => t.is_saving);
        const regularTransactions = items.filter((t) => !t.is_saving);

        const totalSavings = savingsTransactions.reduce(
          (sum, t) => sum + Number(t.amount),
          0
        );

        return (
          <div key={month} className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">{month}</h2>

            {regularTransactions.length > 0 &&
              renderTransactionSection('Expenses', regularTransactions)}

            {savingsTransactions.length > 0 &&
              renderTransactionSection(
                'Savings',
                savingsTransactions,
                totalSavings
              )}
          </div>
        );
      })}
    </div>
  );
}