import React, { useMemo, useState } from 'react';
import { Building2, Crown, Filter, MapPin, Search, ShieldCheck, ThumbsUp, UserCheck } from 'lucide-react';
import { getChildLocations, getLocationName } from '../data/apLocations';
import { CATEGORIES } from '../data/demoData';
import { REPORTED_FOR_META, SEVERITY_META, STATUS_META, UI_COPY } from '../data/i18n';
import { getDefaultVoiceLang } from '../hooks/useVoiceInput';
import { VoiceMicControl } from './VoiceMicControl';
import { Badge, Button, Card, Input, Select } from './ui';
export const IssuesScreen = ({ language, user, issues, defaultScopeTab = 'all', selectedDistrictFilter, onChangeDistrictFilter, onSelectIssue, onSupportIssue }) => {
    const t = UI_COPY[language];
    const [scopeTab, setScopeTab] = useState(defaultScopeTab);
    const [statusFilter, setStatusFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [reportedForFilter, setReportedForFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const districts = useMemo(() => getChildLocations('state-ap', 'district'), []);
    const isCitizen = user.role === 'citizen';
    const isAdmin = user.role === 'admin';
    const isSuperAdmin = user.role === 'super_admin';
    const mandalOrCityName = user.location.locationType === 'rural'
        ? getLocationName(user.location.mandalId, language)
        : getLocationName(user.location.cityId, language);
    const filteredIssues = useMemo(() => {
        return issues.filter((issue) => {
            if (isCitizen && scopeTab === 'mine' && issue.createdBy !== user.id)
                return false;
            if (!isCitizen && scopeTab === 'mine' && issue.status === 'resolved')
                return false;
            if (statusFilter !== 'all' && issue.status !== statusFilter)
                return false;
            if (categoryFilter !== 'all' && issue.categoryId !== categoryFilter) {
                return false;
            }
            if (reportedForFilter !== 'all' &&
                issue.reportedFor !== reportedForFilter) {
                return false;
            }
            if (!isAdmin &&
                selectedDistrictFilter !== 'all' &&
                selectedDistrictFilter !== '' &&
                issue.location.districtId !== selectedDistrictFilter) {
                return false;
            }
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const hay = `${issue.title} ${issue.description} ${issue.id}`.toLowerCase();
                if (!hay.includes(q))
                    return false;
            }
            return true;
        });
    }, [
        issues,
        scopeTab,
        isCitizen,
        isAdmin,
        user.id,
        statusFilter,
        categoryFilter,
        reportedForFilter,
        selectedDistrictFilter,
        searchQuery
    ]);
    const clearFilters = () => {
        setScopeTab('all');
        setStatusFilter('all');
        setCategoryFilter('all');
        setReportedForFilter('all');
        setSearchQuery('');
        onChangeDistrictFilter('all');
    };
    return (<div className="space-y-5">
      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">
                {isAdmin
            ? language === 'te'
                ? `${mandalOrCityName} మండల సమస్యలు`
                : `${mandalOrCityName} Mandal Issues`
            : isSuperAdmin
                ? language === 'te'
                    ? 'రాష్ట్రవ్యాప్త సమస్యలు (28 జిల్లాలు)'
                    : 'State-Wide Issues (All 28 Districts)'
                : t.issues}
              </h2>
              {isAdmin && (<Badge color="secondary" variant="soft">
                  <ShieldCheck className="size-3.5"/>
                  <span>
                    {getLocationName(user.location.districtId, language)}
                  </span>
                </Badge>)}
              {isSuperAdmin && (<Badge color="warning" variant="soft">
                  <Crown className="size-3.5"/>
                  <span>
                    {language === 'te' ? 'రాష్ట్ర పర్యవేక్షణ' : 'State Command'}
                  </span>
                </Badge>)}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {isAdmin
            ? language === 'te'
                ? 'మీ మండల / మున్సిపల్ పరిధిలో ఉన్న అన్ని సమస్యలు'
                : `Showing all issues routed to ${mandalOrCityName} (${getLocationName(user.location.districtId, language)})`
            : isSuperAdmin
                ? language === 'te'
                    ? 'ఆంధ్రప్రదేశ్ రాష్ట్రంలోని అన్ని 28 జిల్లాల సమస్యలను ఫిల్టర్ చేసి పర్యవేక్షించండి'
                    : 'All citizen issues across 28 Andhra Pradesh districts'
                : language === 'te'
                    ? 'స్థాయి, విభాగం, జిల్లా మరియు స్థితి ఆధారంగా ఫిల్టర్ చేయండి'
                    : 'Filter by Status, Category, Reported For, and AP District'}
            </p>
          </div>

          <div className="inline-flex gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1">
            <Button variant={scopeTab === 'all' ? 'filled' : 'flat'} color={scopeTab === 'all' ? 'primary' : 'neutral'} className="px-3.5 py-1.5 text-xs" onClick={() => setScopeTab('all')}>
              {isAdmin
            ? language === 'te'
                ? 'మండల సమస్యలన్నీ'
                : 'All Mandal'
            : isSuperAdmin
                ? language === 'te'
                    ? 'రాష్ట్ర సమస్యలన్నీ'
                    : 'All State'
                : t.allReports}
            </Button>
            <Button variant={scopeTab === 'mine' ? 'filled' : 'flat'} color={scopeTab === 'mine' ? 'primary' : 'neutral'} className="px-3.5 py-1.5 text-xs" onClick={() => setScopeTab('mine')}>
              {isCitizen
            ? t.myReports
            : language === 'te'
                ? 'పెండింగ్ / పురోగతి'
                : 'Open / Pending'}
            </Button>
          </div>
        </div>

        <div className={`grid grid-cols-1 gap-3 ${isAdmin ? 'md:grid-cols-4' : 'md:grid-cols-5'}`}>
          <div className="flex items-start gap-1.5">
            <Input rootClassName="flex-1" prefix={<Search className="size-4"/>} placeholder={language === 'te' ? 'సమస్యలను వెతకండి...' : 'Search issues or ID...'} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}/>
            <VoiceMicControl compact continuous={false} voiceLang={getDefaultVoiceLang(language)} uiLanguage={language} onAppendTranscript={(spoken) => setSearchQuery((prev) => (prev ? `${prev.trimEnd()} ${spoken}` : spoken))}/>
          </div>

          {!isAdmin && (<Select value={selectedDistrictFilter || 'all'} onChange={(e) => onChangeDistrictFilter(e.target.value)}>
              <option value="all">{t.allDistricts}</option>
              {districts.map((d) => (<option key={d.id} value={d.id}>
                  {language === 'te' ? d.nameTe : d.name}
                </option>))}
            </Select>)}

          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">
              {language === 'te' ? 'అన్ని స్థితులు' : 'All Statuses'}
            </option>
            {Object.keys(STATUS_META).map((st) => (<option key={st} value={st}>
                {language === 'te' ? STATUS_META[st].te : STATUS_META[st].en}
              </option>))}
          </Select>

          <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">
              {language === 'te' ? 'అన్ని విభాగాలు' : 'All Categories'}
            </option>
            {CATEGORIES.map((c) => (<option key={c.id} value={c.id}>
                {language === 'te' ? c.nameTe : c.name}
              </option>))}
          </Select>

          <Select value={reportedForFilter} onChange={(e) => setReportedForFilter(e.target.value)}>
            <option value="all">
              {language === 'te' ? 'ఎవరి కోసం (అన్నీ)' : 'Reported For: All'}
            </option>
            {Object.keys(REPORTED_FOR_META).map((rf) => (<option key={rf} value={rf}>
                {language === 'te'
                ? REPORTED_FOR_META[rf].te
                : REPORTED_FOR_META[rf].en}
              </option>))}
          </Select>
        </div>
      </Card>

      {filteredIssues.length === 0 ? (<Card className="flex flex-col items-center gap-3 p-10 text-center">
          <Filter className="size-8 text-slate-400"/>
          <h3 className="text-base font-semibold text-slate-900">
            {language === 'te'
                ? 'సరిపోయే సమస్యలు ఏవీ లేవు'
                : 'No matching issues found'}
          </h3>
          <Button color="info" variant="soft" onClick={clearFilters}>
            {language === 'te' ? 'ఫిల్టర్లు తొలగించండి' : 'Reset Filters'}
          </Button>
        </Card>) : (<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredIssues.map((issue) => {
                const cat = CATEGORIES.find((c) => c.id === issue.categoryId);
                const st = STATUS_META[issue.status];
                const sev = SEVERITY_META[issue.severity];
                const rf = REPORTED_FOR_META[issue.reportedFor];
                const authority = issue.location.locationType === 'rural'
                    ? language === 'te'
                        ? cat?.ruralAuthorityTe
                        : cat?.ruralAuthority
                    : language === 'te'
                        ? cat?.urbanAuthorityTe
                        : cat?.urbanAuthority;
                const leaf = issue.location.locationType === 'rural'
                    ? getLocationName(issue.location.villageId, language)
                    : getLocationName(issue.location.areaId, language);
                return (<Card key={issue.id} className="flex flex-col justify-between gap-3.5 p-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge color={st.tailuxColor} variant="soft">
                        {language === 'te' ? st.te : st.en}
                      </Badge>
                      <Badge color={sev.tailuxColor} variant="soft">
                        {language === 'te' ? sev.te : sev.en}
                      </Badge>
                      <Badge color="neutral" variant="outlined">
                        {issue.location.locationType === 'rural'
                        ? t.rural
                        : t.urban}
                      </Badge>
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                      {issue.id}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {issue.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {issue.description}
                    </p>
                  </div>

                  <div className="space-y-1 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="size-3.5 shrink-0 text-blue-600"/>
                      <span>
                        {leaf},{' '}
                        {getLocationName(issue.location.districtId, language)} (
                        {issue.location.pincode})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Building2 className="size-3.5 shrink-0 text-sky-600"/>
                      <span>{authority}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <UserCheck className="size-3.5 shrink-0 text-emerald-600"/>
                      <span>
                        {issue.anonymous
                        ? language === 'te'
                            ? 'అజ్ఞాత పౌరుడు'
                            : 'Anonymous Citizen'
                        : issue.reporterDisplayName}{' '}
                        · {t.reportedFor}: {language === 'te' ? rf.te : rf.en}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-dark-450/60 pt-3">
                  <Button color={issue.supportedByMe ? 'info' : 'neutral'} variant={issue.supportedByMe ? 'soft' : 'outlined'} className="px-3 py-1.5 text-xs" onClick={() => onSupportIssue(issue.id)}>
                    <ThumbsUp className="size-3.5"/>
                    <span>
                      {issue.supportedByMe ? t.supported : t.supportIssue} (
                      {issue.supportCount})
                    </span>
                  </Button>

                  <Button color="primary" isGlow className="px-3.5 py-1.5 text-xs" onClick={() => onSelectIssue(issue.id)}>
                    {t.details} →
                  </Button>
                </div>
              </Card>);
            })}
        </div>)}
    </div>);
};
