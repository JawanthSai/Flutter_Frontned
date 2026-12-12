import React, { useMemo } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  FilePlus2,
  FileText,
  ListChecks,
  MapPin,
  Route
} from 'lucide-react';
import { getLocationName } from '../data/apLocations';
import { STATUS_META } from '../data/i18n';
import { Badge, Button, Card } from './ui';

export const CitizenPortalDashboard = ({
  user,
  myIssues,
  departments,
  onSelectIssue,
  onNavigate
}) => {
  const stats = useMemo(() => {
    const total = myIssues.length;
    const resolved = myIssues.filter((i) => i.status === 'resolved').length;
    const pending = myIssues.filter(
      (i) => i.status !== 'resolved' && i.status !== 'rejected'
    ).length;
    return { total, resolved, pending };
  }, [myIssues]);

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge color="primary" variant="soft">
              <MapPin className="size-3" />
              <span>
                {getLocationName(user.location?.districtId, 'en')} ·{' '}
                {user.userType === 'urban' ? 'Urban' : 'Rural'}
              </span>
            </Badge>
            <h2 className="mt-2 text-xl font-bold text-slate-900">
              Welcome, {user.name}
            </h2>
            <p className="text-xs text-slate-500">
              Register civic grievances, monitor official progress, and receive live status
              updates.
            </p>
          </div>
          <Button
            color="primary"
            onClick={() => onNavigate('register-complaint')}
          >
            <FilePlus2 className="size-4" />
            <span>Register New Complaint</span>
          </Button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Button
            color="primary"
            variant="soft"
            className="justify-start px-4 py-3.5 text-left"
            onClick={() => onNavigate('register-complaint')}
          >
            <FilePlus2 className="size-5 shrink-0" />
            <div>
              <div className="text-sm font-bold text-slate-900">Register Complaint</div>
              <div className="text-xs text-slate-500">With Voice Input &amp; Routing</div>
            </div>
          </Button>
          <Button
            color="info"
            variant="soft"
            className="justify-start px-4 py-3.5 text-left"
            onClick={() => onNavigate('complaints')}
          >
            <ListChecks className="size-5 shrink-0" />
            <div>
              <div className="text-sm font-bold text-slate-900">My Complaints</div>
              <div className="text-xs text-slate-500">{stats.total} submitted</div>
            </div>
          </Button>
          <Button
            color="success"
            variant="soft"
            className="justify-start px-4 py-3.5 text-left"
            onClick={() => onNavigate('track')}
          >
            <Route className="size-5 shrink-0" />
            <div>
              <div className="text-sm font-bold text-slate-900">
                Track Complaint Status
              </div>
              <div className="text-xs text-slate-500">{stats.pending} active</div>
            </div>
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">My Total Complaints</span>
            <FileText className="size-5 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.total}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">In Progress / Pending</span>
            <Clock className="size-5 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">{stats.pending}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Resolved</span>
            <CheckCircle2 className="size-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">{stats.resolved}</p>
        </Card>
      </div>

      <Card className="overflow-hidden p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">My Recent Complaints</h3>
          <Button
            color="neutral"
            variant="outlined"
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
                <th className="px-3 py-2.5 font-semibold">Complaint Subject</th>
                <th className="px-3 py-2.5 font-semibold">Department</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Submitted</th>
                <th className="px-3 py-2.5 text-right font-semibold">Track</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myIssues.map((issue) => {
                const dept = departments.find((d) => d.id === issue.categoryId);
                const st = STATUS_META[issue.status] || STATUS_META.reported;
                return (
                  <tr key={issue.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-semibold text-blue-600">{issue.id}</td>
                    <td className="px-3 py-3 font-medium text-slate-900">{issue.title}</td>
                    <td className="px-3 py-3 text-slate-600">{dept?.name || issue.categoryId}</td>
                    <td className="px-3 py-3">
                      <Badge color={st.tailuxColor} variant="soft">
                        {st.en}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-slate-500">{issue.createdAt}</td>
                    <td className="px-3 py-3 text-right">
                      <Button
                        color="primary"
                        variant="soft"
                        className="px-2.5 py-1 text-xs"
                        onClick={() => onSelectIssue(issue.id)}
                      >
                        <Eye className="size-3.5" />
                        <span>Track</span>
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {myIssues.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-slate-400">
                    You have not registered any complaints yet.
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

