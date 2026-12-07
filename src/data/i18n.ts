import { IssueSeverity, IssueStatus, Language, ReportedFor } from '../types/civic';
import { TailuxColor } from '../utils/tailux';

export const STATUS_META: Record<
  IssueStatus,
  { en: string; te: string; badgeClass: string; dotColor: string; tailuxColor: TailuxColor }
> = {
  reported: {
    en: 'Reported',
    te: 'నమోదైంది',
    badgeClass: 'status-reported',
    dotColor: '#f59e0b',
    tailuxColor: 'warning'
  },
  verified: {
    en: 'Verified',
    te: 'ధృవీకరించబడింది',
    badgeClass: 'status-verified',
    dotColor: '#38bdf8',
    tailuxColor: 'info'
  },
  forwarded: {
    en: 'Forwarded',
    te: 'ఫార్వర్డ్ చేయబడింది',
    badgeClass: 'status-forwarded',
    dotColor: '#a78bfa',
    tailuxColor: 'primary'
  },
  in_progress: {
    en: 'In Progress',
    te: 'పురోగతిలో ఉంది',
    badgeClass: 'status-progress',
    dotColor: '#ec4899',
    tailuxColor: 'secondary'
  },
  resolved: {
    en: 'Resolved',
    te: 'పరిష్కరించబడింది',
    badgeClass: 'status-resolved',
    dotColor: '#10b981',
    tailuxColor: 'success'
  },
  rejected: {
    en: 'Rejected',
    te: 'తిరస్కరించబడింది',
    badgeClass: 'status-rejected',
    dotColor: '#ef4444',
    tailuxColor: 'error'
  }
};

export const SEVERITY_META: Record<
  IssueSeverity,
  { en: string; te: string; badgeClass: string; tailuxColor: TailuxColor }
> = {
  low: { en: 'Low', te: 'తక్కువ', badgeClass: 'sev-low', tailuxColor: 'neutral' },
  medium: { en: 'Medium', te: 'మధ్యస్థం', badgeClass: 'sev-medium', tailuxColor: 'warning' },
  high: { en: 'High', te: 'తీవ్రం', badgeClass: 'sev-high', tailuxColor: 'error' }
};

export const REPORTED_FOR_META: Record<
  ReportedFor,
  { en: string; te: string }
> = {
  self: { en: 'Self', te: 'నా కోసం' },
  parents: { en: 'Parents', te: 'తల్లిదండ్రుల కోసం' },
  neighbor: { en: 'Neighbor', te: 'పొరుగువారి కోసం' },
  other: { en: 'Other', te: 'ఇతరుల కోసం' }
};

export const UI_COPY: Record<
  Language,
  {
    appName: string;
    tagline: string;
    demoTag: string;
    home: string;
    issues: string;
    reportIssue: string;
    profile: string;
    loginTitle: string;
    loginSubtitle: string;
    emailTab: string;
    otpTab: string;
    emailLabel: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    rememberMe: string;
    forgotPassword: string;
    signIn: string;
    mobileLabel: string;
    sendOtp: string;
    verifyOtp: string;
    demoQuickLogin: string;
    register: string;
    createAccount: string;
    userType: string;
    rural: string;
    urban: string;
    state: string;
    district: string;
    mandal: string;
    village: string;
    city: string;
    area: string;
    pincode: string;
    fullName: string;
    optionalEmail: string;
    completeRegistration: string;
    overviewTitle: string;
    overviewSub: string;
    totalIssues: string;
    activeIssues: string;
    resolvedIssues: string;
    highPriority: string;
    mapPulseTitle: string;
    mapPulseHint: string;
    allDistricts: string;
    reportedFor: string;
    beneficiaryOptional: string;
    ownAreaQuestion: string;
    yes: string;
    no: string;
    category: string;
    subCategory: string;
    severity: string;
    issueTitle: string;
    description: string;
    voiceInput: string;
    hideIdentity: string;
    submitIssue: string;
    details: string;
    supportIssue: string;
    supported: string;
    timeline: string;
    comments: string;
    addComment: string;
    submitComment: string;
    officerActions: string;
    myReports: string;
    allReports: string;
    logout: string;
    roleMode: string;
    citizen: string;
    officer: string;
    language: string;
  }
> = {
  en: {
    appName: 'Swayam Vikasam',
    tagline: 'For a Better Andhra Pradesh',
    demoTag: 'DEMO',
    home: 'Home',
    issues: 'Public Issues',
    reportIssue: 'Report Issue',
    profile: 'Profile',
    loginTitle: 'Sign In to Swayam Vikasam',
    loginSubtitle: 'Enter your Email ID & password, or switch to mobile OTP',
    emailTab: 'Email & Password',
    otpTab: 'Mobile OTP',
    emailLabel: 'Email ID',
    passwordLabel: 'Password',
    confirmPasswordLabel: 'Confirm Password',
    rememberMe: 'Keep me signed in',
    forgotPassword: 'Forgot password?',
    signIn: 'Sign In',
    mobileLabel: 'Enter Mobile Number',
    sendOtp: 'Send OTP',
    verifyOtp: 'Verify OTP & Continue',
    demoQuickLogin: 'Use Demo Account (kj.citizen@apcivic.demo)',
    register: 'Create New Account',
    createAccount: 'Sign Up',
    userType: 'User Type',
    rural: 'Rural',
    urban: 'Urban',
    state: 'State',
    district: 'District',
    mandal: 'Mandal',
    village: 'Village',
    city: 'City / Municipality',
    area: 'Area / Ward',
    pincode: 'Pincode',
    fullName: 'Full Name',
    optionalEmail: 'Optional Email',
    completeRegistration: 'Complete Registration',
    overviewTitle: 'Andhra Pradesh Civic Pulse',
    overviewSub: 'Live citizen reports, rural & urban routing, and district tracking',
    totalIssues: 'Total Reports',
    activeIssues: 'In Pipeline',
    resolvedIssues: 'Resolved',
    highPriority: 'High Severity',
    mapPulseTitle: 'Interactive AP District Map',
    mapPulseHint: 'Tap any pulsing district on the animated background or choose below to focus',
    allDistricts: 'All 26 AP Districts',
    reportedFor: 'Reported For',
    beneficiaryOptional: 'Person Name (optional · visible to officers only)',
    ownAreaQuestion: 'Is the issue in your own area?',
    yes: 'Yes (use profile)',
    no: 'No (select location)',
    category: 'Category',
    subCategory: 'Specific Problem',
    severity: 'Severity',
    issueTitle: 'Issue Summary Title',
    description: 'Describe the issue',
    voiceInput: 'Voice Dictation Demo',
    hideIdentity: 'Hide my name from the public list',
    submitIssue: 'Submit Public Issue',
    details: 'Details',
    supportIssue: 'Support',
    supported: 'Supported',
    timeline: 'Status Workflow Timeline',
    comments: 'Citizen & Officer Comments',
    addComment: 'Write your comment...',
    submitComment: 'Submit Comment',
    officerActions: 'Officer Status Update (Demo)',
    myReports: 'My Reports',
    allReports: 'All Reports',
    logout: 'Logout',
    roleMode: 'Demo View Mode',
    citizen: 'Citizen',
    officer: 'Officer / Admin',
    language: 'Language'
  },
  te: {
    appName: 'స్వయంవికాసం',
    tagline: 'మెరుగైన భవిష్యత్తు కోసం',
    demoTag: 'డెమో',
    home: 'హోమ్',
    issues: 'ప్రజా సమస్యలు',
    reportIssue: 'సమస్య నమోదు',
    profile: 'ప్రొఫైల్',
    loginTitle: 'స్వయంవికాసంలోకి సైన్ ఇన్ చేయండి',
    loginSubtitle: 'మీ ఈమెయిల్ ఐడి & పాస్‌వర్డ్ నమోదు చేయండి లేదా మొబైల్ OTP ఉపయోగించండి',
    emailTab: 'ఈమెయిల్ & పాస్‌వర్డ్',
    otpTab: 'మొబైల్ OTP',
    emailLabel: 'ఈమెయిల్ ఐడి',
    passwordLabel: 'పాస్‌వర్డ్',
    confirmPasswordLabel: 'పాస్‌వర్డ్ నిర్ధారించండి',
    rememberMe: 'లాగిన్ గుర్తుంచుకోండి',
    forgotPassword: 'పాస్‌వర్డ్ మర్చిపోయారా?',
    signIn: 'సైన్ ఇన్',
    mobileLabel: 'మొబైల్ నంబర్ నమోదు చేయండి',
    sendOtp: 'OTP పంపండి',
    verifyOtp: 'OTP నిర్ధారించి కొనసాగండి',
    demoQuickLogin: 'డెమో ఖాతాతో లాగిన్ (kj.citizen@apcivic.demo)',
    register: 'కొత్త ఖాతా నమోదు',
    createAccount: 'సైన్ అప్',
    userType: 'వినియోగదారు రకం',
    rural: 'గ్రామీణ',
    urban: 'పట్టణ',
    state: 'రాష్ట్రం',
    district: 'జిల్లా',
    mandal: 'మండలం',
    village: 'గ్రామం',
    city: 'నగరం / మున్సిపాలిటీ',
    area: 'ప్రాంతం / వార్డు',
    pincode: 'పిన్‌కోడ్',
    fullName: 'పూర్తి పేరు',
    optionalEmail: 'ఈమెయిల్ (ఐచ్ఛికం)',
    completeRegistration: 'నమోదు పూర్తి చేయండి',
    overviewTitle: 'ఆంధ్రప్రదేశ్ పౌర సేవా నాడి',
    overviewSub: 'గ్రామీణ & పట్టణ సమస్యల ప్రత్యక్ష పర్యవేక్షణ మరియు పరిష్కారం',
    totalIssues: 'మొత్తం ఫిర్యాదులు',
    activeIssues: 'పురోగతిలో',
    resolvedIssues: 'పరిష్కారమైనవి',
    highPriority: 'తీవ్రమైనవి',
    mapPulseTitle: 'యానిమేటెడ్ ఆంధ్రప్రదేశ్ జిల్లా మ్యాప్',
    mapPulseHint: 'బ్యాక్‌గ్రౌండ్ మ్యాప్‌లో ఏదైనా జిల్లాను ట్యాప్ చేసి వివరాలు చూడండి',
    allDistricts: 'అన్ని 26 ఆంధ్రప్రదేశ్ జిల్లాలు',
    reportedFor: 'ఎవరి కోసం నమోదు చేస్తున్నారు',
    beneficiaryOptional: 'వ్యక్తి పేరు (ఐచ్ఛికం · అధికారులకు మాత్రమే కనిపిస్తుంది)',
    ownAreaQuestion: 'సమస్య మీ స్వంత ప్రాంతంలోనే ఉందా?',
    yes: 'అవును (ప్రొఫైల్ చిరునామా)',
    no: 'కాదు (వేరే ప్రాంతం ఎంచుకోండి)',
    category: 'సమస్య విభాగం',
    subCategory: 'నిర్దిష్ట సమస్య',
    severity: 'తీవ్రత',
    issueTitle: 'సమస్య శీర్షిక',
    description: 'సమస్య వివరాలు వ్రాయండి',
    voiceInput: 'వాయిస్ ఇన్‌పుట్ డెమో',
    hideIdentity: 'ప్రజా జాబితాలో నా పేరును దాచండి',
    submitIssue: 'సమస్యను సమర్పించండి',
    details: 'వివరాలు',
    supportIssue: 'మద్దతు',
    supported: 'మద్దతు ఇచ్చారు',
    timeline: 'స్థితి పురోగతి టైమ్‌లైన్',
    comments: 'వ్యాఖ్యలు మరియు స్పందనలు',
    addComment: 'మీ వ్యాఖ్యను వ్రాయండి...',
    submitComment: 'వ్యాఖ్య పంపండి',
    officerActions: 'అధికారి స్థితి మార్పు (డెమో)',
    myReports: 'నా ఫిర్యాదులు',
    allReports: 'అన్ని ఫిర్యాదులు',
    logout: 'లాగ్ అవుట్',
    roleMode: 'డెమో మోడ్',
    citizen: 'పౌరుడు',
    officer: 'అధికారి / అడ్మిన్',
    language: 'భాష'
  }
};
