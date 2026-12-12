import React, { useMemo, useState } from 'react';
import {
  Eye,
  Pencil,
  Power,
  Search,
  UserPlus,
  X
} from 'lucide-react';
import { getLocationName } from '../../data/apLocations';
import { CITIZEN_CATEGORIES } from '../../data/demoData';
import { Badge, Button, Card, Input, Select } from '../ui';

export const CitizenManagementPage = ({
  users,
  issues,
  districts,
  onNavigateRegister,
  onUpdateUser
}) => {
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [viewingCitizen, setViewingCitizen] = useState(null);
  const [editingCitizen, setEditingCitizen] = useState(null);

  const citizens = useMemo(() => {
    return users
      .filter((u) => u.role === 'citizen')
      .filter((u) => {
        const distId = u.districtId || u.location?.districtId;
        if (districtFilter !== 'all' && distId !== districtFilter) return false;
        if (categoryFilter !== 'all' && (u.citizenCategory || 'General') !== categoryFilter) {
          return false;
        }
        if (statusFilter !== 'all' && u.status !== statusFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          const hay = `${u.name} ${u.email} ${u.phone} ${u.username || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [users, search, districtFilter, categoryFilter, statusFilter]);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingCitizen) return;
    await onUpdateUser(editingCitizen.id, {
      name: editingCitizen.name,
      email: editingCitizen.email,
      phone: editingCitizen.phone,
      citizenCategory: editingCitizen.citizenCategory,
      districtId: editingCitizen.districtId,
      status: editingCitizen.status,
      location: {
        ...(editingCitizen.location || { stateId: 'state-ap', locationType: 'rural' }),
        districtId: editingCitizen.districtId
      }
    });
    setEditingCitizen(null);
  };

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Registered Citizens ({citizens.length})
            </h2>
            <p className="text-xs text-slate-500">
              View self-registered and portal-registered citizens across all 28 districts
            </p>
          </div>
          <Button color="primary" className="text-xs" onClick={onNavigateRegister}>
            <UserPlus className="size-4" />
            <span>Register New Citizen</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <Input
            prefix={<Search className="size-4" />}
            placeholder="Search citizen name, email, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)}>
            <option value="all">All 28 Districts</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
          <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All Categories</option>
            {CITIZEN_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <th className="px-4 py-3 font-semibold">Citizen Name</th>
                <th className="px-4 py-3 font-semibold">Contact</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">District</th>
                <th className="px-4 py-3 font-semibold">Complaints</th>
                <th className="px-4 py-3 font-semibold">Registered On</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {citizens.map((c) => {
                const distId = c.districtId || c.location?.districtId;
                const complaintCount = issues.filter((i) => i.createdBy === c.id).length;

                return (
                  <tr key={c.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{c.name}</div>
                      <div className="text-[11px] text-slate-400">
                        @{c.username || c.id}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <div>{c.email}</div>
                      <div className="text-[11px] text-slate-500">{c.phone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge color="info" variant="soft">
                        {c.citizenCategory || 'General'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {getLocationName(distId, 'en')}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      {complaintCount}
                    </td>
                    <td className="px-4 py-3 text-slate-500">{c.createdAt || '—'}</td>
                    <td className="px-4 py-3">
                      <Badge
                        color={c.status === 'active' ? 'success' : 'error'}
                        variant="soft"
                      >
                        {c.status || 'active'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          isIcon
                          variant="outlined"
                          color="neutral"
                          className="size-8"
                          title="View Details"
                          onClick={() => setViewingCitizen(c)}
                        >
                          <Eye className="size-3.5" />
                        </Button>
                        <Button
                          isIcon
                          variant="outlined"
                          color="neutral"
                          className="size-8"
                          title="Edit Citizen"
                          onClick={() =>
                            setEditingCitizen({
                              ...c,
                              districtId: distId || 'dist-ntr',
                              citizenCategory: c.citizenCategory || 'General'
                            })
                          }
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          isIcon
                          variant="soft"
                          color={c.status === 'active' ? 'warning' : 'success'}
                          className="size-8"
                          title={
                            c.status === 'active'
                              ? 'Deactivate Citizen'
                              : 'Activate Citizen'
                          }
                          onClick={() =>
                            onUpdateUser(c.id, {
                              status: c.status === 'active' ? 'inactive' : 'active'
                            })
                          }
                        >
                          <Power className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {citizens.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                    No citizens match your search or district filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* View Citizen Details Modal */}
      {viewingCitizen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <Card className="w-full max-w-lg p-6">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Citizen Registration Details
              </h3>
              <button
                type="button"
                onClick={() => setViewingCitizen(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-slate-50 p-3">
                <span className="text-slate-400">Full Name</span>
                <p className="mt-0.5 font-semibold text-slate-900">{viewingCitizen.name}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <span className="text-slate-400">Category</span>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {viewingCitizen.citizenCategory || 'General'}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <span className="text-slate-400">Email</span>
                <p className="mt-0.5 font-semibold text-slate-900">{viewingCitizen.email}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <span className="text-slate-400">Phone</span>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {viewingCitizen.phone || '—'}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <span className="text-slate-400">District</span>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {getLocationName(
                    viewingCitizen.districtId || viewingCitizen.location?.districtId,
                    'en'
                  )}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <span className="text-slate-400">Area Type / Pincode</span>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {viewingCitizen.userType} · {viewingCitizen.location?.pincode || '—'}
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <Button color="primary" onClick={() => setViewingCitizen(null)}>
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Edit Citizen Modal */}
      {editingCitizen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <Card className="w-full max-w-lg p-6">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Edit Citizen Information</h3>
              <button
                type="button"
                onClick={() => setEditingCitizen(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="size-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <Input
                label="Full Name"
                value={editingCitizen.name}
                onChange={(e) =>
                  setEditingCitizen((c) => ({ ...c, name: e.target.value }))
                }
              />
              <Input
                label="Email"
                value={editingCitizen.email}
                onChange={(e) =>
                  setEditingCitizen((c) => ({ ...c, email: e.target.value }))
                }
              />
              <Input
                label="Phone"
                value={editingCitizen.phone}
                onChange={(e) =>
                  setEditingCitizen((c) => ({ ...c, phone: e.target.value }))
                }
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Select
                  label="Category"
                  value={editingCitizen.citizenCategory}
                  onChange={(e) =>
                    setEditingCitizen((c) => ({ ...c, citizenCategory: e.target.value }))
                  }
                >
                  {CITIZEN_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </Select>
                <Select
                  label="District"
                  value={editingCitizen.districtId}
                  onChange={(e) =>
                    setEditingCitizen((c) => ({ ...c, districtId: e.target.value }))
                  }
                >
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </Select>
              </div>
              <Select
                label="Account Status"
                value={editingCitizen.status}
                onChange={(e) =>
                  setEditingCitizen((c) => ({ ...c, status: e.target.value }))
                }
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Select>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  color="neutral"
                  variant="outlined"
                  onClick={() => setEditingCitizen(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" color="primary">
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

