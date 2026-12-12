import React, { useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Clock,
  FileWarning,
  Landmark,
  MapPin,
  ShieldCheck,
  TrendingUp,
  Users,
  XCircle
} from 'lucide-react';
import { getLocationName } from '../../data/apLocations';
import { STATUS_META } from '../../data/i18n';
import {
  DateRangeFilterBar,
  SuperAdminChartsGrid,
  filterRecordsByDateRange
} from '../analytics/DashboardCharts';
import { Badge, Button, Card } from '../ui';

export const SuperAdminDashboard = ({
  users,
  issues,
  departments,
  districts,
  auditLogs,
  onSelectIssue,
  onNavigate
}) => {
  const [dateRange, setDateRange] = useState('year');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const filteredIssues = useMemo(
    () => filterRecordsByDateRange(issues, dateRange, customStart, customEnd),
    [issues, dateRange, customStart, customEnd]
  );

  const filteredCitizens = useMemo(
    () =>
      filterRecordsByDateRange(
        users.filter((u) => u.role === 'citizen'),
        dateRange,
        customStart,
        customEnd
      ),
    [users, dateRange, customStart, customEnd]
  );

  const stats = useMemo(() => {
    const allCitizens = users.filter((u) => u.role === 'citizen');
    const allAdmins = users.filter((u) => u.role === 'admin');
    const activeAdmins = allAdmins.filter((u) => u.status !== 'inactive');
    const activeDepts = departments.filter((d) => d.active !== false);

    const totalComplaints = filteredIssues.length;
    const pendingComplaints = filteredIssues.filter(
      (i) => i.status !== 'resolved' && i.status !== 'rejected'
    ).length;
    const resolvedComplaints = filteredIssues.filter(
      (i) => i.status === 'resolved'
    ).length;
    const rejectedComplaints = filteredIssues.filter(
      (i) => i.status === 'rejected'
    ).length;

    const citizenPct = allCitizens.length
      ? `${Math.round((filteredCitizens.length / allCitizens.length) * 100)}% in period`
      : '0%';
    const resolutionPct = totalComplaints
      ? `${Math.round((resolvedComplaints / totalComplaints) * 100)}% resolution rate`
      : '0% resolution rate';
    const pendingPct = totalComplaints
      ? `${Math.round((pendingComplaints / totalComplaints) * 100)}% of period total`
      : '0% of total';
    const rejectedPct = totalComplaints
      ? `${Math.round((rejectedComplaints / totalComplaints) * 100)}% rejection ratio`
      : '0% ratio';

    return [
      {
        label: 'Total Registered Citizens',
        value: allCitizens.length,
        sub: `${filteredCitizens.length} joined (${citizenPct})`,
        icon: <Users className="size-5 text-blue-600" />,
        bg: 'bg-blue-50 border-blue-100',
        onClick: () => onNavigate('citizens')
      },
      {
        label: 'Total Government Administrators',
        value: allAdmins.length,
        sub: `${activeAdmins.length} active officers`,
        icon: <ShieldCheck className="size-5 text-indigo-600" />,
        bg: 'bg-indigo-50 border-indigo-100',
        onClick: () => onNavigate('admins')
      },
      {
        label: 'Total Districts',
        value: districts.length,
        sub: `${districts.filter((d) => d.active !== false).length} active AP districts`,
        icon: <MapPin className="size-5 text-sky-600" />,
        bg: 'bg-sky-50 border-sky-100',
        onClick: () => onNavigate('districts')
      },
      {
        label: 'Total Complaints',
        value: totalComplaints,
        sub: `${issues.length} all-time complaints`,
        icon: <FileWarning className="size-5 text-slate-700" />,
        bg: 'bg-slate-100 border-slate-200',
        onClick: () => onNavigate('complaints')
      },
      {
        label: 'Pending Complaints',
        value: pendingComplaints,
        sub: pendingPct,
        icon: <Clock className="size-5 text-amber-600" />,
        bg: 'bg-amber-50 border-amber-100',
        onClick: () => onNavigate('complaints')
      },
      {
        label: 'Resolved Complaints',
        value: resolvedComplaints,
        sub: resolutionPct,
        icon: <CheckCircle2 className="size-5 text-emerald-600" />,
        bg: 'bg-emerald-50 border-emerald-100',
        onClick: () => onNavigate('complaints')
      },
      {
        label: 'Rejected Complaints',
        value: rejectedComplaints,
        sub: rejectedPct,
        icon: <XCircle className="size-5 text-red-600" />,
        bg: 'bg-red-50 border-red-100',
        onClick: () => onNavigate('complaints')
      },
      {
        label: 'Active Government Departments',
        value: activeDepts.length,
        sub: `${departments.length} configured departments`,
        icon: <Building2 className="size-5 text-cyan-600" />,
        bg: 'bg-cyan-50 border-cyan-100',
        onClick: () => onNavigate('departments')
      }
    ];
  }, [users, departments, districts, filteredIssues, filteredCitizens, issues.length, onNavigate]);

  return (
    <div className="space-y-6">
      {/* Period Filter Bar */}
      <DateRangeFilterBar
        range={dateRange}
        onChangeRange={setDateRange}
        customStart={customStart}
        customEnd={customEnd}
        onChangeCustomStart={setCustomStart}
        onChangeCustomEnd={setCustomEnd}
      />

      {/* 8 KPI Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((card) => (
          <Card
            key={card.label}
            onClick={card.onClick}
            className="cursor-pointer p-4 transition hover:-translate-y-0.5 hover:border-blue-300"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">{card.label}</p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl border ${card.bg}`}
              >
                {card.icon}
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <TrendingUp className="size-3.5 text-emerald-600" />
              <span>{card.sub}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* All 7 Interactive Charts */}
      <SuperAdminChartsGrid
        issues={filteredIssues}
        users={users}
        departments={departments}
        districts={districts}
      />

      {/* Recent Complaints Table & Recent Activity */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="overflow-hidden p-5 xl:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Complaints</h3>
              <p className="text-xs text-slate-500">
                Latest citizen grievances within selected timeframe
              </p>
            </div>
            <Button
              color="primary"
              variant="soft"
              className="px-3 py-1.5 text-xs"
              onClick={() => onNavigate('complaints')}
            >
              View All Complaints
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <th className="px-3 py-2.5 font-semibold">Complaint ID</th>
                  <th className="px-3 py-2.5 font-semibold">Subject</th>
                  <th className="px-3 py-2.5 font-semibold">District</th>
                  <th className="px-3 py-2.5 font-semibold">Department</th>
                  <th className="px-3 py-2.5 font-semibold">Priority</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredIssues.slice(0, 6).map((issue) => {
                  const dept = departments.find((d) => d.id === issue.categoryId);
                  const st = STATUS_META[issue.status] || STATUS_META.reported;
                  return (
                    <tr
                      key={issue.id}
                      onClick={() => onSelectIssue(issue.id)}
                      className="cursor-pointer hover:bg-slate-50"
                    >
                      <td className="px-3 py-3 font-semibold text-blue-600">
                        {issue.id}
                      </td>
                      <td className="max-w-[220px] truncate px-3 py-3 font-medium text-slate-800">
                        {issue.title}
                      </td>
                      <td className="px-3 py-3 text-slate-600">
                        {getLocationName(issue.location?.districtId, 'en')}
                      </td>
                      <td className="px-3 py-3 text-slate-600">
                        {dept?.name || issue.categoryId}
                      </td>
                      <td className="px-3 py-3">
                        <Badge
                          color={
                            issue.severity === 'high'
                              ? 'error'
                              : issue.severity === 'medium'
                                ? 'warning'
                                : 'neutral'
                          }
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
                    </tr>
                  );
                })}
                {filteredIssues.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-8 text-center text-slate-400">
                      No complaints found in this date range.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5 xl:col-span-4">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">Recent Activity</h3>
            </div>
            <Button
              color="neutral"
              variant="flat"
              className="px-2 py-1 text-xs"
              onClick={() => onNavigate('audit-logs')}
            >
              Audit Logs
            </Button>
          </div>

          <div className="space-y-3">
            {auditLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="rounded-lg border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-blue-700">
                    {log.action.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[10px] text-slate-400">{log.createdAt}</span>
                </div>
                <p className="mt-1 text-xs text-slate-700">{log.details}</p>
                <p className="mt-1 text-[11px] font-medium text-slate-500">
                  By: {log.actorName} ({log.actorRole})
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

