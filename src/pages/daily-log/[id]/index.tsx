import React, { useEffect, useState } from "react";
import axios from "axios";
import Layout from "@/components/Layout";
import { useRouter } from "next/router";
import { useFarm } from "@/context/FarmContext";
import { ArrowLeft, Calendar, FileText, Paperclip, Edit } from "lucide-react";

interface DailyLog {
  id: number;
  date: string;
  remark: string;
  optional_field: string;
  attachments: any[];
  farm: number;
  created_at: string;
  updated_at: string;
}

const DailyLogDetailPage = () => {
  const [dailyLog, setDailyLog] = useState<DailyLog | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { id } = router.query;
  const { selectedFarm } = useFarm();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  useEffect(() => {
    const fetchLog = async () => {
      const token = localStorage.getItem("authToken");
      if (!token || !selectedFarm || !id) return;

      try {
        setLoading(true);
        const response = await axios.get(
          `${API_URL}/farms/${selectedFarm.id}/dailylogs/${id}/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setDailyLog(response.data);
      } catch (err: any) {
        const errorMsg = err.response?.data?.error || "Failed to fetch log.";
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    fetchLog();
  }, [id, selectedFarm, API_URL]);

  if (loading) {
    return (
      <Layout title="Daily Log Details">
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-200 border-t-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading daily log...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!dailyLog) {
    return (
      <Layout title="Daily Log Details">
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
          <div className="text-center">
            <p className="text-gray-600">Log not found</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="View Daily Log">
      <div className="p-4 sm:p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center text-gray-600 hover:text-green-600 transition mb-4 sm:mb-0"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
          <button
            onClick={() => router.push(`/daily-log/${dailyLog.id}/edit`)}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Daily Log
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-8 sm:px-8">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center">
                <FileText className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">
                  Daily Log
                </h1>
                <p className="text-green-100 mt-1 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {new Date(dailyLog.date).toLocaleDateString("en-GB", { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-6 sm:p-8">
            {/* Log Details Card */}
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Log Details</h2>
              <div className="space-y-4">
                {dailyLog.optional_field && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Optional Field</label>
                    <p className="text-base text-gray-900 mt-1 font-medium">{dailyLog.optional_field}</p>
                  </div>
                )}
                {dailyLog.remark && (
                  <div className={dailyLog.optional_field ? 'pt-4 border-t border-gray-100' : ''}>
                    <label className="text-sm font-medium text-gray-500">Remark</label>
                    <p className="text-base text-gray-900 mt-1 whitespace-pre-wrap">{dailyLog.remark}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Attachments Section */}
            {dailyLog.attachments && dailyLog.attachments.length > 0 && (
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Paperclip className="w-5 h-5 text-green-600" />
                  Attachments ({dailyLog.attachments.length})
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {dailyLog.attachments.map((attachment: any, index: number) => (
                    <a
                      key={index}
                      href={attachment.file}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative block rounded-lg overflow-hidden border-2 border-gray-200 hover:border-green-500 transition-all shadow-sm hover:shadow-md"
                    >
                      <div className="aspect-square bg-gray-100 flex items-center justify-center">
                        {attachment.file.endsWith(".pdf") ? (
                          <div className="flex flex-col items-center justify-center p-4">
                            <FileText className="w-12 h-12 text-red-500 mb-2" />
                            <span className="text-xs text-gray-600 text-center">PDF</span>
                          </div>
                        ) : (
                          <img
                            src={attachment.file}
                            alt={`Attachment ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                        <span className="text-white opacity-0 group-hover:opacity-100 text-sm font-semibold">
                          View
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DailyLogDetailPage;
