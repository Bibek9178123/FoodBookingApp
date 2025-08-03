import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import './Payments.css';

function Payments() {
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: 'all',
    paymentMethod: 'all',
    search: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [payments, filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [paymentsResponse, statsResponse] = await Promise.all([
        apiService.getAllPayments(),
        apiService.getPaymentStats()
      ]);
      
      setPayments(paymentsResponse.data);
      setStats(statsResponse.data);
      setError(null);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load payment data');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = payments;

    // Filter by status
    if (filters.status !== 'all') {
      filtered = filtered.filter(payment => payment.status === filters.status);
    }

    // Filter by payment method
    if (filters.paymentMethod !== 'all') {
      filtered = filtered.filter(payment => payment.paymentMethod === filters.paymentMethod);
    }

    // Filter by search term
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(payment => 
        payment.transactionId.toLowerCase().includes(searchTerm) ||
        payment.userId?.name?.toLowerCase().includes(searchTerm) ||
        payment.restaurantId?.name?.toLowerCase().includes(searchTerm)
      );
    }

    setFilteredPayments(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const updatePaymentStatus = async (paymentId, newStatus, refundReason = '') => {
    try {
      await apiService.updatePaymentStatus(paymentId, newStatus, refundReason);
      // Refresh data after update
      fetchData();
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Failed to update payment status');
    }
  };

  const handleRefund = async (paymentId) => {
    const reason = prompt('Enter refund reason:');
    if (reason) {
      await updatePaymentStatus(paymentId, 'refunded', reason);
    }
  };

  const getStatusBadge = (status) => {
    return (
      <span className={`status-badge status-${status}`}>
        {status}
      </span>
    );
  };

  const formatAmount = (amount, currency = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="loading">Loading payments...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="payments">
      <h2>Payment Management</h2>
      
      {/* Statistics Cards */}
      {stats && (
        <div className="stats-cards">
          <div className="stat-card revenue">
            <h3>Total Revenue</h3>
            <div className="value">{formatAmount(stats.totalRevenue)}</div>
          </div>
          <div className="stat-card">
            <h3>Total Payments</h3>
            <div className="value">{stats.totalPayments}</div>
          </div>
          <div className="stat-card">
            <h3>Completed</h3>
            <div className="value">{stats.completedPayments}</div>
          </div>
          <div className="stat-card pending">
            <h3>Pending</h3>
            <div className="value">{stats.pendingPayments}</div>
          </div>
          <div className="stat-card failed">
            <h3>Failed</h3>
            <div className="value">{stats.failedPayments}</div>
          </div>
          <div className="stat-card refunded">
            <h3>Refunded</h3>
            <div className="value">{stats.refundedPayments}</div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="filters">
        <div className="filter-group">
          <label>Status:</label>
          <select 
            value={filters.status} 
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        
        <div className="filter-group">
          <label>Payment Method:</label>
          <select 
            value={filters.paymentMethod} 
            onChange={(e) => handleFilterChange('paymentMethod', e.target.value)}
          >
            <option value="all">All Methods</option>
            <option value="credit_card">Credit Card</option>
            <option value="debit_card">Debit Card</option>
            <option value="paypal">PayPal</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="digital_wallet">Digital Wallet</option>
            <option value="cash">Cash</option>
          </select>
        </div>
        
        <div className="filter-group">
          <label>Search:</label>
          <input
            type="text"
            placeholder="Transaction ID, User, or Restaurant"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>
      </div>

      {/* Payments Table */}
      {filteredPayments.length === 0 ? (
        <div className="no-payments">No payments found matching your criteria.</div>
      ) : (
        <table className="payments-table">
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Payment Method</th>
              <th>User</th>
              <th>Restaurant</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.map((payment) => (
              <tr key={payment._id}>
                <td className="transaction-id">{payment.transactionId}</td>
                <td className="payment-amount">
                  {formatAmount(payment.amount, payment.currency)}
                </td>
                <td>{getStatusBadge(payment.status)}</td>
                <td className="payment-method">
                  {payment.paymentMethod.replace('_', ' ')}
                </td>
                <td>{payment.userId?.name || 'N/A'}</td>
                <td>{payment.restaurantId?.name || 'N/A'}</td>
                <td>{formatDate(payment.createdAt)}</td>
                <td>
                  <div className="payment-actions">
                    {payment.status === 'completed' && (
                      <button
                        className="action-btn refund"
                        onClick={() => handleRefund(payment._id)}
                      >
                        Refund
                      </button>
                    )}
                    {payment.status === 'pending' && (
                      <>
                        <button
                          className="action-btn"
                          onClick={() => updatePaymentStatus(payment._id, 'completed')}
                          style={{ backgroundColor: '#28a745', color: 'white' }}
                        >
                          Complete
                        </button>
                        <button
                          className="action-btn cancel"
                          onClick={() => updatePaymentStatus(payment._id, 'failed')}
                        >
                          Fail
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Payments;

