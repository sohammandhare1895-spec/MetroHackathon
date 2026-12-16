/**
 * ChakkaJaam - Shared Constants, Nagpur Locality Coordinates & i18n Dictionary
 */

export const NAGPUR_DEFAULT_CENTER = {
  latitude: 21.1442,
  longitude: 79.0806,
  label: 'Sitabuldi Variety Square (Nagpur Center)',
};

export const NAGPUR_SIM_HUBS = {
  sitabuldi: { latitude: 21.1436, longitude: 79.0806, label: 'Sitabuldi Main Rd' },
  dharampeth: { latitude: 21.1419, longitude: 79.0620, label: 'Dharampeth WHC Rd' },
  sadar: { latitude: 21.1585, longitude: 79.0778, label: 'Sadar Residency Rd' },
  mahal: { latitude: 21.1456, longitude: 79.1022, label: 'Mahal Gandhi Gate' },
};

export const CORRIDOR_SIMULATIONS = {
  sitabuldi: {
    mainStreetName: 'Sitabuldi Main Road (Variety Sq ↔ Munje Chowk)',
    sideLaneName: 'Modi Lane No. 2 & LIC Rear Pocket (42m–65m away)',
    kerbCongestionPct: 92,
    sideLaneEmptyPct: 78,
    searchTimeBeforeMin: 16,
    searchTimeAfterMin: 2.5,
    carsDiverted: 52,
    twoWheelersDiverted: 143,
    summary:
      'Shifting kerbside vehicles 42m inside Modi Lane No. 2 & LIC Rear Pocket frees an entire carriageway lane on Sitabuldi Main Rd.',
  },
  dharampeth: {
    mainStreetName: 'West High Court Road (Laxmi Bhavan ↔ Coffee House)',
    sideLaneName: 'Traffic Park Gate-2 Lane & Gokulpeth Rear (38m–60m away)',
    kerbCongestionPct: 86,
    sideLaneEmptyPct: 72,
    searchTimeBeforeMin: 13,
    searchTimeAfterMin: 2.0,
    carsDiverted: 42,
    twoWheelersDiverted: 125,
    summary:
      'Evening café and coaching visitors stop double-parking on WHC Road by utilizing tree-lined Traffic Park & Gokulpeth rear lanes.',
  },
  sadar: {
    mainStreetName: 'Residency Road & Mount Road (Sadar Bazaar)',
    sideLaneName: 'Haldiram Rear Lane & Mangalwari Corridor (32m–70m away)',
    kerbCongestionPct: 88,
    sideLaneEmptyPct: 75,
    searchTimeBeforeMin: 14,
    searchTimeAfterMin: 2.2,
    carsDiverted: 60,
    twoWheelersDiverted: 157,
    summary:
      'Redirecting Residency Road diners to Haldiram Rear Lane and Sadar Residency Plaza eliminates peak-hour bottlenecks.',
  },
};

export const I18N_DICTIONARY = {
  en: {
    brandSub: 'Nagpur Side-Lane Parking Grid',
    noLoginPill: 'No Login • Instant Access',
    operatorBtn: 'Live Sheet & NMC Console',
    heroEyebrow: "SOLVING NAGPUR'S HIDDEN SIDE-LANE PARKING • SITABULDI • DHARAMPETH • SADAR",
    heroTitle: 'Stop Choking Main Streets. Park 40m Inside Verified Side Lanes.',
    heroSubtitle:
      "Usable side-lane parking exists across Nagpur — it's just invisible. Choose FREE or PAID below with zero login. Your GPS loads automatically and OpenStreetMap shows ONLY verified Excel/Google Sheet parking lanes near you.",
    freeCardDesc: 'Verified public & residential-edge Nagpur side lanes at ₹0 cost.',
    freePoint1: 'PARKING YOURS • RESPONSIBILITY YOURS',
    freePoint2: 'Auto-GPS + OpenStreetMap (DB1 Free Lanes Only)',
    freePoint3: 'Live Available / Not Available Sync + Vehicle Camera',
    openFreeBtn: 'Open FREE Parking Map →',
    paidCardDesc: 'Guarded paid parking plazas & hybrid free lanes across Nagpur.',
    paidPoint1: 'SECURITY GUARD AVAILABILITY • CCTV & TOKEN',
    paidPoint2: 'PARKING YOURS • RESPONSIBILITY OURS',
    paidPoint3: 'Auto-GPS + OpenStreetMap (DB2 Paid + Free Lanes)',
    openPaidBtn: 'Open PAID + FREE Map →',
    kpi1: 'Verified Side-Lane & Guarded Zones Loaded',
    kpi2: '2W + 4W Vehicles Diverted off Main Kerbs',
    kpi3: 'Target Peak-Hour Parking Search Time Drop',
    kpi4: 'Vehicle Photos Saved in Local Camera Gallery',
    simTitle: 'Main Street Choke vs. Hidden Side-Lane Relief',
    simDesc:
      "Inspect how shifting just 35–60 kerbside vehicles 40 metres into parallel side lanes restores two-lane flow in Nagpur's busiest commercial hubs.",
    roadmapTitle: 'Start Small, Zero Expensive Sensors, Scale Across Nagpur',
    roadmapDesc:
      'Built for everyday two-wheeler riders, families, shopkeepers, Nagpur Municipal Corporation (NMC) & Traffic Police.',
    freePageTitle: 'FREE Nagpur Side-Lane Parking Map',
    freePageSub:
      'Strictly displaying verified FREE side-lane parking zones from Excel / Google Sheet Database 1 on OpenStreetMap.',
    freeStatement: '“You parked, your responsibility”',
    paidPageTitle: 'PAID Guarded + FREE Side-Lane Parking Map',
    paidPageSub:
      'Strictly displaying verified PAID guarded parking plazas AND FREE side lanes from Excel / Google Sheet Database 2 on OpenStreetMap.',
    paidStatement: '“You parked, our responsibility”',
  },
  mr: {
    brandSub: 'नागपूर साइड-लेन पार्किंग ग्रिड',
    noLoginPill: 'लॉगिन नाही • थेट प्रवेश',
    operatorBtn: 'लाइव्ह शीट व NMC कन्सोल',
    heroEyebrow: 'नागपूरमधील छुप्या साइड-लेन पार्किंगचे समाधान • सीताबर्डी • धरमपेठ • सदर',
    heroTitle: 'मुख्य रस्ते जाम करू नका. फक्त ४० मीटर आत साइड लेनमध्ये पार्क करा.',
    heroSubtitle:
      'नागपुरात मोकळी पार्किंग उपलब्ध आहे, ती फक्त दिसत नाही. लॉगिनशिवाय खाली FREE किंवा PAID निवडा. तुमचे GPS आपोआप मिळेल आणि OpenStreetMap वर फक्त आमच्या Excel / Google Sheet मधीलच जागा दिसतील.',
    freeCardDesc: '₹० खर्चात नागपूरमधील अधिकृत मोकळ्या साइड लेन्स.',
    freePoint1: 'पार्किंग तुमचे • जबाबदारी तुमची',
    freePoint2: 'ऑटो-GPS + OpenStreetMap (फक्त DB1 मोफत जागा)',
    freePoint3: 'लाइव्ह उपलब्ध / अनुपलब्ध स्थिती + वाहन कॅमेरा',
    openFreeBtn: 'FREE पार्किंग नकाशा उघडा →',
    paidCardDesc: 'नागपूरमधील सुरक्षा रक्षक असलेले पेड प्लाझा व मोफत लेन्स.',
    paidPoint1: 'सुरक्षा रक्षक उपलब्ध • सीसीटीव्ही व टोकन',
    paidPoint2: 'पार्किंग तुमचे • जबाबदारी आमची',
    paidPoint3: 'ऑटो-GPS + OpenStreetMap (DB2 पेड + मोफत जागा)',
    openPaidBtn: 'PAID + FREE नकाशा उघडा →',
    kpi1: 'तपासलेल्या साइड-लेन व सुरक्षा पार्किंग जागा',
    kpi2: 'मुख्य रस्त्यावरून वळवलेली दुचाकी व चारचाकी वाहने',
    kpi3: 'पार्किंग शोधण्याच्या वेळेत झालेली घट',
    kpi4: 'कॅमेरा गॅलरीत जतन केलेले वाहनांचे फोटो',
    simTitle: 'मुख्य रस्त्यावरील कोंडी विरुद्ध साइड-लेन दिलासा',
    simDesc: 'मुख्य रस्त्यावरील वाहने ४० मीटर आत साइड लेनमध्ये वळवून वाहतूक कशी मोकळी होते ते पहा.',
    roadmapTitle: 'कमी खर्चात सुरुवात, सेन्सरशिवाय संपूर्ण नागपुरात विस्तार',
    roadmapDesc: 'सर्वसामान्य वाहनचालक, दुकानदार, नागपूर महानगरपालिका व वाहतूक पोलिसांसाठी उपयुक्त.',
    freePageTitle: 'FREE नागपूर साइड-लेन पार्किंग नकाशा',
    freePageSub: 'OpenStreetMap वर फक्त Excel / Google Sheet डेटाबेस १ मधील मोफत साइड-लेन जागा.',
    freeStatement: '“तुम्ही पार्क केले, तुमची जबाबदारी”',
    paidPageTitle: 'PAID सुरक्षा रक्षक + FREE पार्किंग नकाशा',
    paidPageSub: 'OpenStreetMap वर फक्त Excel / Google Sheet डेटाबेस २ मधील पेड व मोफत जागा.',
    paidStatement: '“तुम्ही पार्क केले, आमची जबाबदारी”',
  },
  hi: {
    brandSub: 'नागपुर साइड-लेन पार्किंग ग्रिड',
    noLoginPill: 'बिना लॉगिन • तुरंत एक्सेस',
    operatorBtn: 'लाइव शीट और NMC कंसोल',
    heroEyebrow: 'नागपुर की छिपी साइड-लेन पार्किंग का समाधान • सीताबरडी • धरमपेठ • सदर',
    heroTitle: 'मेन रोड जाम न करें। 40 मीटर अंदर वेरिफाइड साइड लेन में पार्क करें।',
    heroSubtitle:
      'नागपुर की साइड लेनों में खाली जगह मौजूद है — बस दिखती नहीं। बिना लॉगिन नीचे FREE या PAID चुनें। आपका GPS अपने आप लोड होगा और OpenStreetMap पर सिर्फ हमारे Excel / Google Sheet डेटाबेस की जगहें दिखेंगी।',
    freeCardDesc: '₹0 शुल्क में नागपुर की वेरिफाइड साइड-लेन पार्किंग।',
    freePoint1: 'पार्किंग आपकी • ज़िम्मेदारी आपकी',
    freePoint2: 'ऑटो-GPS + OpenStreetMap (सिर्फ DB1 फ्री लेन्स)',
    freePoint3: 'लाइव Available / Not Available + व्हीकल कैमरा',
    openFreeBtn: 'FREE पार्किंग मैप खोलें →',
    paidCardDesc: 'नागपुर के सिक्योरिटी गार्ड वाले पेड प्लाजा और फ्री लेन्स।',
    paidPoint1: 'सिक्योरिटी गार्ड उपलब्ध • सीसीटीवी और टोकन',
    paidPoint2: 'पार्किंग आपकी • ज़िम्मेदारी हमारी',
    paidPoint3: 'ऑटो-GPS + OpenStreetMap (DB2 पेड + फ्री लेन्स)',
    openPaidBtn: 'PAID + FREE मैप खोलें →',
    kpi1: 'वेरिफाइड साइड-लेन और गार्डेड पार्किंग ज़ोन',
    kpi2: 'मेन रोड से हटाई गई टू-व्हीलर और कारें',
    kpi3: 'पार्किंग खोजने के समय में भारी कमी',
    kpi4: 'लोकल कैमरा गैलरी में सेव वाहन फोटो',
    simTitle: 'मेन रोड जाम बनाम साइड-लेन राहत',
    simDesc: 'देखें कि सिर्फ 40 मीटर अंदर साइड लेन में पार्क करने से नागपुर की मुख्य सड़कों का ट्रैफिक कैसे खुलता है।',
    roadmapTitle: 'कम लागत में शुरुआत, बिना महंगे सेंसर पूरे नागपुर में विस्तार',
    roadmapDesc: 'आम वाहन चालकों, दुकानदारों, नागपुर महानगरपालिका (NMC) और ट्रैफिक पुलिस के लिए निर्मित।',
    freePageTitle: 'FREE नागपुर साइड-लेन पार्किंग मैप',
    freePageSub: 'OpenStreetMap पर सिर्फ Excel / Google Sheet डेटाबेस 1 की वेरिफाइड फ्री पार्किंग जगहें।',
    freeStatement: '“आपने पार्क किया, आपकी ज़िम्मेदारी”',
    paidPageTitle: 'PAID गार्डेड + FREE पार्किंग मैप',
    paidPageSub: 'OpenStreetMap पर सिर्फ Excel / Google Sheet डेटाबेस 2 की पेड और फ्री पार्किंग जगहें।',
    paidStatement: '“आपने पार्क किया, हमारी ज़िम्मेदारी”',
  },
};

export function getActiveLanguage() {
  return localStorage.getItem('chakkajaam_lang') || 'en';
}

export function applyLanguage(lang) {
  const safeLang = I18N_DICTIONARY[lang] ? lang : 'en';
  localStorage.setItem('chakkajaam_lang', safeLang);
  const dict = I18N_DICTIONARY[safeLang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key && dict[key]) {
      el.textContent = dict[key];
    }
  });
  document.querySelectorAll('.cj-lang-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-lang') === safeLang);
  });
  return safeLang;
}

export function initLanguageSwitcher(onChange) {
  const current = applyLanguage(getActiveLanguage());
  document.querySelectorAll('.cj-lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = applyLanguage(btn.getAttribute('data-lang') || 'en');
      if (typeof onChange === 'function') onChange(next);
    });
  });
  return current;
}

export function showToast(message, variant = 'ok') {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const toast = document.createElement('div');
  toast.className = `cj-toast ${variant === 'warn' ? 'cj-toast--warn' : ''}`;
  toast.textContent = message;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 4000);
}
