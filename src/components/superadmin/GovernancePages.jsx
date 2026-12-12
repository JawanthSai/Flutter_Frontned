import React, { useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  CheckCheck,
  Download,
  Eye,
  FileSpreadsheet,
  Pencil,
  Plus,
  Power,
  Save,
  Search,
  Settings,
  Shield,
  X
} from 'lucide-react';
import { getLocationName } from '../../data/apLocations';
import { STATUS_META } from '../../data/i18n';
import { Badge, Button, Card, Input, Select, Switch } from '../ui';

function exportComplaintsToCsv(rows, filename = 'ap_civic_complaints_report.csv') {
  const headers = [
    'Complaint ID',
    'Title',
    'District',
    'Department',
    'Severity',
    'Status',
    'Reporter',
    'Created At'
  ];
  const csvLines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.id,
        `"${(r.title || '').replace(/"/g, '""')}"`,
        `"${getLocationName(r.location?.districtId, 'en')}"`,
        `"${r.categoryId}"`,
        r.severity,
        r.status,
        `"${(r.reporterDisplayName || '').replace(/"/g, '""')}"`,
        `"${r.createdAt || ''}"`
      ].join(',')
    )
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export const DistrictManagementPage = ({
  districts,
  issues,
  users,
  onUpdateDistrict
}) => {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [editing, setEditing] = useState(null);

  const filtered = useMemo(() => {
    return districts.filter((d) => {
      if (regionFilter !== 'all' && d.region !== regionFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!`${d.name} ${d.region} ${d.lgdCode}`.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [districts, search, regionFilter]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    await onUpdateDistrict(editing.id, {
      collectorDesk: editing.collectorDesk,
      helpline: editing.helpline,
      active: editing.active
    });
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Andhra Pradesh Districts ({filtered.length} / {districts.length})
            </h2>
            <p className="text-xs text-slate-500">
              All 28 administrative districts including Markapuram &amp; Polavaram
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            prefix={<Search className="size-4" />}
            placeholder="Search district or LGD code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)}>
            <option value="all">All Regions</option>
            <option value="North Andhra">North Andhra</option>
            <option value="Coastal Andhra">Coastal Andhra</option>
            <option value="Rayalaseema">Rayalaseema</option>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <th className="px-4 py-3 font-semibold">District</th>
                <th className="px-4 py-3 font-semibold">Region</th>
                <th className="px-4 py-3 font-semibold">LGD Code</th>
                <th className="px-4 py-3 font-semibold">Admins</th>
                <th className="px-4 py-3 font-semibold">Complaints</th>
                <th className="px-4 py-3 font-semibold">Helpline</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((d) => {
                const distIssues = issues.filter((i) => i.location?.districtId === d.id);
                const distAdmins = users.filter(
                  (u) => u.role === 'admin' && u.districtId === d.id
                );
                return (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{d.name}</div>
                      <div className="text-[11px] text-slate-500">{d.collectorDesk}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{d.region}</td>
                    <td className="px-4 py-3 font-mono text-slate-600">{d.lgdCode}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      {distAdmins.length}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-slate-900">{distIssues.length}</span>{' '}
                      <span className="text-slate-400">
                        ({distIssues.filter((i) => i.status === 'resolved').length} resolved)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{d.helpline}</td>
                    <td className="px-4 py-3">
                      <Badge color={d.active !== false ? 'success' : 'error'} variant="soft">
                        {d.active !== false ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        isIcon
                        variant="outlined"
                        color="neutral"
                        className="size-8"
                        onClick={() => setEditing({ ...d })}
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <Card className="w-full max-w-md p-6">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Edit District: {editing.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="size-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5">
              <Input
                label="Collector Desk Title"
                value={editing.collectorDesk}
                onChange={(e) =>
                  setEditing((d) => ({ ...d, collectorDesk: e.target.value }))
                }
              />
              <Input
                label="District Helpline"
                value={editing.helpline}
                onChange={(e) => setEditing((d) => ({ ...d, helpline: e.target.value }))}
              />
              <Switch
                checked={editing.active !== false}
                onChange={(e) => setEditing((d) => ({ ...d, active: e.target.checked }))}
                label="District Portal Active"
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  color="neutral"
                  variant="outlined"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" color="primary">
                  Save District
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export const DepartmentManagementPage = ({
  departments,
  issues,
  onUpsertDepartment
}) => {
  const [modalDept, setModalDept] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!modalDept?.name?.trim()) return;
    await onUpsertDepartment({
      ...modalDept,
      slaHours: Number(modalDept.slaHours) || 48
    });
    setModalDept(null);
  };

  return (
    <div className="space-y-5">
      <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Government Departments ({departments.length})
          </h2>
          <p className="text-xs text-slate-500">
            Configure departments, SLA timelines, and Rural/Urban escalation authorities
          </p>
        </div>
        <Button
          color="primary"
          className="text-xs"
          onClick={() =>
            setModalDept({
              name: '',
              nameTe: '',
              headTitle: '',
              slaHours: 48,
              active: true,
              ruralAuthority: '',
              urbanAuthority: ''
            })
          }
        >
          <Plus className="size-4" />
          <span>Add Department</span>
        </Button>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {departments.map((dept) => {
          const count = issues.filter((i) => i.categoryId === dept.id).length;
          const resolved = issues.filter(
            (i) => i.categoryId === dept.id && i.status === 'resolved'
          ).length;

          return (
            <Card key={dept.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Building2 className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{dept.name}</h3>
                    <p className="text-xs text-slate-500">
                      {dept.headTitle || 'Department Nodal Officer'}
                    </p>
                  </div>
                </div>
                <Badge color={dept.active !== false ? 'success' : 'error'} variant="soft">
                  {dept.active !== false ? 'Active' : 'Inactive'}
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-xs">
                <div>
                  <span className="text-slate-400">Complaints</span>
                  <p className="font-bold text-slate-900">{count}</p>
                </div>
                <div>
                  <span className="text-slate-400">Resolved</span>
                  <p className="font-bold text-emerald-600">{resolved}</p>
                </div>
                <div>
                  <span className="text-slate-400">SLA Target</span>
                  <p className="font-bold text-blue-600">{dept.slaHours || 48} hrs</p>
                </div>
              </div>

              <div className="mt-3 space-y-1 text-[11px] text-slate-600">
                <div>
                  <strong>Rural:</strong> {dept.ruralAuthority || '—'}
                </div>
                <div>
                  <strong>Urban:</strong> {dept.urbanAuthority || '—'}
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <Button
                  variant="outlined"
                  color="neutral"
                  className="px-3 py-1.5 text-xs"
                  onClick={() => setModalDept({ ...dept })}
                >
                  <Pencil className="size-3.5" />
                  <span>Edit</span>
                </Button>
                <Button
                  variant="soft"
                  color={dept.active !== false ? 'warning' : 'success'}
                  className="px-3 py-1.5 text-xs"
                  onClick={() =>
                    onUpsertDepartment({ ...dept, active: dept.active === false })
                  }
                >
                  <Power className="size-3.5" />
                  <span>{dept.active !== false ? 'Deactivate' : 'Activate'}</span>
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {modalDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <Card className="w-full max-w-lg p-6">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {modalDept.id ? 'Edit Department' : 'Create Government Department'}
              </h3>
              <button
                type="button"
                onClick={() => setModalDept(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="size-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5">
              <Input
                label="Department Name *"
                value={modalDept.name}
                onChange={(e) => setModalDept((d) => ({ ...d, name: e.target.value }))}
                placeholder="e.g. Irrigation & Water Resources"
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="Department Head Title"
                  value={modalDept.headTitle}
                  onChange={(e) =>
                    setModalDept((d) => ({ ...d, headTitle: e.target.value }))
                  }
                />
                <Input
                  label="SLA Target (Hours)"
                  type="number"
                  value={modalDept.slaHours}
                  onChange={(e) =>
                    setModalDept((d) => ({ ...d, slaHours: e.target.value }))
                  }
                />
              </div>
              <Input
                label="Rural Authority"
                value={modalDept.ruralAuthority}
                onChange={(e) =>
                  setModalDept((d) => ({ ...d, ruralAuthority: e.target.value }))
                }
              />
              <Input
                label="Urban Authority"
                value={modalDept.urbanAuthority}
                onChange={(e) =>
                  setModalDept((d) => ({ ...d, urbanAuthority: e.target.value }))
                }
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  color="neutral"
                  variant="outlined"
                  onClick={() => setModalDept(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" color="primary">
                  Save Department
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export const ComplaintManagementPage = ({
  issues,
  districts,
  departments,
  users,
  isSuperAdmin,
  onSelectIssue,
  onAssignAdmin
}) => {
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const admins = useMemo(
    () => users.filter((u) => u.role === 'admin' && u.status !== 'inactive'),
    [users]
  );

  const filtered = useMemo(() => {
    return issues.filter((issue) => {
      if (isSuperAdmin && districtFilter !== 'all' && issue.location?.districtId !== districtFilter) {
        return false;
      }
      if (deptFilter !== 'all' && issue.categoryId !== deptFilter) return false;
      if (statusFilter !== 'all' && issue.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && issue.severity !== priorityFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${issue.id} ${issue.title} ${issue.description} ${issue.reporterDisplayName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [issues, isSuperAdmin, districtFilter, deptFilter, statusFilter, priorityFilter, search]);

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Complaints Register ({filtered.length})
            </h2>
            <p className="text-xs text-slate-500">
              Filter by district, department, status, or priority and assign officers
            </p>
          </div>
          <Button
            color="primary"
            variant="outlined"
            className="text-xs"
            onClick={() => exportComplaintsToCsv(filtered)}
          >
            <Download className="size-4" />
            <span>Export CSV</span>
          </Button>
        </div>

        <div className={`grid grid-cols-1 gap-3 ${isSuperAdmin ? 'md:grid-cols-5' : 'md:grid-cols-4'}`}>
          <Input
            prefix={<Search className="size-4" />}
            placeholder="Search complaint ID, title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {isSuperAdmin && (
            <Select value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)}>
              <option value="all">All 28 Districts</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          )}
          <Select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            {Object.keys(STATUS_META).map((s) => (
              <option key={s} value={s}>
                {STATUS_META[s].en}
              </option>
            ))}
          </Select>
          <Select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <th className="px-4 py-3 font-semibold">Complaint ID</th>
                <th className="px-4 py-3 font-semibold">Subject</th>
                <th className="px-4 py-3 font-semibold">District</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Priority</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                {isSuperAdmin && <th className="px-4 py-3 font-semibold">Assigned Admin</th>}
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((issue) => {
                const dept = departments.find((d) => d.id === issue.categoryId);
                const st = STATUS_META[issue.status] || STATUS_META.reported;
                return (
                  <tr key={issue.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-blue-600">{issue.id}</td>
                    <td className="max-w-[230px] px-4 py-3">
                      <div className="truncate font-semibold text-slate-900">
                        {issue.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {issue.reporterDisplayName} · {issue.createdAt}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {getLocationName(issue.location?.districtId, 'en')}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {dept?.name || issue.categoryId}
                    </td>
                    <td className="px-4 py-3">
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
                    <td className="px-4 py-3">
                      <Badge color={st.tailuxColor} variant="soft">
                        {st.en}
                      </Badge>
                    </td>
                    {isSuperAdmin && (
                      <td className="px-4 py-3">
                        <select
                          value={issue.assignedAdminId || ''}
                          onChange={(e) => {
                            const adm = admins.find((a) => a.id === e.target.value);
                            if (adm) onAssignAdmin(issue.id, adm);
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
                        >
                          <option value="">Unassigned</option>
                          {admins.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name} ({getLocationName(a.districtId, 'en')})
                            </option>
                          ))}
                        </select>
                      </td>
                    )}
                    <td className="px-4 py-3 text-right">
                      <Button
                        color="primary"
                        variant="soft"
                        className="px-2.5 py-1 text-xs"
                        onClick={() => onSelectIssue(issue.id)}
                      >
                        <Eye className="size-3.5" />
                        <span>Manage</span>
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={isSuperAdmin ? 8 : 7}
                    className="px-4 py-10 text-center text-slate-400"
                  >
                    No complaints found for selected filters.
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

export const ReportsAnalyticsPage = ({ issues, departments, districts }) => {
  const deptStats = useMemo(() => {
    return departments.map((dept) => {
      const list = issues.filter((i) => i.categoryId === dept.id);
      const resolved = list.filter((i) => i.status === 'resolved').length;
      const pending = list.filter(
        (i) => i.status !== 'resolved' && i.status !== 'rejected'
      ).length;
      const rejected = list.filter((i) => i.status === 'rejected').length;
      const rate = list.length ? Math.round((resolved / list.length) * 100) : 0;
      return { ...dept, total: list.length, resolved, pending, rejected, rate };
    });
  }, [issues, departments]);

  return (
    <div className="space-y-5">
      <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FileSpreadsheet className="size-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Performance Reports &amp; SLA Analytics
            </h2>
            <p className="text-xs text-slate-500">
              Real-time resolution rate and pending breakdown computed from database records
            </p>
          </div>
        </div>
        <Button color="primary" className="text-xs" onClick={() => exportComplaintsToCsv(issues)}>
          <Download className="size-4" />
          <span>Download Full CSV Report</span>
        </Button>
      </Card>

      <Card className="overflow-hidden p-5">
        <h3 className="mb-3 text-sm font-bold text-slate-900">
          Department SLA Performance Matrix
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">SLA Target</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Pending</th>
                <th className="px-4 py-3 font-semibold">Resolved</th>
                <th className="px-4 py-3 font-semibold">Rejected</th>
                <th className="px-4 py-3 font-semibold">Resolution Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deptStats.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">{d.name}</td>
                  <td className="px-4 py-3 text-slate-600">{d.slaHours} hrs</td>
                  <td className="px-4 py-3 font-bold text-slate-900">{d.total}</td>
                  <td className="px-4 py-3 text-amber-600">{d.pending}</td>
                  <td className="px-4 py-3 text-emerald-600">{d.resolved}</td>
                  <td className="px-4 py-3 text-red-600">{d.rejected}</td>
                  <td className="px-4 py-3">
                    <Badge color={d.rate >= 60 ? 'success' : 'warning'} variant="soft">
                      {d.rate}%
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export const NotificationsPage = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onOpenIssue
}) => {
  const [filter, setFilter] = useState('all');
  const shown = useMemo(
    () =>
      notifications.filter((n) => (filter === 'unread' ? !n.read : true)),
    [notifications, filter]
  );

  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <Bell className="size-5 text-blue-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Notifications ({notifications.filter((n) => !n.read).length} unread)
            </h2>
            <p className="text-xs text-slate-500">
              Portal alerts for complaint registrations, updates &amp; officer actions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={filter === 'all' ? 'filled' : 'outlined'}
            color={filter === 'all' ? 'primary' : 'neutral'}
            className="px-3 py-1.5 text-xs"
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button
            variant={filter === 'unread' ? 'filled' : 'outlined'}
            color={filter === 'unread' ? 'primary' : 'neutral'}
            className="px-3 py-1.5 text-xs"
            onClick={() => setFilter('unread')}
          >
            Unread
          </Button>
          <Button
            variant="soft"
            color="primary"
            className="px-3 py-1.5 text-xs"
            onClick={onMarkAllRead}
          >
            <CheckCheck className="size-3.5" />
            <span>Mark All Read</span>
          </Button>
        </div>
      </div>

      <div className="space-y-2.5">
        {shown.length === 0 ? (
          <p className="py-10 text-center text-xs text-slate-400">
            No notifications to display.
          </p>
        ) : (
          shown.map((n) => (
            <div
              key={n.id}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
                n.read
                  ? 'border-slate-200 bg-white'
                  : 'border-blue-200 bg-blue-50/50'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">{n.title}</span>
                  {!n.read && <Badge color="primary">New</Badge>}
                </div>
                <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                <span className="mt-1 block text-[11px] text-slate-400">
                  {n.createdAt}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {n.issueId && (
                  <Button
                    color="primary"
                    variant="soft"
                    className="px-3 py-1.5 text-xs"
                    onClick={() => {
                      onMarkRead(n.id);
                      onOpenIssue(n.issueId);
                    }}
                  >
                    View Complaint
                  </Button>
                )}
                {!n.read && (
                  <Button
                    color="neutral"
                    variant="outlined"
                    className="px-3 py-1.5 text-xs"
                    onClick={() => onMarkRead(n.id)}
                  >
                    Mark Read
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};

export const AuditLogsPage = ({ auditLogs }) => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const filtered = useMemo(() => {
    return auditLogs.filter((log) => {
      if (roleFilter !== 'all' && log.actorRole !== roleFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${log.action} ${log.actorName} ${log.target} ${log.details}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [auditLogs, search, roleFilter]);

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="mb-4 flex items-center gap-2.5">
          <Shield className="size-5 text-blue-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              System Audit Logs ({filtered.length})
            </h2>
            <p className="text-xs text-slate-500">
              Immutable security &amp; administrative trail across authentication, registrations, and
              status changes
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            prefix={<Search className="size-4" />}
            placeholder="Search action, actor, target..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="all">All Actor Roles</option>
            <option value="super_admin">Super Admin</option>
            <option value="admin">Government Admin</option>
            <option value="citizen">Citizen</option>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <th className="px-4 py-3 font-semibold">Timestamp</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Actor</th>
                <th className="px-4 py-3 font-semibold">Target</th>
                <th className="px-4 py-3 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                    {log.createdAt}
                  </td>
                  <td className="px-4 py-3">
                    <Badge color="primary" variant="soft">
                      {log.action}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {log.actorName}{' '}
                    <span className="text-slate-400">({log.actorRole})</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-700">{log.target}</td>
                  <td className="px-4 py-3 text-slate-600">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export const SystemSettingsPage = ({ settings, onSaveSettings }) => {
  const [draft, setDraft] = useState(settings);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings({
        ...draft,
        defaultSlaHours: Number(draft.defaultSlaHours) || 48
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="max-w-3xl p-6">
      <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Settings className="size-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">System Settings</h2>
          <p className="text-xs text-slate-500">
            Configure portal metadata, SLA thresholds, registration rules, and announcements
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Portal Name"
            value={draft.portalName}
            onChange={(e) => setDraft((s) => ({ ...s, portalName: e.target.value }))}
          />
          <Input
            label="Citizen Helpline Number"
            value={draft.helplineNumber}
            onChange={(e) => setDraft((s) => ({ ...s, helplineNumber: e.target.value }))}
          />
          <Input
            label="Default Resolution SLA (Hours)"
            type="number"
            value={draft.defaultSlaHours}
            onChange={(e) =>
              setDraft((s) => ({ ...s, defaultSlaHours: e.target.value }))
            }
          />
          <Select
            label="Default Portal Language"
            value={draft.defaultLanguage}
            onChange={(e) =>
              setDraft((s) => ({ ...s, defaultLanguage: e.target.value }))
            }
          >
            <option value="en">English</option>
            <option value="te">తెలుగు (Telugu)</option>
          </Select>
        </div>

        <Input
          label="Public Maintenance / Announcement Banner (leave blank to hide)"
          value={draft.maintenanceBanner || ''}
          onChange={(e) =>
            setDraft((s) => ({ ...s, maintenanceBanner: e.target.value }))
          }
          placeholder="e.g. Scheduled grievance sync tonight at 11:00 PM IST"
        />

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <Switch
            checked={draft.allowCitizenSelfRegistration !== false}
            onChange={(e) =>
              setDraft((s) => ({ ...s, allowCitizenSelfRegistration: e.target.checked }))
            }
            label="Allow Citizen Self-Registration on Login Screen"
          />
          <Switch
            checked={draft.requireStrongPasswords !== false}
            onChange={(e) =>
              setDraft((s) => ({ ...s, requireStrongPasswords: e.target.checked }))
            }
            label="Enforce Password Minimum Length Policy"
          />
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" color="primary" disabled={saving}>
            <Save className="size-4" />
            <span>{saving ? 'Saving...' : 'Save System Settings'}</span>
          </Button>
        </div>
      </form>
    </Card>
  );
};

