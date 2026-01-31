import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { useFarm } from "@/context/FarmContext";
import axios from "axios";
import { useRouter, useParams } from "next/navigation";
import Swal from "sweetalert2";
import { ArrowLeft, Download, Edit, Trash2 } from "lucide-react";
import Link from "next/link";
import DeleteModal from "@/components/DeleteModal/DeleteModal";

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

const ViewTransaction = () => {
  const router = useRouter();
  const params = useParams();
  const transactionId = params?.id;
  const { selectedFarm }: any = useFarm();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  // Fetch transaction data
  useEffect(() => {
    const fetchTransaction = async () => {
      if (!selectedFarm || !transactionId) return;

      try {
        setLoading(true);
        const token = localStorage.getItem("authToken");
        const response = await axios.get(
          `${API_URL}/farms/${selectedFarm.id}/transactions/${transactionId}/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setTransaction(response.data);
      } catch (error) {
        console.error("Error fetching transaction:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to fetch transaction details.",
          confirmButtonColor: "#3085d6",
        }).then(() => {
          router.push("/transactions");
        });
      } finally {
        setLoading(false);
      }
    };

    fetchTransaction();
  }, [selectedFarm, transactionId, API_URL, router]);

  // Delete transaction
  const deleteTransaction = async () => {
    if (!transaction) return;

    try {
      const token = localStorage.getItem("authToken");
      await axios.delete(`${API_URL}/farms/${selectedFarm.id}/transactions/${transaction.id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Transaction deleted successfully.",
        showConfirmButton: true,
        confirmButtonText: "OK"
      }).then(() => {
        router.push("/transactions");
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to delete transaction.",
        confirmButtonText: "OK"
      });
    }
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <Layout title="View Transaction">
        <div className="container mx-auto p-6 max-w-4xl">
          <div className="text-center py-8">Loading transaction details...</div>
        </div>
      </Layout>
    );
  }

  if (!transaction) {
    return (
      <Layout title="View Transaction">
        <div className="container mx-auto p-6 max-w-4xl">
          <div className="text-center py-8 text-gray-500">Transaction not found.</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="View Transaction">
      <div className="container mx-auto p-6 max-w-4xl">
        {/* Header */}
        <div className="grid grid-cols-3 items-center gap-4 mb-6">
          <Link href="/transactions">
            <button className="flex items-center gap-2 text-gray-600 hover:text-gray-800">
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">
            Transaction Details
          </h1>
          <div className="flex justify-end gap-2">
            <Link href={`/transactions/${transaction.id}/edit`}>
              <button className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm">
                <Edit className="w-4 h-4" />
                Edit
              </button>
            </Link>
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {/* Transaction Type Badge */}
          <div className="bg-gray-50 p-4 rounded-lg border">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">Transaction Type:</span>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                transaction.type === 'income' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {transaction.type === 'income' ? '↗ Income' : '↙ Expense'}
              </span>
            </div>
          </div>

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <div className="text-lg text-gray-900">{formatDate(transaction.date)}</div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <div className="text-lg text-gray-900">{transaction.category}</div>
            </div>
          </div>

          {/* Items */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {transaction.type === 'income' ? 'Income Item' : 'Expense Item'}
              </label>
              <div className="text-lg text-gray-900">
                {transaction.type === 'income' ? transaction.income_item : transaction.expense_item}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {transaction.type === 'income' ? 'Buyer' : 'Vendor'}
              </label>
              <div className="text-lg text-gray-900">
                {transaction.type === 'income' ? 
                  (transaction.buyer || '-') : 
                  (transaction.vendor || '-')
                }
              </div>
            </div>
          </div>

          {/* Quantity, Unit and Amount */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
              <div className="text-lg text-gray-900">
                {transaction.quantity || '-'}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Unit</label>
              <div className="text-lg text-gray-900">
                <span className={`inline-flex items-center px-3 py-1 rounded-md text-sm font-medium ${
                  transaction.unit === 'kg' 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-purple-100 text-purple-800'
                }`}>
                  {transaction.unit}
                </span>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
              <div className={`text-2xl font-bold ${
                transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatAmount(transaction.amount)}
              </div>
            </div>
          </div>

          {/* Optional Field and Remark */}
          {(transaction.optional_field || transaction.remark) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {transaction.optional_field && (
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">OF</label>
                  <div className="text-lg text-gray-900">{transaction.optional_field}</div>
                </div>
              )}

              {transaction.remark && (
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Remark</label>
                  <div className="text-lg text-gray-900 whitespace-pre-wrap">{transaction.remark}</div>
                </div>
              )}
            </div>
          )}

          {/* Attachment */}
          {transaction.attachment && (
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Attachment</label>
              <div className="flex items-center gap-3">
                <Download className="w-5 h-5 text-blue-600" />
                <a
                  href={transaction.attachment}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 underline"
                >
                  View Attachment
                </a>
              </div>
            </div>
          )}

          {/* Transaction Info */}
          <div className="bg-gray-50 p-4 rounded-lg border">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Transaction Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Created on:</span>
                <span className="ml-2 text-gray-900">
                  {new Date(transaction.created_at).toLocaleString("en-GB", {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Last updated:</span>
                <span className="ml-2 text-gray-900">
                  {new Date(transaction.updated_at).toLocaleString("en-GB", {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Transaction ID:</span>
                <span className="ml-2 text-gray-900 font-mono">#{transaction.id}</span>
              </div>
              {transaction.quantity && transaction.unit && (
                <div>
                  <span className="text-gray-500">Total Quantity:</span>
                  <span className="ml-2 text-gray-900 font-medium">
                    {transaction.quantity} {transaction.unit}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Summary Card */}
          <div className={`p-6 rounded-lg ${
            transaction.type === 'income' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
          } border`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className={`text-lg font-medium ${
                  transaction.type === 'income' ? 'text-green-800' : 'text-red-800'
                }`}>
                  Transaction Summary
                </h3>
                <p className={`text-sm ${
                  transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {transaction.type === 'income' ? 'Income' : 'Expense'} transaction for {transaction.category}
                </p>
              </div>
              <div className="text-right">
                <div className={`text-3xl font-bold ${
                  transaction.type === 'income' ? 'text-green-700' : 'text-red-700'
                }`}>
                  {formatAmount(transaction.amount)}
                </div>
                {transaction.quantity && transaction.unit && (
                  <div className={`text-sm ${
                    transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.quantity} {transaction.unit}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Delete Modal */}
        {isDeleteModalOpen && (
          <DeleteModal
            isOpen={true}
            onClose={() => setIsDeleteModalOpen(false)}
            onDelete={deleteTransaction}
            message="Do you really want to delete this transaction? This action cannot be undone."
          />
        )}
      </div>
    </Layout>
  );
};

export default ViewTransaction;
