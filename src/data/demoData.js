export const DEMO_USER = {
    id: 'usr-kj',
    name: 'K.J',
    phone: '+91 8328427659',
    email: 'kj.citizen@apcivic.demo',
    role: 'citizen',
    userType: 'rural',
    language: 'en',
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
    name: 'Kishore J (Mandal Admin)',
    phone: '+91 9848011223',
    email: 'admin.ntr@apcivic.gov.in',
    role: 'admin',
    userType: 'rural',
    language: 'en',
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
    name: 'State Nodal Super Admin',
    phone: '+91 9000000001',
    email: 'superadmin@apcivic.gov.in',
    role: 'super_admin',
    userType: 'urban',
    language: 'en',
    location: {
        locationType: 'urban',
        stateId: 'state-ap',
        districtId: 'dist-ntr',
        cityId: 'city-vijayawada',
        areaId: 'area-benzcircle',
        pincode: '520010'
    }
};
export const CATEGORIES = [
    {
        id: 'cat-pension',
        name: 'Pension',
        nameTe: 'పింఛన్',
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
        ruralAuthority: 'Primary Health Centre & Gram Panchayat',
        ruralAuthorityTe: 'ప్రాథమిక ఆరోగ్య కేంద్రం & గ్రామ పంచాయతీ',
        urbanAuthority: 'Municipal Public Health & Sanitation',
        urbanAuthorityTe: 'మున్సిపల్ ప్రజారోగ్య & పారిశుధ్య విభాగం',
        subCategories: [
            { id: 'sub-hl-garbage', name: 'Uncollected garbage', nameTe: 'చెత్త సేకరణ జరగడం లేదు' },
            { id: 'sub-hl-mosquito', name: 'Drainage & fogging needed', nameTe: 'డ్రైనేజీ & ఫాగింగ్ అవసరం' },
            { id: 'sub-hl-clinic', name: 'PHC medicine shortage', nameTe: 'ఆరోగ్య కేంద్రంలో మందుల కొరత' }
        ]
    }
];
export const INITIAL_ISSUES = [
    {
        id: 'ISS-2026-101',
        title: 'Pension Issue · Old-age verification pending',
        description: 'My father is eligible for the senior citizen pension under the village secretariat list, but disbursement has been paused since last cycle due to record mismatch.',
        categoryId: 'cat-pension',
        subCategoryId: 'sub-pen-notrec',
        severity: 'high',
        status: 'in_progress',
        reportedFor: 'parents',
        beneficiaryName: 'Subba Rao K.',
        anonymous: false,
        createdBy: 'usr-kj',
        reporterDisplayName: 'K.J · Reddy Gudem',
        createdAt: '18 Nov 2026, 10:15 AM',
        updatedAt: '19 Nov 2026, 12:26 AM',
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
        supportedByMe: false,
        updates: [
            {
                id: 'upd-1',
                status: 'reported',
                note: 'Citizen submitted pension grievance with secretariat receipt.',
                changedBy: 'K.J',
                changedByRole: 'citizen',
                changedAt: '18 Nov 2026, 10:15 AM'
            },
            {
                id: 'upd-2',
                status: 'verified',
                note: 'Village Volunteer & Panchayat Secretary verified Aadhaar seeding.',
                changedBy: 'Kishore J (Mandal Officer)',
                changedByRole: 'admin',
                changedAt: '18 Nov 2026, 04:40 PM'
            },
            {
                id: 'upd-3',
                status: 'forwarded',
                note: 'Forwarded to MPDO Social Welfare Desk for treasury re-sync.',
                changedBy: 'Kishore J (Mandal Officer)',
                changedByRole: 'admin',
                changedAt: '19 Nov 2026, 09:10 AM'
            },
            {
                id: 'upd-4',
                status: 'in_progress',
                note: 'Re-verification batch queued for next pension cycle release.',
                changedBy: 'MPDO NTR District',
                changedByRole: 'admin',
                changedAt: '19 Nov 2026, 12:26 AM'
            }
        ],
        comments: [
            {
                id: 'cmt-1',
                userId: 'off-1',
                authorName: 'Kishore J',
                authorRole: 'admin',
                text: 'We have verified the eligibility certificate and escalated to the MPDO office for action.',
                createdAt: '19 Nov 2026, 12:26 AM'
            }
        ]
    },
    {
        id: 'ISS-2026-102',
        title: 'Main drinking water pipeline leakage near Ward 14',
        description: 'Continuous clean water leakage at Benz Circle service lane junction causing low pressure in nearby apartment blocks and slippery road surface.',
        categoryId: 'cat-water',
        subCategoryId: 'sub-wat-leak',
        severity: 'high',
        status: 'forwarded',
        reportedFor: 'self',
        anonymous: false,
        createdBy: 'usr-ramya',
        reporterDisplayName: 'Ramya · Benz Circle',
        createdAt: '21 Nov 2026, 08:30 AM',
        updatedAt: '21 Nov 2026, 02:15 PM',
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
        mediaLabels: ['pipeline_leak_clip.mp4', 'junction_photo.jpg'],
        supportCount: 29,
        supportedByMe: true,
        updates: [
            {
                id: 'upd-21',
                status: 'reported',
                note: 'Reported with geo-tagged photo of valve leakage.',
                changedBy: 'Ramya',
                changedByRole: 'citizen',
                changedAt: '21 Nov 2026, 08:30 AM'
            },
            {
                id: 'upd-22',
                status: 'verified',
                note: 'VMC Ward Engineer confirmed 6-inch feeder joint damage.',
                changedBy: 'Srinivas (VMC)',
                changedByRole: 'admin',
                changedAt: '21 Nov 2026, 11:20 AM'
            },
            {
                id: 'upd-23',
                status: 'forwarded',
                note: 'Assigned to VMC Municipal Water Works emergency repair crew.',
                changedBy: 'Srinivas (VMC)',
                changedByRole: 'admin',
                changedAt: '21 Nov 2026, 02:15 PM'
            }
        ],
        comments: [
            {
                id: 'cmt-21',
                userId: 'usr-ravi',
                authorName: 'Ravi Kumar',
                authorRole: 'citizen',
                text: 'Same low pressure issue in adjacent lane as well. Supporting this report.',
                createdAt: '21 Nov 2026, 01:05 PM'
            }
        ]
    },
    {
        id: 'ISS-2026-103',
        title: 'Coastal highway approach streetlights dark in MVP Colony',
        description: 'Eight consecutive LED poles along Sector 4 main road have not switched on for four evenings, creating safety risk for pedestrians and two-wheelers.',
        categoryId: 'cat-roads',
        subCategoryId: 'sub-rd-light',
        severity: 'medium',
        status: 'resolved',
        reportedFor: 'neighbor',
        beneficiaryName: 'Satyavati Garu',
        anonymous: false,
        createdBy: 'usr-teja',
        reporterDisplayName: 'Teja · MVP Colony',
        createdAt: '15 Nov 2026, 07:45 PM',
        updatedAt: '18 Nov 2026, 06:00 PM',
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
        updates: [
            {
                id: 'upd-31',
                status: 'reported',
                note: 'Submitted streetlight outage report for Sector 4.',
                changedBy: 'Teja',
                changedByRole: 'citizen',
                changedAt: '15 Nov 2026, 07:45 PM'
            },
            {
                id: 'upd-32',
                status: 'in_progress',
                note: 'GVMC Electrical team replaced feeder relay timer.',
                changedBy: 'GVMC Electrical Wing',
                changedByRole: 'admin',
                changedAt: '17 Nov 2026, 03:20 PM'
            },
            {
                id: 'upd-33',
                status: 'resolved',
                note: 'All 8 streetlights tested and restored at dusk.',
                changedBy: 'GVMC Electrical Wing',
                changedByRole: 'admin',
                changedAt: '18 Nov 2026, 06:00 PM'
            }
        ],
        comments: []
    },
    {
        id: 'ISS-2026-104',
        title: 'Drainage silt clearing & mosquito fogging needed',
        description: 'Open storm drain near Alipiri foothills road is blocked after recent rains, leading to stagnation near school bus stop.',
        categoryId: 'cat-health',
        subCategoryId: 'sub-hl-mosquito',
        severity: 'high',
        status: 'verified',
        reportedFor: 'other',
        anonymous: true,
        createdBy: 'usr-anon1',
        reporterDisplayName: 'Anonymous Citizen · Alipiri',
        createdAt: '22 Nov 2026, 09:00 AM',
        updatedAt: '22 Nov 2026, 04:10 PM',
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
        updates: [
            {
                id: 'upd-41',
                status: 'reported',
                note: 'Anonymous civic report logged for Ward 12 sanitation.',
                changedBy: 'Citizen (Hidden)',
                changedByRole: 'citizen',
                changedAt: '22 Nov 2026, 09:00 AM'
            },
            {
                id: 'upd-42',
                status: 'verified',
                note: 'Sanitary Inspector visited site and scheduled JCB desilting.',
                changedBy: 'Tirupati Health Officer',
                changedByRole: 'admin',
                changedAt: '22 Nov 2026, 04:10 PM'
            }
        ],
        comments: []
    },
    {
        id: 'ISS-2026-105',
        title: 'Leaning 11kV electricity pole near Chinakakani canal road',
        description: 'Soil erosion near canal bund has tilted the corner concrete pole; low-hanging overhead lines pose danger to tractors.',
        categoryId: 'cat-electricity',
        subCategoryId: 'sub-el-pole',
        severity: 'high',
        status: 'reported',
        reportedFor: 'self',
        anonymous: false,
        createdBy: 'usr-mahesh',
        reporterDisplayName: 'Mahesh · Chinakakani',
        createdAt: '23 Nov 2026, 07:10 AM',
        updatedAt: '23 Nov 2026, 07:10 AM',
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
        updates: [
            {
                id: 'upd-51',
                status: 'reported',
                note: 'Awaiting APCPDCL Mangalagiri Rural line inspection.',
                changedBy: 'Mahesh',
                changedByRole: 'citizen',
                changedAt: '23 Nov 2026, 07:10 AM'
            }
        ],
        comments: []
    },
    {
        id: 'ISS-2026-106',
        title: 'Irregular drinking water tanker timing in Mandagiri',
        description: 'Over the last week the morning water release happened without advance schedule notice in West Street.',
        categoryId: 'cat-water',
        subCategoryId: 'sub-wat-none',
        severity: 'medium',
        status: 'in_progress',
        reportedFor: 'parents',
        anonymous: false,
        createdBy: 'usr-anitha',
        reporterDisplayName: 'Anitha · Mandagiri',
        createdAt: '20 Nov 2026, 06:40 PM',
        updatedAt: '21 Nov 2026, 10:00 AM',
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
        updates: [
            {
                id: 'upd-61',
                status: 'reported',
                note: 'Reported irregular supply schedule.',
                changedBy: 'Anitha',
                changedByRole: 'citizen',
                changedAt: '20 Nov 2026, 06:40 PM'
            },
            {
                id: 'upd-62',
                status: 'in_progress',
                note: 'Gram Panchayat pump operator assigned fixed 6:30 AM slot.',
                changedBy: 'Adoni RWS Officer',
                changedByRole: 'admin',
                changedAt: '21 Nov 2026, 10:00 AM'
            }
        ],
        comments: []
    }
];
