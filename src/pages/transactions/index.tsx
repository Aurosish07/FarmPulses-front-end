import React, { useState, useEffect, useCallback } from "react";
import Layout from "@/components/Layout";
import { useFarm } from "@/context/FarmContext";
import axios from "axios";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye, Trash2, Pencil, Download, TrendingUp, TrendingDown,
  ChevronUp, ChevronDown, DollarSign
} from "lucide-react";
import Pagination from "@/components/Pagination";
import DownloadExcel from "@/components/DownloadExcel";
import { IoAddCircleOutline } from "react-icons/io5";
import Swal from "sweetalert2";
import DeleteModal from "@/components/DeleteModal/DeleteModal";
import Table, { TableColumn } from "@/components/Table";

interface Transaction {
  id: number;
  date: string;
  buyer: string;
  vendor: string;
  category: string;
  income_item: string;
  expense_item: string;
  quantity: number;
  unit: string;
  amount: number;
  optional_field: string;
  remark: string;
  attachment: string;
  type: 'income' | 'expense';
  created_at: string;
  updated_at: string;
}

interface TransactionStats {
  total_income: number;
  total_expense: number;
  total_transactions: number;
  income_transactions: number;
  expense_transactions: number;
}

type SortField = 'date' | 'category' | 'amount' | 'quantity' | 'buyer_vendor' | 'item';
type SortDirection = 'asc' | 'desc';

const Transactions = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { selectedFarm }: any = useFarm();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<TransactionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('income');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10;

  const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

  // Sorting states
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Date range helpers
  const today = new Date().toLocaleDateString('en-CA');
  const getDateNineDaysAgo = () => {
    const today = new Date();
    const nineDaysAgo = new Date(today);
    nineDaysAgo.setDate(today.getDate() - 9);
    return nineDaysAgo.toISOString().split('T')[0];
  };

  // Filter states
  const [startDate, setStartDate] = useState(getDateNineDaysAgo());
  const [endDate, setEndDate] = useState(today);

  // Delete modal states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [transactionIdToDelete, setTransactionIdToDelete] = useState<number | null>(null);

  // Set active tab based on URL query parameter
  useEffect(() => {
    const typeParam = searchParams?.get('type');
    if (typeParam === 'income') {
      setActiveTab('income');
    } else if (typeParam === 'expense') {
      setActiveTab('expense');
    }
  }, [searchParams]);

  // Fetch transactions with pagination
  const fetchTransactions = useCallback(async (page: number = 1) => {
    if (!selectedFarm) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      const params = new URLSearchParams();
      
      params.append('type', activeTab);
      params.append('page', page.toString());
      params.append('page_size', pageSize.toString());
      
      if (startDate) params.append('start_date', startDate);
      if (endDate) params.append('end_date', endDate);
      
      // Add ordering
      const ordering = sortDirection === 'desc' ? `-${sortField}` : sortField;
      params.append('ordering', ordering);

      const response = await axios.get(`${API_URL}/farms/${selectedFarm.id}/transactions/?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Handle paginated response
      if (response.data.results) {
        setTransactions(response.data.results);
        setTotalCount(response.data.count);
        setTotalPages(Math.ceil(response.data.count / pageSize));
      } else {
        // Fallback for non-paginated response
        setTransactions(response.data);
        setTotalCount(response.data.length);
        setTotalPages(1);
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
      setTransactions([]);
      setTotalCount(0);
      setTotalPages(0);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to fetch transactions.",
        confirmButtonText: "OK"
      });
    } finally {
      setLoading(false);
    }
  }, [selectedFarm, activeTab, startDate, endDate, sortField, sortDirection, pageSize]);

  // Fetch transaction statistics
  const fetchStats = async () => {
    if (!selectedFarm) return;

    try {
      const token = localStorage.getItem("authToken");
      const params = new URLSearchParams();
      
      if (startDate) params.append('start_date', startDate);
      if (endDate) params.append('end_date', endDate);

      const response = await axios.get(`${API_URL}/farms/${selectedFarm.id}/transactions/stats/?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setStats(response.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, startDate, endDate, sortField, sortDirection]);

  // Fetch data when page or filters change
  useEffect(() => {
    if (selectedFarm) {
      fetchTransactions(currentPage);
      if (currentPage === 1) { // Only fetch stats on first page or filter change
        fetchStats();
      }
    }
  }, [fetchTransactions, currentPage]);

  // Set filtered transactions (no client-side filtering since it's done on server)
  useEffect(() => {
    setFilteredTransactions(transactions);
  }, [transactions]);

  // Handle sort
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Get sort icon - always show arrows like in Tasks component
  const getSortIcon = (field: SortField) => {
    if (sortField === field) {
      return sortDirection === 'asc' ? 
        <ChevronUp className="w-4 h-4 inline ml-1 text-green-600" /> : 
        <ChevronDown className="w-4 h-4 inline ml-1 text-green-600" />;
    }
    return <ChevronUp className="w-4 h-4 inline ml-1 text-gray-300" />;
  };

  // Pagination handler
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Delete transaction
  const deleteTransaction = async () => {
    if (transactionIdToDelete === null) return;

    try {
      const token = localStorage.getItem("authToken");
      await axios.delete(`${API_URL}/farms/${selectedFarm.id}/transactions/${transactionIdToDelete}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Transaction deleted successfully.",
        showConfirmButton: true,
        confirmButtonText: "OK"
      });

      setTransactionIdToDelete(null);
      setIsDeleteModalOpen(false);
      
      // Refresh current page after deletion
      fetchTransactions(currentPage);
      fetchStats();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to delete transaction.",
        confirmButtonText: "OK"
      });
    }
  };

  const getRowClass = (index: number) =>
    index % 2 === 1 ? "bg-green-50 hover:bg-green-100" : "bg-white hover:bg-gray-50";

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  // Define table columns
  const columns: TableColumn<Transaction>[] = [
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (transaction) => new Date(transaction.date).toLocaleDateString("en-GB"),
      className: 'w-40'
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      render: (transaction) => transaction.category,
      className: 'max-w-[150px] truncate'
    },
    {
      key: 'item',
      header: activeTab === 'income' ? 'Income Item' : 'Expense Item',
      sortable: true,
      render: (transaction) => activeTab === 'income' ? transaction.income_item : transaction.expense_item,
      className: 'max-w-[150px] truncate'
    },
    {
      key: 'buyer_vendor',
      header: activeTab === 'income' ? 'Buyer' : 'Vendor',
      sortable: true,
      render: (transaction) => activeTab === 'income' ? transaction.buyer : transaction.vendor,
      className: 'max-w-[150px] truncate'
    },
    {
      key: 'quantity',
      header: 'Quantity',
      sortable: true,
      render: (transaction) =>
        transaction.quantity && transaction.unit ? `${transaction.quantity} ${transaction.unit}` : '-',
      className: 'whitespace-nowrap'
    },
    {
      key: 'amount',
      header: 'Amount',
      sortable: true,
      render: (transaction) => <span className="font-medium">{formatAmount(transaction.amount)}</span>,
      className: 'whitespace-nowrap'
    },
    {
      key: 'attachment',
      header: 'Attachment',
      render: (transaction) =>
        transaction.attachment ? (
          <a
            href={transaction.attachment}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800"
            title="View Attachment"
          >
            <Download className="w-4 h-4" />
          </a>
        ) : '-',
      className: 'whitespace-nowrap'
    }
  ];

  return (
    <Layout title="Transactions">
      <div className="p-2 sm:p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2 sm:gap-3 capitalize">
            {activeTab} Report
          </h1>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <DownloadExcel
              entity="transactions"
              filename="transactions_export"
              entityName="Transactions"
              additionalParams={{ type: activeTab }}
              showDateRange={true}
            />
          </div>
        </div>

        {/* Tab Navigation */}
        
        {/* <div className="flex space-x-1 mb-6">
          <button
            onClick={() => setActiveTab('income')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'income'
                ? 'bg-green-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            Income
            {stats && (
              <span className={`px-2 py-1 rounded-full text-xs ${
                activeTab === 'income' ? 'bg-green-500' : 'bg-gray-300'
              }`}>
                {stats.income_transactions}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('expense')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'expense'
                ? 'bg-red-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <TrendingDown className="w-5 h-5" />
            Expenses
            {stats && (
              <span className={`px-2 py-1 rounded-full text-xs ${
                activeTab === 'expense' ? 'bg-red-500' : 'bg-gray-300'
              }`}>
                {stats.expense_transactions}
              </span>
            )}
          </button>
        </div> */}

        {/* Filters section */}
        <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-2 sm:gap-4 mb-4">
          {/* Date Range - Always Visible */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
            <label className="text-sm text-gray-700 font-medium whitespace-nowrap">
              Start Date:
            </label>
            <input
              type="date"
              value={startDate}
              max={endDate || today}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full sm:w-auto border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
            <label className="text-sm text-gray-700 font-medium whitespace-nowrap">
              End Date:
            </label>
            <input
              type="date"
              value={endDate}
              max={today}
              onChange={(e) => {
                const selected = e.target.value;
                if (startDate && selected < startDate) {
                  Swal.fire({
                    icon: 'warning',
                    title: 'Invalid Date Range',
                    text: 'End Date should not be before Start Date.',
                    confirmButtonColor: '#3085d6',
                  });
                } else {
                  setEndDate(selected);
                }
              }}
              className="w-full sm:w-auto border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

        </div>

        {/* Pagination */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          itemName={`${activeTab} transactions`}
        />

        {/* Transaction Table */}
        <Table
          columns={columns}
          data={filteredTransactions}
          loading={loading}
          emptyMessage={`No ${activeTab} transactions found matching the current filters.`}
          headerTheme={activeTab === 'income' ? 'green' : 'green'}
          sortField={sortField}
          sortDirection={sortDirection}
          renderActions={(transaction) => (
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => router.push(`/transactions/${transaction.id}`)}
                className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition"
                title="View"
              >
                <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => router.push(`/transactions/${transaction.id}/edit`)}
                className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded transition"
                title="Edit"
              >
                <Pencil className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => {
                  setTransactionIdToDelete(transaction.id);
                  setIsDeleteModalOpen(true);
                }}
                className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition"
                title="Delete"
              >
                <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          )}
        />

        {/* Delete Modal */}
        {isDeleteModalOpen && transactionIdToDelete !== null && (
          <DeleteModal
            isOpen={true}
            onClose={() => setIsDeleteModalOpen(false)}
            onDelete={deleteTransaction}
            message="Do you really want to delete this transaction?"
          />
        )}
      </div>
    </Layout>
  );
};

export default Transactions;
