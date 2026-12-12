import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus
} from 'lucide-react';
import { ADMIN_PERMISSIONS, CITIZEN_CATEGORIES } from '../../data/demoData';
import { ChainedLocationPicker } from '../ChainedLocationPicker';
import { Button, Card, Checkbox, Input, Select } from '../ui';

export const RegistrationManagementPage = ({
  initialTab = 'admin',
  districts,
  departments,
  onRegisterUser,
  onDoneNavigate
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Government Admin Form State
  const [adminForm, setAdminForm] = useState({
    name: '',
    email: '',
    phone: '',
    username: '',
    password: '',
    districtId: districts[0]?.id || 'dist-ntr',
    departmentId: 'all',
    permissions: ['view_issues', 'update_status', 'add_notes'],
    status: 'active'
  });
  const [showAdminPwd, setShowAdminPwd] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [adminSuccess, setAdminSuccess] = useState('');
  const [adminSubmitting, setAdminSubmitting] = useState(false);

  // Citizen Form State
  const [citizenForm, setCitizenForm] = useState({
    name: '',
    email: '',
    phone: '',
    username: '',
    password: '',
    citizenCategory: 'General',
    status: 'active',
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-ntr',
      mandalId: 'mnd-reddygudem',
      villageId: 'vlg-reddygudem',
      pincode: '521215'
    }
  });
  const [showCitizenPwd, setShowCitizenPwd] = useState(false);
  const [citizenError, setCitizenError] = useState('');
  const [citizenSuccess, setCitizenSuccess] = useState('');
  const [citizenSubmitting, setCitizenSubmitting] = useState(false);

  const togglePermission = (permId) => {
    setAdminForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permId)
        ? prev.permissions.filter((p) => p !== permId)
        : [...prev.permissions, permId]
    }));
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setAdminError('');
    setAdminSuccess('');

    if (!adminForm.name.trim() || !adminForm.username.trim() || !adminForm.email.trim()) {
      setAdminError('Name, Username, and Email Address are required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminForm.email.trim())) {
      setAdminError('Please enter a valid email address.');
      return;
    }
    if (adminForm.phone.replace(/\D/g, '').length < 10) {
      setAdminError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (adminForm.password.length < 6) {
      setAdminError('Password must be at least 6 characters.');
      return;
    }

    setAdminSubmitting(true);
    try {
      const created = await onRegisterUser({
        name: adminForm.name.trim(),
        username: adminForm.username.trim(),
        email: adminForm.email.trim(),
        phone: `+91 ${adminForm.phone.replace(/\D/g, '').slice(-10)}`,
        password: adminForm.password,
        role: 'admin',
        districtId: adminForm.districtId,
        departmentId: adminForm.departmentId,
        permissions: adminForm.permissions,
        status: adminForm.status
      });
      setAdminSuccess(
        `Government Administrator "${created.name}" (@${created.username}) registered successfully.`
      );
      setAdminForm((prev) => ({
        ...prev,
        name: '',
        email: '',
        phone: '',
        username: '',
        password: ''
      }));
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setAdminSubmitting(false);
    }
  };

  const handleCitizenSubmit = async (e) => {
    e.preventDefault();
    setCitizenError('');
    setCitizenSuccess('');

    if (!citizenForm.name.trim() || !citizenForm.email.trim()) {
      setCitizenError('Citizen full name and Email ID are required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(citizenForm.email.trim())) {
      setCitizenError('Please enter a valid email address.');
      return;
    }
    if (!citizenForm.location.districtId) {
      setCitizenError('Please select a district for the citizen.');
      return;
    }
    if (citizenForm.password.length < 6) {
      setCitizenError('Password must be at least 6 characters.');
      return;
    }

    setCitizenSubmitting(true);
    try {
      const username =
        citizenForm.username.trim() ||
        citizenForm.email.split('@')[0].replace(/[^a-z0-9_]/gi, '_');

      const created = await onRegisterUser({
        name: citizenForm.name.trim(),
        username,
        email: citizenForm.email.trim(),
        phone: `+91 ${citizenForm.phone.replace(/\D/g, '').slice(-10) || '9876543210'}`,
        password: citizenForm.password,
        role: 'citizen',
        districtId: citizenForm.location.districtId,
        citizenCategory: citizenForm.citizenCategory,
        status: citizenForm.status,
        location: citizenForm.location
      });
      setCitizenSuccess(
        `Citizen "${created.name}" (${created.email}) registered and saved to database.`
      );
      setCitizenForm((prev) => ({
        ...prev,
        name: '',
        email: '',
        phone: '',
        username: '',
        password: ''
      }));
    } catch (err) {
      setCitizenError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setCitizenSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Tab Switcher */}
      <div className="inline-flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-soft">
        <Button
          color={activeTab === 'admin' ? 'primary' : 'neutral'}
          variant={activeTab === 'admin' ? 'filled' : 'flat'}
          className="px-4 py-2 text-xs"
          onClick={() => setActiveTab('admin')}
        >
          <ShieldCheck className="size-4" />
          <span>Government Administrator Registration</span>
        </Button>
        <Button
          color={activeTab === 'citizen' ? 'primary' : 'neutral'}
          variant={activeTab === 'citizen' ? 'filled' : 'flat'}
          className="px-4 py-2 text-xs"
          onClick={() => setActiveTab('citizen')}
        >
          <UserPlus className="size-4" />
          <span>Citizen Registration</span>
        </Button>
      </div>

      {activeTab === 'admin' ? (
        <Card className="p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Register New Government Administrator
              </h2>
              <p className="text-xs text-slate-500">
                Assign district jurisdiction, government department, role permissions, and
                username credentials.
              </p>
            </div>
            <Button
              color="neutral"
              variant="outlined"
              className="text-xs"
              onClick={() => onDoneNavigate?.('admins')}
            >
              View All Administrators
            </Button>
          </div>

          <form onSubmit={handleAdminSubmit} className="space-y-5">
            {adminError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {adminError}
              </div>
            )}
            {adminSuccess && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>{adminSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Administrator Full Name *"
                prefix={<User className="size-4" />}
                placeholder="e.g. K. Venkata Subba Rao"
                value={adminForm.name}
                onChange={(e) => setAdminForm((f) => ({ ...f, name: e.target.value }))}
              />
              <Input
                label="Official Username (used to sign in) *"
                prefix={<ShieldCheck className="size-4" />}
                placeholder="e.g. admin_guntur"
                value={adminForm.username}
                onChange={(e) =>
                  setAdminForm((f) => ({
                    ...f,
                    username: e.target.value.toLowerCase().replace(/\s+/g, '_')
                  }))
                }
              />
              <Input
                label="Official Email Address *"
                type="email"
                prefix={<Mail className="size-4" />}
                placeholder="officer@apcivic.gov.in"
                value={adminForm.email}
                onChange={(e) => setAdminForm((f) => ({ ...f, email: e.target.value }))}
              />
              <Input
                label="Mobile Number *"
                type="tel"
                maxLength={10}
                prefix={<Phone className="size-4" />}
                placeholder="9848012345"
                value={adminForm.phone}
                onChange={(e) =>
                  setAdminForm((f) => ({
                    ...f,
                    phone: e.target.value.replace(/[^0-9]/g, '')
                  }))
                }
              />
              <Input
                label="Initial Password *"
                type={showAdminPwd ? 'text' : 'password'}
                prefix={<Lock className="size-4" />}
                suffix={
                  <button
                    type="button"
                    className="pointer-events-auto text-slate-400 hover:text-slate-700"
                    onClick={() => setShowAdminPwd((v) => !v)}
                  >
                    {showAdminPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                }
                placeholder="Minimum 6 characters"
                value={adminForm.password}
                onChange={(e) => setAdminForm((f) => ({ ...f, password: e.target.value }))}
              />
              <Select
                label="Account Status"
                value={adminForm.status}
                onChange={(e) => setAdminForm((f) => ({ ...f, status: e.target.value }))}
              >
                <option value="active">Active (Immediate Login Enabled)</option>
                <option value="inactive">Inactive (Suspended)</option>
              </Select>
              <Select
                label="Assigned District (28 AP Districts) *"
                value={adminForm.districtId}
                onChange={(e) => setAdminForm((f) => ({ ...f, districtId: e.target.value }))}
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.region})
                  </option>
                ))}
              </Select>
              <Select
                label="Assigned Government Department *"
                value={adminForm.departmentId}
                onChange={(e) =>
                  setAdminForm((f) => ({ ...f, departmentId: e.target.value }))
                }
              >
                <option value="all">All Departments (District Nodal Admin)</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="mb-2.5 text-xs font-bold text-slate-800">
                Role Permissions (District-Scoped)
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ADMIN_PERMISSIONS.map((perm) => (
                  <div
                    key={perm.id}
                    className="rounded-lg border border-slate-200 bg-white p-2.5"
                  >
                    <Checkbox
                      checked={adminForm.permissions.includes(perm.id)}
                      onChange={() => togglePermission(perm.id)}
                      label={<span className="font-semibold text-slate-800">{perm.label}</span>}
                    />
                    <p className="mt-1 pl-6 text-[11px] text-slate-500">{perm.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="submit"
                color="primary"
                disabled={adminSubmitting}
                className="px-6"
              >
                <UserPlus className="size-4" />
                <span>
                  {adminSubmitting ? 'Registering Admin...' : 'Register Government Admin'}
                </span>
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card className="p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Register New Citizen</h2>
              <p className="text-xs text-slate-500">
                Add a citizen record directly from the Super Admin desk with full district &amp;
                category details.
              </p>
            </div>
            <Button
              color="neutral"
              variant="outlined"
              className="text-xs"
              onClick={() => onDoneNavigate?.('citizens')}
            >
              View All Citizens
            </Button>
          </div>

          <form onSubmit={handleCitizenSubmit} className="space-y-5">
            {citizenError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {citizenError}
              </div>
            )}
            {citizenSuccess && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>{citizenSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Citizen Full Name *"
                prefix={<User className="size-4" />}
                placeholder="e.g. Suresh Babu"
                value={citizenForm.name}
                onChange={(e) => setCitizenForm((f) => ({ ...f, name: e.target.value }))}
              />
              <Input
                label="Email Address *"
                type="email"
                prefix={<Mail className="size-4" />}
                placeholder="citizen@example.com"
                value={citizenForm.email}
                onChange={(e) => setCitizenForm((f) => ({ ...f, email: e.target.value }))}
              />
              <Input
                label="Mobile Number"
                type="tel"
                maxLength={10}
                prefix={<Phone className="size-4" />}
                placeholder="9876543210"
                value={citizenForm.phone}
                onChange={(e) =>
                  setCitizenForm((f) => ({
                    ...f,
                    phone: e.target.value.replace(/[^0-9]/g, '')
                  }))
                }
              />
              <Select
                label="Citizen Category"
                value={citizenForm.citizenCategory}
                onChange={(e) =>
                  setCitizenForm((f) => ({ ...f, citizenCategory: e.target.value }))
                }
              >
                {CITIZEN_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
              <Input
                label="Username (optional)"
                prefix={<User className="size-4" />}
                placeholder="Auto-generated from email if blank"
                value={citizenForm.username}
                onChange={(e) =>
                  setCitizenForm((f) => ({
                    ...f,
                    username: e.target.value.toLowerCase().replace(/\s+/g, '_')
                  }))
                }
              />
              <Input
                label="Password *"
                type={showCitizenPwd ? 'text' : 'password'}
                prefix={<Lock className="size-4" />}
                suffix={
                  <button
                    type="button"
                    className="pointer-events-auto text-slate-400 hover:text-slate-700"
                    onClick={() => setShowCitizenPwd((v) => !v)}
                  >
                    {showCitizenPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                }
                placeholder="Minimum 6 characters"
                value={citizenForm.password}
                onChange={(e) =>
                  setCitizenForm((f) => ({ ...f, password: e.target.value }))
                }
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="mb-3 text-xs font-bold text-slate-800">
                Citizen Residential Jurisdiction
              </p>
              <ChainedLocationPicker
                language="en"
                value={citizenForm.location}
                onChange={(loc) => setCitizenForm((f) => ({ ...f, location: loc }))}
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                color="primary"
                disabled={citizenSubmitting}
                className="px-6"
              >
                <UserPlus className="size-4" />
                <span>
                  {citizenSubmitting ? 'Registering Citizen...' : 'Register Citizen'}
                </span>
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
};

