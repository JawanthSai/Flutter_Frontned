import React, { useMemo, useState } from 'react';
import {
  KeyRound,
  Pencil,
  Power,
  Search,
  Trash2,
  UserPlus,
  X
} from 'lucide-react';
import { getLocationName } from '../../data/apLocations';
import { ADMIN_PERMISSIONS } from '../../data/demoData';
import { Badge, Button, Card, Checkbox, Input, Select } from '../ui';

export const AdminManagementPage = ({
  users,
  districts,
  departments,
  onNavigateRegister,
  onUpdateUser,
  onResetPassword,
  onDeleteUser
}) => {
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [editingAdmin, setEditingAdmin] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const admins = useMemo(() => {
    return users
      .filter((u) => u.role === 'admin')
      .filter((u) => {
        if (districtFilter !== 'all' && u.districtId !== districtFilter) return false;
        if (deptFilter !== 'all' && u.departmentId !== deptFilter) return false;
        if (statusFilter !== 'all' && u.status !== statusFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          const hay = `${u.name} ${u.username} ${u.email} ${u.phone}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [users, search, districtFilter, deptFilter, statusFilter]);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingAdmin) return;
    await onUpdateUser(editingAdmin.id, {
      name: editingAdmin.name,
      email: editingAdmin.email,
      phone: editingAdmin.phone,
      districtId: editingAdmin.districtId,
      departmentId: editingAdmin.departmentId,
      permissions: editingAdmin.permissions,
      status: editingAdmin.status,
      location: {
        ...(editingAdmin.location || { stateId: 'state-ap', locationType: 'rural' }),
        districtId: editingAdmin.districtId
      }
    });
    setEditingAdmin(null);
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    if (!resetTarget || newPassword.length < 6) return;
    await onResetPassword(resetTarget.id, newPassword);
    setResetTarget(null);
    setNewPassword('');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await onDeleteUser(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Government Administrators ({admins.length})
            </h2>
            <p className="text-xs text-slate-500">
              Manage district officers, department assignments, permissions, and account access
            </p>
          </div>
          <Button color="primary" className="text-xs" onClick={onNavigateRegister}>
            <UserPlus className="size-4" />
            <span>Register Government Admin</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <Input
            prefix={<Search className="size-4" />}
            placeholder="Search name, username, email..."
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
                <th className="px-4 py-3 font-semibold">Administrator</th>
                <th className="px-4 py-3 font-semibold">Username</th>
                <th className="px-4 py-3 font-semibold">District</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Permissions</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admins.map((admin) => {
                const deptName =
                  admin.departmentId === 'all'
                    ? 'All Departments'
                    : departments.find((d) => d.id === admin.departmentId)?.name ||
                      admin.departmentId;

                return (
                  <tr key={admin.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{admin.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {admin.email} · {admin.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700">
                      @{admin.username}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {getLocationName(admin.districtId, 'en')}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{deptName}</td>
                    <td className="px-4 py-3">
                      <Badge color="info" variant="soft">
                        {(admin.permissions || []).length} permissions
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        color={admin.status === 'active' ? 'success' : 'error'}
                        variant="soft"
                      >
                        {admin.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          isIcon
                          variant="outlined"
                          color="neutral"
                          className="size-8"
                          title="Edit Administrator"
                          onClick={() => setEditingAdmin({ ...admin })}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          isIcon
                          variant="outlined"
                          color="neutral"
                          className="size-8"
                          title="Reset Password"
                          onClick={() => {
                            setResetTarget(admin);
                            setNewPassword('');
                          }}
                        >
                          <KeyRound className="size-3.5" />
                        </Button>
                        <Button
                          isIcon
                          variant="soft"
                          color={admin.status === 'active' ? 'warning' : 'success'}
                          className="size-8"
                          title={
                            admin.status === 'active'
                              ? 'Deactivate Account'
                              : 'Activate Account'
                          }
                          onClick={() =>
                            onUpdateUser(admin.id, {
                              status: admin.status === 'active' ? 'inactive' : 'active'
                            })
                          }
                        >
                          <Power className="size-3.5" />
                        </Button>
                        <Button
                          isIcon
                          variant="soft"
                          color="error"
                          className="size-8"
                          title="Delete Account"
                          onClick={() => setDeleteTarget(admin)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {admins.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    No administrators match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Edit Admin Modal */}
      {editingAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <Card className="max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Edit Administrator: @{editingAdmin.username}
              </h3>
              <button
                type="button"
                onClick={() => setEditingAdmin(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  value={editingAdmin.name}
                  onChange={(e) =>
                    setEditingAdmin((a) => ({ ...a, name: e.target.value }))
                  }
                />
                <Input
                  label="Email"
                  value={editingAdmin.email}
                  onChange={(e) =>
                    setEditingAdmin((a) => ({ ...a, email: e.target.value }))
                  }
                />
                <Input
                  label="Mobile Number"
                  value={editingAdmin.phone}
                  onChange={(e) =>
                    setEditingAdmin((a) => ({ ...a, phone: e.target.value }))
                  }
                />
                <Select
                  label="Status"
                  value={editingAdmin.status}
                  onChange={(e) =>
                    setEditingAdmin((a) => ({ ...a, status: e.target.value }))
                  }
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Select>
                <Select
                  label="Assigned District"
                  value={editingAdmin.districtId}
                  onChange={(e) =>
                    setEditingAdmin((a) => ({ ...a, districtId: e.target.value }))
                  }
                >
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </Select>
                <Select
                  label="Assigned Department"
                  value={editingAdmin.departmentId}
                  onChange={(e) =>
                    setEditingAdmin((a) => ({ ...a, departmentId: e.target.value }))
                  }
                >
                  <option value="all">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="mb-2 text-xs font-bold text-slate-700">Permissions</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ADMIN_PERMISSIONS.map((perm) => {
                    const checked = (editingAdmin.permissions || []).includes(perm.id);
                    return (
                      <Checkbox
                        key={perm.id}
                        checked={checked}
                        label={perm.label}
                        onChange={() =>
                          setEditingAdmin((a) => ({
                            ...a,
                            permissions: checked
                              ? (a.permissions || []).filter((p) => p !== perm.id)
                              : [...(a.permissions || []), perm.id]
                          }))
                        }
                      />
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  color="neutral"
                  variant="outlined"
                  onClick={() => setEditingAdmin(null)}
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

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <Card className="w-full max-w-md p-6">
            <h3 className="text-base font-bold text-slate-900">
              Reset Password for {resetTarget.name}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Set a new temporary password for @{resetTarget.username}.
            </p>
            <form onSubmit={handleConfirmReset} className="mt-4 space-y-4">
              <Input
                label="New Password (min 6 chars)"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
              <div className="flex justify-end gap-2">
                <Button
                  color="neutral"
                  variant="outlined"
                  onClick={() => setResetTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  color="primary"
                  disabled={newPassword.length < 6}
                >
                  Reset Password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <Card className="w-full max-w-md p-6">
            <h3 className="text-base font-bold text-slate-900">
              Confirm Account Deletion
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Are you sure you want to permanently delete administrator{' '}
              <strong>{deleteTarget.name}</strong> (@{deleteTarget.username})? This action
              cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                color="neutral"
                variant="outlined"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button color="error" onClick={handleConfirmDelete}>
                Delete Administrator
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

