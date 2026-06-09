import React, { useState } from 'react';
import {
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  Send,
  CreditCard,
  Wallet,
  Building2,
  CheckCircle,
  Clock,
  XCircle,
  X,
  Download,
  Search
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';

interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'transfer' | 'funding';
  amount: number;
  sender: string;
  receiver: string;
  status: 'completed' | 'pending' | 'failed';
  date: string;
  description: string;
}

interface Deal {
  id: string;
  entrepreneurName: string;
  startupName: string;
  amount: number;
  equity: string;
  status: 'pending' | 'funded' | 'declined';
  date: string;
}

const initialTransactions: Transaction[] = [
  {
    id: 'txn-1',
    type: 'funding',
    amount: 50000,
    sender: 'John Doe',
    receiver: 'Jane Smith',
    status: 'completed',
    date: '2024-02-15',
    description: 'Series A Investment - TechStartup'
  },
  {
    id: 'txn-2',
    type: 'deposit',
    amount: 10000,
    sender: 'Bank Account',
    receiver: 'You',
    status: 'completed',
    date: '2024-02-14',
    description: 'Wallet top-up'
  },
  {
    id: 'txn-3',
    type: 'transfer',
    amount: 2500,
    sender: 'You',
    receiver: 'Sarah Johnson',
    status: 'pending',
    date: '2024-02-13',
    description: 'Consulting fee'
  },
  {
    id: 'txn-4',
    type: 'withdraw',
    amount: 5000,
    sender: 'You',
    receiver: 'Bank Account',
    status: 'completed',
    date: '2024-02-12',
    description: 'Withdrawal to bank'
  },
  {
    id: 'txn-5',
    type: 'funding',
    amount: 25000,
    sender: 'Mike Chen',
    receiver: 'David Park',
    status: 'completed',
    date: '2024-02-10',
    description: 'Seed Round - AIStartup'
  }
];

const initialDeals: Deal[] = [
  {
    id: 'deal-1',
    entrepreneurName: 'Jane Smith',
    startupName: 'TechStartup AI',
    amount: 50000,
    equity: '15%',
    status: 'pending',
    date: '2024-02-15'
  },
  {
    id: 'deal-2',
    entrepreneurName: 'David Park',
    startupName: 'AIStartup',
    amount: 25000,
    equity: '10%',
    status: 'funded',
    date: '2024-02-10'
  }
];

interface ActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'deposit' | 'withdraw' | 'transfer' | 'fund';
  onConfirm: (amount: number, recipient?: string) => void;
}

const ActionModal: React.FC<ActionModalProps> = ({ isOpen, onClose, type, onConfirm }) => {
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');

  const titles = {
    deposit: 'Deposit Funds',
    withdraw: 'Withdraw Funds',
    transfer: 'Transfer Money',
    fund: 'Fund Deal'
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (numAmount > 0) {
      onConfirm(numAmount, recipient);
      setAmount('');
      setRecipient('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 overflow-y-auto">
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md my-8">
          <div className="bg-white border-b px-6 py-4 flex justify-between items-center rounded-t-lg">
            <h2 className="text-xl font-semibold text-gray-900">{titles[type]}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>

          <CardBody>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (USD) *
                </label>
                <div className="relative">
                  <DollarSign size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    step="0.01"
                    min="0.01"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              {(type === 'transfer' || type === 'fund') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {type === 'fund' ? 'Entrepreneur Name' : 'Recipient'} *
                  </label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="Enter name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>
              )}

              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CreditCard size={16} />
                  <span>Payment Method: •••• 4242</span>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button type="button" variant="outline" onClick={onClose} fullWidth>
                  Cancel
                </Button>
                <Button type="submit" fullWidth>
                  Confirm
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export const PaymentsPage: React.FC = () => {
  const { user } = useAuth();
  const [balance, setBalance] = useState(75000);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [deals, setDeals] = useState<Deal[]>(initialDeals);
  const [modalType, setModalType] = useState<'deposit' | 'withdraw' | 'transfer' | 'fund' | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleAction = (type: 'deposit' | 'withdraw' | 'transfer' | 'fund', amount: number, recipient?: string) => {
    const newTransaction: Transaction = {
      id: `txn-${Date.now()}`,
      type: type === 'fund' ? 'funding' : type,
      amount: amount,
      sender: type === 'deposit' ? 'Bank Account' : user?.name || 'You',
      receiver: type === 'withdraw' ? 'Bank Account' : recipient || 'Unknown',
      status: 'completed',
      date: new Date().toISOString().split('T')[0],
      description: type === 'fund' ? `Investment in ${recipient}` : 
                   type === 'deposit' ? 'Wallet top-up' :
                   type === 'withdraw' ? 'Withdrawal to bank' :
                   `Transfer to ${recipient}`
    };

    setTransactions([newTransaction, ...transactions]);

    if (type === 'deposit') {
      setBalance(balance + amount);
    } else if (type === 'withdraw' || type === 'transfer') {
      setBalance(balance - amount);
    } else if (type === 'fund') {
      setBalance(balance - amount);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <Badge variant="success">Completed</Badge>;
      case 'pending': return <Badge variant="warning">Pending</Badge>;
      case 'failed': return <Badge variant="danger">Failed</Badge>;
      case 'funded': return <Badge variant="success">Funded</Badge>;
      case 'declined': return <Badge variant="danger">Declined</Badge>;
      default: return null;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'deposit': return <ArrowDownLeft size={16} className="text-green-600" />;
      case 'withdraw': return <ArrowUpRight size={16} className="text-red-600" />;
      case 'transfer': return <Send size={16} className="text-blue-600" />;
      case 'funding': return <Building2 size={16} className="text-purple-600" />;
      default: return <DollarSign size={16} />;
    }
  };

  const filteredTransactions = transactions.filter(txn => {
    const matchesType = filterType === 'all' || txn.type === filterType;
    const matchesSearch = txn.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         txn.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         txn.receiver.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const totalIn = transactions
    .filter(t => t.type === 'deposit' || (t.type === 'funding' && t.receiver === user?.name))
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOut = transactions
    .filter(t => t.type === 'withdraw' || t.type === 'transfer' || (t.type === 'funding' && t.sender === user?.name))
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments & Wallet</h1>
          <p className="text-gray-600">Manage your funds, transactions, and investments</p>
        </div>
      </div>

      {/* Wallet Balance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-primary-500 to-primary-700 text-white border-0">
          <CardBody>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-white/20 rounded-full">
                <Wallet size={24} />
              </div>
              <Badge variant="success" className="bg-white/20 text-white border-0">
                Active
              </Badge>
            </div>
            <p className="text-sm opacity-90">Available Balance</p>
            <h2 className="text-3xl font-bold mt-1">${balance.toLocaleString()}</h2>
            <p className="text-xs opacity-75 mt-2">USD</p>
          </CardBody>
        </Card>

        <Card className="bg-green-50 border border-green-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full mr-4">
                <ArrowDownLeft size={20} className="text-green-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-green-700">Total Received</p>
                <h3 className="text-2xl font-semibold text-green-900">
                  ${totalIn.toLocaleString()}
                </h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-red-50 border border-red-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-full mr-4">
                <ArrowUpRight size={20} className="text-red-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-red-700">Total Sent</p>
                <h3 className="text-2xl font-semibold text-red-900">
                  ${totalOut.toLocaleString()}
                </h3>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-medium text-gray-900">Quick Actions</h2>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button
              variant="outline"
              leftIcon={<ArrowDownLeft size={18} />}
              onClick={() => setModalType('deposit')}
              fullWidth
            >
              Deposit
            </Button>
            <Button
              variant="outline"
              leftIcon={<ArrowUpRight size={18} />}
              onClick={() => setModalType('withdraw')}
              fullWidth
            >
              Withdraw
            </Button>
            <Button
              variant="outline"
              leftIcon={<Send size={18} />}
              onClick={() => setModalType('transfer')}
              fullWidth
            >
              Transfer
            </Button>
            {user?.role === 'investor' && (
              <Button
                leftIcon={<Building2 size={18} />}
                onClick={() => setModalType('fund')}
                fullWidth
              >
                Fund Deal
              </Button>
            )}
          </div>
        </CardBody>
      </Card>

      {/* Active Deals (Investor View) */}
      {user?.role === 'investor' && deals.length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-medium text-gray-900">Active Deals</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-3">
              {deals.map(deal => (
                <div key={deal.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary-100 rounded-full">
                      <Building2 size={20} className="text-primary-700" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{deal.startupName}</h3>
                      <p className="text-sm text-gray-500">
                        {deal.entrepreneurName} • {deal.equity} equity
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">
                      ${deal.amount.toLocaleString()}
                    </p>
                    {getStatusBadge(deal.status)}
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Transaction History */}
      <Card>
        <CardHeader className="flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Transaction History</h2>
          <Button variant="outline" size="sm" leftIcon={<Download size={16} />}>
            Export
          </Button>
        </CardHeader>
        <CardBody>
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-3 mb-4">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="deposit">Deposit</option>
              <option value="withdraw">Withdraw</option>
              <option value="transfer">Transfer</option>
              <option value="funding">Funding</option>
            </select>
          </div>

          {/* Table */}
          {filteredTransactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Type</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Description</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">From</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">To</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Amount</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map(txn => (
                    <tr key={txn.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {getTypeIcon(txn.type)}
                          <span className="text-sm capitalize">{txn.type}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">{txn.description}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{txn.sender}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{txn.receiver}</td>
                      <td className="py-3 px-4 text-right text-sm font-semibold text-gray-900">
                        ${txn.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {getStatusBadge(txn.status)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500">{txn.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <DollarSign size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">No transactions found</p>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Action Modal */}
      {modalType && (
        <ActionModal
          isOpen={true}
          onClose={() => setModalType(null)}
          type={modalType}
          onConfirm={handleAction}
        />
      )}
    </div>
  );
};