import React, { useMemo } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Compass, Crown, FilePlus2, ListChecks, MapPin, ShieldCheck, UserCircle2 } from 'lucide-react';
import { AP_DISTRICT_POINTS, getLocationName } from '../data/apLocations';
import { CATEGORIES as CATEGORY_LIST } from '../data/demoData';
import { STATUS_META, UI_COPY } from '../data/i18n';
import { formatRoleLabel } from '../services/civicBackend';
import { Badge, Button, Card, Progress } from './ui';
export const HomeScreen = ({ language, user, issues, focusedDistrictId, interactiveMapMode, onToggleInteractiveMap, onFocusDistrict, onNavigate, onOpenDistrictIssues }) => {
    const t = UI_COPY[language];
    const metrics = useMemo(() => {
        const total = issues.length;
        const resolved = issues.filter((i) => i.status === 'resolved').length;
        const high = issues.filter((i) => i.severity === 'high' && i.status !== 'resolved').length;
        const active = total - resolved;
        const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
        return { total, active, resolved, high, resolutionRate };
    }, [issues]);
    const districtSummary = useMemo(() => {
        return AP_DISTRICT_POINTS.filter((d) => user.role === 'admin'
            ? issues.some((i) => i.location.districtId === d.id) || d.id === user.location.districtId
            : issues.some((i) => i.location.districtId === d.id) || d.hub)
            .map((d) => {
            const list = issues.filter((i) => i.location.districtId === d.id);
            const resolvedCount = list.filter((i) => i.status === 'resolved').length;
            return {
                ...d,
                count: list.length,
                highCount: list.filter((i) => i.severity === 'high').length,
                progress: list.length ? Math.round((resolvedCount / list.length) * 100) : 0
            };
        })
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);
    }, [issues, user.role, user.location.districtId]);
    const mandalOrCity = user.location.locationType === 'rural'
        ? getLocationName(user.location.mandalId, language)
        : getLocationName(user.location.cityId, language);
    const userPlace = user.location.locationType === 'rural'
        ? `${getLocationName(user.location.villageId, language)}, ${mandalOrCity}`
        : `${getLocationName(user.location.areaId, language)}, ${mandalOrCity}`;
    const isCitizen = user.role === 'citizen';
    return (<div className="space-y-5">
      {/* Hero Card */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {user.role === 'super_admin' ? (<Badge color="warning" variant="soft">
                  <Crown className="size-3"/>
                  <span>
                    {language === 'te'
                    ? 'రాష్ట్ర సూపర్ అడ్మిన్ · మొత్తం 28 జిల్లాలు'
                    : 'State Super Admin · All 28 Districts'}
                  </span>
                </Badge>) : user.role === 'admin' ? (<Badge color="secondary" variant="soft">
                  <ShieldCheck className="size-3"/>
                  <span>
                    {language === 'te'
                    ? `మండల అడ్మిన్ · ${mandalOrCity}`
                    : `Mandal Admin · ${mandalOrCity}`}
                  </span>
                </Badge>) : (<Badge color="secondary" variant="soft">
                  {user.userType === 'rural' ? t.rural : t.urban}
                </Badge>)}
              <Badge color="info" variant="outlined">
                <MapPin className="size-3"/> {userPlace} ·{' '}
                {getLocationName(user.location.districtId, language)}
              </Badge>
            </div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              {language === 'te'
            ? `నమస్కారం ${user.name} · ${t.overviewTitle}`
            : `Welcome, ${user.name} · ${t.overviewTitle}`}
            </h2>
            <p className="text-sm text-dark-200">
              {user.role === 'admin'
            ? language === 'te'
                ? `${mandalOrCity} మండల పరిధిలోని అన్ని ప్రజా సమస్యలను సమీక్షించి పరిష్కరించండి`
                : `Review, verify, and update all civic issues assigned to ${mandalOrCity}`
            : user.role === 'super_admin'
                ? language === 'te'
                    ? 'ఆంధ్రప్రదేశ్ రాష్ట్రవ్యాప్తంగా ఉన్న అన్ని 28 జిల్లాల సమస్యలను పర్యవేక్షించండి'
                    : 'Monitor and govern civic issues across all 28 districts of Andhra Pradesh'
                : t.overviewSub}
            </p>
          </div>

          <Button color={interactiveMapMode ? 'secondary' : 'info'} variant="soft" onClick={onToggleInteractiveMap}>
            <Compass className="size-4"/>
            <span>
              {interactiveMapMode
            ? language === 'te'
                ? 'డ్యాష్‌బోర్డ్‌కు తిరిగి వెళ్ళండి'
                : 'Exit Map Focus'
            : language === 'te'
                ? 'AP మ్యాప్‌ను అన్వేషించండి'
                : 'Explore Live AP Map'}
            </span>
          </Button>
        </div>

        {/* Quick Actions */}
        <div className={`mt-5 grid grid-cols-1 gap-3 ${isCitizen ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          <Button color="info" variant="soft" className="justify-start px-4 py-3.5 text-left" onClick={() => onNavigate('issues')}>
            <ListChecks className="size-5 shrink-0"/>
            <div>
              <div className="font-semibold text-white">
                {user.role === 'admin'
            ? language === 'te'
                ? `${mandalOrCity} సమస్యలు`
                : `${mandalOrCity} Mandal Issues`
            : user.role === 'super_admin'
                ? language === 'te'
                    ? 'రాష్ట్రవ్యాప్త సమస్యలు (28 జిల్లాలు)'
                    : 'All State Issues (28 Districts)'
                : t.issues}
              </div>
              <div className="text-xs text-dark-200">{metrics.total} reports</div>
            </div>
          </Button>

          {isCitizen && (<Button color="secondary" variant="soft" className="justify-start px-4 py-3.5 text-left" onClick={() => onNavigate('report')}>
              <FilePlus2 className="size-5 shrink-0"/>
              <div>
                <div className="font-semibold text-white">{t.reportIssue}</div>
                <div className="text-xs text-dark-200">
                  {language === 'te' ? 'ఫోటో / వాయిస్ డెమో' : 'Rural & Urban'}
                </div>
              </div>
            </Button>)}

          <Button color="neutral" variant="soft" className="justify-start px-4 py-3.5 text-left" onClick={() => onNavigate('profile')}>
            <UserCircle2 className="size-5 shrink-0"/>
            <div>
              <div className="font-semibold text-white">{t.profile}</div>
              <div className="text-xs text-dark-200">
                {formatRoleLabel(user.role, language)}
              </div>
            </div>
          </Button>
        </div>
      </Card>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <Activity className="size-5 text-info-lighter"/>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {metrics.total}
          </div>
          <div className="text-xs text-dark-200">{t.totalIssues}</div>
        </Card>

        <Card className="p-4">
          <Compass className="size-5 text-secondary-lighter"/>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {metrics.active}
          </div>
          <div className="text-xs text-dark-200">{t.activeIssues}</div>
        </Card>

        <Card className="p-4">
          <CheckCircle2 className="size-5 text-success-lighter"/>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {metrics.resolved}
          </div>
          <div className="mb-2 text-xs text-dark-200">{t.resolvedIssues}</div>
          <Progress value={metrics.resolutionRate} color="success" isActive/>
        </Card>

        <Card className="p-4">
          <AlertTriangle className="size-5 text-error-lighter"/>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {metrics.high}
          </div>
          <div className="text-xs text-dark-200">{t.highPriority}</div>
        </Card>
      </div>

      {/* Interactive AP District Pulse Cards */}
      <Card className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white">{t.mapPulseTitle}</h3>
            <p className="text-xs text-dark-200">{t.mapPulseHint}</p>
          </div>
          {focusedDistrictId && (<Button color="info" variant="soft" className="px-3 py-1.5 text-xs" onClick={() => onFocusDistrict(null)}>
              {t.allDistricts}
            </Button>)}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {districtSummary.map((d) => {
            const isFocused = focusedDistrictId === d.id;
            return (<div key={d.id} onMouseEnter={() => onFocusDistrict(d.id)} onClick={() => onOpenDistrictIssues(d.id)} className={`cursor-pointer rounded-xl border p-3.5 transition-all ${isFocused
                    ? 'border-info-lighter bg-info/15'
                    : 'border-dark-450/70 bg-dark-800/55 hover:border-info-lighter/60'}`}>
                <div className="flex items-center justify-between gap-2 text-xs text-dark-300">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2 rounded-full" style={{ backgroundColor: d.color }}/>
                    {d.region}
                  </span>
                  {d.highCount > 0 && (<Badge color="error" variant="soft">
                      {d.highCount} high
                    </Badge>)}
                </div>
                <div className="mt-1.5 text-base font-bold text-white">
                  {language === 'te' ? d.nameTe : d.name}
                </div>
                <div className="mt-1 text-xs text-dark-200">
                  {d.count} {language === 'te' ? 'సమస్యలు' : 'issues'}
                </div>
                <Progress value={d.progress} color={d.count > 0 ? 'primary' : 'neutral'} className="mt-2.5 h-1.5"/>
              </div>);
        })}
        </div>
      </Card>

      {/* Recent Activity */}
      <Card className="p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-white">
            {language === 'te' ? 'తాజా ప్రజా ఫిర్యాదులు' : 'Recent Civic Activity'}
          </h3>
          <Button color="info" variant="flat" className="px-3 py-1 text-xs" onClick={() => onNavigate('issues')}>
            {language === 'te' ? 'అన్నీ చూడండి' : 'View all'} →
          </Button>
        </div>

        <div className="space-y-2.5">
          {issues.slice(0, 3).map((issue) => {
            const cat = CATEGORY_LIST.find((c) => c.id === issue.categoryId);
            const st = STATUS_META[issue.status];
            return (<div key={issue.id} onClick={() => onOpenDistrictIssues(issue.location.districtId)} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dark-450/60 bg-dark-800/55 px-4 py-3 transition hover:border-primary-400/60">
                <div>
                  <div className="text-sm font-semibold text-white">
                    {issue.title}
                  </div>
                  <div className="mt-0.5 text-xs text-dark-300">
                    {cat ? (language === 'te' ? cat.nameTe : cat.name) : ''} ·{' '}
                    {getLocationName(issue.location.districtId, language)}
                  </div>
                </div>
                <Badge color={st.tailuxColor} variant="soft">
                  {language === 'te' ? st.te : st.en}
                </Badge>
              </div>);
        })}
        </div>
      </Card>
    </div>);
};
