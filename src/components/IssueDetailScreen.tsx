import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Clock,
  MapPin,
  MessageSquare,
  Send,
  ShieldAlert,
  ThumbsUp,
  User
} from 'lucide-react';
import { getLocationName } from '../data/apLocations';
import { CATEGORIES } from '../data/demoData';
import {
  REPORTED_FOR_META,
  SEVERITY_META,
  STATUS_META,
  UI_COPY
} from '../data/i18n';
import {
  CivicIssue,
  IssueStatus,
  Language,
  UserProfile
} from '../types/civic';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Input,
  Select,
  Textarea,
  Timeline,
  TimelineItem
} from './ui';

interface IssueDetailScreenProps {
  language: Language;
  user: UserProfile;
  issue: CivicIssue;
  onBack: () => void;
  onSupportIssue: (issueId: string) => void;
  onAddComment: (issueId: string, text: string) => void;
  onUpdateStatus: (issueId: string, nextStatus: IssueStatus, note: string) => void;
}

const WORKFLOW_ORDER: IssueStatus[] = [
  'reported',
  'verified',
  'forwarded',
  'in_progress',
  'resolved'
];

export const IssueDetailScreen: React.FC<IssueDetailScreenProps> = ({
  language,
  user,
  issue,
  onBack,
  onSupportIssue,
  onAddComment,
  onUpdateStatus
}) => {
  const t = UI_COPY[language];
  const [commentText, setCommentText] = useState('');
  const [nextStatus, setNextStatus] = useState<IssueStatus>('in_progress');
  const [officerNote, setOfficerNote] = useState('');

  const cat = CATEGORIES.find((c) => c.id === issue.categoryId);
  const sub = cat?.subCategories.find((s) => s.id === issue.subCategoryId);
  const st = STATUS_META[issue.status];
  const sev = SEVERITY_META[issue.severity];
  const rf = REPORTED_FOR_META[issue.reportedFor];

  const authority =
    issue.location.locationType === 'rural'
      ? language === 'te'
        ? cat?.ruralAuthorityTe
        : cat?.ruralAuthority
      : language === 'te'
        ? cat?.urbanAuthorityTe
        : cat?.urbanAuthority;

  const locationSummary =
    issue.location.locationType === 'rural'
      ? [
          getLocationName(issue.location.villageId, language),
          getLocationName(issue.location.mandalId, language),
          getLocationName(issue.location.districtId, language)
        ]
          .filter(Boolean)
          .join(', ')
      : [
          getLocationName(issue.location.areaId, language),
          getLocationName(issue.location.cityId, language),
          getLocationName(issue.location.districtId, language)
        ]
          .filter(Boolean)
          .join(', ');

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(issue.id, commentText.trim());
    setCommentText('');
  };

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const note =
      officerNote.trim() ||
      `Status updated to ${STATUS_META[nextStatus].en} by field officer.`;
    onUpdateStatus(issue.id, nextStatus, note);
    setOfficerNote('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Button color="neutral" variant="soft" onClick={onBack}>
          <ArrowLeft className="size-4" />
          <span>{language === 'te' ? 'జాబితాకు వెళ్ళండి' : 'Back to Issues'}</span>
        </Button>

        <Button
          color={issue.supportedByMe ? 'info' : 'neutral'}
          variant={issue.supportedByMe ? 'soft' : 'outlined'}
          onClick={() => onSupportIssue(issue.id)}
        >
          <ThumbsUp className="size-4" />
          <span>
            {issue.supportedByMe ? t.supported : t.supportIssue} (
            {issue.supportCount})
          </span>
        </Button>
      </div>

      {/* Main Details Card */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color={st.tailuxColor} variant="soft">
              {language === 'te' ? st.te : st.en}
            </Badge>
            <Badge color={sev.tailuxColor} variant="soft">
              {language === 'te' ? sev.te : sev.en}
            </Badge>
            <Badge color="neutral" variant="outlined">
              {cat ? (language === 'te' ? cat.nameTe : cat.name) : ''}
              {sub ? ` · ${language === 'te' ? sub.nameTe : sub.name}` : ''}
            </Badge>
          </div>
          <span className="text-xs font-bold text-dark-300">{issue.id}</span>
        </div>

        <h2 className="mt-3 text-2xl font-bold text-white">{issue.title}</h2>
        <p className="mt-2 text-sm leading-6 text-dark-100">
          {issue.description}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl border border-dark-450/60 bg-dark-800/55 p-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-info-lighter" />
            <div>
              <div className="text-xs text-dark-300">
                {language === 'te' ? 'ప్రాంతం' : 'Location'}
              </div>
              <div className="text-sm font-semibold text-white">
                {locationSummary} ({issue.location.pincode})
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-dark-450/60 bg-dark-800/55 p-3">
            <Building2 className="mt-0.5 size-4 shrink-0 text-secondary-lighter" />
            <div>
              <div className="text-xs text-dark-300">
                {language === 'te' ? 'సంబంధిత శాఖ' : 'Assigned Authority'}
              </div>
              <div className="text-sm font-semibold text-white">{authority}</div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-dark-450/60 bg-dark-800/55 p-3">
            <User className="mt-0.5 size-4 shrink-0 text-success-lighter" />
            <div>
              <div className="text-xs text-dark-300">{t.reportedFor}</div>
              <div className="text-sm font-semibold text-white">
                {language === 'te' ? rf.te : rf.en} ·{' '}
                {issue.anonymous
                  ? language === 'te'
                    ? 'అజ్ఞాత పౌరుడు'
                    : 'Anonymous Citizen'
                  : issue.reporterDisplayName}
                {user.role === 'officer' && issue.beneficiaryName
                  ? ` (${issue.beneficiaryName})`
                  : ''}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-dark-450/60 bg-dark-800/55 p-3">
            <Clock className="mt-0.5 size-4 shrink-0 text-warning-lighter" />
            <div>
              <div className="text-xs text-dark-300">
                GPS · {language === 'te' ? 'నమోదు సమయం' : 'Timestamp'}
              </div>
              <div className="text-sm font-semibold text-white">
                {issue.geo.lat.toFixed(3)}, {issue.geo.lng.toFixed(3)} ·{' '}
                {issue.createdAt}
              </div>
            </div>
          </div>
        </div>

        {issue.geo.gpsMismatch && user.role === 'officer' && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-warning/40 bg-warning/15 p-3 text-xs text-warning-lighter">
            <AlertTriangle className="size-4 shrink-0" />
            <span>
              {language === 'te'
                ? 'గమనిక (అధికారి): GPS స్థానం మరియు ఎంచుకున్న గ్రామం మధ్య స్వల్ప వ్యత్యాసం గుర్తించబడింది.'
                : 'Officer Flag: Photo GPS coordinates differ slightly from chosen village boundary.'}
            </span>
          </div>
        )}

        {issue.mediaLabels.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {issue.mediaLabels.map((m, idx) => (
              <Badge key={idx} color="neutral" variant="outlined">
                📎 {m}
              </Badge>
            ))}
          </div>
        )}
      </Card>

      {/* Tailux Timeline Component */}
      <Card className="p-5 sm:p-6">
        <h3 className="text-lg font-bold text-white">{t.timeline}</h3>

        <div className="my-4 flex flex-wrap gap-2">
          {WORKFLOW_ORDER.map((step) => {
            const currentIdx = WORKFLOW_ORDER.indexOf(issue.status);
            const stepIdx = WORKFLOW_ORDER.indexOf(step);
            const reached = issue.status !== 'rejected' && currentIdx >= stepIdx;
            return (
              <Badge
                key={step}
                color={reached ? STATUS_META[step].tailuxColor : 'neutral'}
                variant={reached ? 'soft' : 'outlined'}
              >
                {language === 'te'
                  ? STATUS_META[step].te
                  : STATUS_META[step].en}
              </Badge>
            );
          })}
        </div>

        <Timeline lineSpace="0.5rem" className="mt-4">
          {issue.updates.map((u, idx) => (
            <TimelineItem
              key={u.id}
              title={
                language === 'te'
                  ? STATUS_META[u.status].te
                  : STATUS_META[u.status].en
              }
              time={u.changedAt}
              color={STATUS_META[u.status].tailuxColor}
              isPing={idx === issue.updates.length - 1}
            >
              <p className="text-dark-100">{u.note}</p>
              <p className="mt-1 text-xs text-dark-300">
                {u.changedBy} ({u.changedByRole})
              </p>
            </TimelineItem>
          ))}
        </Timeline>
      </Card>

      {/* Officer Status Update Demo Panel */}
      {user.role === 'officer' && (
        <Card className="border-primary-500/40 p-5 sm:p-6">
          <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-white">
            <ShieldAlert className="size-4 text-primary-400" />
            <span>{t.officerActions}</span>
          </h3>

          <form
            onSubmit={handleStatusSubmit}
            className="grid grid-cols-1 gap-3 sm:grid-cols-12"
          >
            <div className="sm:col-span-4">
              <Select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as IssueStatus)}
              >
                <option value="verified">Verified</option>
                <option value="forwarded">Forwarded to Authority</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="rejected">Rejected (with reason)</option>
              </Select>
            </div>
            <div className="sm:col-span-5">
              <Input
                placeholder={
                  language === 'te'
                    ? 'అధికారి గమనిక నమోదు చేయండి...'
                    : 'Add official action note...'
                }
                value={officerNote}
                onChange={(e) => setOfficerNote(e.target.value)}
              />
            </div>
            <div className="sm:col-span-3">
              <Button type="submit" color="primary" isGlow className="w-full">
                {language === 'te' ? 'స్థితి నవీకరించండి' : 'Save Update'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Comments Card */}
      <Card className="p-5 sm:p-6">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
          <MessageSquare className="size-4 text-info-lighter" />
          <span>
            {t.comments} ({issue.comments.length})
          </span>
        </h3>

        <div className="space-y-3">
          {issue.comments.length === 0 ? (
            <p className="text-sm text-dark-300">
              {language === 'te'
                ? 'ఇంకా వ్యాఖ్యలు లేవు. మొదటి వ్యాఖ్యను జోడించండి.'
                : 'No comments yet. Add an update or question below.'}
            </p>
          ) : (
            issue.comments.map((c) => (
              <div
                key={c.id}
                className="flex items-start gap-3 rounded-xl border border-dark-450/60 bg-dark-800/55 p-3.5"
              >
                <Avatar name={c.authorName} size={9} />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <span>{c.authorName}</span>
                      {c.authorRole === 'officer' && (
                        <Badge color="secondary" variant="soft">
                          Officer
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-dark-300">{c.createdAt}</span>
                  </div>
                  <p className="mt-1 text-sm text-dark-100">{c.text}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleCommentSubmit}
          className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-end"
        >
          <Textarea
            rootClassName="flex-1"
            rows={2}
            placeholder={t.addComment}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <Button type="submit" color="primary" isGlow className="shrink-0">
            <Send className="size-4" />
            <span>{t.submitComment}</span>
          </Button>
        </form>
      </Card>
    </div>
  );
};
