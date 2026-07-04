import React, { useEffect, useState, useRef } from 'react';
import { reportAPI } from '@/services/api';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import {
  BarChart3,
  Download,
  TrendingUp,
  Users,
  CreditCard,
  Building2,
  FileText,
  Calendar,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';

const COLORS = ['#06b6d4', '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

export default function Reports() {
  const [activeTab, setActiveTab] = useState<'revenue' | 'occupancy' | 'payments' | 'tenants'>('revenue');
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [occupancyData, setOccupancyData] = useState<any>(null);
  const [paymentSummary, setPaymentSummary] = useState<any>(null);
  const [tenantList, setTenantList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadReportData();
  }, [activeTab, year]);

  const loadReportData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'revenue':
          const revRes = await reportAPI.getMonthlyRevenue(year);
          setRevenueData(revRes.data.data);
          break;
        case 'occupancy':
          const occRes = await reportAPI.getOccupancyRate();
          setOccupancyData(occRes.data.data);
          break;
        case 'payments':
          const payRes = await reportAPI.getPaymentSummary(year);
          setPaymentSummary(payRes.data.data);
          break;
        case 'tenants':
          const tenRes = await reportAPI.getTenantList('active');
          setTenantList(tenRes.data.data);
          break;
      }
    } catch (error) {
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csv = [
      headers.join(','),
      ...data.map(row => headers.map(h => JSON.stringify(row[h] || '')).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported successfully');
  };

  const tabs = [
    { id: 'revenue' as const, label: 'Monthly Revenue', icon: TrendingUp },
    { id: 'occupancy' as const, label: 'Occupancy Rate', icon: Building2 },
    { id: 'payments' as const, label: 'Payment Summary', icon: CreditCard },
    { id: 'tenants' as const, label: 'Tenant List', icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">View and export detailed reports</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={year}
            onChange={e => setYear(parseInt(e.target.value))}
            className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value={2024}>2024</option>
            <option value={2023}>2023</option>
            <option value={2025}>2025</option>
          </select>
          <button
            onClick={() => {
              if (activeTab === 'revenue') exportToCSV(revenueData, 'monthly-revenue');
              else if (activeTab === 'occupancy') exportToCSV(occupancyData?.byType || [], 'occupancy-rate');
              else if (activeTab === 'payments') exportToCSV(paymentSummary?.statusBreakdown || [], 'payment-summary');
              else if (activeTab === 'tenants') exportToCSV(tenantList, 'tenant-list');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-medium hover:from-indigo-700 hover:to-cyan-700 transition-all shadow-lg shadow-indigo-500/25"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${
              activeTab === tab.id
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 shadow-md'
                : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-slate-600'
            }`}
          >
            <tab.icon className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">{tab.label}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div ref={reportRef} className="space-y-6">
          {activeTab === 'revenue' && (
            <>
              <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Monthly Revenue {year}</h3>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="monthShort" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(v) => `Rp${(v / 1000000).toFixed(0)}M`} />
                    <Tooltip
                      formatter={(value: number, name: string) => [`Rp ${value.toLocaleString()}`, name.charAt(0).toUpperCase() + name.slice(1)]}
                      contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: 'none', borderRadius: '12px', color: '#fff' }}
                    />
                    <Legend />
                    <Bar dataKey="paid" fill="#10b981" radius={[4, 4, 0, 0]} name="Paid" />
                    <Bar dataKey="pending" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Pending" />
                    <Bar dataKey="overdue" fill="#ef4444" radius={[4, 4, 0, 0]} name="Overdue" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-slate-700/30">
                        <th className="px-6 py-4">Month</th>
                        <th className="px-6 py-4 text-right">Paid</th>
                        <th className="px-6 py-4 text-right">Pending</th>
                        <th className="px-6 py-4 text-right">Overdue</th>
                        <th className="px-6 py-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
                      {revenueData.map(row => (
                        <tr key={row.month} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{row.month}</td>
                          <td className="px-6 py-4 text-sm text-right text-emerald-600">Rp {row.paid.toLocaleString()}</td>
                          <td className="px-6 py-4 text-sm text-right text-amber-600">Rp {row.pending.toLocaleString()}</td>
                          <td className="px-6 py-4 text-sm text-right text-red-600">Rp {row.overdue.toLocaleString()}</td>
                          <td className="px-6 py-4 text-sm text-right font-semibold text-gray-900 dark:text-white">
                            Rp {(row.paid + row.pending + row.overdue).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'occupancy' && occupancyData && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm text-center">
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{occupancyData.overview.totalRooms}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total Rooms</p>
                </div>
                <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm text-center">
                  <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{occupancyData.overview.occupiedRooms}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Occupied</p>
                </div>
                <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm text-center">
                  <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{occupancyData.overview.availableRooms}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Available</p>
                </div>
                <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm text-center">
                  <p className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">{occupancyData.overview.occupancyRate}%</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Occupancy Rate</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">By Room Type</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={occupancyData.byType}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="type" stroke="#9ca3af" fontSize={12} />
                      <YAxis stroke="#9ca3af" fontSize={12} />
                      <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: 'none', borderRadius: '12px', color: '#fff' }} />
                      <Bar dataKey="occupied" fill="#6366f1" radius={[4, 4, 0, 0]} name="Occupied" />
                      <Bar dataKey="available" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Available" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Room Status Distribution</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Occupied', value: occupancyData.overview.occupiedRooms },
                          { name: 'Available', value: occupancyData.overview.availableRooms },
                          { name: 'Maintenance', value: occupancyData.overview.maintenanceRooms },
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {COLORS.map((color, index) => (
                          <Cell key={`cell-${index}`} fill={color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: 'none', borderRadius: '12px', color: '#fff' }} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {activeTab === 'payments' && paymentSummary && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm text-center">
                  <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">Rp {paymentSummary.totalCollected.toLocaleString()}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total Collected</p>
                </div>
                <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm text-center">
                  <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">Rp {paymentSummary.totalPending.toLocaleString()}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total Pending</p>
                </div>
                <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm text-center">
                  <p className="text-3xl font-bold text-red-600 dark:text-red-400">Rp {paymentSummary.totalOverdue.toLocaleString()}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total Overdue</p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Payment Methods</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={paymentSummary.methodBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="method" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: 'none', borderRadius: '12px', color: '#fff' }} />
                    <Bar dataKey="amount" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Amount" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}

          {activeTab === 'tenants' && (
            <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-slate-700/30">
                      <th className="px-6 py-4">Tenant</th>
                      <th className="px-6 py-4">Room</th>
                      <th className="px-6 py-4">Check-in</th>
                      <th className="px-6 py-4 text-right">Total Paid</th>
                      <th className="px-6 py-4 text-right">Payments</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
                    {tenantList.map(tenant => (
                      <tr key={tenant.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-sm font-semibold">
                              {tenant.fullName.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-900 dark:text-white">{tenant.fullName}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{tenant.phone}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                          {tenant.room?.roomNumber || '-'} ({tenant.room?.type || ''})
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                          {new Date(tenant.checkInDate).toLocaleDateString('id-ID')}
                        </td>
                        <td className="px-6 py-4 text-sm text-right font-semibold text-emerald-600">
                          Rp {tenant.payments?.filter((p: any) => p.status === 'paid').reduce((sum: number, p: any) => sum + parseFloat(p.amount), 0).toLocaleString() || 0}
                        </td>
                        <td className="px-6 py-4 text-sm text-right text-gray-600 dark:text-gray-300">
                          {tenant.payments?.length || 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
