/**
 * Stylized vector silhouette of Andhra Pradesh (viewBox: 0 0 1000 760),
 * capturing the northeast Srikakulam tip, sweeping Bay of Bengal coastline
 * down through Kakinada, Krishna-Godavari delta, Nellore, and Rayalaseema
 * (Anantapur, Kurnool, Kadapa, Chittoor).
 */
export const AP_STATE_PATH = 'M 936 88 L 964 114 L 948 148 L 916 172 L 882 198 L 838 228 L 792 266 L 758 298 L 714 328 L 692 364 L 664 388 L 634 402 L 602 414 L 582 446 L 568 486 L 562 528 L 560 572 L 552 612 L 538 646 L 516 676 L 486 704 L 444 714 L 406 696 L 372 702 L 336 688 L 302 664 L 266 648 L 224 654 L 182 642 L 154 612 L 138 574 L 118 544 L 88 518 L 82 482 L 114 456 L 138 432 L 156 402 L 194 384 L 236 376 L 278 364 L 324 352 L 368 358 L 412 366 L 456 352 L 494 334 L 532 324 L 568 308 L 606 292 L 648 274 L 686 254 L 722 232 L 754 206 L 784 182 L 814 148 L 848 118 L 888 94 Z';
/** Subtle inner regional divider curves (Rayalaseema / Coastal / North Andhra) */
export const AP_REGION_DIVIDERS = [
    'M 368 358 Q 424 446 476 520 Q 518 564 560 572',
    'M 648 274 Q 674 320 664 388',
    'M 754 206 Q 778 242 792 266'
];
export const AP_DISTRICT_POINTS = [
    { id: 'dist-sklm', name: 'Srikakulam', nameTe: 'శ్రీకాకుళం', region: 'North Andhra', x: 920, y: 122, zoneRadius: 24, color: '#38bdf8' },
    { id: 'dist-pvpm', name: 'Parvathipuram Manyam', nameTe: 'పార్వతీపురం మన్యం', region: 'North Andhra', x: 862, y: 132, zoneRadius: 22, color: '#22d3ee' },
    { id: 'dist-vzm', name: 'Vizianagaram', nameTe: 'విజయనగరం', region: 'North Andhra', x: 874, y: 168, zoneRadius: 22, color: '#34d399' },
    { id: 'dist-vsp', name: 'Visakhapatnam', nameTe: 'విశాఖపట్నం', region: 'North Andhra', x: 836, y: 204, hub: true, zoneRadius: 28, color: '#f472b6' },
    { id: 'dist-akp', name: 'Anakapalli', nameTe: 'అనకాపల్లి', region: 'North Andhra', x: 794, y: 226, zoneRadius: 22, color: '#a78bfa' },
    { id: 'dist-asr', name: 'Alluri Sitharama Raju', nameTe: 'అల్లూరి సీతారామరాజు', region: 'North Andhra', x: 758, y: 222, zoneRadius: 26, color: '#4ade80' },
    { id: 'dist-kkd', name: 'Kakinada', nameTe: 'కాకినాడ', region: 'Coastal Andhra', x: 734, y: 274, zoneRadius: 23, color: '#fb923c' },
    { id: 'dist-eg', name: 'East Godavari', nameTe: 'తూర్పు గోదావరి', region: 'Coastal Andhra', x: 696, y: 286, hub: true, zoneRadius: 25, color: '#facc15' },
    { id: 'dist-knm', name: 'Konaseema', nameTe: 'కోనసీమ', region: 'Coastal Andhra', x: 706, y: 326, zoneRadius: 21, color: '#2dd4bf' },
    { id: 'dist-elr', name: 'Eluru', nameTe: 'ఏలూరు', region: 'Coastal Andhra', x: 640, y: 304, zoneRadius: 24, color: '#60a5fa' },
    { id: 'dist-wg', name: 'West Godavari', nameTe: 'పశ్చిమ గోదావరి', region: 'Coastal Andhra', x: 662, y: 342, zoneRadius: 21, color: '#c084fc' },
    { id: 'dist-ntr', name: 'NTR', nameTe: 'ఎన్టీఆర్', region: 'Coastal Andhra', x: 582, y: 332, hub: true, zoneRadius: 30, color: '#f43f5e' },
    { id: 'dist-krs', name: 'Krishna', nameTe: 'కృష్ణా', region: 'Coastal Andhra', x: 622, y: 374, zoneRadius: 22, color: '#38bdf8' },
    { id: 'dist-pld', name: 'Palnadu', nameTe: 'పల్నాడు', region: 'Coastal Andhra', x: 506, y: 368, zoneRadius: 25, color: '#fb7185' },
    { id: 'dist-gnt', name: 'Guntur', nameTe: 'గుంటూరు', region: 'Coastal Andhra', x: 564, y: 378, hub: true, zoneRadius: 26, color: '#f59e0b' },
    { id: 'dist-bpt', name: 'Bapatla', nameTe: 'బాపట్ల', region: 'Coastal Andhra', x: 572, y: 416, zoneRadius: 22, color: '#22d3ee' },
    { id: 'dist-prk', name: 'Prakasam', nameTe: 'ప్రకాశం', region: 'Coastal Andhra', x: 492, y: 454, zoneRadius: 25, color: '#a78bfa' },
    { id: 'dist-mrk', name: 'Markapuram', nameTe: 'మార్కాపురం', region: 'Coastal Andhra', x: 428, y: 432, zoneRadius: 23, color: '#f472b6' },
    { id: 'dist-plv', name: 'Polavaram', nameTe: 'పోలవరం', region: 'Coastal Andhra', x: 670, y: 268, zoneRadius: 23, color: '#38bdf8' },
    { id: 'dist-nlr', name: 'SPSR Nellore', nameTe: 'నెల్లూరు', region: 'Coastal Andhra', x: 516, y: 544, hub: true, zoneRadius: 26, color: '#34d399' },
    { id: 'dist-knl', name: 'Kurnool', nameTe: 'కర్నూలు', region: 'Rayalaseema', x: 256, y: 410, hub: true, zoneRadius: 27, color: '#fb923c' },
    { id: 'dist-ndl', name: 'Nandyal', nameTe: 'నంద్యాల', region: 'Rayalaseema', x: 356, y: 422, zoneRadius: 25, color: '#facc15' },
    { id: 'dist-atp', name: 'Ananthapuramu', nameTe: 'అనంతపురం', region: 'Rayalaseema', x: 184, y: 502, hub: true, zoneRadius: 28, color: '#38bdf8' },
    { id: 'dist-sss', name: 'Sri Sathya Sai', nameTe: 'శ్రీ సత్యసాయి', region: 'Rayalaseema', x: 228, y: 582, zoneRadius: 24, color: '#c084fc' },
    { id: 'dist-kdp', name: 'YSR Kadapa', nameTe: 'వైఎస్ఆర్ కడప', region: 'Rayalaseema', x: 368, y: 522, hub: true, zoneRadius: 26, color: '#f472b6' },
    { id: 'dist-anm', name: 'Annamayya', nameTe: 'అన్నమయ్య', region: 'Rayalaseema', x: 374, y: 604, zoneRadius: 24, color: '#2dd4bf' },
    { id: 'dist-tpt', name: 'Tirupati', nameTe: 'తిరుపతి', region: 'Rayalaseema', x: 492, y: 632, hub: true, zoneRadius: 27, color: '#fbbf24' },
    { id: 'dist-ctr', name: 'Chittoor', nameTe: 'చిత్తూరు', region: 'Rayalaseema', x: 424, y: 668, zoneRadius: 24, color: '#4ade80' }
];
export const AP_HUB_CONNECTIONS = [
    ['dist-ntr', 'dist-gnt'],
    ['dist-ntr', 'dist-vsp'],
    ['dist-ntr', 'dist-eg'],
    ['dist-ntr', 'dist-knl'],
    ['dist-ntr', 'dist-kdp'],
    ['dist-ntr', 'dist-nlr'],
    ['dist-nlr', 'dist-tpt'],
    ['dist-kdp', 'dist-tpt'],
    ['dist-knl', 'dist-atp'],
    ['dist-atp', 'dist-kdp'],
    ['dist-vsp', 'dist-sklm'],
    ['dist-eg', 'dist-vsp']
];
export const LOCATION_NODES = [
    {
        id: 'state-ap',
        type: 'state',
        name: 'Andhra Pradesh',
        nameTe: 'ఆంధ్రప్రదేశ్',
        parentId: null,
        lgdCode: '28'
    },
    // All 28 Districts of Andhra Pradesh
    { id: 'dist-sklm', type: 'district', name: 'Srikakulam', nameTe: 'శ్రీకాకుళం', parentId: 'state-ap', lgdCode: '519' },
    { id: 'dist-pvpm', type: 'district', name: 'Parvathipuram Manyam', nameTe: 'పార్వతీపురం మన్యం', parentId: 'state-ap', lgdCode: '750' },
    { id: 'dist-vzm', type: 'district', name: 'Vizianagaram', nameTe: 'విజయనగరం', parentId: 'state-ap', lgdCode: '521' },
    { id: 'dist-vsp', type: 'district', name: 'Visakhapatnam', nameTe: 'విశాఖపట్నం', parentId: 'state-ap', lgdCode: '520' },
    { id: 'dist-akp', type: 'district', name: 'Anakapalli', nameTe: 'అనకాపల్లి', parentId: 'state-ap', lgdCode: '744' },
    { id: 'dist-asr', type: 'district', name: 'Alluri Sitharama Raju', nameTe: 'అల్లూరి సీతారామరాజు', parentId: 'state-ap', lgdCode: '745' },
    { id: 'dist-plv', type: 'district', name: 'Polavaram', nameTe: 'పోలవరం', parentId: 'state-ap', lgdCode: '758' },
    { id: 'dist-kkd', type: 'district', name: 'Kakinada', nameTe: 'కాకినాడ', parentId: 'state-ap', lgdCode: '746' },
    { id: 'dist-eg', type: 'district', name: 'East Godavari', nameTe: 'తూర్పు గోదావరి', parentId: 'state-ap', lgdCode: '505' },
    { id: 'dist-knm', type: 'district', name: 'Dr. B.R. Ambedkar Konaseema', nameTe: 'కోనసీమ', parentId: 'state-ap', lgdCode: '747' },
    { id: 'dist-elr', type: 'district', name: 'Eluru', nameTe: 'ఏలూరు', parentId: 'state-ap', lgdCode: '748' },
    { id: 'dist-wg', type: 'district', name: 'West Godavari', nameTe: 'పశ్చిమ గోదావరి', parentId: 'state-ap', lgdCode: '523' },
    { id: 'dist-ntr', type: 'district', name: 'NTR', nameTe: 'ఎన్టీఆర్', parentId: 'state-ap', lgdCode: '749' },
    { id: 'dist-krs', type: 'district', name: 'Krishna', nameTe: 'కృష్ణా', parentId: 'state-ap', lgdCode: '510' },
    { id: 'dist-pld', type: 'district', name: 'Palnadu', nameTe: 'పల్నాడు', parentId: 'state-ap', lgdCode: '751' },
    { id: 'dist-gnt', type: 'district', name: 'Guntur', nameTe: 'గుంటూరు', parentId: 'state-ap', lgdCode: '506' },
    { id: 'dist-bpt', type: 'district', name: 'Bapatla', nameTe: 'బాపట్ల', parentId: 'state-ap', lgdCode: '753' },
    { id: 'dist-prk', type: 'district', name: 'Prakasam', nameTe: 'ప్రకాశం', parentId: 'state-ap', lgdCode: '517' },
    { id: 'dist-mrk', type: 'district', name: 'Markapuram', nameTe: 'మార్కాపురం', parentId: 'state-ap', lgdCode: '757' },
    { id: 'dist-nlr', type: 'district', name: 'SPSR Nellore', nameTe: 'నెల్లూరు', parentId: 'state-ap', lgdCode: '515' },
    { id: 'dist-knl', type: 'district', name: 'Kurnool', nameTe: 'కర్నూలు', parentId: 'state-ap', lgdCode: '511' },
    { id: 'dist-ndl', type: 'district', name: 'Nandyal', nameTe: 'నంద్యాల', parentId: 'state-ap', lgdCode: '754' },
    { id: 'dist-atp', type: 'district', name: 'Ananthapuramu', nameTe: 'అనంతపురం', parentId: 'state-ap', lgdCode: '502' },
    { id: 'dist-sss', type: 'district', name: 'Sri Sathya Sai', nameTe: 'శ్రీ సత్యసాయి', parentId: 'state-ap', lgdCode: '755' },
    { id: 'dist-kdp', type: 'district', name: 'YSR Kadapa', nameTe: 'వైఎస్ఆర్ కడప', parentId: 'state-ap', lgdCode: '504' },
    { id: 'dist-anm', type: 'district', name: 'Annamayya', nameTe: 'అన్నమయ్య', parentId: 'state-ap', lgdCode: '756' },
    { id: 'dist-tpt', type: 'district', name: 'Tirupati', nameTe: 'తిరుపతి', parentId: 'state-ap', lgdCode: '752' },
    { id: 'dist-ctr', type: 'district', name: 'Chittoor', nameTe: 'చిత్తూరు', parentId: 'state-ap', lgdCode: '503' },
    // Rural Mandals
    { id: 'mnd-markapuram', type: 'mandal', name: 'Markapuram Rural', nameTe: 'మార్కాపురం గ్రామీణం', parentId: 'dist-mrk', lgdCode: '5171' },
    { id: 'mnd-polavaram', type: 'mandal', name: 'Polavaram', nameTe: 'పోలవరం', parentId: 'dist-plv', lgdCode: '5231' },
    { id: 'mnd-reddygudem', type: 'mandal', name: 'Reddy Gudem', nameTe: 'రెడ్డిగూడెం', parentId: 'dist-ntr', lgdCode: '5010' },
    { id: 'mnd-mylavaram', type: 'mandal', name: 'Mylavaram', nameTe: 'మైలవరం', parentId: 'dist-ntr', lgdCode: '5011' },
    { id: 'mnd-mangalagiri', type: 'mandal', name: 'Mangalagiri', nameTe: 'మంగళగిరి', parentId: 'dist-gnt', lgdCode: '5050' },
    { id: 'mnd-tenali', type: 'mandal', name: 'Tenali Rural', nameTe: 'తెనాలి గ్రామీణం', parentId: 'dist-gnt', lgdCode: '5051' },
    { id: 'mnd-bheemunipatnam', type: 'mandal', name: 'Bheemunipatnam', nameTe: 'భీమునిపట్నం', parentId: 'dist-vsp', lgdCode: '5201' },
    { id: 'mnd-chandragiri', type: 'mandal', name: 'Chandragiri', nameTe: 'చంద్రగిరి', parentId: 'dist-tpt', lgdCode: '5310' },
    { id: 'mnd-adoni', type: 'mandal', name: 'Adoni Rural', nameTe: 'ఆదోని గ్రామీణం', parentId: 'dist-knl', lgdCode: '5410' },
    { id: 'mnd-kadiyam', type: 'mandal', name: 'Kadiyam', nameTe: 'కడియం', parentId: 'dist-eg', lgdCode: '5510' },
    { id: 'mnd-dharmavaram', type: 'mandal', name: 'Rapthadu', nameTe: 'రాప్తాడు', parentId: 'dist-atp', lgdCode: '5610' },
    { id: 'mnd-kovur', type: 'mandal', name: 'Kovur', nameTe: 'కోవూరు', parentId: 'dist-nlr', lgdCode: '5710' },
    // Rural Villages (with matching Pincodes)
    { id: 'vlg-markapuram-r', type: 'village', name: 'Rayavaram', nameTe: 'రాయవరం', parentId: 'mnd-markapuram', lgdCode: '591301', pincodes: ['523316'] },
    { id: 'vlg-polavaram', type: 'village', name: 'Polavaram', nameTe: 'పోలవరం', parentId: 'mnd-polavaram', lgdCode: '588101', pincodes: ['534315'] },
    { id: 'vlg-reddygudem', type: 'village', name: 'Reddy Gudem', nameTe: 'రెడ్డిగూడెం', parentId: 'mnd-reddygudem', lgdCode: '589101', pincodes: ['521215'] },
    { id: 'vlg-naguluru', type: 'village', name: 'Naguluru', nameTe: 'నాగులూరు', parentId: 'mnd-reddygudem', lgdCode: '589102', pincodes: ['521215', '521230'] },
    { id: 'vlg-kudurupadu', type: 'village', name: 'Kudurupadu', nameTe: 'కుదురుపాడు', parentId: 'mnd-mylavaram', lgdCode: '589103', pincodes: ['521230'] },
    { id: 'vlg-velpuru', type: 'village', name: 'Velpuru', nameTe: 'వేల్పూరు', parentId: 'mnd-mylavaram', lgdCode: '589104', pincodes: ['521226'] },
    { id: 'vlg-nuthakki', type: 'village', name: 'Nuthakki', nameTe: 'నూతక్కి', parentId: 'mnd-mangalagiri', lgdCode: '590101', pincodes: ['522303'] },
    { id: 'vlg-chinakakani', type: 'village', name: 'Chinakakani', nameTe: 'చినకాకాని', parentId: 'mnd-mangalagiri', lgdCode: '590102', pincodes: ['522503', '522508'] },
    { id: 'vlg-angalakuduru', type: 'village', name: 'Angalakuduru', nameTe: 'అంగలకుదురు', parentId: 'mnd-tenali', lgdCode: '590105', pincodes: ['522211'] },
    { id: 'vlg-kapuluppada', type: 'village', name: 'Kapuluppada', nameTe: 'కాపులుప్పాడ', parentId: 'mnd-bheemunipatnam', lgdCode: '591101', pincodes: ['531163'] },
    { id: 'vlg-narasingapuram', type: 'village', name: 'Narasingapuram', nameTe: 'నరసింగాపురం', parentId: 'mnd-chandragiri', lgdCode: '592101', pincodes: ['517102'] },
    { id: 'vlg-mandagiri', type: 'village', name: 'Mandagiri', nameTe: 'మందగిరి', parentId: 'mnd-adoni', lgdCode: '593101', pincodes: ['518301'] },
    { id: 'vlg-kadiyapulanka', type: 'village', name: 'Kadiyapulanka', nameTe: 'కడియపులంక', parentId: 'mnd-kadiyam', lgdCode: '594101', pincodes: ['533126'] },
    { id: 'vlg-rapthadu', type: 'village', name: 'Rapthadu', nameTe: 'రాప్తాడు', parentId: 'mnd-dharmavaram', lgdCode: '595101', pincodes: ['515722'] },
    { id: 'vlg-leguntapadu', type: 'village', name: 'Leguntapadu', nameTe: 'లెగుంటపాడు', parentId: 'mnd-kovur', lgdCode: '596101', pincodes: ['524137'] },
    // Urban Cities
    { id: 'city-markapuram', type: 'city', name: 'Markapuram Municipality', nameTe: 'మార్కాపురం మున్సిపాలిటీ', parentId: 'dist-mrk', lgdCode: '802985' },
    { id: 'city-polavaram', type: 'city', name: 'Polavaram Town', nameTe: 'పోలవరం పట్టణం', parentId: 'dist-plv', lgdCode: '802986' },
    { id: 'city-vijayawada', type: 'city', name: 'Vijayawada (VMC)', nameTe: 'విజయవాడ (నగరపాలక)', parentId: 'dist-ntr', lgdCode: '802956' },
    { id: 'city-guntur', type: 'city', name: 'Guntur (GMC)', nameTe: 'గుంటూరు (నగరపాలక)', parentId: 'dist-gnt', lgdCode: '802962' },
    { id: 'city-visakhapatnam', type: 'city', name: 'Visakhapatnam (GVMC)', nameTe: 'విశాఖపట్నం (జీవీఎంసీ)', parentId: 'dist-vsp', lgdCode: '802941' },
    { id: 'city-tirupati', type: 'city', name: 'Tirupati (MCT)', nameTe: 'తిరుపతి (నగరపాలక)', parentId: 'dist-tpt', lgdCode: '802988' },
    { id: 'city-kurnool', type: 'city', name: 'Kurnool (KMC)', nameTe: 'కర్నూలు (నగరపాలక)', parentId: 'dist-knl', lgdCode: '802975' },
    { id: 'city-rajamahendravaram', type: 'city', name: 'Rajamahendravaram', nameTe: 'రాజమహేంద్రవరం', parentId: 'dist-eg', lgdCode: '802948' },
    { id: 'city-anantapur', type: 'city', name: 'Ananthapuramu', nameTe: 'అనంతపురం', parentId: 'dist-atp', lgdCode: '802991' },
    { id: 'city-nellore', type: 'city', name: 'Nellore (NMC)', nameTe: 'నెల్లూరు (నగరపాలక)', parentId: 'dist-nlr', lgdCode: '802981' },
    // Urban Areas / Wards
    { id: 'area-markapuram-w1', type: 'area', name: 'Jawahar Nagar · Ward 4', nameTe: 'జవహర్ నగర్ · వార్డు 4', parentId: 'city-markapuram', lgdCode: '802985-04', pincodes: ['523316'] },
    { id: 'area-polavaram-w1', type: 'area', name: 'Godavari Colony · Ward 1', nameTe: 'గోదావరి కాలనీ · వార్డు 1', parentId: 'city-polavaram', lgdCode: '802986-01', pincodes: ['534315'] },
    { id: 'area-benzcircle', type: 'area', name: 'Benz Circle · Ward 14', nameTe: 'బెంజ్ సర్కిల్ · వార్డు 14', parentId: 'city-vijayawada', lgdCode: '802956-14', pincodes: ['520010'] },
    { id: 'area-patamata', type: 'area', name: 'Patamata · Ward 19', nameTe: 'పటమట · వార్డు 19', parentId: 'city-vijayawada', lgdCode: '802956-19', pincodes: ['520010', '520007'] },
    { id: 'area-brodipet', type: 'area', name: 'Brodipet · Ward 22', nameTe: 'బ్రాడీపేట · వార్డు 22', parentId: 'city-guntur', lgdCode: '802962-22', pincodes: ['522002'] },
    { id: 'area-mvpcolony', type: 'area', name: 'MVP Colony · Zone II', nameTe: 'ఎంవీపీ కాలనీ · జోన్ II', parentId: 'city-visakhapatnam', lgdCode: '802941-08', pincodes: ['530017'] },
    { id: 'area-madhurawada', type: 'area', name: 'Madhurawada · Ward 5', nameTe: 'మధురవాడ · వార్డు 5', parentId: 'city-visakhapatnam', lgdCode: '802941-05', pincodes: ['530048'] },
    { id: 'area-alipiri', type: 'area', name: 'Alipiri · Ward 12', nameTe: 'అలిపిరి · వార్డు 12', parentId: 'city-tirupati', lgdCode: '802988-12', pincodes: ['517507'] },
    { id: 'area-cbcamp', type: 'area', name: 'C-Camp · Ward 9', nameTe: 'సీ-క్యాంప్ · వార్డు 9', parentId: 'city-kurnool', lgdCode: '802975-09', pincodes: ['518002'] },
    { id: 'area-danavaipeta', type: 'area', name: 'Danavaipeta · Ward 16', nameTe: 'దానవాయిపేట · వార్డు 16', parentId: 'city-rajamahendravaram', lgdCode: '802948-16', pincodes: ['533103'] },
    { id: 'area-srinivasnagar', type: 'area', name: 'Srinivas Nagar · Ward 11', nameTe: 'శ్రీనివాస్ నగర్ · వార్డు 11', parentId: 'city-anantapur', lgdCode: '802991-11', pincodes: ['515001'] },
    { id: 'area-maguntalayout', type: 'area', name: 'Magunta Layout · Ward 7', nameTe: 'మాగుంట లేఅవుట్ · వార్డు 7', parentId: 'city-nellore', lgdCode: '802981-07', pincodes: ['524003'] }
];
function getDistrictById(id) {
    return LOCATION_NODES.find((l) => l.id === id && l.type === 'district') ||
        AP_DISTRICT_POINTS.find((d) => d.id === id);
}
export function getChildLocations(parentId, type) {
    const matches = LOCATION_NODES.filter((item) => item.parentId === parentId && item.type === type);
    if (matches.length > 0)
        return matches;
    if (parentId && (type === 'mandal' || type === 'city')) {
        const dist = getDistrictById(parentId);
        if (dist) {
            return type === 'mandal'
                ? [{
                        id: `mnd-hq-${dist.id}`,
                        type: 'mandal',
                        name: `${dist.name} Rural`,
                        nameTe: `${dist.nameTe} గ్రామీణం`,
                        parentId,
                        lgdCode: dist.lgdCode || '0000'
                    }]
                : [{
                        id: `city-hq-${dist.id}`,
                        type: 'city',
                        name: `${dist.name} Municipality`,
                        nameTe: `${dist.nameTe} మున్సిపాలిటీ`,
                        parentId,
                        lgdCode: dist.lgdCode || '0000'
                    }];
        }
    }
    if (parentId?.startsWith('mnd-hq-') && type === 'village') {
        const distId = parentId.replace('mnd-hq-', '');
        const dist = getDistrictById(distId);
        if (dist) {
            return [{
                    id: `vlg-hq-${distId}`,
                    type: 'village',
                    name: `${dist.name} HQ Village`,
                    nameTe: `${dist.nameTe} గ్రామం`,
                    parentId,
                    lgdCode: dist.lgdCode || '0000'
                }];
        }
    }
    if (parentId?.startsWith('city-hq-') && type === 'area') {
        const distId = parentId.replace('city-hq-', '');
        const dist = getDistrictById(distId);
        if (dist) {
            return [{
                    id: `area-hq-${distId}`,
                    type: 'area',
                    name: `${dist.name} · Ward 1`,
                    nameTe: `${dist.nameTe} · వార్డు 1`,
                    parentId,
                    lgdCode: dist.lgdCode || '0000'
                }];
        }
    }
    return [];
}
export function getLocationName(id, lang) {
    if (!id)
        return '';
    const node = LOCATION_NODES.find((l) => l.id === id);
    if (node)
        return lang === 'te' ? node.nameTe : node.name;
    const point = AP_DISTRICT_POINTS.find((d) => d.id === id);
    if (point)
        return lang === 'te' ? point.nameTe : point.name;
    if (id.startsWith('mnd-hq-')) {
        const dist = getDistrictById(id.replace('mnd-hq-', ''));
        if (dist)
            return lang === 'te' ? `${dist.nameTe} గ్రామీణం` : `${dist.name} Rural`;
    }
    if (id.startsWith('vlg-hq-')) {
        const dist = getDistrictById(id.replace('vlg-hq-', ''));
        if (dist)
            return lang === 'te' ? `${dist.nameTe} గ్రామం` : `${dist.name} HQ Village`;
    }
    if (id.startsWith('city-hq-')) {
        const dist = getDistrictById(id.replace('city-hq-', ''));
        if (dist)
            return lang === 'te' ? `${dist.nameTe} మున్సిపాలిటీ` : `${dist.name} Municipality`;
    }
    if (id.startsWith('area-hq-')) {
        const dist = getDistrictById(id.replace('area-hq-', ''));
        if (dist)
            return lang === 'te' ? `${dist.nameTe} · వార్డు 1` : `${dist.name} · Ward 1`;
    }
    return id;
}
export function getPincodesForLeaf(leafId) {
    if (!leafId)
        return [];
    const node = LOCATION_NODES.find((l) => l.id === leafId);
    return node?.pincodes ?? [];
}
