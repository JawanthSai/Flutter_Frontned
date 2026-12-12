import React, { useMemo } from 'react';
import {
  CheckCircle2,
  Clock,
  Compass,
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
              View and track only your own submitted complaints from submission to resolution.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              color="neutral"
              variant="outlined"
              onClick={() => onNavigate('live-map')}
            >
              <Compass className="size-4 text-blue-600" />
              <span>Live Application Map</span>
            </Button>
            <Button
              color="primary"
              onClick={() => onNavigate('register-complaint')}
            >
              <FilePlus2 className="size-4" />
              <span>Register New Complaint</span>
            </Button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
              <div className="text-xs text-slate-500">{stats.total} submitted by you</div>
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
          <Button
            color="secondary"
            variant="soft"
            className="justify-start px-4 py-3.5 text-left"
            onClick={() => onNavigate('live-map')}
          >
            <Compass className="size-5 shrink-0" />
            <div>
              <div className="text-sm font-bold text-slate-900">
                Live Application Map
              </div>
              <div className="text-xs text-slate-500">AP 28-District View</div>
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
          <div>
            <h3 className="text-sm font-bold text-slate-900">My Submitted Complaints</h3>
            <p className="text-xs text-slate-500">
              Showing only complaints submitted by {user.name}
            </p>
          </div>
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
                <th className="px-3 py-2.5 font-semibold">Complaint ID</th>
                <th className="px-3 py-2.5 font-semibold">Subject</th>
                <th className="px-3 py-2.5 font-semibold">Category &amp; Assigned Dept</th>
                <th className="px-3 py-2.5 font-semibold">Submitted Date</th>
                <th className="px-3 py-2.5 font-semibold">Latest Update</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 text-right font-semibold">Track</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myIssues.map((issue) => {
                const dept = departments.find((d) => d.id === issue.categoryId);
                const authority =
                  issue.location?.locationType === 'urban'
                    ? dept?.urbanAuthority
                    : dept?.ruralAuthority;
                const latestUpdate =
                  issue.updates && issue.updates.length > 0
                    ? issue.updates[issue.updates.length - 1]
                    : null;
                const st = STATUS_META[issue.status] || STATUS_META.reported;

                return (
                  <tr key={issue.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-semibold text-blue-600">{issue.id}</td>
                    <td className="max-w-[200px] px-3 py-3 font-medium text-slate-900">
                      <div className="truncate">{issue.title}</div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-slate-800">
                        {dept?.name || issue.categoryId}
                      </div>
                      <div className="text-[11px] text-slate-500">{authority || '—'}</div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-slate-500">
                      {issue.createdAt}
                    </td>
                    <td className="max-w-[220px] px-3 py-3">
                      {latestUpdate ? (
                        <div>
                          <div className="truncate text-slate-700">{latestUpdate.note}</div>
                          <div className="text-[10px] text-slate-400">
                            {latestUpdate.changedAt}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">Submitted</span>
                      )}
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
                        <span>Track</span>
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {myIssues.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-8 text-center text-slate-400">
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
