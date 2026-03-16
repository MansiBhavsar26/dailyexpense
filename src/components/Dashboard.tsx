import { useState, useEffect } from 'react';
import { supabase, Budget, Transaction } from '../lib/supabase';
import { User } from '@supabase/supabase-js';
import BudgetModal from './BudgetModal';
import TransactionForm from './TransactionForm';
import TransactionList from './TransactionList';
import Summary from './Summary';
import { LogOut, PlusCircle, DollarSign, PiggyBank } from 'lucide-react';

interface DashboardProps {
  user: User;
}

export default function Dashboard({ user }: DashboardProps) {
  const [currentBudget, setCurrentBudget] = useState<Budget | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const currentMonth = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    await Promise.all([loadCurrentBudget(), loadTransactions()]);
    setLoading(false);
  };

  const loadCurrentBudget = async () => {
    const { data, error } = await supabase
      .from('budgets')
      .select('*')
      .eq('month', currentMonth)
      .maybeSingle();

    if (!error && data) {
      setCurrentBudget(data);
    } else {
      setCurrentBudget(null);
    }
  };

  const loadTransactions = async () => {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('transaction_date', { ascending: false });

    if (!error && data) {
      setTransactions(data);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  /* -------------------------
     CALCULATIONS
  --------------------------*/

  const totalSpent = transactions
    .filter(t => {
      const transactionMonth = t.transaction_date.slice(0, 7);
      return transactionMonth === currentMonth && !t.is_saving;
    })
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalSavings = transactions
    .filter(t => {
      const transactionMonth = t.transaction_date.slice(0, 7);
      return transactionMonth === currentMonth && t.is_saving;
    })
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const remaining = currentBudget
    ? Number(currentBudget.amount) - totalSpent
    : 0;

  /* -------------------------
     LOADING SCREEN
  --------------------------*/

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  /* -------------------------
     DASHBOARD UI
  --------------------------*/

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* HEADER */}

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Expense Tracker
            </h1>
            <p className="text-gray-600 mt-1">{user.email}</p>
          </div>

          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 transition"
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </div>

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

          {/* Monthly Budget */}

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-medium">Monthly Budget</h3>
              <DollarSign className="text-blue-500" size={24} />
            </div>

            <p className="text-3xl font-bold text-gray-800">
              ₹{currentBudget ? Number(currentBudget.amount).toFixed(2) : '0.00'}
            </p>

            <button
              onClick={() => setShowBudgetModal(true)}
              className="mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              {currentBudget ? 'Update Budget' : 'Set Budget'}
            </button>
          </div>

          {/* Total Spent */}

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-medium">Total Spent</h3>
              <DollarSign className="text-orange-500" size={24} />
            </div>

            <p className="text-3xl font-bold text-gray-800">
              ₹{totalSpent.toFixed(2)}
            </p>

            <p className="mt-2 text-sm text-gray-500">This month</p>
          </div>

          {/* Remaining */}

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-medium">Remaining</h3>
              <DollarSign
                className={remaining >= 0 ? 'text-green-500' : 'text-red-500'}
                size={24}
              />
            </div>

            <p
              className={`text-3xl font-bold ${
                remaining >= 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              ₹{remaining.toFixed(2)}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              {remaining >= 0 ? 'Under budget' : 'Over budget'}
            </p>
          </div>

          {/* Total Savings */}

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-medium">Total Savings</h3>
              <PiggyBank className="text-green-500" size={24} />
            </div>

            <p className="text-3xl font-bold text-green-600">
              ₹{totalSavings.toFixed(2)}
            </p>

            <p className="mt-2 text-sm text-gray-500">This month</p>
          </div>
        </div>

        {/* ADD TRANSACTION BUTTON */}

        <div className="mb-6">
          <button
            onClick={() => setShowTransactionForm(!showTransactionForm)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition shadow-md"
          >
            <PlusCircle size={20} />
            Add Transaction
          </button>
        </div>

        {/* TRANSACTION FORM */}

        {showTransactionForm && (
          <div className="mb-6">
            <TransactionForm
              budgetId={currentBudget?.id}
              onSuccess={() => {
                loadData();
                setShowTransactionForm(false);
              }}
              onCancel={() => setShowTransactionForm(false)}
            />
          </div>
        )}

        {/* TRANSACTIONS + SUMMARY */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <div className="lg:col-span-2">
            <TransactionList
              transactions={transactions}
              onUpdate={loadData}
            />
          </div>

          <div>
            <Summary
              transactions={transactions}
              budget={currentBudget}
            />
          </div>

        </div>
      </div>

      {/* BUDGET MODAL */}

      {showBudgetModal && (
        <BudgetModal
          currentBudget={currentBudget}
          currentMonth={currentMonth}
          onClose={() => setShowBudgetModal(false)}
          onSuccess={() => {
            loadCurrentBudget();
            setShowBudgetModal(false);
          }}
        />
      )}
    </div>
  );
}