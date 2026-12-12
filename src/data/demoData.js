import dayjs from 'dayjs';
import { AP_DISTRICT_POINTS, LOCATION_NODES } from './apLocations.js';

const now = dayjs();

function daysAgo(d, hour = 10) {
  const dt = now.subtract(d, 'day').hour(hour).minute(15).second(0);
  return {
    ms: dt.valueOf(),
    label: dt.format('DD MMM YYYY, hh:mm A')
  };
}

export const ADMIN_PERMISSIONS = [
  { id: 'view_issues', label: 'View District Complaints', desc: 'Read citizen reports in assigned jurisdiction' },
  { id: 'update_status', label: 'Update Complaint Status', desc: 'Verify, forward, resolve, or reject issues' },
  { id: 'add_notes', label: 'Add Official Notes', desc: 'Publish official officer remarks and timeline entries' },
  { id: 'export_reports', label: 'Export District Reports', desc: 'Download CSV and SLA performance summaries' },
  { id: 'manage_local_citizens', label: 'Assist Citizen Verification', desc: 'View citizen verification and beneficiary details' }
];

export const CITIZEN_CATEGORIES = [
  'General',
  'Senior Citizen',
  'Farmer',
  'Student',
  'Differently Abled'
];

export const CATEGORIES = [
  {
    id: 'cat-pension',
    name: 'Pension & Welfare',
    nameTe: 'పింఛన్ & సంక్షేమం',
    headTitle: 'Director of Social Welfare',
    slaHours: 72,
    active: true,
    ruralAuthority: 'Mandal Parishad Development Office (MPDO)',
    ruralAuthorityTe: 'మండల పరిషత్ అభివృద్ధి కార్యాలయం (MPDO)',
    urbanAuthority: 'Municipal Corporation Social Welfare Wing',
    urbanAuthorityTe: 'నగరపాలక సంక్షేమ విభాగం',
    subCategories: [
      { id: 'sub-pen-notrec', name: 'Pension not received', nameTe: 'పింఛన్ అందలేదు' },
      { id: 'sub-pen-amt', name: 'Amount incorrect', nameTe: 'మొత్తం తప్పుగా ఉంది' },
      { id: 'sub-pen-new', name: 'New application pending', nameTe: 'కొత్త దరఖాస్తు పెండింగ్' }
    ]
  },
  {
    id: 'cat-water',
    name: 'Water Supply',
    nameTe: 'తాగునీటి సరఫరా',
    headTitle: 'Chief Engineer (RWS & Municipal Water)',
    slaHours: 24,
    active: true,
    ruralAuthority: 'Rural Water Supply (RWS) & Gram Panchayat',
    ruralAuthorityTe: 'గ్రామీణ నీటి సరఫరా & గ్రామ పంచాయతీ',
    urbanAuthority: 'Municipal Water Works Department',
    urbanAuthorityTe: 'మున్సిపల్ నీటి సరఫరా విభాగం',
    subCategories: [
      { id: 'sub-wat-leak', name: 'Pipeline leakage', nameTe: 'పైపులైన్ లీకేజీ' },
      { id: 'sub-wat-none', name: 'Irregular / no supply', nameTe: 'నీటి సరఫరా లేదు' },
      { id: 'sub-wat-qual', name: 'Contaminated water', nameTe: 'కలుషిత నీరు' }
    ]
  },
  {
    id: 'cat-roads',
    name: 'Roads & Transport',
    nameTe: 'రోడ్లు & రవాణా',
    headTitle: 'Chief Engineer (R&B / Engineering)',
    slaHours: 96,
    active: true,
    ruralAuthority: 'Panchayat Raj Engineering Dept',
    ruralAuthorityTe: 'పంచాయతీరాజ్ ఇంజనీరింగ్ విభాగం',
    urbanAuthority: 'City Engineering & Traffic Wing',
    urbanAuthorityTe: 'నగర ఇంజనీరింగ్ విభాగం',
    subCategories: [
      { id: 'sub-rd-pothole', name: 'Damaged road / potholes', nameTe: 'గుంతలు పడిన రోడ్డు' },
      { id: 'sub-rd-light', name: 'Streetlights non-functional', nameTe: 'వీధి దీపాలు వెలగడం లేదు' },
      { id: 'sub-rd-drain', name: 'Roadside waterlogging', nameTe: 'రోడ్డుపై నీరు నిల్వ' }
    ]
  },
  {
    id: 'cat-electricity',
    name: 'Electricity',
    nameTe: 'విద్యుత్',
    headTitle: 'Superintending Engineer (AP Discoms)',
    slaHours: 12,
    active: true,
    ruralAuthority: 'APCPDCL / APEPDCL Rural Section',
    ruralAuthorityTe: 'విద్యుత్ గ్రామీణ సెక్షన్',
    urbanAuthority: 'Urban Discom Sub-Division',
    urbanAuthorityTe: 'పట్టణ డిస్కామ్ సబ్-డివిజన్',
    subCategories: [
      { id: 'sub-el-pole', name: 'Leaning pole / loose wires', nameTe: 'వంగిన స్తంభం / వదులు తీగలు' },
      { id: 'sub-el-trans', name: 'Transformer failure', nameTe: 'ట్రాన్స్‌ఫార్మర్ లోపం' },
      { id: 'sub-el-outage', name: 'Frequent power cuts', nameTe: 'తరచుగా విద్యుత్ కోత' }
    ]
  },
  {
    id: 'cat-health',
    name: 'Health & Sanitation',
    nameTe: 'ఆరోగ్యం & పారిశుధ్యం',
    headTitle: 'District Medical & Health Officer',
    slaHours: 24,
    active: true,
    ruralAuthority: 'Primary Health Centre & Gram Panchayat',
    ruralAuthorityTe: 'ప్రాథమిక ఆరోగ్య కేంద్రం & గ్రామ పంచాయతీ',
    urbanAuthority: 'Municipal Public Health & Sanitation',
    urbanAuthorityTe: 'మున్సిపల్ ప్రజారోగ్య & పారిశుధ్య విభాగం',
    subCategories: [
      { id: 'sub-hl-garbage', name: 'Uncollected garbage', nameTe: 'చెత్త సేకరణ జరగడం లేదు' },
      { id: 'sub-hl-mosquito', name: 'Drainage & fogging needed', nameTe: 'డ్రైనేజీ & ఫాగింగ్ అవసరం' },
      { id: 'sub-hl-clinic', name: 'PHC medicine shortage', nameTe: 'ఆరోగ్య కేంద్రంలో మందుల కొరత' }
    ]
  },
  {
    id: 'cat-revenue',
    name: 'Revenue & Land Records',
    nameTe: 'రెవెన్యూ & భూమి రికార్డులు',
    headTitle: 'Joint Collector (Revenue)',
    slaHours: 120,
    active: true,
    ruralAuthority: 'Tahsildar / MRO Office',
    ruralAuthorityTe: 'తహసీల్దార్ / ఎంఆర్ఓ కార్యాలయం',
    urbanAuthority: 'Urban Revenue & Survey Wing',
    urbanAuthorityTe: 'పట్టణ రెవెన్యూ & సర్వే విభాగం',
    subCategories: [
      { id: 'sub-rev-passbook', name: 'Land record / passbook correction', nameTe: 'భూమి రికార్డు సవరణ' },
      { id: 'sub-rev-cert', name: 'Income / Caste certificate delay', nameTe: 'ధృవీకరణ పత్రం ఆలస్యం' }
    ]
  }
];

export const INITIAL_DEPARTMENTS = CATEGORIES.map((c) => ({ ...c }));

export const INITIAL_DISTRICTS = AP_DISTRICT_POINTS.map((d) => {
  const node = LOCATION_NODES.find((n) => n.id === d.id);
  return {
    id: d.id,
    name: d.name,
    nameTe: d.nameTe,
    region: d.region,
    lgdCode: node?.lgdCode || '500',
    active: true,
    collectorDesk: `District Collectorate · ${d.name}`,
    helpline: `1800-425-${node?.lgdCode || '500'}`
  };
});

export const DEMO_USER = {
  id: 'usr-kj',
  username: 'kj_citizen',
  name: 'K.J (Jaswanth)',
  phone: '+91 8328427659',
  email: 'kj.citizen@apcivic.demo',
  role: 'citizen',
  status: 'active',
  citizenCategory: 'General',
  userType: 'rural',
  districtId: 'dist-ntr',
  departmentId: 'all',
  permissions: ['submit_issue', 'view_own_issues'],
  language: 'en',
  passwordHash: 'Swayam@123',
  createdAtMs: daysAgo(120).ms,
  createdAt: daysAgo(120).label,
  lastLoginAt: daysAgo(0).label,
  location: {
    locationType: 'rural',
    stateId: 'state-ap',
    districtId: 'dist-ntr',
    mandalId: 'mnd-reddygudem',
    villageId: 'vlg-reddygudem',
    pincode: '521215'
  }
};

export const DEMO_ADMIN = {
  id: 'adm-ntr',
  username: 'admin_ntr',
  name: 'Kishore J (NTR Admin)',
  phone: '+91 9848011223',
  email: 'admin.ntr@apcivic.gov.in',
  role: 'admin',
  status: 'active',
  userType: 'rural',
  districtId: 'dist-ntr',
  departmentId: 'all',
  permissions: ['view_issues', 'update_status', 'add_notes', 'export_reports'],
  language: 'en',
  passwordHash: 'Swayam@123',
  createdAtMs: daysAgo(180).ms,
  createdAt: daysAgo(180).label,
  lastLoginAt: daysAgo(0).label,
  location: {
    locationType: 'rural',
    stateId: 'state-ap',
    districtId: 'dist-ntr',
    mandalId: 'mnd-reddygudem',
    villageId: 'vlg-reddygudem',
    pincode: '521215'
  }
};

export const DEMO_SUPER_ADMIN = {
  id: 'sadm-ap',
  username: 'superadmin',
  name: 'Dr. Ramesh Babu (State Super Admin)',
  phone: '+91 9000000001',
  email: 'superadmin@apcivic.gov.in',
  role: 'super_admin',
  status: 'active',
  userType: 'urban',
  districtId: 'all',
  departmentId: 'all',
  permissions: ['all'],
  language: 'en',
  passwordHash: 'Swayam@123',
  createdAtMs: daysAgo(300).ms,
  createdAt: daysAgo(300).label,
  lastLoginAt: daysAgo(0).label,
  location: {
    locationType: 'urban',
    stateId: 'state-ap',
    districtId: 'dist-ntr',
    cityId: 'city-vijayawada',
    areaId: 'area-benzcircle',
    pincode: '520010'
  }
};

export const INITIAL_USERS = [
  DEMO_SUPER_ADMIN,
  DEMO_ADMIN,
  {
    id: 'adm-vsp',
    username: 'admin_vsp',
    name: 'S. Venkata Rao',
    phone: '+91 9849022334',
    email: 'admin.vsp@apcivic.gov.in',
    role: 'admin',
    status: 'active',
    userType: 'urban',
    districtId: 'dist-vsp',
    departmentId: 'cat-roads',
    permissions: ['view_issues', 'update_status', 'add_notes', 'export_reports'],
    language: 'en',
    passwordHash: 'Swayam@123',
    createdAtMs: daysAgo(140).ms,
    createdAt: daysAgo(140).label,
    lastLoginAt: daysAgo(1).label,
    location: {
      locationType: 'urban',
      stateId: 'state-ap',
      districtId: 'dist-vsp',
      cityId: 'city-visakhapatnam',
      areaId: 'area-mvpcolony',
      pincode: '530017'
    }
  },
  {
    id: 'adm-gnt',
    username: 'admin_gnt',
    name: 'Padma Kumari',
    phone: '+91 9849055667',
    email: 'admin.gnt@apcivic.gov.in',
    role: 'admin',
    status: 'active',
    userType: 'rural',
    districtId: 'dist-gnt',
    departmentId: 'cat-electricity',
    permissions: ['view_issues', 'update_status', 'add_notes'],
    language: 'en',
    passwordHash: 'Swayam@123',
    createdAtMs: daysAgo(90).ms,
    createdAt: daysAgo(90).label,
    lastLoginAt: daysAgo(2).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-gnt',
      mandalId: 'mnd-mangalagiri',
      villageId: 'vlg-chinakakani',
      pincode: '522503'
    }
  },
  {
    id: 'adm-tpt',
    username: 'admin_tpt',
    name: 'M. Srinivasulu',
    phone: '+91 9848199002',
    email: 'admin.tpt@apcivic.gov.in',
    role: 'admin',
    status: 'active',
    userType: 'urban',
    districtId: 'dist-tpt',
    departmentId: 'cat-health',
    permissions: ['view_issues', 'update_status', 'add_notes', 'export_reports'],
    language: 'en',
    passwordHash: 'Swayam@123',
    createdAtMs: daysAgo(70).ms,
    createdAt: daysAgo(70).label,
    lastLoginAt: daysAgo(3).label,
    location: {
      locationType: 'urban',
      stateId: 'state-ap',
      districtId: 'dist-tpt',
      cityId: 'city-tirupati',
      areaId: 'area-alipiri',
      pincode: '517507'
    }
  },
  {
    id: 'adm-knl',
    username: 'admin_knl',
    name: 'A. Haritha Devi',
    phone: '+91 9848244551',
    email: 'admin.knl@apcivic.gov.in',
    role: 'admin',
    status: 'inactive',
    userType: 'rural',
    districtId: 'dist-knl',
    departmentId: 'cat-water',
    permissions: ['view_issues', 'update_status'],
    language: 'en',
    passwordHash: 'Swayam@123',
    createdAtMs: daysAgo(150).ms,
    createdAt: daysAgo(150).label,
    lastLoginAt: daysAgo(24).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-knl',
      mandalId: 'mnd-adoni',
      villageId: 'vlg-mandagiri',
      pincode: '518301'
    }
  },
  DEMO_USER,
  {
    id: 'usr-ramya',
    username: 'ramya_vja',
    name: 'Ramya Krishna',
    phone: '+91 9866112233',
    email: 'ramya.vja@apcivic.demo',
    role: 'citizen',
    status: 'active',
    citizenCategory: 'General',
    userType: 'urban',
    districtId: 'dist-ntr',
    language: 'en',
    passwordHash: 'Swayam@123',
    createdAtMs: daysAgo(45).ms,
    createdAt: daysAgo(45).label,
    location: {
      locationType: 'urban',
      stateId: 'state-ap',
      districtId: 'dist-ntr',
      cityId: 'city-vijayawada',
      areaId: 'area-benzcircle',
      pincode: '520010'
    }
  },
  {
    id: 'usr-teja',
    username: 'teja_vsp',
    name: 'Teja Sai',
    phone: '+91 9701223344',
    email: 'teja.vsp@apcivic.demo',
    role: 'citizen',
    status: 'active',
    citizenCategory: 'Student',
    userType: 'urban',
    districtId: 'dist-vsp',
    language: 'en',
    passwordHash: 'Swayam@123',
    createdAtMs: daysAgo(20).ms,
    createdAt: daysAgo(20).label,
    location: {
      locationType: 'urban',
      stateId: 'state-ap',
      districtId: 'dist-vsp',
      cityId: 'city-visakhapatnam',
      areaId: 'area-mvpcolony',
      pincode: '530017'
    }
  },
  {
    id: 'usr-mahesh',
    username: 'mahesh_gnt',
    name: 'Mahesh Reddy',
    phone: '+91 9440118822',
    email: 'mahesh.gnt@apcivic.demo',
    role: 'citizen',
    status: 'active',
    citizenCategory: 'Farmer',
    userType: 'rural',
    districtId: 'dist-gnt',
    language: 'en',
    passwordHash: 'Swayam@123',
    createdAtMs: daysAgo(12).ms,
    createdAt: daysAgo(12).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-gnt',
      mandalId: 'mnd-mangalagiri',
      villageId: 'vlg-chinakakani',
      pincode: '522503'
    }
  },
  {
    id: 'usr-anitha',
    username: 'anitha_knl',
    name: 'Anitha Chowdary',
    phone: '+91 9441556677',
    email: 'anitha.knl@apcivic.demo',
    role: 'citizen',
    status: 'active',
    citizenCategory: 'Senior Citizen',
    userType: 'rural',
    districtId: 'dist-knl',
    language: 'en',
    passwordHash: 'Swayam@123',
    createdAtMs: daysAgo(5).ms,
    createdAt: daysAgo(5).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-knl',
      mandalId: 'mnd-adoni',
      villageId: 'vlg-mandagiri',
      pincode: '518301'
    }
  },
  {
    id: 'usr-lakshmi',
    username: 'lakshmi_mrk',
    name: 'Lakshmi Narayana',
    phone: '+91 9848334455',
    email: 'lakshmi.mrk@apcivic.demo',
    role: 'citizen',
    status: 'active',
    citizenCategory: 'Farmer',
    userType: 'rural',
    districtId: 'dist-mrk',
    language: 'te',
    passwordHash: 'Swayam@123',
    createdAtMs: daysAgo(2).ms,
    createdAt: daysAgo(2).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-mrk',
      mandalId: 'mnd-markapuram',
      villageId: 'vlg-markapuram-r',
      pincode: '523316'
    }
  },
  {
    id: 'usr-srinu',
    username: 'srinu_plv',
    name: 'Srinivas Rao P.',
    phone: '+91 9912445566',
    email: 'srinu.plv@apcivic.demo',
    role: 'citizen',
    status: 'active',
    citizenCategory: 'Differently Abled',
    userType: 'rural',
    districtId: 'dist-plv',
    language: 'en',
    passwordHash: 'Swayam@123',
    createdAtMs: daysAgo(0).ms,
    createdAt: daysAgo(0).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-plv',
      mandalId: 'mnd-polavaram',
      villageId: 'vlg-polavaram',
      pincode: '534315'
    }
  },
  {
    id: 'usr-kiran',
    username: 'kiran_tpt',
    name: 'Kiran Kumar',
    phone: '+91 9391778899',
    email: 'kiran.tpt@apcivic.demo',
    role: 'citizen',
    status: 'inactive',
    citizenCategory: 'Senior Citizen',
    userType: 'urban',
    districtId: 'dist-tpt',
    language: 'en',
    passwordHash: 'Swayam@123',
    createdAtMs: daysAgo(85).ms,
    createdAt: daysAgo(85).label,
    location: {
      locationType: 'urban',
      stateId: 'state-ap',
      districtId: 'dist-tpt',
      cityId: 'city-tirupati',
      areaId: 'area-alipiri',
      pincode: '517507'
    }
  }
];

export const INITIAL_ISSUES = [
  {
    id: 'ISS-2026-101',
    title: 'Pension Issue · Old-age verification pending',
    description:
      'Senior citizen pension under village secretariat list paused due to biometric seeding mismatch.',
    categoryId: 'cat-pension',
    subCategoryId: 'sub-pen-notrec',
    severity: 'high',
    status: 'in_progress',
    reportedFor: 'parents',
    citizenCategory: 'Senior Citizen',
    beneficiaryName: 'Subba Rao K.',
    anonymous: false,
    createdBy: 'usr-kj',
    reporterDisplayName: 'K.J (Jaswanth) · Reddy Gudem',
    assignedAdminId: 'adm-ntr',
    createdAtMs: daysAgo(0, 9).ms,
    createdAt: daysAgo(0, 9).label,
    updatedAt: daysAgo(0, 11).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-ntr',
      mandalId: 'mnd-reddygudem',
      villageId: 'vlg-reddygudem',
      pincode: '521215'
    },
    locationSource: 'profile',
    geo: { lat: 16.842, lng: 80.701, gpsMismatch: false },
    mediaLabels: ['secretariat_receipt.jpg'],
    supportCount: 14,
    supportedBy: [],
    updates: [
      {
        id: 'upd-1',
        status: 'reported',
        note: 'Citizen submitted pension grievance with secretariat receipt.',
        changedBy: 'K.J',
        changedByRole: 'citizen',
        changedAt: daysAgo(0, 9).label
      },
      {
        id: 'upd-2',
        status: 'in_progress',
        note: 'Forwarded to MPDO Social Welfare Desk for treasury re-sync.',
        changedBy: 'Kishore J (NTR Admin)',
        changedByRole: 'admin',
        changedAt: daysAgo(0, 11).label
      }
    ],
    comments: [
      {
        id: 'cmt-1',
        userId: 'adm-ntr',
        authorName: 'Kishore J',
        authorRole: 'admin',
        text: 'We have verified the eligibility certificate and scheduled treasury sync.',
        createdAt: daysAgo(0, 11).label
      }
    ]
  },
  {
    id: 'ISS-2026-102',
    title: 'Main drinking water pipeline leakage near Ward 14',
    description:
      'Continuous clean water leakage at Benz Circle service lane junction causing low pressure in nearby apartment blocks.',
    categoryId: 'cat-water',
    subCategoryId: 'sub-wat-leak',
    severity: 'high',
    status: 'forwarded',
    reportedFor: 'self',
    citizenCategory: 'General',
    anonymous: false,
    createdBy: 'usr-ramya',
    reporterDisplayName: 'Ramya Krishna · Benz Circle',
    assignedAdminId: 'adm-ntr',
    createdAtMs: daysAgo(1, 8).ms,
    createdAt: daysAgo(1, 8).label,
    updatedAt: daysAgo(1, 14).label,
    location: {
      locationType: 'urban',
      stateId: 'state-ap',
      districtId: 'dist-ntr',
      cityId: 'city-vijayawada',
      areaId: 'area-benzcircle',
      pincode: '520010'
    },
    locationSource: 'custom',
    geo: { lat: 16.498, lng: 80.654, gpsMismatch: false },
    mediaLabels: ['junction_photo.jpg'],
    supportCount: 29,
    supportedBy: ['usr-kj'],
    updates: [
      {
        id: 'upd-21',
        status: 'reported',
        note: 'Reported with geo-tagged photo of valve leakage.',
        changedBy: 'Ramya Krishna',
        changedByRole: 'citizen',
        changedAt: daysAgo(1, 8).label
      },
      {
        id: 'upd-22',
        status: 'forwarded',
        note: 'Assigned to VMC Municipal Water Works emergency repair crew.',
        changedBy: 'Kishore J (NTR Admin)',
        changedByRole: 'admin',
        changedAt: daysAgo(1, 14).label
      }
    ],
    comments: []
  },
  {
    id: 'ISS-2026-103',
    title: 'Coastal highway approach streetlights dark in MVP Colony',
    description:
      'Eight consecutive LED poles along Sector 4 main road have not switched on for four evenings.',
    categoryId: 'cat-roads',
    subCategoryId: 'sub-rd-light',
    severity: 'medium',
    status: 'resolved',
    reportedFor: 'neighbor',
    citizenCategory: 'Student',
    beneficiaryName: 'Satyavati Garu',
    anonymous: false,
    createdBy: 'usr-teja',
    reporterDisplayName: 'Teja Sai · MVP Colony',
    assignedAdminId: 'adm-vsp',
    createdAtMs: daysAgo(4, 19).ms,
    createdAt: daysAgo(4, 19).label,
    updatedAt: daysAgo(2, 18).label,
    location: {
      locationType: 'urban',
      stateId: 'state-ap',
      districtId: 'dist-vsp',
      cityId: 'city-visakhapatnam',
      areaId: 'area-mvpcolony',
      pincode: '530017'
    },
    locationSource: 'custom',
    geo: { lat: 17.741, lng: 83.334, gpsMismatch: false },
    mediaLabels: ['dark_stretch.jpg'],
    supportCount: 22,
    supportedBy: [],
    updates: [
      {
        id: 'upd-31',
        status: 'reported',
        note: 'Submitted streetlight outage report for Sector 4.',
        changedBy: 'Teja Sai',
        changedByRole: 'citizen',
        changedAt: daysAgo(4, 19).label
      },
      {
        id: 'upd-33',
        status: 'resolved',
        note: 'All 8 streetlights tested and restored by GVMC Electrical Wing.',
        changedBy: 'S. Venkata Rao',
        changedByRole: 'admin',
        changedAt: daysAgo(2, 18).label
      }
    ],
    comments: []
  },
  {
    id: 'ISS-2026-104',
    title: 'Drainage silt clearing & mosquito fogging needed',
    description:
      'Open storm drain near Alipiri foothills road is blocked after recent rains near school bus stop.',
    categoryId: 'cat-health',
    subCategoryId: 'sub-hl-mosquito',
    severity: 'high',
    status: 'verified',
    reportedFor: 'other',
    citizenCategory: 'General',
    anonymous: true,
    createdBy: 'usr-kiran',
    reporterDisplayName: 'Anonymous Citizen · Alipiri',
    assignedAdminId: 'adm-tpt',
    createdAtMs: daysAgo(6, 9).ms,
    createdAt: daysAgo(6, 9).label,
    updatedAt: daysAgo(5, 16).label,
    location: {
      locationType: 'urban',
      stateId: 'state-ap',
      districtId: 'dist-tpt',
      cityId: 'city-tirupati',
      areaId: 'area-alipiri',
      pincode: '517507'
    },
    locationSource: 'custom',
    geo: { lat: 13.651, lng: 79.406, gpsMismatch: false },
    mediaLabels: ['drain_block.jpg'],
    supportCount: 19,
    supportedBy: [],
    updates: [
      {
        id: 'upd-41',
        status: 'reported',
        note: 'Anonymous civic report logged for Ward 12 sanitation.',
        changedBy: 'Citizen (Hidden)',
        changedByRole: 'citizen',
        changedAt: daysAgo(6, 9).label
      },
      {
        id: 'upd-42',
        status: 'verified',
        note: 'Sanitary Inspector visited site and scheduled JCB desilting.',
        changedBy: 'M. Srinivasulu',
        changedByRole: 'admin',
        changedAt: daysAgo(5, 16).label
      }
    ],
    comments: []
  },
  {
    id: 'ISS-2026-105',
    title: 'Leaning 11kV electricity pole near Chinakakani canal road',
    description:
      'Soil erosion near canal bund has tilted the corner concrete pole; low-hanging overhead lines pose danger.',
    categoryId: 'cat-electricity',
    subCategoryId: 'sub-el-pole',
    severity: 'high',
    status: 'reported',
    reportedFor: 'self',
    citizenCategory: 'Farmer',
    anonymous: false,
    createdBy: 'usr-mahesh',
    reporterDisplayName: 'Mahesh Reddy · Chinakakani',
    assignedAdminId: 'adm-gnt',
    createdAtMs: daysAgo(0, 7).ms,
    createdAt: daysAgo(0, 7).label,
    updatedAt: daysAgo(0, 7).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-gnt',
      mandalId: 'mnd-mangalagiri',
      villageId: 'vlg-chinakakani',
      pincode: '522503'
    },
    locationSource: 'custom',
    geo: { lat: 16.418, lng: 80.562, gpsMismatch: true },
    mediaLabels: ['tilted_pole.jpg'],
    supportCount: 11,
    supportedBy: [],
    updates: [
      {
        id: 'upd-51',
        status: 'reported',
        note: 'Awaiting APCPDCL Mangalagiri Rural line inspection.',
        changedBy: 'Mahesh Reddy',
        changedByRole: 'citizen',
        changedAt: daysAgo(0, 7).label
      }
    ],
    comments: []
  },
  {
    id: 'ISS-2026-106',
    title: 'Irregular drinking water tanker timing in Mandagiri',
    description:
      'Morning water release happened without advance schedule notice in West Street.',
    categoryId: 'cat-water',
    subCategoryId: 'sub-wat-none',
    severity: 'medium',
    status: 'resolved',
    reportedFor: 'parents',
    citizenCategory: 'Senior Citizen',
    anonymous: false,
    createdBy: 'usr-anitha',
    reporterDisplayName: 'Anitha Chowdary · Mandagiri',
    assignedAdminId: 'adm-knl',
    createdAtMs: daysAgo(14, 18).ms,
    createdAt: daysAgo(14, 18).label,
    updatedAt: daysAgo(11, 10).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-knl',
      mandalId: 'mnd-adoni',
      villageId: 'vlg-mandagiri',
      pincode: '518301'
    },
    locationSource: 'custom',
    geo: { lat: 15.635, lng: 77.272, gpsMismatch: false },
    mediaLabels: [],
    supportCount: 8,
    supportedBy: [],
    updates: [
      {
        id: 'upd-61',
        status: 'reported',
        note: 'Reported irregular supply schedule.',
        changedBy: 'Anitha Chowdary',
        changedByRole: 'citizen',
        changedAt: daysAgo(14, 18).label
      },
      {
        id: 'upd-62',
        status: 'resolved',
        note: 'Gram Panchayat pump operator assigned fixed 6:30 AM slot.',
        changedBy: 'A. Haritha Devi',
        changedByRole: 'admin',
        changedAt: daysAgo(11, 10).label
      }
    ],
    comments: []
  },
  {
    id: 'ISS-2026-107',
    title: 'Markapuram rural feeder transformer voltage fluctuation',
    description:
      'Agricultural borewell feeders experiencing low voltage during morning irrigation hours.',
    categoryId: 'cat-electricity',
    subCategoryId: 'sub-el-trans',
    severity: 'high',
    status: 'in_progress',
    reportedFor: 'self',
    citizenCategory: 'Farmer',
    anonymous: false,
    createdBy: 'usr-lakshmi',
    reporterDisplayName: 'Lakshmi Narayana · Rayavaram',
    createdAtMs: daysAgo(18, 11).ms,
    createdAt: daysAgo(18, 11).label,
    updatedAt: daysAgo(15, 16).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-mrk',
      mandalId: 'mnd-markapuram',
      villageId: 'vlg-markapuram-r',
      pincode: '523316'
    },
    locationSource: 'profile',
    geo: { lat: 15.735, lng: 79.27, gpsMismatch: false },
    mediaLabels: ['substation_note.jpg'],
    supportCount: 16,
    supportedBy: [],
    updates: [
      {
        id: 'upd-71',
        status: 'reported',
        note: 'Reported low-voltage transformer drop in Rayavaram feeder.',
        changedBy: 'Lakshmi Narayana',
        changedByRole: 'citizen',
        changedAt: daysAgo(18, 11).label
      }
    ],
    comments: []
  },
  {
    id: 'ISS-2026-108',
    title: 'Polavaram resettlement colony approach road repairs',
    description:
      'Culvert slab damaged near Polavaram Colony entrance affecting ambulance movement.',
    categoryId: 'cat-roads',
    subCategoryId: 'sub-rd-pothole',
    severity: 'high',
    status: 'resolved',
    reportedFor: 'neighbor',
    citizenCategory: 'Differently Abled',
    anonymous: false,
    createdBy: 'usr-srinu',
    reporterDisplayName: 'Srinivas Rao P. · Polavaram',
    createdAtMs: daysAgo(26, 10).ms,
    createdAt: daysAgo(26, 10).label,
    updatedAt: daysAgo(20, 17).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-plv',
      mandalId: 'mnd-polavaram',
      villageId: 'vlg-polavaram',
      pincode: '534315'
    },
    locationSource: 'profile',
    geo: { lat: 17.247, lng: 81.644, gpsMismatch: false },
    mediaLabels: ['culvert_repair.jpg'],
    supportCount: 24,
    supportedBy: [],
    updates: [
      {
        id: 'upd-81',
        status: 'reported',
        note: 'Urgent culvert repair requested.',
        changedBy: 'Srinivas Rao P.',
        changedByRole: 'citizen',
        changedAt: daysAgo(26, 10).label
      },
      {
        id: 'upd-82',
        status: 'resolved',
        note: 'Concrete culvert slab replaced and opened to traffic.',
        changedBy: 'Dr. Ramesh Babu',
        changedByRole: 'super_admin',
        changedAt: daysAgo(20, 17).label
      }
    ],
    comments: []
  },
  {
    id: 'ISS-2026-109',
    title: 'Passbook mutation spelling correction delayed',
    description:
      'Submitted pattadar passbook correction two months ago; portal status not updated.',
    categoryId: 'cat-revenue',
    subCategoryId: 'sub-rev-passbook',
    severity: 'low',
    status: 'resolved',
    reportedFor: 'self',
    citizenCategory: 'Farmer',
    anonymous: false,
    createdBy: 'usr-kj',
    reporterDisplayName: 'K.J (Jaswanth) · Reddy Gudem',
    assignedAdminId: 'adm-ntr',
    createdAtMs: daysAgo(42, 13).ms,
    createdAt: daysAgo(42, 13).label,
    updatedAt: daysAgo(35, 12).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-ntr',
      mandalId: 'mnd-reddygudem',
      villageId: 'vlg-reddygudem',
      pincode: '521215'
    },
    locationSource: 'profile',
    geo: { lat: 16.845, lng: 80.703, gpsMismatch: false },
    mediaLabels: [],
    supportCount: 5,
    supportedBy: [],
    updates: [
      {
        id: 'upd-91',
        status: 'resolved',
        note: 'MRO office completed mutation update in Webland.',
        changedBy: 'Kishore J (NTR Admin)',
        changedByRole: 'admin',
        changedAt: daysAgo(35, 12).label
      }
    ],
    comments: []
  },
  {
    id: 'ISS-2026-110',
    title: 'Duplicate private borewell subsidy request outside criteria',
    description:
      'Application submitted for non-eligible commercial parcel in Nellore urban limit.',
    categoryId: 'cat-water',
    subCategoryId: 'sub-wat-none',
    severity: 'low',
    status: 'rejected',
    reportedFor: 'self',
    citizenCategory: 'General',
    anonymous: false,
    createdBy: 'usr-ramya',
    reporterDisplayName: 'Ramya Krishna · Nellore',
    createdAtMs: daysAgo(62, 15).ms,
    createdAt: daysAgo(62, 15).label,
    updatedAt: daysAgo(58, 11).label,
    location: {
      locationType: 'urban',
      stateId: 'state-ap',
      districtId: 'dist-nlr',
      cityId: 'city-nellore',
      areaId: 'area-maguntalayout',
      pincode: '524003'
    },
    locationSource: 'custom',
    geo: { lat: 14.442, lng: 79.986, gpsMismatch: false },
    mediaLabels: [],
    supportCount: 2,
    supportedBy: [],
    updates: [
      {
        id: 'upd-101',
        status: 'rejected',
        note: 'Rejected after field inspection: commercial parcel outside rural subsidy rules.',
        changedBy: 'Dr. Ramesh Babu',
        changedByRole: 'super_admin',
        changedAt: daysAgo(58, 11).label
      }
    ],
    comments: []
  },
  {
    id: 'ISS-2026-111',
    title: 'PHC evening fever clinic stock replenishment',
    description:
      'Primary Health Centre near Kadiyam needs ORS and antipyretic stock restock.',
    categoryId: 'cat-health',
    subCategoryId: 'sub-hl-clinic',
    severity: 'medium',
    status: 'resolved',
    reportedFor: 'other',
    citizenCategory: 'General',
    anonymous: false,
    createdBy: 'usr-teja',
    reporterDisplayName: 'Teja Sai · Kadiyam',
    createdAtMs: daysAgo(95, 10).ms,
    createdAt: daysAgo(95, 10).label,
    updatedAt: daysAgo(90, 15).label,
    location: {
      locationType: 'rural',
      stateId: 'state-ap',
      districtId: 'dist-eg',
      mandalId: 'mnd-kadiyam',
      villageId: 'vlg-kadiyapulanka',
      pincode: '533126'
    },
    locationSource: 'custom',
    geo: { lat: 16.92, lng: 81.825, gpsMismatch: false },
    mediaLabels: [],
    supportCount: 17,
    supportedBy: [],
    updates: [
      {
        id: 'upd-111',
        status: 'resolved',
        note: 'DMHO East Godavari dispatched essential medicines.',
        changedBy: 'Dr. Ramesh Babu',
        changedByRole: 'super_admin',
        changedAt: daysAgo(90, 15).label
      }
    ],
    comments: []
  },
  {
    id: 'ISS-2026-112',
    title: 'Bus shelter lighting & pothole patching in Ananthapuramu',
    description:
      'Srinivas Nagar bus bay has waterlogging and dark shelter canopy.',
    categoryId: 'cat-roads',
    subCategoryId: 'sub-rd-drain',
    severity: 'medium',
    status: 'resolved',
    reportedFor: 'self',
    citizenCategory: 'Student',
    anonymous: false,
    createdBy: 'usr-anitha',
    reporterDisplayName: 'Anitha Chowdary · Ananthapuramu',
    createdAtMs: daysAgo(135, 11).ms,
    createdAt: daysAgo(135, 11).label,
    updatedAt: daysAgo(129, 17).label,
    location: {
      locationType: 'urban',
      stateId: 'state-ap',
      districtId: 'dist-atp',
      cityId: 'city-anantapur',
      areaId: 'area-srinivasnagar',
      pincode: '515001'
    },
    locationSource: 'custom',
    geo: { lat: 14.681, lng: 77.601, gpsMismatch: false },
    mediaLabels: [],
    supportCount: 13,
    supportedBy: [],
    updates: [
      {
        id: 'upd-121',
        status: 'resolved',
        note: 'Stormwater grating cleared and solar shelter light installed.',
        changedBy: 'Dr. Ramesh Babu',
        changedByRole: 'super_admin',
        changedAt: daysAgo(129, 17).label
      }
    ],
    comments: []
  },
  {
    id: 'ISS-2026-113',
    title: 'Garbage collection van missed Ward 22 Brodipet',
    description:
      'Sanitation auto did not arrive in 3rd cross lane for two consecutive days.',
    categoryId: 'cat-health',
    subCategoryId: 'sub-hl-garbage',
    severity: 'low',
    status: 'resolved',
    reportedFor: 'self',
    citizenCategory: 'General',
    anonymous: false,
    createdBy: 'usr-mahesh',
    reporterDisplayName: 'Mahesh Reddy · Brodipet',
    assignedAdminId: 'adm-gnt',
    createdAtMs: daysAgo(165, 9).ms,
    createdAt: daysAgo(165, 9).label,
    updatedAt: daysAgo(163, 14).label,
    location: {
      locationType: 'urban',
      stateId: 'state-ap',
      districtId: 'dist-gnt',
      cityId: 'city-guntur',
      areaId: 'area-brodipet',
      pincode: '522002'
    },
    locationSource: 'custom',
    geo: { lat: 16.306, lng: 80.436, gpsMismatch: false },
    mediaLabels: [],
    supportCount: 9,
    supportedBy: [],
    updates: [
      {
        id: 'upd-131',
        status: 'resolved',
        note: 'GMC sanitation team cleared waste and restored daily pickup.',
        changedBy: 'Padma Kumari',
        changedByRole: 'admin',
        changedAt: daysAgo(163, 14).label
      }
    ],
    comments: []
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'ntf-1',
    title: 'High-Priority Electricity Complaint Filed',
    message: 'ISS-2026-105 (Leaning 11kV pole in Guntur) requires immediate inspection.',
    targetRole: 'all_admins',
    districtId: 'dist-gnt',
    issueId: 'ISS-2026-105',
    read: false,
    createdAtMs: daysAgo(0, 7).ms,
    createdAt: daysAgo(0, 7).label
  },
  {
    id: 'ntf-2',
    title: 'New Citizen Registered in Polavaram',
    message: 'Srinivas Rao P. completed registration under Differently Abled category.',
    targetRole: 'super_admin',
    districtId: 'dist-plv',
    read: false,
    createdAtMs: daysAgo(0, 8).ms,
    createdAt: daysAgo(0, 8).label
  },
  {
    id: 'ntf-3',
    title: 'Pension Grievance Updated to In Progress',
    message: 'Your complaint ISS-2026-101 is now being processed by MPDO Social Welfare Desk.',
    targetRole: 'citizen',
    targetUserId: 'usr-kj',
    issueId: 'ISS-2026-101',
    read: false,
    createdAtMs: daysAgo(0, 11).ms,
    createdAt: daysAgo(0, 11).label
  }
];

export const INITIAL_AUDIT_LOGS = [
  {
    id: 'aud-1',
    action: 'PORTAL_INITIALIZED',
    actorName: 'System',
    actorRole: 'super_admin',
    target: 'Andhra Pradesh Civic Portal',
    details: 'Initialized 28 districts, 6 government departments, and role-based access rules.',
    createdAtMs: daysAgo(1, 8).ms,
    createdAt: daysAgo(1, 8).label
  },
  {
    id: 'aud-2',
    action: 'COMPLAINT_STATUS_UPDATED',
    actorName: 'Kishore J (NTR Admin)',
    actorRole: 'admin',
    target: 'ISS-2026-101',
    details: 'Changed status from reported to in_progress in NTR district.',
    createdAtMs: daysAgo(0, 11).ms,
    createdAt: daysAgo(0, 11).label
  }
];

export const DEFAULT_SYSTEM_SETTINGS = {
  portalName: 'Swayam Vikasam · AP Civic Governance',
  portalSubtitle: 'Government of Andhra Pradesh · Unified Grievance & Administration',
  helplineNumber: '1902',
  defaultSlaHours: 48,
  allowCitizenSelfRegistration: true,
  requireStrongPasswords: true,
  maintenanceBanner: '',
  defaultLanguage: 'en'
};
