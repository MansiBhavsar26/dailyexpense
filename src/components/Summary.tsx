import { Transaction, Budget } from '../lib/supabase';
import { PieChart } from 'lucide-react';

interface SummaryProps {
  transactions: Transaction[];
  budget: Budget | null;
}

export default function Summary({ transactions, budget }: SummaryProps) {
  const currentMonth = new Date().toISOString().slice(0, 7);

  const monthlyTransactions = transactions.filter(t => {
  const transactionMonth = t.transaction_date.slice(0, 7);
  return transactionMonth === currentMonth && !t.is_saving;
});

  const categoryTotals = monthlyTransactions.reduce((acc, t) => {
    const category = t.category || 'General';
    acc[category] = (acc[category] || 0) + Number(t.amount);
    return acc;
  }, {} as Record<string, number>);

  const sortedCategories = Object.entries(categoryTotals)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);
 
  const totalSpent = monthlyTransactions.reduce((sum, t) => sum + Number(t.amount), 0);

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex items-center gap-2 mb-6">
        <PieChart className="text-blue-600" size={24} />
        <h2 className="text-xl font-bold text-gray-800">Monthly Summary</h2>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Top Categories</h3>
          {sortedCategories.length > 0 ? (
            <div className="space-y-3">
              {sortedCategories.map(([category, amount]) => {
                const percentage = budget ? (amount / Number(budget.amount)) * 100 : 0;
                return (
                  <div key={category}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-gray-700">{category}</span>
                      <span className="text-sm font-semibold text-gray-800">
                        ₹{amount.toFixed(2)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No expenses this month</p>
          )}
        </div>

        <div className="border-t border-gray-200 pt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">This Month</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total Transactions</span>
              <span className="text-sm font-semibold text-gray-800">
                {monthlyTransactions.length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Average per Transaction</span>
              <span className="text-sm font-semibold text-gray-800">
                ₹{monthlyTransactions.length > 0
                  ? (totalSpent / monthlyTransactions.length).toFixed(2)
                  : '0.00'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Categories Used</span>
              <span className="text-sm font-semibold text-gray-800">
                {Object.keys(categoryTotals).length}
              </span>
            </div>
          </div>
        </div>

        {budget && (
          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Budget Usage</h3>
            <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
              <div
                className={`h-3 rounded-full transition-all ${
                  (totalSpent / Number(budget.amount)) * 100 > 100
                    ? 'bg-red-600'
                    : (totalSpent / Number(budget.amount)) * 100 > 80
                    ? 'bg-orange-500'
                    : 'bg-green-600'
                }`}
                style={{
                  width: `${Math.min((totalSpent / Number(budget.amount)) * 100, 100)}%`
                }}
              />
            </div>
            <p className="text-sm text-gray-600 text-center">
              {((totalSpent / Number(budget.amount)) * 100).toFixed(1)}% of budget used
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
