import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FileWarning,
  MapPin,
  XCircle
} from 'lucide-react';
import { getLocationName } from '../data/apLocations';
import { STATUS_META } from '../data/i18n';
import { buildChartDatasets } from './analytics/DashboardCharts';
import { Badge, Button, Card } from './ui';

export const AdminPortalDashboard = ({
  user,
  issues,
  users,
  departments,
  districts,
  onSelectIssue,
  onNavigate
}) => {
  const districtName = getLocationName(
    user.districtId || user.location?.districtId,
    'en'
  );
  const deptName =
    user.departmentId && user.departmentId !== 'all'
      ? departments.find((d) => d.id === user.departmentId)?.name || user.departmentId
      : 'All Departments';

  const metrics = useMemo(() => {
    const total = issues.length;
    const resolved = issues.filter((i) => i.status === 'resolved').length;
    const rejected = issues.filter((i) => i.status === 'rejected').length;
    const pending = total - resolved - rejected;
    return { total, pending, resolved, rejected };
  }, [issues]);

  const { statusData, departmentBarData } = useMemo(
    () => buildChartDatasets({ issues, users, departments, districts }),
    [issues, users, departments, districts]
  );

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="primary" variant="soft">
                <MapPin className="size-3.5" />
                <span>District: {districtName}</span>
              </Badge>
              <Badge color="info" variant="soft">
                <Building2 className="size-3.5" />
                <span>Department: {deptName}</span>
              </Badge>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              {districtName} District Officer Dashboard
            </h2>
            <p className="text-xs text-slate-500">
              Scoped strictly to your assigned district and department responsibilities.
            </p>
          </div>
          <Button
            color="primary"
            className="text-xs"
            onClick={() => onNavigate('complaints')}
          >
            Manage District Complaints
          </Button>
        </div>
      </Card>

      {/* District KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Complaints</span>
            <FileWarning className="size-5 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{metrics.total}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Pending Complaints</span>
            <Clock className="size-5 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">{metrics.pending}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Resolved Complaints</span>
            <CheckCircle2 className="size-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">{metrics.resolved}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Rejected Complaints</span>
            <XCircle className="size-5 text-red-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-red-600">{metrics.rejected}</p>
        </Card>
      </div>

      {/* District Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="mb-1 text-sm font-bold text-slate-900">
            Complaint Status Distribution
          </h3>
          <p className="mb-3 text-xs text-slate-500">Status breakdown in {districtName}</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-1 text-sm font-bold text-slate-900">
            Department Performance in {districtName}
          </h3>
          <p className="mb-3 text-xs text-slate-500">Resolved vs Pending complaints</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentBarData.filter((d) => d.total > 0)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent District Complaints */}
      <Card className="overflow-hidden p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Recent District Complaints
          </h3>
          <Button
            color="primary"
            variant="soft"
            className="text-xs"
            onClick={() => onNavigate('complaints')}
          >
            View All
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <th className="px-3 py-2.5 font-semibold">ID</th>
                <th className="px-3 py-2.5 font-semibold">Complaint</th>
                <th className="px-3 py-2.5 font-semibold">Citizen</th>
                <th className="px-3 py-2.5 font-semibold">Priority</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 text-right font-semibold">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {issues.map((issue) => {
                const st = STATUS_META[issue.status] || STATUS_META.reported;
                return (
                  <tr key={issue.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-semibold text-blue-600">{issue.id}</td>
                    <td className="px-3 py-3 font-medium text-slate-900">{issue.title}</td>
                    <td className="px-3 py-3 text-slate-600">{issue.reporterDisplayName}</td>
                    <td className="px-3 py-3">
                      <Badge
                        color={issue.severity === 'high' ? 'error' : 'warning'}
                        variant="soft"
                      >
                        {issue.severity}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <Badge color={st.tailuxColor} variant="soft">
                        {st.en}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <Button
                        color="primary"
                        variant="soft"
                        className="px-2.5 py-1 text-xs"
                        onClick={() => onSelectIssue(issue.id)}
                      >
                        <Eye className="size-3.5" />
                        <span>Details</span>
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {issues.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-slate-400">
                    No complaints assigned to your district and department yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

