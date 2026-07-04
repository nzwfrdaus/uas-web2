import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '@/services/api';
import StatCard from '@/components/shared/StatCard';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import {
  Building2,
  Users,
  CreditCard,
  TrendingUp,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#06b6d4', '#6366f1', '#8b5cf6', '#ec4899'];

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await dashboardAPI.getStats();
      setData(response.data.data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!data) return null;

  const { stats, recentPayments, recentTenants, monthlyRevenueData, occupancyData } = data;

  const occupancyChartData = occupancyData.map((d: any) => ({
    name: d.name,
    occupied: d.occupied,
    available: d.total - d.occupied,
  }));

  const occupancyPieData = [
    { name: 'Occupied', value: stats.occupiedRooms },
    { name: 'Available', value: stats.availableRooms },
    { name: 'Maintenance', value: stats.maintenanceRooms },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome back! Here's what's happening at your property.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          title="Total Rooms"
          value={stats.totalRooms}
          subtitle={`${stats.availableRooms} available`}
          icon={Building2}
          color="cyan"
          gradientFrom="from-cyan-500"
          gradientTo="to-cyan-600"
        />
        <StatCard
          title="Active Tenants"
          value={stats.activeTenants}
          subtitle={`${stats.checkedOutTenants} checked out`}
          icon={Users}
          color="indigo"
          gradientFrom="from-indigo-500"
          gradientTo="to-indigo-600"
        />
        <StatCard
          title="Monthly Revenue"
          value={`Rp ${(stats.monthlyRevenue / 1000000).toFixed(1)}M`}
          subtitle={`${stats.outstandingPayments} outstanding`}
          icon={CreditCard}
          color="emerald"
          gradientFrom="from-emerald-500"
          gradientTo="to-emerald-600"
          trend="up"
          trendValue="+12% from last month"
        />
        <StatCard
          title="Occupancy Rate"
          value={`${stats.occupancyRate}%`}
          subtitle={`${stats.occupiedRooms} of ${stats.totalRooms} rooms`}
          icon={TrendingUp}
          color="violet"
          gradientFrom="from-violet-500"
          gradientTo="to-violet-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Revenue Overview</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Monthly revenue for the last 6 months</p>
            </div>
            <Link
              to="/reports"
              className="flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-medium"
            >
              View Report <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlyRevenueData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(v) => `Rp${(v / 1000000).toFixed(0)}M`} />
              <Tooltip
                formatter={(value: number) => [`Rp ${value.toLocaleString()}`, 'Revenue']}
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#fff',
                }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Room Status</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Current occupancy distribution</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={occupancyPieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {occupancyPieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#fff',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-4">
            {occupancyPieData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                <span className="text-xs text-gray-600 dark:text-gray-400">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Occupancy by Room Type</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={occupancyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#fff',
                }}
              />
              <Bar dataKey="occupied" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="available" fill="#06b6d4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Payments</h3>
            <Link to="/payments" className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-medium">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {recentPayments.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">No recent payments</div>
            ) : (
              recentPayments.map((payment: any) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-slate-700/30 hover:bg-gray-100 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      payment.status === 'paid' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' :
                      payment.status === 'pending' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600' :
                      'bg-red-100 dark:bg-red-900/30 text-red-600'
                    }`}>
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{payment.tenant?.fullName || 'Unknown'}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{payment.month} {payment.year}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Rp {parseFloat(payment.amount).toLocaleString()}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      payment.status === 'paid' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700' :
                      payment.status === 'pending' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700' :
                      'bg-red-100 dark:bg-red-900/30 text-red-700'
                    }`}>
                      {payment.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-gray-100 dark:border-slate-700/50 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Tenants</h3>
          <Link to="/tenants" className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-medium">
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                <th className="pb-3 pr-4">Tenant</th>
                <th className="pb-3 pr-4">Room</th>
                <th className="pb-3 pr-4">Check-in</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
              {recentTenants.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-500 dark:text-gray-400">No tenants found</td>
                </tr>
              ) : (
                recentTenants.map((tenant: any) => (
                  <tr key={tenant.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-xs font-semibold">
                          {tenant.fullName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{tenant.fullName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{tenant.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-sm text-gray-600 dark:text-gray-300">{tenant.room?.roomNumber || '-'}</td>
                    <td className="py-3 pr-4 text-sm text-gray-600 dark:text-gray-300">
                      {new Date(tenant.checkInDate).toLocaleDateString('id-ID')}
                    </td>
                    <td className="py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        tenant.status === 'active' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700' :
                        'bg-gray-100 dark:bg-gray-700 text-gray-600'
                      }`}>
                        {tenant.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
