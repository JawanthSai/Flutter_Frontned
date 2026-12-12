import React from 'react';
import dayjs from 'dayjs';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { Calendar } from 'lucide-react';
import { getLocationName } from '../../data/apLocations';
import { Card } from '../ui';

export const DATE_FILTERS = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '6m', label: 'Last 6 Months' },
  { id: 'year', label: 'This Year' },
  { id: 'custom', label: 'Custom Date Range' }
];

export function filterRecordsByDateRange(items, rangeId, customStart, customEnd) {
  const now = dayjs();
  return items.filter((item) => {
    const ms = item.createdAtMs || Date.now();
    const dt = dayjs(ms);

    if (rangeId === 'today') {
      return dt.isAfter(now.startOf('day').subtract(1, 'millisecond'));
    }
    if (rangeId === '7d') {
      return dt.isAfter(now.subtract(7, 'day').startOf('day'));
    }
    if (rangeId === '30d') {
      return dt.isAfter(now.subtract(30, 'day').startOf('day'));
    }
    if (rangeId === '6m') {
      return dt.isAfter(now.subtract(6, 'month').startOf('day'));
    }
    if (rangeId === 'year') {
      return dt.isAfter(now.startOf('year').subtract(1, 'millisecond'));
    }
    if (rangeId === 'custom') {
      const startOk = customStart ? dt.isAfter(dayjs(customStart).startOf('day').subtract(1, 'millisecond')) : true;
      const endOk = customEnd ? dt.isBefore(dayjs(customEnd).endOf('day').add(1, 'millisecond')) : true;
      return startOk && endOk;
    }
    return true;
  });
}

export const DateRangeFilterBar = ({
  range,
  onChangeRange,
  customStart,
  customEnd,
  onChangeCustomStart,
  onChangeCustomEnd
}) => (
  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2.5 shadow-soft">
    <div className="flex items-center gap-1.5 px-2 text-xs font-semibold text-slate-600">
      <Calendar className="size-4 text-blue-600" />
      <span>Period:</span>
    </div>
    <div className="flex flex-wrap gap-1">
      {DATE_FILTERS.map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => onChangeRange(f.id)}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            range === f.id
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
    {range === 'custom' && (
      <div className="flex flex-wrap items-center gap-2 border-l border-slate-200 pl-2">
        <input
          type="date"
          value={customStart}
          onChange={(e) => onChangeCustomStart(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800"
        />
        <span className="text-xs text-slate-400">to</span>
        <input
          type="date"
          value={customEnd}
          onChange={(e) => onChangeCustomEnd(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800"
        />
      </div>
    )}
  </div>
);

const STATUS_COLORS = {
  Reported: '#f59e0b',
  Verified: '#0ea5e9',
  Forwarded: '#6366f1',
  'In Progress': '#2563eb',
  Resolved: '#10b981',
  Rejected: '#ef4444'
};

const CATEGORY_COLORS = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

const PRIORITY_COLORS = {
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#10b981'
};

export function buildChartDatasets({ issues, users, departments, districts }) {
  // 1. Complaint Status Distribution (Pie)
  const statusMap = {
    Reported: 0,
    Verified: 0,
    Forwarded: 0,
    'In Progress': 0,
    Resolved: 0,
    Rejected: 0
  };
  issues.forEach((i) => {
    if (i.status === 'reported') statusMap.Reported += 1;
    else if (i.status === 'verified') statusMap.Verified += 1;
    else if (i.status === 'forwarded') statusMap.Forwarded += 1;
    else if (i.status === 'in_progress') statusMap['In Progress'] += 1;
    else if (i.status === 'resolved') statusMap.Resolved += 1;
    else if (i.status === 'rejected') statusMap.Rejected += 1;
  });
  const statusData = Object.entries(statusMap)
    .map(([name, value]) => ({ name, value, color: STATUS_COLORS[name] }))
    .filter((d) => d.value > 0);

  // 2. Registered Citizens by Category (Doughnut)
  const citizens = users.filter((u) => u.role === 'citizen');
  const citizenCatCounts = {};
  citizens.forEach((c) => {
    const key = c.citizenCategory || 'General';
    citizenCatCounts[key] = (citizenCatCounts[key] || 0) + 1;
  });
  const citizenCategoryData = Object.entries(citizenCatCounts).map(([name, value], idx) => ({
    name,
    value,
    color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length]
  }));

  // 3. District-wise Complaint Statistics (Bar)
  const districtCounts = {};
  issues.forEach((i) => {
    const dId = i.location?.districtId;
    if (!dId) return;
    if (!districtCounts[dId]) {
      districtCounts[dId] = {
        districtId: dId,
        name: getLocationName(dId, 'en'),
        total: 0,
        resolved: 0,
        pending: 0
      };
    }
    districtCounts[dId].total += 1;
    if (i.status === 'resolved') districtCounts[dId].resolved += 1;
    else if (i.status !== 'rejected') districtCounts[dId].pending += 1;
  });
  const districtBarData = Object.values(districtCounts)
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);

  // 4 & 7. Monthly Complaint Registration Trends (Line) & Monthly Resolved vs Pending (Area)
  const monthBuckets = {};
  for (let m = 5; m >= 0; m -= 1) {
    const dt = dayjs().subtract(m, 'month');
    const key = dt.format('YYYY-MM');
    monthBuckets[key] = {
      month: dt.format('MMM YY'),
      total: 0,
      resolved: 0,
      pending: 0
    };
  }
  issues.forEach((i) => {
    const dt = dayjs(i.createdAtMs || Date.now());
    const key = dt.format('YYYY-MM');
    if (!monthBuckets[key]) {
      monthBuckets[key] = {
        month: dt.format('MMM YY'),
        total: 0,
        resolved: 0,
        pending: 0
      };
    }
    monthBuckets[key].total += 1;
    if (i.status === 'resolved') monthBuckets[key].resolved += 1;
    else if (i.status !== 'rejected') monthBuckets[key].pending += 1;
  });
  const monthlyData = Object.keys(monthBuckets)
    .sort()
    .map((k) => monthBuckets[k]);

  // 5. Department-wise Complaint Performance (Bar)
  const departmentBarData = departments.map((dept) => {
    const deptIssues = issues.filter((i) => i.categoryId === dept.id);
    const resolved = deptIssues.filter((i) => i.status === 'resolved').length;
    const pending = deptIssues.filter(
      (i) => i.status !== 'resolved' && i.status !== 'rejected'
    ).length;
    return {
      name: dept.name.split('&')[0].trim(),
      fullName: dept.name,
      resolved,
      pending,
      total: deptIssues.length
    };
  });

  // 6. Complaint Priority Distribution (Pie)
  const prioMap = { High: 0, Medium: 0, Low: 0 };
  issues.forEach((i) => {
    if (i.severity === 'high') prioMap.High += 1;
    else if (i.severity === 'medium') prioMap.Medium += 1;
    else prioMap.Low += 1;
  });
  const priorityData = Object.entries(prioMap)
    .map(([name, value]) => ({ name, value, color: PRIORITY_COLORS[name] }))
    .filter((d) => d.value > 0);

  return {
    statusData,
    citizenCategoryData,
    districtBarData,
    monthlyData,
    departmentBarData,
    priorityData
  };
}

const ChartEmpty = () => (
  <div className="flex h-64 items-center justify-center text-xs text-slate-400">
    No records available for the selected date range.
  </div>
);

export const SuperAdminChartsGrid = ({ issues, users, departments, districts }) => {
  const {
    statusData,
    citizenCategoryData,
    districtBarData,
    monthlyData,
    departmentBarData,
    priorityData
  } = buildChartDatasets({ issues, users, departments, districts });

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* 1. Pie Chart – Complaint Status Distribution */}
      <Card className="p-5 lg:col-span-4">
        <h3 className="text-sm font-bold text-slate-900">
          Complaint Status Distribution
        </h3>
        <p className="mb-3 text-xs text-slate-500">Live workflow breakdown across all states</p>
        {statusData.length === 0 ? (
          <ChartEmpty />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={82}
                  label={({ name, percent }) => `${name} (${Math.round(percent * 100)}%)`}
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* 2. Doughnut Chart – Registered Citizens by Category */}
      <Card className="p-5 lg:col-span-4">
        <h3 className="text-sm font-bold text-slate-900">
          Registered Citizens by Category
        </h3>
        <p className="mb-3 text-xs text-slate-500">Citizen demographics from database</p>
        {citizenCategoryData.length === 0 ? (
          <ChartEmpty />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={citizenCategoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {citizenCategoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* 6. Pie Chart – Complaint Priority Distribution */}
      <Card className="p-5 lg:col-span-4">
        <h3 className="text-sm font-bold text-slate-900">
          Complaint Priority Distribution
        </h3>
        <p className="mb-3 text-xs text-slate-500">High, Medium & Low severity ratio</p>
        {priorityData.length === 0 ? (
          <ChartEmpty />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={82}
                  label
                >
                  {priorityData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* 3. Bar Chart – District-wise Complaint Statistics */}
      <Card className="p-5 lg:col-span-6">
        <h3 className="text-sm font-bold text-slate-900">
          District-wise Complaint Statistics
        </h3>
        <p className="mb-3 text-xs text-slate-500">Total, resolved & pending by AP district</p>
        {districtBarData.length === 0 ? (
          <ChartEmpty />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtBarData}>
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
        )}
      </Card>

      {/* 5. Bar Chart – Department-wise Complaint Performance */}
      <Card className="p-5 lg:col-span-6">
        <h3 className="text-sm font-bold text-slate-900">
          Department-wise Complaint Performance
        </h3>
        <p className="mb-3 text-xs text-slate-500">Resolution vs pending workload by department</p>
        {departmentBarData.length === 0 ? (
          <ChartEmpty />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentBarData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="resolved" name="Resolved" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* 4. Line Chart – Monthly Complaint Registration Trends */}
      <Card className="p-5 lg:col-span-6">
        <h3 className="text-sm font-bold text-slate-900">
          Monthly Complaint Registration Trends
        </h3>
        <p className="mb-3 text-xs text-slate-500">Complaints filed per month</p>
        <div className="h-68 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="total"
                name="Total Registered"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#2563eb' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* 7. Area Chart – Monthly Resolved vs Pending Complaints */}
      <Card className="p-5 lg:col-span-6">
        <h3 className="text-sm font-bold text-slate-900">
          Monthly Resolved vs Pending Complaints
        </h3>
        <p className="mb-3 text-xs text-slate-500">Resolution velocity over time</p>
        <div className="h-68 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area
                type="monotone"
                dataKey="resolved"
                name="Resolved"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.2}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="pending"
                name="Pending"
                stroke="#f59e0b"
                fill="#f59e0b"
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};

