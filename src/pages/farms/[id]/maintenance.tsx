import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Layout from '@/components/Layout';
import Swal from 'sweetalert2';
import {
  ArrowLeft, Plus, Calendar, CheckCircle, Clock, AlertCircle,
  Wrench
} from 'lucide-react';
import Image from "next/image";

interface MaintenanceRecord {
  id: number;
  maintenance_type: string;
  maintenance_type_display: string;
  maintenance_date: string;
  next_maintenance_date: string | null;
  description: string;
  cost: number | null;
  vendor: string;
  vendor_contact: string;
  is_completed: boolean;
  created_at: string;
}

interface MaintenanceSummary {
  last_maintenance: MaintenanceRecord | null;
  upcoming_maintenance: MaintenanceRecord | null;
  overdue_maintenance: MaintenanceRecord | null;
}

const FarmMaintenance = () => {
  const router = useRouter();
  const { id } = router.query;
  const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

  const [farmName, setFarmName] = useState('');
  // ...existing code...
  const [summary, setSummary] = useState<{ [key: string]: MaintenanceSummary }>({});
  const [allRecords, setAllRecords] = useState<MaintenanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('summary'); // 'summary' or 'history'

  const maintenanceTypes = [
    { value: 'borewell', label: 'Borewell', icon: (props: any) => <Image src="/images/WATER TANK D1.svg" alt="Borewell" width={28} height={28} {...props} /> },
    { value: 'cctv', label: 'CCTV', icon: (props: any) => <Image src="/images/CCTV D1.svg" alt="CCTV" width={28} height={28} {...props} /> },
    { value: 'electricity', label: 'Electricity', icon: (props: any) => <Image src="/images/ELECTRICITY D1.svg" alt="Electricity" width={28} height={28} {...props} /> },
    { value: 'water_tank', label: 'Water Tank', icon: (props: any) => <Image src="/images/WATER TANK D1.svg" alt="Water Tank" width={28} height={28} {...props} /> },
  ].sort((a, b) => a.label.localeCompare(b.label)); // Alphabetical order

  // Calculate initial next due date for default type (borewell)
  const getInitialNextDueDate = () => {
    const today = new Date();
    today.setMonth(today.getMonth() + 6); // Borewell default: +6 months
    return today.toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    maintenance_type: '',
    maintenance_date: '',
    next_maintenance_date: '',
    description: '',
    cost: '',
    vendor: '',
    vendor_contact: '',
    is_completed: true,
  });

  useEffect(() => {
    if (id) {
      fetchFarmDetails();
      fetchMaintenanceSummary();
      fetchAllMaintenanceRecords();
    }
  }, [id]);

  // Open modal for a specific type, prefill with last values for that type
  const openAddModalForType = (type: string) => {
    setSelectedType(type);
    const last = summary[type]?.last_maintenance;
    // If last maintenance exists and has next_maintenance_date, use that as default maintenance_date
    const defaultDate = last?.next_maintenance_date || new Date().toISOString().split('T')[0];
    setFormData({
      maintenance_type: type,
      maintenance_date: defaultDate,
      next_maintenance_date: calculateNextDueDate(type, defaultDate),
      description: '',
      cost: '',
      vendor: last?.vendor || '',
      vendor_contact: last?.vendor_contact || '',
      is_completed: true,
    });
    setShowAddForm(true);
  };

  // Calculate next due date based on maintenance type
  const calculateNextDueDate = (type: string, maintenanceDate: string): string => {
    const date = new Date(maintenanceDate);

    if (type === 'electricity') {
      // Electricity: +30 days
      date.setDate(date.getDate() + 30);
    } else {
      // Borewell, CCTV, Water Tank: +6 months
      date.setMonth(date.getMonth() + 6);
    }

    return date.toISOString().split('T')[0];
  };

  // Update next due date when maintenance date changes
  const handleMaintenanceDateChange = (date: string) => {
    const nextDueDate = calculateNextDueDate(formData.maintenance_type, date);
    setFormData({
      ...formData,
      maintenance_date: date,
      next_maintenance_date: nextDueDate,
    });
  };

  const fetchFarmDetails = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await axios.get(`${API_URL}/farms/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFarmName(response.data.farm.name);
    } catch (error) {
      console.error('Error fetching farm:', error);
    }
  };

  const fetchMaintenanceSummary = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      const response = await axios.get(`${API_URL}/farms/${id}/maintenance/summary/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSummary(response.data);
    } catch (error) {
      console.error('Error fetching maintenance summary:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to fetch maintenance records',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAllMaintenanceRecords = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await axios.get(`${API_URL}/farms/${id}/maintenance/`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page_size: 100, // Get all records
          ordering: '-maintenance_date'
        }
      });
      setAllRecords(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching all maintenance records:', error);
    }
  };

  const handleAddMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('authToken');
      await axios.post(
        `${API_URL}/farms/${id}/maintenance/`,
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'Maintenance record added successfully',
      });

      setShowAddForm(false);
      setFormData({
        maintenance_type: '',
        maintenance_date: new Date().toISOString().split('T')[0],
        next_maintenance_date: '',
        description: '',
        cost: '',
        vendor: '',
        vendor_contact: '',
        is_completed: true,
      });
      fetchMaintenanceSummary();
      fetchAllMaintenanceRecords();
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to add maintenance record',
      });
    }
  };

  const handleMarkComplete = async (maintenanceId: number, type: string) => {
    const result = await Swal.fire({
      title: 'Mark as Complete',
      html: `
        <p>Mark this maintenance as complete?</p>
        <label class="block mt-4 text-left">
          <span class="text-sm font-medium">Next Maintenance Date (Optional):</span>
          <input type="date" id="next-date" class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
        </label>
      `,
      showCancelButton: true,
      confirmButtonText: 'Mark Complete',
      confirmButtonColor: '#10b981',
      preConfirm: () => {
        const nextDate = (document.getElementById('next-date') as HTMLInputElement).value;
        return { nextDate };
      },
    });

    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem('authToken');
        await axios.post(
          `${API_URL}/farms/${id}/maintenance/${maintenanceId}/complete/`,
          {
            next_maintenance_date: result.value.nextDate || null,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: 'Maintenance marked as complete',
        });
        fetchMaintenanceSummary();
        fetchAllMaintenanceRecords();
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to update maintenance record',
        });
      }
    }
  };

  const getMaintenanceIcon = (type: string) => {
    const typeData = maintenanceTypes.find(t => t.value === type);
    const Icon = typeData?.icon || Wrench;
    return Icon;
  };

  return (
    <Layout title={`Maintenance - ${farmName}`}>
      <div className="p-4 md:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/farms')}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                Maintenance Records
              </h1>
              <p className="text-sm text-gray-600 mt-1">{farmName}</p>
            </div>
          </div>
          {/* Remove global Add Maintenance button */}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          <button
            onClick={() => setActiveTab('summary')}
            className={`px-4 py-2 font-medium transition ${
              activeTab === 'summary'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-600 hover:text-green-600'
            }`}
          >
            Summary
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 font-medium transition ${
              activeTab === 'history'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-600 hover:text-green-600'
            }`}
          >
            Full History ({allRecords.length})
          </button>
        </div>

        {/* Maintenance Cards - Summary Tab */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : activeTab === 'summary' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {maintenanceTypes.map((type, index) => {
              const data = summary[type.value];
              const Icon = type.icon;

              // Smooth pastel color schemes for each maintenance type
              const colorSchemes = [
                {
                  bg: 'bg-gradient-to-br from-blue-50 via-blue-50 to-indigo-100',
                  border: 'border-blue-200',
                  text: 'text-blue-600',
                  icon: 'text-blue-500',
                  cardBg: 'bg-white/90',
                  iconBg: 'bg-blue-100/50',
                  badge: 'bg-blue-500',
                  hover: 'hover:shadow-2xl hover:shadow-blue-200/50 hover:scale-[1.02]'
                },
                {
                  bg: 'bg-gradient-to-br from-purple-50 via-purple-50 to-pink-100',
                  border: 'border-purple-200',
                  text: 'text-purple-600',
                  icon: 'text-purple-500',
                  cardBg: 'bg-white/90',
                  iconBg: 'bg-purple-100/50',
                  badge: 'bg-purple-500',
                  hover: 'hover:shadow-2xl hover:shadow-purple-200/50 hover:scale-[1.02]'
                },
                {
                  bg: 'bg-gradient-to-br from-amber-50 via-amber-50 to-orange-100',
                  border: 'border-amber-200',
                  text: 'text-amber-600',
                  icon: 'text-amber-500',
                  cardBg: 'bg-white/90',
                  iconBg: 'bg-amber-100/50',
                  badge: 'bg-amber-500',
                  hover: 'hover:shadow-2xl hover:shadow-amber-200/50 hover:scale-[1.02]'
                },
                {
                  bg: 'bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100',
                  border: 'border-teal-200',
                  text: 'text-teal-600',
                  icon: 'text-teal-500',
                  cardBg: 'bg-white/90',
                  iconBg: 'bg-teal-100/50',
                  badge: 'bg-teal-500',
                  hover: 'hover:shadow-2xl hover:shadow-teal-200/50 hover:scale-[1.02]'
                },
              ];

              const colors = colorSchemes[index % colorSchemes.length];

              return (
                <div
                  key={type.value}
                  className={`border rounded-3xl p-6 transition-all duration-300 ${colors.bg} ${colors.border} ${colors.hover} shadow-lg`}
                >
                  {/* Header with Icon and Add Button */}
                  <div className="flex items-center gap-3 mb-6 justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-2xl ${colors.iconBg} backdrop-blur-sm shadow-md`}>
                        <Icon className={`w-7 h-7 ${colors.icon}`} />
                      </div>
                      <h2 className={`text-xl font-bold ${colors.text}`}>{type.label}</h2>
                    </div>
                    <button
                      onClick={() => openAddModalForType(type.value)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-xs font-semibold"
                    >
                      <Plus className="w-4 h-4" /> Add Maintenance
                    </button>
                  </div>

                  {/* Last and Next Maintenance Side by Side */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {/* Last Maintenance or Last Payment (for electricity) */}
                    <div>
                      <h3 className={`text-xs font-semibold mb-2 flex items-center gap-1.5 ${colors.text}`}>
                        <CheckCircle className="w-3.5 h-3.5" />
                        {type.value === 'electricity' ? 'Last Payment' : 'Last Maintenance'}
                      </h3>
                      {data?.last_maintenance ? (
                        <div className="bg-white/90 backdrop-blur-sm rounded-xl p-3 text-xs shadow-sm">
                          <p className={`font-bold ${colors.text} text-sm`}>
                            {new Date(data.last_maintenance.maintenance_date).toLocaleDateString('en-GB')}
                          </p>
                          {data.last_maintenance.cost && (
                            <p className="text-gray-600 mt-1 text-xs">₹{data.last_maintenance.cost}</p>
                          )}
                        </div>
                      ) : (
                        <div className="bg-white/50 backdrop-blur-sm rounded-xl p-3 text-xs text-gray-400 italic">
                          Not recorded
                        </div>
                      )}
                    </div>

                    {/* Next Maintenance */}
                    <div>
                      <h3 className={`text-xs font-semibold mb-2 flex items-center gap-1.5 ${colors.text}`}>
                        <Clock className="w-3.5 h-3.5" />
                        Next Due On
                      </h3>
                      {data?.upcoming_maintenance || data?.last_maintenance?.next_maintenance_date ? (
                        <div className="bg-white/90 backdrop-blur-sm rounded-xl p-3 text-xs shadow-sm">
                          <p className={`font-bold ${colors.text} text-sm`}>
                            {new Date(
                              data?.upcoming_maintenance?.maintenance_date ||
                              data?.last_maintenance?.next_maintenance_date || ''
                            ).toLocaleDateString('en-GB')}
                          </p>
                        </div>
                      ) : (
                        <div className="bg-white/50 backdrop-blur-sm rounded-xl p-3 text-xs text-gray-400 italic">
                          Not scheduled
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Description if available */}
                  {data?.last_maintenance?.description && (
                    <div className="bg-white/70 backdrop-blur-sm rounded-xl p-3 text-xs text-gray-600 mb-3">
                      <p className="line-clamp-2">{data.last_maintenance.description}</p>
                    </div>
                  )}

                  {/* Overdue Alert */}
                  {data?.overdue_maintenance && (
                    <div className="bg-gradient-to-r from-red-50 to-rose-50 border border-red-300 rounded-xl p-3">
                      <p className="text-xs font-semibold text-red-600 flex items-center gap-2 mb-2">
                        <AlertCircle className="w-4 h-4" />
                        Overdue: {new Date(data.overdue_maintenance.maintenance_date).toLocaleDateString('en-GB')}
                      </p>
                      <button
                        onClick={() => handleMarkComplete(data.overdue_maintenance!.id, type.value)}
                        className="w-full px-3 py-2 bg-red-600 text-white text-xs font-semibold rounded-lg hover:bg-red-700 transition shadow-sm"
                      >
                        Mark Complete
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Full History Tab */
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-green-600 to-green-700 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Type</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Last Maintenance Date</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Next Due On</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {allRecords.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                            <Wrench className="w-8 h-8 text-gray-400" />
                          </div>
                          <p className="text-gray-500 font-medium">No maintenance records found</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    allRecords.map((record, index) => {
                      const Icon = getMaintenanceIcon(record.maintenance_type);
                      const colorSchemes = [
                        { icon: 'text-blue-600', bg: 'bg-blue-50' },
                        { icon: 'text-purple-600', bg: 'bg-purple-50' },
                        { icon: 'text-amber-600', bg: 'bg-amber-50' },
                        { icon: 'text-teal-600', bg: 'bg-teal-50' },
                      ];

                      // Determine color based on maintenance type
                      const typeIndex = maintenanceTypes.findIndex(t => t.value === record.maintenance_type);
                      const colors = colorSchemes[typeIndex % colorSchemes.length];

                      return (
                        <tr
                          key={record.id}
                          className={`${
                            index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                          } hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 transition-all duration-200`}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-xl ${colors.bg}`}>
                                <Icon className={`w-5 h-5 ${colors.icon}`} />
                              </div>
                              <span className="text-sm font-semibold text-gray-700">{record.maintenance_type_display}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              <span className="text-sm font-medium text-gray-700">
                                {new Date(record.maintenance_date).toLocaleDateString('en-GB')}
                              </span>
                            </div>
                            {record.cost && (
                              <p className="text-xs text-gray-500 mt-1 ml-6">₹{record.cost}</p>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {record.next_maintenance_date ? (
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-gray-400" />
                                <span className="text-sm font-medium text-gray-700">
                                  {new Date(record.next_maintenance_date).toLocaleDateString('en-GB')}
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400 italic">Not scheduled</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-gray-600 max-w-md">
                              {record.description || <span className="text-gray-400 italic">No description</span>}
                            </p>
                            {record.vendor && (
                              <p className="text-xs text-gray-500 mt-1">
                                Vendor: {record.vendor}
                                {record.vendor_contact && ` • ${record.vendor_contact}`}
                              </p>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Add Maintenance Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-3xl w-full max-h-[95vh] flex flex-col">
              {/* Modal Header */}
              <div className="bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
                <h2 className="text-2xl font-bold text-gray-800">Add Maintenance Record – {farmName}</h2>
                <p className="text-sm text-gray-600 mt-1">{selectedType ? maintenanceTypes.find(t => t.value === selectedType)?.label : ''}</p>
              </div>

              <form onSubmit={handleAddMaintenance} className="p-6 space-y-5 overflow-y-auto flex-1">
                {/* Maintenance Type (read-only) */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Maintenance Type <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={selectedType ? maintenanceTypes.find(t => t.value === selectedType)?.label : ''}
                    readOnly
                    className="w-full rounded-lg px-3 py-2 border border-gray-300 bg-gray-100 text-gray-700 text-sm"
                  />
                  {formData.maintenance_type && summary[formData.maintenance_type]?.last_maintenance?.vendor && (
                    <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-xs text-green-700 flex items-center gap-2">
                        <span>💡</span>
                        <span>Vendor details auto-filled from last maintenance</span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Date Fields - 2 Column Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Maintenance/Payment Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.maintenance_date}
                      onChange={(e) => handleMaintenanceDateChange(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:border-green-400 focus:outline-none text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Next Due On
                      <span className="text-xs text-gray-500 ml-1">(Auto-calculated)</span>
                    </label>
                    <input
                      type="date"
                      value={formData.next_maintenance_date}
                      onChange={(e) => setFormData({ ...formData, next_maintenance_date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:border-green-400 focus:outline-none text-sm bg-green-50"
                    />
                  </div>
                </div>

                {/* Cost, Vendor, Vendor Contact - 3 Column Grid */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Cost (₹)</label>
                    <input
                      type="number"
                      value={formData.cost}
                      onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:border-green-400 focus:outline-none text-sm"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Vendor/Person</label>
                    <input
                      type="text"
                      value={formData.vendor}
                      onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:border-green-400 focus:outline-none text-sm"
                      placeholder="Name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Vendor/Person Contact</label>
                    <input
                      type="text"
                      value={formData.vendor_contact}
                      onChange={(e) => setFormData({ ...formData, vendor_contact: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:border-green-400 focus:outline-none text-sm"
                      placeholder="Phone number"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:border-green-400 focus:outline-none resize-none text-sm"
                    rows={4}
                    placeholder="Enter maintenance details..."
                  />
                </div>
              </form>

              {/* Action Buttons - Fixed at bottom */}
              <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 rounded-b-xl flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 px-6 py-2.5 border-2 border-gray-300 rounded-lg hover:bg-white transition text-gray-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={handleAddMaintenance}
                  className="flex-1 px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold shadow-sm focus:ring-4 focus:outline-none focus:ring-green-300"
                >
                  Add Maintenance
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default FarmMaintenance;
