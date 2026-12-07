import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  EyeOff,
  Mic,
  Send,
  ThumbsUp
} from 'lucide-react';
import { getLocationName } from '../data/apLocations';
import { CATEGORIES } from '../data/demoData';
import { REPORTED_FOR_META, SEVERITY_META, UI_COPY } from '../data/i18n';
import {
  CivicIssue,
  IssueSeverity,
  Language,
  LocationSelection,
  ReportedFor,
  UserProfile
} from '../types/civic';
import { ChainedLocationPicker } from './ChainedLocationPicker';
import { Badge, Button, Card, Input, Select, Switch, Textarea } from './ui';

interface ReportIssueScreenProps {
  language: Language;
  user: UserProfile;
  existingIssues: CivicIssue[];
  onDistrictHighlight: (districtId: string) => void;
  onCreateIssue: (issue: CivicIssue) => void;
  onSupportExisting: (issueId: string) => void;
  onToast: (msg: string) => void;
}

export const ReportIssueScreen: React.FC<ReportIssueScreenProps> = ({
  language,
  user,
  existingIssues,
  onDistrictHighlight,
  onCreateIssue,
  onSupportExisting,
  onToast
}) => {
  const t = UI_COPY[language];
  const [reportedFor, setReportedFor] = useState<ReportedFor>('self');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [ownArea, setOwnArea] = useState(true);
  const [customLocation, setCustomLocation] = useState<LocationSelection>({
    ...user.location
  });
  const [categoryId, setCategoryId] = useState(CATEGORIES[0].id);
  const [subCategoryId, setSubCategoryId] = useState(
    CATEGORIES[0].subCategories[0].id
  );
  const [severity, setSeverity] = useState<IssueSeverity>('medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [voiceLang, setVoiceLang] = useState<Language>(language);
  const [isRecording, setIsRecording] = useState(false);
  const [anonymous, setAnonymous] = useState(false);
  const [attachedMedia, setAttachedMedia] = useState<string[]>([
    'site_photo_demo.jpg'
  ]);

  const activeCategory = useMemo(
    () => CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0],
    [categoryId]
  );

  const effectiveLocation = ownArea ? user.location : customLocation;

  const potentialDuplicate = useMemo(() => {
    return existingIssues.find(
      (i) =>
        i.status !== 'resolved' &&
        i.categoryId === categoryId &&
        i.location.districtId === effectiveLocation.districtId
    );
  }, [existingIssues, categoryId, effectiveLocation.districtId]);

  const handleCategoryChange = (nextCatId: string) => {
    setCategoryId(nextCatId);
    const cat = CATEGORIES.find((c) => c.id === nextCatId);
    if (cat && cat.subCategories.length > 0) {
      setSubCategoryId(cat.subCategories[0].id);
    }
  };

  const handleVoiceDemo = () => {
    setIsRecording(true);
    setTimeout(() => {
      setIsRecording(false);
      if (voiceLang === 'te') {
        if (!title) {
          setTitle('వీధిలో తాగునీటి పైపులైన్ లీకేజీ సమస్య');
        }
        setDescription((prev) =>
          prev
            ? `${prev}\nమా వీధిలో గత మూడు రోజులుగా తాగునీటి పైపు పగిలి నీరు వృథా అవుతోంది. దయచేసి తక్షణమే మరమ్మతు చేయండి.`
            : 'మా వీధిలో గత మూడు రోజులుగా తాగునీటి పైపు పగిలి నీరు వృథా అవుతోంది. దయచేసి తక్షణమే మరమ్మతు చేయండి.'
        );
      } else {
        if (!title) {
          setTitle('Civic utility repair needed in our locality');
        }
        setDescription((prev) =>
          prev
            ? `${prev}\nResidents in our street have been facing this issue for three days. Requesting field verification and prompt resolution.`
            : 'Residents in our street have been facing this issue for three days. Requesting field verification and prompt resolution.'
        );
      }
      onToast(
        voiceLang === 'te'
          ? 'తెలుగు వాయిస్ ట్రాన్స్‌క్రిప్షన్ జోడించబడింది'
          : 'Voice dictation transcribed into description'
      );
    }, 850);
  };

  const handleAddDemoPhoto = () => {
    const nextFile = `evidence_${attachedMedia.length + 1}_compressed.jpg`;
    setAttachedMedia((prev) => [...prev, nextFile]);
    onToast(
      language === 'te'
        ? 'ఫోటో కంప్రెస్ చేయబడి జోడించబడింది'
        : 'Photo compressed (demo) and attached'
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveLocation.districtId) {
      onToast(
        language === 'te'
          ? 'దయచేసి జిల్లాను ఎంచుకోండి'
          : 'Please select a district for the issue'
      );
      return;
    }
    if (!title.trim() || !description.trim()) {
      onToast(
        language === 'te'
          ? 'సమస్య శీర్షిక మరియు వివరణ తప్పనిసరి'
          : 'Please enter both issue title and description'
      );
      return;
    }

    const now = 'Just now';
    const leafName =
      effectiveLocation.locationType === 'rural'
        ? getLocationName(effectiveLocation.villageId, 'en') ||
          getLocationName(effectiveLocation.districtId, 'en')
        : getLocationName(effectiveLocation.areaId, 'en') ||
          getLocationName(effectiveLocation.districtId, 'en');

    const newIssue: CivicIssue = {
      id: `ISS-2026-${Math.floor(200 + Math.random() * 700)}`,
      title: title.trim(),
      description: description.trim(),
      categoryId,
      subCategoryId,
      severity,
      status: 'reported',
      reportedFor,
      beneficiaryName:
        reportedFor !== 'self' && beneficiaryName.trim()
          ? beneficiaryName.trim()
          : undefined,
      anonymous,
      createdBy: user.id,
      reporterDisplayName: anonymous
        ? `Anonymous Citizen · ${leafName}`
        : `${user.name} · ${leafName}`,
      createdAt: now,
      updatedAt: now,
      location: { ...effectiveLocation },
      locationSource: ownArea ? 'profile' : 'custom',
      geo: { lat: 16.506, lng: 80.648, gpsMismatch: false },
      mediaLabels: attachedMedia,
      supportCount: 1,
      supportedByMe: true,
      updates: [
        {
          id: `upd-${Date.now()}`,
          status: 'reported',
          note: 'Citizen submitted report via Swayam Vikasam demo portal.',
          changedBy: anonymous ? 'Citizen (Hidden)' : user.name,
          changedByRole: 'citizen',
          changedAt: now
        }
      ],
      comments: []
    };

    onDistrictHighlight(effectiveLocation.districtId);
    onCreateIssue(newIssue);
  };

  return (
    <Card className="p-5 sm:p-6">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">{t.reportIssue}</h2>
            <p className="mt-0.5 text-xs text-dark-200">
              {language === 'te'
                ? 'గ్రామీణ / పట్టణ చిరునామా, విభాగం మరియు తెలుగు వాయిస్ మద్దతుతో'
                : 'Smart Rural/Urban routing, duplicate detection & bilingual voice demo'}
            </p>
          </div>
          <Badge color="secondary" variant="soft" className="px-3 py-1.5">
            {effectiveLocation.locationType === 'rural'
              ? language === 'te'
                ? activeCategory.ruralAuthorityTe
                : activeCategory.ruralAuthority
              : language === 'te'
                ? activeCategory.urbanAuthorityTe
                : activeCategory.urbanAuthority}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            label={t.reportedFor}
            value={reportedFor}
            onChange={(e) => setReportedFor(e.target.value as ReportedFor)}
          >
            {(Object.keys(REPORTED_FOR_META) as ReportedFor[]).map((rf) => (
              <option key={rf} value={rf}>
                {language === 'te'
                  ? REPORTED_FOR_META[rf].te
                  : REPORTED_FOR_META[rf].en}
              </option>
            ))}
          </Select>

          {reportedFor !== 'self' && (
            <Input
              label={t.beneficiaryOptional}
              value={beneficiaryName}
              onChange={(e) => setBeneficiaryName(e.target.value)}
              placeholder={language === 'te' ? 'ఉదా: సుబ్బారావు' : 'e.g. Subba Rao'}
            />
          )}
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-semibold text-dark-100">
            {t.ownAreaQuestion}
          </span>
          <div className="inline-flex flex-wrap gap-2 rounded-xl border border-dark-450/70 bg-dark-800/70 p-1">
            <Button
              variant={ownArea ? 'filled' : 'flat'}
              color={ownArea ? 'primary' : 'neutral'}
              className="px-3.5 py-1.5 text-xs"
              onClick={() => {
                setOwnArea(true);
                onDistrictHighlight(user.location.districtId);
              }}
            >
              {t.yes} ({getLocationName(user.location.districtId, language)})
            </Button>
            <Button
              variant={!ownArea ? 'filled' : 'flat'}
              color={!ownArea ? 'primary' : 'neutral'}
              className="px-3.5 py-1.5 text-xs"
              onClick={() => setOwnArea(false)}
            >
              {t.no}
            </Button>
          </div>
        </div>

        {!ownArea && (
          <div className="rounded-xl border border-dark-450/60 bg-dark-800/50 p-4">
            <ChainedLocationPicker
              language={language}
              value={customLocation}
              onChange={setCustomLocation}
              onDistrictHighlight={onDistrictHighlight}
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Select
            label={t.category}
            value={categoryId}
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {language === 'te' ? c.nameTe : c.name}
              </option>
            ))}
          </Select>

          <Select
            label={t.subCategory}
            value={subCategoryId}
            onChange={(e) => setSubCategoryId(e.target.value)}
          >
            {activeCategory.subCategories.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {language === 'te' ? sub.nameTe : sub.name}
              </option>
            ))}
          </Select>

          <Select
            label={t.severity}
            value={severity}
            onChange={(e) => setSeverity(e.target.value as IssueSeverity)}
          >
            {(Object.keys(SEVERITY_META) as IssueSeverity[]).map((sev) => (
              <option key={sev} value={sev}>
                {language === 'te'
                  ? SEVERITY_META[sev].te
                  : SEVERITY_META[sev].en}
              </option>
            ))}
          </Select>
        </div>

        {potentialDuplicate && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/40 bg-warning/15 p-3.5 text-xs text-warning-lighter">
            <div className="flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              <span>
                <strong>
                  {language === 'te'
                    ? 'ఇలాంటి సమస్య ఇప్పటికే నమోదైంది:'
                    : 'Similar open report found in this district:'}
                </strong>{' '}
                {potentialDuplicate.title}
              </span>
            </div>
            <Button
              color="warning"
              variant="soft"
              className="px-3 py-1 text-xs"
              onClick={() => onSupportExisting(potentialDuplicate.id)}
            >
              <ThumbsUp className="size-3.5" />
              <span>
                {t.supportIssue} ({potentialDuplicate.supportCount})
              </span>
            </Button>
          </div>
        )}

        <Input
          label={t.issueTitle}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={
            language === 'te'
              ? 'ఉదా: ప్రధాన వీధిలో నీటి పైపులైన్ లీకేజీ'
              : 'e.g. Water pipeline leakage near main road'
          }
        />

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-dark-100">
              {t.description}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant={voiceLang === 'te' ? 'soft' : 'outlined'}
                color={voiceLang === 'te' ? 'info' : 'neutral'}
                className="px-2.5 py-1 text-xs"
                onClick={() => setVoiceLang('te')}
              >
                తెలుగు
              </Button>
              <Button
                variant={voiceLang === 'en' ? 'soft' : 'outlined'}
                color={voiceLang === 'en' ? 'info' : 'neutral'}
                className="px-2.5 py-1 text-xs"
                onClick={() => setVoiceLang('en')}
              >
                English
              </Button>
              <Button
                color={isRecording ? 'error' : 'secondary'}
                variant={isRecording ? 'filled' : 'soft'}
                className="px-3 py-1 text-xs"
                onClick={handleVoiceDemo}
              >
                <Mic className="size-3.5" />
                <span>
                  {isRecording
                    ? language === 'te'
                      ? 'వింటోంది...'
                      : 'Listening...'
                    : t.voiceInput}
                </span>
              </Button>
            </div>
          </div>

          <Textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              language === 'te'
                ? 'సమస్య ఎక్కడ ఉంది, ఎంతకాలంగా ఉందో వివరించండి...'
                : 'Describe exact landmark, duration, and impact...'
            }
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-dark-450/60 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              color="neutral"
              variant="outlined"
              className="px-3 py-1.5 text-xs"
              onClick={handleAddDemoPhoto}
            >
              <Camera className="size-3.5" />
              <span>
                {language === 'te'
                  ? 'ఫోటో / వీడియో జోడించండి'
                  : 'Attach Photo (Demo)'}
              </span>
            </Button>
            {attachedMedia.map((file, idx) => (
              <Badge key={idx} color="success" variant="soft">
                <CheckCircle2 className="size-3" /> {file}
              </Badge>
            ))}
          </div>

          <Switch
            checked={anonymous}
            color="secondary"
            onChange={(e) => setAnonymous(e.target.checked)}
            label={
              <span className="inline-flex items-center gap-1.5 text-xs">
                <EyeOff className="size-3.5" /> {t.hideIdentity}
              </span>
            }
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" color="primary" isGlow className="px-5 py-2.5">
            <Send className="size-4" />
            <span>{t.submitIssue}</span>
          </Button>
        </div>
      </form>
    </Card>
  );
};
