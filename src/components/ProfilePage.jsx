import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Globe2,
  KeyRound,
  LogOut,
  MapPin,
  Pencil,
  Save,
  ShieldCheck,
  User
} from 'lucide-react';
import { getLocationName } from '../data/apLocations';
import { changeOwnPassword, formatRoleLabel } from '../services/civicBackend';
import { ChainedLocationPicker } from './ChainedLocationPicker';
import { Avatar, Badge, Button, Card, Input } from './ui';

export const ProfilePage = ({
  user,
  language,
  initialTab = 'view',
  departments = [],
  onChangeLanguage,
  onUpdateProfile,
  onLogout,
  onToast
}) => {
  const [tab, setTab] = useState(initialTab);
  const [name, setName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [draftLocation, setDraftLocation] = useState(user.location);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setName(user.name || '');
    setPhone(user.phone || '');
    setDraftLocation(user.location);
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      onToast('Full name is required');
      return;
    }
    setSavingProfile(true);
    try {
      await onUpdateProfile({
        name: name.trim(),
        phone: phone.trim(),
        userType: draftLocation.locationType,
        districtId:
          user.role === 'super_admin' ? 'all' : draftLocation.districtId,
        location: draftLocation
      });
      onToast('Profile details updated successfully');
      setTab('view');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (!currentPassword) {
      setPwdError('Enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setPwdError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('New password and confirmation do not match.');
      return;
    }

    setSavingPwd(true);
    try {
      await changeOwnPassword({ user, currentPassword, newPassword });
      setPwdSuccess('Your password has been updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onToast('Password updated');
    } catch (err) {
      setPwdError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setSavingPwd(false);
    }
  };

  const deptLabel =
    user.departmentId === 'all' || !user.departmentId
      ? 'All Departments'
      : departments.find((d) => d.id === user.departmentId)?.name ||
        user.departmentId;

  const districtLabel =
    user.districtId === 'all'
      ? 'All 28 AP Districts'
      : getLocationName(user.districtId || user.location?.districtId, language);

  return (
    <div className="space-y-5">
      {/* Profile Summary Header */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} size={14} initialColor="primary" />
            <div>
              <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
              <p className="text-xs text-slate-500">
                @{user.username || 'user'} · {user.email} · {user.phone || 'No phone'}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge
                  color={
                    user.role === 'super_admin'
                      ? 'warning'
                      : user.role === 'admin'
                        ? 'info'
                        : 'primary'
                  }
                  variant="soft"
                >
                  {user.role === 'super_admin' ? (
                    <Crown className="size-3" />
                  ) : user.role === 'admin' ? (
                    <ShieldCheck className="size-3" />
                  ) : (
                    <User className="size-3" />
                  )}
                  <span>{formatRoleLabel(user.role, language)}</span>
                </Badge>
                <Badge color="success" variant="soft">
                  {user.status === 'inactive' ? 'Inactive' : 'Active Account'}
                </Badge>
              </div>
            </div>
          </div>

          <Button color="error" variant="soft" onClick={onLogout}>
            <LogOut className="size-4" />
            <span>Logout</span>
          </Button>
        </div>

        {/* Profile Sub-Navigation Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <Button
            variant={tab === 'view' ? 'filled' : 'outlined'}
            color={tab === 'view' ? 'primary' : 'neutral'}
            className="px-3.5 py-1.5 text-xs"
            onClick={() => setTab('view')}
          >
            <User className="size-3.5" />
            <span>View Profile</span>
          </Button>
          <Button
            variant={tab === 'edit' ? 'filled' : 'outlined'}
            color={tab === 'edit' ? 'primary' : 'neutral'}
            className="px-3.5 py-1.5 text-xs"
            onClick={() => setTab('edit')}
          >
            <Pencil className="size-3.5" />
            <span>Edit Profile</span>
          </Button>
          <Button
            variant={tab === 'password' ? 'filled' : 'outlined'}
            color={tab === 'password' ? 'primary' : 'neutral'}
            className="px-3.5 py-1.5 text-xs"
            onClick={() => setTab('password')}
          >
            <KeyRound className="size-3.5" />
            <span>Change Password</span>
          </Button>
          <Button
            variant={tab === 'account' ? 'filled' : 'outlined'}
            color={tab === 'account' ? 'primary' : 'neutral'}
            className="px-3.5 py-1.5 text-xs"
            onClick={() => setTab('account')}
          >
            <ShieldCheck className="size-3.5" />
            <span>Account Information</span>
          </Button>
        </div>
      </Card>

      {tab === 'view' && (
        <Card className="p-6">
          <h3 className="mb-4 text-base font-bold text-slate-900">Profile Details</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">Full Name</div>
              <div className="mt-0.5 text-sm font-semibold text-slate-900">{user.name}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">Email Address</div>
              <div className="mt-0.5 text-sm font-semibold text-slate-900">
                {user.email || '—'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">Mobile Number</div>
              <div className="mt-0.5 text-sm font-semibold text-slate-900">
                {user.phone || '—'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">District Scope</div>
              <div className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <MapPin className="size-3.5 text-blue-600" />
                <span>{districtLabel}</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">Department</div>
              <div className="mt-0.5 text-sm font-semibold text-slate-900">{deptLabel}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="text-xs text-slate-500">Preferred Language</div>
              <div className="mt-1 flex items-center gap-2">
                <Button
                  variant={language === 'en' ? 'filled' : 'outlined'}
                  color={language === 'en' ? 'primary' : 'neutral'}
                  className="px-2.5 py-1 text-xs"
                  onClick={() => onChangeLanguage('en')}
                >
                  <Globe2 className="size-3" />
                  <span>English</span>
                </Button>
                <Button
                  variant={language === 'te' ? 'filled' : 'outlined'}
                  color={language === 'te' ? 'primary' : 'neutral'}
                  className="px-2.5 py-1 text-xs"
                  onClick={() => onChangeLanguage('te')}
                >
                  తెలుగు
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {tab === 'edit' && (
        <Card className="p-6">
          <h3 className="mb-4 text-base font-bold text-slate-900">Edit Profile</h3>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label="Mobile Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            {user.role === 'citizen' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-3 text-xs font-bold text-slate-700">
                  Update Residential Jurisdiction
                </p>
                <ChainedLocationPicker
                  language={language}
                  value={draftLocation}
                  onChange={setDraftLocation}
                />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button color="neutral" variant="outlined" onClick={() => setTab('view')}>
                Cancel
              </Button>
              <Button type="submit" color="primary" disabled={savingProfile}>
                <Save className="size-4" />
                <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
              </Button>
            </div>
          </form>
        </Card>
      )}

      {tab === 'password' && (
        <Card className="max-w-xl p-6">
          <h3 className="mb-1 text-base font-bold text-slate-900">Change Password</h3>
          <p className="mb-4 text-xs text-slate-500">
            Update your account password securely.
          </p>
          <form onSubmit={handleChangePassword} className="space-y-3.5">
            {pwdError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {pwdError}
              </div>
            )}
            {pwdSuccess && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>{pwdSuccess}</span>
              </div>
            )}
            <Input
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              label="New Password (min 6 characters)"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <div className="flex justify-end pt-2">
              <Button type="submit" color="primary" disabled={savingPwd}>
                <KeyRound className="size-4" />
                <span>{savingPwd ? 'Updating...' : 'Update Password'}</span>
              </Button>
            </div>
          </form>
        </Card>
      )}

      {tab === 'account' && (
        <Card className="p-6">
          <h3 className="mb-4 text-base font-bold text-slate-900">Account Information</h3>
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-3.5">
              <span className="text-slate-400">Account UID</span>
              <p className="mt-0.5 font-mono font-semibold text-slate-800">{user.id}</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <span className="text-slate-400">Username</span>
              <p className="mt-0.5 font-mono font-semibold text-slate-800">
                @{user.username || '—'}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <span className="text-slate-400">Assigned Role</span>
              <p className="mt-0.5 font-semibold text-slate-800">
                {formatRoleLabel(user.role, language)}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <span className="text-slate-400">Jurisdiction &amp; Department</span>
              <p className="mt-0.5 font-semibold text-slate-800">
                {districtLabel} · {deptLabel}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <span className="text-slate-400">Created On</span>
              <p className="mt-0.5 font-semibold text-slate-800">
                {user.createdAt || '—'}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <span className="text-slate-400">Last Sign-In</span>
              <p className="mt-0.5 font-semibold text-slate-800">
                {user.lastLoginAt || 'Current session'}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-2 text-xs font-bold text-slate-700">Granted Permissions</div>
            <div className="flex flex-wrap gap-2">
              {(user.permissions || []).map((perm) => (
                <Badge key={perm} color="primary" variant="soft">
                  {perm}
                </Badge>
              ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

