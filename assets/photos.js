/* ============================================================
   제주이음 · 사진 카드
   - 사진: Unsplash (Unsplash License, 무료 상업 이용 가능)
   - 글 제목·내용 키워드로 어울리는 사진을 고르고, 같은 게시판 안에서는 겹치지 않게 배정합니다.
   ============================================================ */
var PHOTO_POOL = {"jeju": ["1679054142703-6e6d2fa5934f", "1649137536155-c37e64a5ca7b", "1706973944758-f1a6b459c672", "1758327740466-3d6022702b8d", "1674606055132-15e511a3ac2b", "1680002529474-30703a156474", "1680002530228-f3708b9d360f", "1680002530174-c44c38fee9e7", "1674606059344-68bdc8cd06d0", "1680002530228-c85c4d57302a", "1680002530230-37c03ba72af0", "1680002530201-326f95315dea", "1688545134131-060868a3c306", "1688545235603-0d1a185b2a4c", "1681222410531-9d1b1e3012d3", "1668755930619-65c13747ea42", "1680002529460-b6b5acf0aa37", "1688545365131-424b9ba769ae"], "citrus": ["1611329646571-689ddf8bfee9", "1557800636-894a64c1696f", "1579169326371-ccb4e63f7889", "1615913069134-0d8bf5efc6eb", "1743071877775-87d87793c8b4", "1690349350105-63adcc7a5492", "1648989976792-5a58bdd3ad05", "1564415900645-30612d54dd0c", "1482012792084-a0c3725f289f", "1528582654826-585a71fcf7f4"], "coffee": ["1553292218-4892c2e7e1ae", "1442512595331-e89e73853f31", "1616388761741-a5936c6f61f6", "1475296204602-08d15839e95f", "1495862433577-132cf20d7902", "1511537190424-bbbab87ac5eb", "1432107294469-414527cb5c65", "1522012188892-24beb302783d"], "house": ["1570129477492-45c003edd2be", "1600596542815-ffad4c1539a9", "1558036117-15d82a90b9b1", "1586982599726-11708daaceca", "1621620844255-4b0d09b12c3c", "1602769921397-e870d926e1e8", "1505843513577-22bb7d21e455", "1608429835892-30be51ea4d6c", "1572120360610-d971b9d7767c", "1628624747186-a941c476b7ef", "1628133287836-40bd5453bed1", "1654024729893-253e8fe56b9c", "1691039923170-c275e01cce89", "1633495334525-bc8292bffd6c", "1761013320045-d29e4f10bcbc", "1767832340276-d59223a88d3c", "1560184897-ae75f418493e", "1762119594563-fc90dabb6161", "1596753365498-2d23bbfcbc24", "1720631882065-ec1329796714", "1714402582129-7c363203367e", "1592212671488-700bb9a101e1", "1758158452965-ef267a639880", "1543372165-23cb16764356", "1544137171-9f5cf7b0fafa"], "interior": ["1522708323590-d24dbb6b0267", "1502672260266-1c1ef2d93688", "1583847268964-b28dc8f51f92", "1560448204-e02f11c3d0e2", "1586023492125-27b2c045efd7", "1564078516393-cf04bd966897", "1484154218962-a197022b5858", "1628592102751-ba83b0314276", "1512918728675-ed5a9ecdebfd", "1613575831056-0acd5da8f085", "1665249934445-1de680641f50", "1615876234886-fd9a39fda97f", "1554995207-c18c203602cb", "1618221381711-42ca8ab6e908", "1618221639244-c1a8502c0eb9", "1589834390005-5d4fb9bf3d32", "1499955085172-a104c9463ece", "1600210491369-e753d80a41f3", "1600210491892-03d54c0aaf87", "1631724604275-af3bbb5c904d", "1726489314455-2453b5079245"], "fireworks": ["1560986752-2e31d9507413", "1549194400-06e6874c2fd1", "1498931299472-f7a63a5a1cfa", "1533219057257-4bb9ed5d2cc6", "1532290082932-ad87f0fae36f", "1531686264889-56fdcabd163f"], "running": ["1552674605-db6ffd4facb5", "1590333748338-d629e4564ad9", "1540539234-c14a20fb7c7b", "1634921363975-46fa99024422", "1551927336-09d50efd69cd", "1525026198548-4baa812f1183", "1502904550040-7534597429ae", "1461896836934-ffe607ba8211"], "bakery": ["1623334044303-241021148842", "1568254183919-78a4f43a2877", "1555507036-ab1f4038808a", "1534432182912-63863115e106", "1599819055803-717bba43890f", "1483695028939-5bb13f8648b0", "1533782654613-826a072dd6f3", "1579697096985-41fe1430e5df", "1558961363-fa8fdf82db35"], "fish": ["1713804708016-e1f61ea2c0ca", "1689590735625-760f8b2fa77a", "1577105106699-5c230ed0bd70", "1611214774777-3d997a9d0e35", "1668335508689-fdbea12a6d69", "1703319962494-04b06d9b6f29", "1580317092109-12571feb44f3"], "hiking": ["1501554728187-ce583db33af7", "1503431153573-96e959f4d9b7", "1559054109-82d938dac629", "1606474226448-4aa808468efc", "1634093870823-f0fd787de005", "1603317581682-c3c3e3a3a588", "1653185077828-ba7821590755", "1539920951450-2b2d59cff66d"], "market": ["1535898331935-2d274aff0fbc", "1526139334526-f591a54b477c", "1762674462401-2e0792d7bbed", "1652265540591-608fe558633b", "1704908325720-1f8b2abb99b7", "1552912470-ee2e96439539", "1583889659384-64d9df2347ba"], "farm": ["1515276427842-f85802d514a2", "1627989147125-a004d05946d3", "1600747476236-76579658b1b1", "1629398781739-9caec1eb9409", "1605000797499-95a51c5269ae", "1621460249485-4e4f92c9de5d"], "bike": ["1605271864611-58dd08d10547", "1601067095185-b8b73ad7db10", "1561840884-9dda41ed54e4", "1493857671505-72967e2e2760", "1760310936486-4dd450aab2a8", "1607109181641-74f8e7f4eb11"], "desk": ["1499750310107-5fef28a66643", "1499951360447-b19be8fe80f5", "1487017159836-4e23ece2e4cf", "1493934558415-9d19f0b2b4d2", "1505330622279-bf7d7fc918f4", "1611677806845-363fccca2c51", "1575318634028-6a0cfcb60c59", "1498049860654-af1a5c566876", "1454165804606-c3d57bc86b40", "1553877522-43269d4ea984", "1542744173-8e7e53415bb0", "1523240795612-9a054b0db644", "1501504905252-473c47e087f8"], "gallery": ["1554907984-15263bfd63bd", "1606819717115-9159c900370b", "1563000215-e31a8ddcb2d0", "1637578035851-c5b169722de1", "1569783721854-33a99b4c0bae", "1563292769-4e05b684851a"], "reading": ["1529070538774-1843cb3265df", "1460518451285-97b6aa326961", "1515615200917-f9623be1d8b0", "1663162550932-f67b561e656f", "1629141650817-a4b997dc1613", "1503428593586-e225b39bddfe", "1517048676732-d65bc937f952", "1488190211105-8b0e65b80b4e", "1719494206741-79831f9f4d51", "1640461470346-c8b56497850a", "1592837046330-cf1c2a40cda5"], "flowers": ["1505129137389-dc838a46f3f9", "1505129039666-fd1461c14ce5", "1470240731273-7821a6eeb6bd", "1664306635704-dc4ea802e086", "1532774994231-7c01a28457b6", "1617067128946-8c4f807d91e1", "1562772807-0adcd8c7b910"], "shop": ["1528698827591-e19ccd7bc23d", "1573612664822-d7d347da7b80", "1507914464562-6ff4ac29692f", "1482514194978-3ed8cc9d86c6", "1613375772563-af532af5cef9", "1578303106101-56e5d0788a21"], "meat": ["1752555535777-0aed7bc93f98", "1767974760596-b4005f613183", "1623047437095-27418540c288", "1610269118340-f89055c4a658"], "clinic": ["1631217868264-e5b90bb7e133", "1581056771107-24ca5f033842", "1758691461990-03b49d969495", "1631815590058-860e4f83c1e8", "1758691461935-202e2ef6b69f", "1666214277730-e9c7e755e5a3", "1758691462878-6edc3d3da1be", "1632053002928-1919605ee6f7", "1758691462123-8a17ae95d203"], "appliance": ["1626806819282-2c1dc01a5e0c", "1582735689369-4fe89db7114c", "1604335398980-ededcadcc37d", "1626806787461-102c1bfaaea1", "1610305401607-8745a10c75dd", "1696546761269-a8f9d2b80512", "1655041448985-f6666cba2d6c", "1484154218962-a197022b5858", "1545173168-9f1947eebb7f", "1635274605638-d44babc08a4f"], "outdoor": ["1485809052957-5113b0ff51af", "1499803270242-467f7311582d", "1537225228614-56cc3556d7ed", "1535530124635-c5487dfad499", "1476979735039-2fdea9e9e407", "1596055746427-d5f61aa5df99", "1501555088652-021faa106b9b", "1634852836003-c0aa5b67d243"], "cleaning": ["1563453392212-326f5e854473", "1528740561666-dc2479dc08ab", "1626379481874-3dc5678fa8ca", "1550963295-019d8a8a61c5", "1758523670739-0d26a3ee976d", "1758272421751-963195322eaa", "1758273238415-01ec03d9ef27", "1616360072047-70557844db53", "1642505172378-a6f5e5b15580"], "tools": ["1581783898377-1c85bf937427", "1761544775659-aaa6fa2e5b3d", "1581166397057-235af2b3c6dd", "1426927308491-6380b6a9936f", "1671040690726-b78261eff126", "1761074342668-c38fc2e62e67", "1567361808960-dec9cb578182", "1508873535684-277a3cbcc4e8", "1522832712787-3fbd36c9fe2d", "1586864387789-628af9feed72", "1611288875785-f62fb9b044a7"], "moving": ["1605000797499-95a51c5269ae", "1600747476236-76579658b1b1"], "land": ["1495107334309-fcf20504a5ab", "1500382017468-9049fed747ef", "1560493676-04071c5f467b", "1625246333195-78d9c38ad449", "1499529112087-3cb3b73cec95", "1603726008204-77f56e5a2610", "1596921581189-eb1c82e29a83", "1598722818387-cbdaa0dc58d2"], "pets": ["1636910826899-62937cebbbc8", "1613685106114-63a60f4aa467", "1670066098619-f4798e56b726", "1728055813155-208b00e820b4", "1610878237189-81306e16bd89", "1611243410067-275e75714dd1", "1753685723811-99d6b935e3d8"], "christmas": ["1543258103-a62bdc069871", "1612979168796-bcae1575b8c5", "1511731357620-952d10f3234c", "1511465797926-5381e1add47d", "1481366574263-f643ed72bccc", "1514543580686-6488d80c6875", "1608132055071-aea9bf8e121e"], "blossom": ["1526344966-89049886b28d", "1493589976221-c2357c31ad77", "1516205651411-aef33a44f7c2", "1551272744-19456affaa89", "1708292215628-450310462908", "1461727885569-b2ddec0c4328"], "sunrise": ["1507525428034-b723cf961d3e", "1503803548695-c2a7b4a5b875", "1439405326854-014607f694d7", "1501436513145-30f24e19fcc8", "1533483471872-3719dd67a383", "1497449493050-aad1e7cad165", "1414609245224-afa02bfb3fda"], "family": ["1661859470750-92fe4dccb97e", "1641253420961-d933ca664d55", "1665393717290-361bfe403e83", "1687660187066-dc7e95eb3c5e", "1597440973108-79938db546a0", "1539920951450-2b2d59cff66d", "1606474226448-4aa808468efc"], "sports": ["1545151414-8a948e1ea54f", "1554068865-24cecd4e34b8", "1499510318569-1a3d67dc3976", "1545809074-59472b3f5ecc", "1622163642998-1ea32b0bbc67", "1632755898125-36cd72575dde"], "koreanfood": ["1616627052149-22c4f8a6316e", "1545984929-f28d9e323a00", "1663416828724-e8a9967f7a91", "1562749606-0a9eb5a8a0f3", "1679581083563-0d9e9e4b009e", "1560100927-c32f29063ade", "1702737940586-e0045bc9491e"], "boardgame": ["1629760946220-5693ee4c46ac", "1761716475708-ef98183ccb62", "1762068383426-2e4389df451c", "1547638375-ebf04735d792", "1677188010559-0667a1ed33a0"], "diving": ["1544551763-46a013bb70d5", "1517627043994-b991abb62fc8", "1564381564020-17161124fff1", "1519327567471-ae47752b8089", "1583212292454-1fe6229603b7"], "conference": ["1540575467063-178a50c2df87", "1587825140708-dfaf72ae4b04", "1558008258-3256797b43f3", "1531058020387-3be344556be6", "1582192730841-2a682d7375f9"], "music": ["1541447554742-4b7eff548fe1", "1654873239479-ae6de865ec45", "1529068726703-d4dfa1c99b99", "1642064816068-f67886fe52b4", "1620564131362-f4b105fbcca8", "1706990462670-12cddcf24dac", "1509343456624-5e034c8f321c", "1785225482581-6225ce8e7bd0", "1520446266423-6daca23fe8c7", "1620564131209-6df84641fe87"], "garden": ["1612806527197-42af2b64884a", "1597201278257-3687be27d954", "1695616827909-6f147f22d40f", "1567131249273-90a34765c19e", "1759891038233-9e55634b9838"], "street": ["1566755272146-d8ebc6bdcdc7", "1590437084089-9f5ae1500176", "1603031682537-ea6729c9d1bc"]};

var PHOTO_RULES = [
  ["clinic", /의원|치과|약국|물리치료|한의원|한방|병원|진료|도수|재활/],
  ["citrus", /귤|감귤|한라봉|조생|천혜향|레드향/],
  ["meat", /흑돼지|오겹살|삼겹|고기|흑우|등심|목살/],
  ["fish", /갈치|고등어|옥돔|방어|수산|횟집|해산|딱새우|한치|생선|광어|손질/],
  ["outdoor", /텐트|캠핑|랜턴|타프|배낭|침낭|코펠/],
  ["cleaning", /세제|제습제|청소|안전필름|뽁뽁이|단열|방충망|생수|등유|소독|방역/],
  ["appliance", /세탁기|TV|냉장고|김치냉장고|전자레인지|제습기|건조기|에어컨|세탁소|청소기|공기청정기/],
  ["tools", /공구|드릴|예초기|엔진톱|공구함|그라인더|톱|사다리/],
  ["moving", /이사|짐보관|짐 보관|용달|배송|택배|기사/],
  ["bakery", /빵|베이커리|제빵|크루아상|아이스크림|김밥|분식|반찬|주방|조리/],
  ["coffee", /카페|커피|바리스타|로스터리|원두|브런치/],
  ["gallery", /전시|아트|미술|비엔날레|갤러리|ART|JIAF|그림|피아노|공방|뜨개/],
  ["fireworks", /불꽃|문화제|칠십리|새연|일출축제|빛축제|빛 축제|퍼레이드/],
  ["market", /야시장|장터|오일장|맛 페스티벌|섬야|마켓|광어대축제|고마로마|플리/],
  ["flowers", /메밀|핑크뮬리|억새|꽃|수국|유채|청보리/],
  ["farm", /선과장|수확|농장|당근|마늘|일손|고구마|브로콜리|채소|농부|표고|꿀/],
  ["desk", /디자인|재택|사무|경리|개발|마케팅|편집|회계|요양|복지|보육|접수|데스크|프론트|호텔/],
  ["running", /러닝|달리기|축구|배드민턴|수영|클라이밍|요가/],
  ["hiking", /오름|등산|산행|트레킹|올레길|걷기|세계유산|한라산|곤충|정화|쓰레기/],
  ["reading", /독서|책|영어|스터디|제주어|교실|공부방|수학|논술|코딩|봉사|스마트폰|육아|품앗이|어르신|동화|전집/],
  ["bike", /자전거|세차|렌터카|낚시|정비|열쇠|보일러|설비|수리/],
  ["interior", /원룸|투룸|오피스텔|아파트|월세|유모차|보행기|침대|가구|소파|의자|이불|전기요/],
  ["house", /주택|타운하우스|독채|별채|토지|농가|구옥|상가|밭/],
  ["jeju", /바다|해변|해수욕|서핑|해녀|우도|성산|포구|카약|패들/]
];
var PHOTO_FALLBACK = {
  "구인구직": ["desk", "coffee", "farm"], "부동산": ["house", "interior"], "중고사고팔기": ["interior", "bike"],
  "제주상점": ["shop", "bakery", "coffee"], "동호회": ["hiking", "running", "reading"],
  "특가공구": ["citrus", "fish", "farm"], "축제정보": ["fireworks", "market", "jeju"]
};

function photoUrl(id, w) {
  return "https://images.unsplash.com/photo-" + id + "?w=" + (w || 640) + "&h=" + Math.round((w || 640) * 0.7) + "&fit=crop&auto=format&q=72";
}
function _hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

var _PHOTO_MAP = null;
function _catsFor(p) {
  var text = (p.title || "") + " " + (p.head || "") + " " + (p.content || "").slice(0, 80);
  var cats = p.pc && PHOTO_POOL[p.pc] ? [p.pc] : [];
  if (!cats.length && p.board === "부동산") cats = /오션뷰|바다 조망/.test(p.title || "") && !/토지/.test(p.title || "") ? ["jeju", "interior"] : /원룸|투룸|오피스텔|아파트|월세|전세|방/.test(p.title || "") ? ["interior", "house"] : /토지|(^|[^텃])밭/.test(p.title || "") ? ["land", "house"] : ["house", "interior"];
  PHOTO_RULES.forEach(function (r) { if (r[1].test(p.title || "") && cats.indexOf(r[0]) < 0) cats.push(r[0]); });
  PHOTO_RULES.forEach(function (r) { if (r[1].test(text) && cats.indexOf(r[0]) < 0) cats.push(r[0]); });
  (PHOTO_FALLBACK[p.board] || ["jeju"]).forEach(function (c) { if (cats.indexOf(c) < 0) cats.push(c); });
  cats.push("jeju");
  return cats;
}
function _buildPhotoMap() {
  _PHOTO_MAP = {};
  var used = {};
  var posts = (typeof allPosts === "function" ? allPosts() : []).slice()
    .sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
  posts.forEach(function (p) {
    if (!p.id) return;
    var b = p.board || "";
    used[b] = used[b] || {};
    // 제목과 가장 잘 맞는 1순위 주제 안에서만 고르고, 다 쓰면 가장 덜 쓴 사진을 재사용
    var pool = PHOTO_POOL[_catsFor(p)[0]], off = _hash(p.id) % pool.length, pick = null, best = 1e9;
    for (var j = 0; j < pool.length; j++) {
      var cand = pool[(off + j) % pool.length], n = used[b][cand] || 0;
      if (n < best) { best = n; pick = cand; }
    }
    used[b][pick] = (used[b][pick] || 0) + 1;
    _PHOTO_MAP[p.id] = pick;
  });
}
function photoFor(p) {
  if (!_PHOTO_MAP) _buildPhotoMap();
  if (_PHOTO_MAP[p.id]) return _PHOTO_MAP[p.id];
  var cats = _catsFor(p), pool = PHOTO_POOL[cats[0]];
  return pool[_hash(p.id || "x") % pool.length];
}

var AVA_COLORS = ["#2b8ce6", "#0e1621", "#e2700a", "#17a06a", "#6b5bd6", "#d94a6b", "#3b6e8f", "#8a6a3b"];
function likesOf(p) {
  if (typeof isUserPost === "function" && isUserPost(p)) return realLikes(p.id);   // 회원 글: 실제로 누른 수만
  return typeof realLikes === "function" ? realLikes(p.id) : 0;   // 실제로 누른 수만 (예시 숫자 없음)
}

var ICON_HEART = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
var ICON_EYE = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
var ICON_CMT = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 5h16v11H9l-5 4Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';

/* 카드 대표 사진: 회원이 올린 첫 사진 → 없으면 회원 글은 게시판 아이콘, 예시 글은 예시 사진 */
var BOARD_ICON = { "이웃 홍보판": "📣", "구인구직": "💼", "중고사고팔기": "🛍️", "부동산": "🏠", "제주상점": "🏪", "동호회": "🏄", "특가공구": "🎁", "축제정보": "🎉",
  "자유게시판": "💬", "질문하기": "🤝", "생활정보": "📌", "최신뉴스": "📰", "취미·여행": "🧭", "교육": "📚", "건강웰빙": "🌿" };
function postPhotos(p) { return (p && p.extra && Array.isArray(p.extra.photos)) ? p.extra.photos : []; }
function cardImage(p) {
  var ph = postPhotos(p);
  if (ph.length) return '<img src="' + ph[0].replace(/"/g, "") + '" alt="" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">';
  if (typeof isUserPost === "function" && isUserPost(p)) return '<span class="pc-ico" aria-hidden="true">' + (BOARD_ICON[p.board] || "📝") + '</span>';
  return '<img src="' + photoUrl(photoFor(p)) + '" alt="" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">';
}

/* o = { pm, badge:{text,cls}, info:"html", extra:"html", mine:"내가 올린 글", title } */
function photoCard(p, o) {
  o = o || {};
  var e = function (s) { var d = document.createElement("div"); d.textContent = s == null ? "" : String(s); return d.innerHTML.replace(/"/g, "&quot;"); };
  var au = p.author || "익명";
  var col = AVA_COLORS[_hash(au) % AVA_COLORS.length];
  var views = typeof viewsOf === "function" ? viewsOf(p) : (p.views || 0);
  var cm = typeof commentCountOf === "function" ? commentCountOf(p.id) : 0;
  var rb = typeof roleBadgeHtml === "function" ? roleBadgeHtml(p) : "";
  return '<a class="item-card pc' + (o.pm ? " premium" : "") + (o.mine ? " mine" : "") + (o.closed || p.hidden ? " closed" : "") + (rb ? " jiw-" + (typeof authorRoleOf === "function" ? authorRoleOf(p).replace("admin", "staff") : "x") : "") + '" href="view.html?id=' + p.id + '">' +
    '<div class="pc-ph">' + cardImage(p) +
      (o.pm ? '<span class="pm-tag">⭐ 프리미엄</span>' : '') +
      (o.mine ? '<span class="mine-tag">' + (o.mine.indexOf("모임") > -1 ? "👑 " : "✍️ ") + e(o.mine) + '</span>' : '') +
      (o.badge ? '<span class="pc-badge ' + (o.badge.cls || "") + '">' + e(o.badge.text) + '</span>' : '') +
      (p.hidden ? '<span class="pc-hidden">🔒 비공개 · 입점 기간 끝남</span>' : '') +
    '</div>' +
    '<div class="pc-body">' + (rb ? '<div class="pc-who">' + rb + '</div>' : '') +
      '<h3 class="pc-title">' + e(o.title || p.title) + '</h3>' +
      (o.info ? '<div class="pc-info">' + o.info + '</div>' : '') +
      (o.extra || '') +
      '<div class="pc-foot">' +
        '<span class="pc-au"><i style="background:' + col + '">' + e(au.charAt(0)) + '</i>' + e(au) + roleMark(p) +
          '</span>' +
        '<span class="pc-st">' + (cm ? '<span>' + ICON_CMT + cm + '</span>' : '') +
          '<span>' + ICON_HEART + likesOf(p) + '</span><span>' + ICON_EYE + views.toLocaleString() + '</span></span>' +
      '</div>' +
    '</div></a>';
}
