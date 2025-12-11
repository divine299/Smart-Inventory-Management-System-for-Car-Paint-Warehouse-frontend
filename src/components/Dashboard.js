import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PaintList from './PaintList';
import AddPaintForm from './AddPaintForm';
import TransactionForm from './TransactionForm';
import StockCharts from './StockCharts';
import './Dashboard.css';

const API_BASE = process.env.REACT_APP_API_BASE;

function Dashboard() {
  const [paints, setPaints] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    fetchPaints();
    fetchTransactions();
  }, []);

  const fetchPaints = async () => {
    try {
      const response = await axios.get(`${API_BASE}/paints`);
      setPaints(response.data);
    } catch (error) {
      console.error('Error fetching paints:', error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await axios.get(`${API_BASE}/transactions`);
      setTransactions(response.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const totalStockValue = paints.reduce((sum, paint) => sum + (paint.quantity * paint.unit_price), 0);
  const totalItems = paints.reduce((sum, paint) => sum + paint.quantity, 0);

  return (
    <div className="dashboard">
      <nav className="tabs">
        <button
          className={activeTab === 'dashboard' ? 'active' : ''}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={activeTab === 'paints' ? 'active' : ''}
          onClick={() => setActiveTab('paints')}
        >
          Manage Paints
        </button>
        <button
          className={activeTab === 'transactions' ? 'active' : ''}
          onClick={() => setActiveTab('transactions')}
        >
          Transactions
        </button>
      </nav>

      <div className="tab-content">
        {activeTab === 'dashboard' && (
          <div>
            <div className="stats">
              <div className="stat-card">
                <h3>Total Paints</h3>
                <p>{paints.length}</p>
              </div>
              <div className="stat-card">
                <h3>Total Items</h3>
                <p>{totalItems}</p>
              </div>
              <div className="stat-card">
                <h3>Stock Value</h3>
                <p>₦{totalStockValue.toLocaleString('en-NG')}</p>
              </div>
            </div>
            <StockCharts paints={paints} transactions={transactions} />
          </div>
        )}

        {activeTab === 'paints' && (
          <div>
            <AddPaintForm onPaintAdded={fetchPaints} />
            <PaintList paints={paints} onUpdate={fetchPaints} />
          </div>
        )}

        {activeTab === 'transactions' && (
          <div>
            <TransactionForm paints={paints} onTransactionAdded={() => { fetchTransactions(); fetchPaints(); }} />
            <div className="transactions-list">
              <h3>Recent Transactions</h3>
              {transactions.map(transaction => (
                <div key={transaction.id} className="transaction-item">
                  <span>Paint ID: {transaction.paint_id}</span>
                  <span className={transaction.change < 0 ? 'withdrawal' : 'restock'}>
                    {transaction.change > 0 ? '+' : ''}{transaction.change}
                  </span>
                  <span>{transaction.note}</span>
                  <span>{new Date(transaction.timestamp).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


export default Dashboard;
