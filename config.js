// Royale - the invitation's config: the single source of truth for everything
// a host can edit. Loads their saved edits over the template defaults and
// exposes the shared helpers render.js / editor.js / ceremonies.js use.
//
// Modes (from the URL), as papercut and rose-invitation:
//   ?edit=1     - the host edits the invitation in place
//   ?preview=1  - the host previews it as a guest sees it
//   (nothing)   - the final invitation; ?to=Guest%20Name personalises it
(function () {
  const params = new URLSearchParams(location.search);
  const mode = params.has('edit') ? 'edit' : params.has('preview') ? 'preview' : 'view';

  // Trial (?trial=1) - the "try before you buy" sandbox on the marketplace.
  // The shopper gets the real editor, but only the opening card is unlocked:
  // the invocation and the couple's names. Everything past them is visible and
  // locked - enough to prove the experience, not enough to walk away with a
  // finished invitation. TRIAL_EDITABLE is the whole allowlist, and canEdit
  // below is the only thing that consults it.
  const trial = params.has('trial');
  const TRIAL_EDITABLE = ['invocation.religion', 'brideName', 'groomName'];

  // The trial gets its own storage key: it still has to persist (tapping
  // Preview navigates the page and the config is re-read on load), but it must
  // not write over the real key, or a shopper's trial edits would bleed into
  // the marketplace preview everyone else sees.
  const STORAGE_KEY = trial ? 'royaleTrialConfig' : 'royaleConfig';

  // ---- Opening invocation ----------------------------------------------
  // The same table papercut and rose-invitation offer, so a host meets the
  // identical choice in every template. Add a tradition, script or symbol in
  // one and add it to the others.
  const SYMBOLS = [
    { id: 'ganesha', label: 'Ganesha', src: 'media/ganesha.svg' },
    { id: 'buddha', label: 'Buddha', src: '../symbols/_buddha.svg' },
    { id: 'sindhi', label: 'Jhulelal', src: '../symbols/_sindhi.svg' },
    { id: 'sikh', label: 'Ik Onkar', src: '../symbols/_sikh.svg' },
    { id: 'jain', label: 'Ahimsa symbol', src: '../symbols/_jain.svg' },
    { id: 'buddhist', label: 'Dharma wheel', src: '../symbols/_buddhist.svg' },
    { id: 'parsi', label: 'Faravahar', src: '../symbols/_parsi.svg' },
    { id: 'christian', label: 'Cross', src: '../symbols/_christian.svg' },
    { id: 'none', label: 'None', src: '' },
  ];

  const INVOCATIONS = {
    hindu: {
      label: 'Hindu',
      english: 'Shri Ganeshaya Namah',
      scripts: {
        devanagari: { label: 'Devanagari (Hindi/Marathi/Sanskrit/Nepali)', text: 'श्री गणेशाय नमः', font: 'Tiro Devanagari Sanskrit' },
        bengali: { label: 'Bengali', text: 'শ্রী গণেশায় নমঃ', font: 'Noto Sans Bengali' },
        gujarati: { label: 'Gujarati', text: 'શ્રી ગણેશાય નમઃ', font: 'Noto Sans Gujarati' },
        gurmukhi: { label: 'Gurmukhi (Punjabi)', text: 'ਸ਼੍ਰੀ ਗਣੇਸ਼ਾਯ ਨਮਃ', font: 'Noto Sans Gurmukhi' },
        odia: { label: 'Odia', text: 'ଶ୍ରୀ ଗଣେଶାୟ ନମଃ', font: 'Noto Sans Oriya' },
        tamil: { label: 'Tamil', text: 'ஸ்ரீ கணேசாய நமஹ', font: 'Noto Sans Tamil' },
        telugu: { label: 'Telugu', text: 'శ్రీ గణేశాయ నమః', font: 'Noto Sans Telugu' },
        kannada: { label: 'Kannada', text: 'ಶ್ರೀ ಗಣೇಶಾಯ ನಮಃ', font: 'Noto Sans Kannada' },
        malayalam: { label: 'Malayalam', text: 'ശ്രീ ഗണേശായ നമഃ', font: 'Noto Sans Malayalam' },
      },
    },
    sikh: {
      label: 'Sikh',
      english: 'Ik Onkar, Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh',
      scripts: {
        gurmukhi: { label: 'Gurmukhi', text: 'ੴ ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖ਼ਾਲਸਾ, ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫ਼ਤਹਿ', font: 'Noto Sans Gurmukhi' },
      },
    },
    sindhi: {
      label: 'Sindhi',
      english: 'Jay Jhulelal',
      scripts: {
        devanagari: { label: 'Devanagari', text: 'जय झूलेलाल', font: 'Tiro Devanagari Sanskrit' },
        sindhi: { label: 'Sindhi', text: 'جھولےلال جي', font: 'Noto Naskh Arabic', rtl: true },
      },
    },
    jain: {
      label: 'Jain',
      english: 'Namo Arihantanam',
      scripts: {
        devanagari: { label: 'Devanagari', text: 'णमो अरिहंताणं', font: 'Tiro Devanagari Sanskrit' },
      },
    },
    buddhist: {
      label: 'Buddhist',
      english: 'Buddham Sharanam Gachhami',
      scripts: {
        devanagari: { label: 'Devanagari', text: 'बुद्धं शरणं गच्छामि', font: 'Tiro Devanagari Sanskrit' },
      },
    },
    christian: {
      label: 'Christian',
      english: 'In the name of the Father, the Son, and the Holy Spirit',
      scripts: {},
    },
    muslim: {
      label: 'Muslim',
      english: 'Bismillah ir-Rahman ir-Raheem',
      scripts: {
        arabic: { label: 'Arabic', text: 'بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', font: 'Noto Naskh Arabic', rtl: true },
      },
    },
    parsi: {
      label: 'Parsi',
      english: 'Humata, Hukhta, Hvarshta',
      scripts: {},
    },
  };

  function symbolById(id) {
    for (let i = 0; i < SYMBOLS.length; i++) if (SYMBOLS[i].id === id) return SYMBOLS[i];
    return SYMBOLS[SYMBOLS.length - 1]; // 'none' - never the first artwork
  }

  /**
   * The one line the opening card shows, resolved from { religion, script }.
   * 'custom' is the host's own words; 'blank' is no line at all. A saved
   * religion or script that no longer exists falls back to the tradition's
   * first script rather than breaking the card.
   */
  function invocationLines(inv) {
    const sel = inv && inv.script;

    if (sel === 'custom') {
      return {
        religion: (inv && inv.religion) || 'hindu', script: 'custom',
        text: (inv && inv.custom) || '', font: '', rtl: false, isEnglish: false, isCustom: true,
      };
    }
    if (sel === 'blank') {
      return {
        religion: (inv && inv.religion) || 'hindu', script: 'blank',
        text: '', font: '', rtl: false, isEnglish: false, isBlank: true,
      };
    }

    const religion = INVOCATIONS[(inv && inv.religion)] ? inv.religion : 'hindu';
    const rel = INVOCATIONS[religion];
    const scriptKeys = Object.keys(rel.scripts);

    let chosen;
    if (sel === 'english') chosen = 'english';
    else if (sel && rel.scripts[sel]) chosen = sel;
    else chosen = scriptKeys.length ? scriptKeys[0] : 'english';

    if (chosen === 'english') {
      return { religion: religion, script: 'english', text: rel.english || '', font: '', rtl: false, isEnglish: true };
    }
    const scr = rel.scripts[chosen];
    return { religion: religion, script: chosen, text: scr.text, font: scr.font, rtl: !!scr.rtl, isEnglish: false };
  }

  // ---- Default wedding date ---------------------------------------------
  // 15 days out from whenever the invitation is created, as papercut: a fixed
  // date would eventually be in the past, and the date reveal and the ceremony
  // schedule would both open looking stale.
  function isoDaysFromNow(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // Pure calendar-component arithmetic (Date.UTC/getUTC*, no timezone
  // conversion): `new Date(iso)` reads a bare yyyy-mm-dd as UTC and lands a
  // day early anywhere west of Greenwich.
  function addDaysISO(iso, days) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return iso;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    d.setUTCDate(d.getUTCDate() + days);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  // The wedding date IS the Vivaah date - 29 January 2027
  const VIVAAH_ISO = '2027-01-29';

  /**
   * The frames a gallery starts with. How many of them are taken depends on who
   * is looking, and the two readers want opposite things.
   *
   * A HOST opening the editor gets the first three - one portrait, one
   * landscape, one words card. Eight frames read as a fixed layout to be filled
   * in; three read as "these are the kinds, add what you want", which is what
   * the Add tile on the rail is for. The order below is why the cut is a plain
   * slice: the first three are already one of each.
   *
   * A SHOPPER previewing the template gets the lot. They are not filling
   * anything in - they are deciding whether they like it - and a full rope
   * shows the gallery doing what it was designed to do. Nobody edits this set,
   * so the generosity costs the host nothing: the moment they start editing,
   * their own three are what load.
   */
  const GALLERY_STARTERS = [];

  const DEFAULTS = {
    version: 1,
    finalized: false,

    invocation: {
      symbol: 'ganesha',
      religion: 'hindu',
      script: 'custom',
      custom: '॥ શ્રી ગણેશાય નમઃ ॥\n॥ જય શ્રી સ્વામિનારાયણ ॥ • ॥ જય શ્રી ગેલ માતાજી ॥'
    },

    brideName: 'ચિ.\u00A0ધ્રુવિકા • ચિ.\u00A0આકાશ',
    groomName: 'ચિ.\u00A0નિશા • ચિ.\u00A0ધાર્મિક',
    // Derived (see syncDerived) - kept flat for the platform's own EventData.
    title: 'ચિ.\u00A0નિશા • ચિ.\u00A0ધાર્મિક & ચિ.\u00A0ધ્રુવિકા • ચિ.\u00A0આકાશ',
    hostNames: ['ચિ.\u00A0નિશા • ચિ.\u00A0ધાર્મિક', 'ચિ.\u00A0ધ્રુવિકા • ચિ.\u00A0આકાશ'],

    // The gate's card, under the invocation.
    introNote: 'ઉગમણે દ્વાર ઓરડાની ઓસરીએ ને દાદાના દરબારમાં લીંબવૃક્ષના શીતલ છાંયડે બ્રહ્મજ્ઞાનની હેલી વરસાવતા સુવર્ણ હિંડોળે હિંચકતા ગઢપુરવાસી શ્રી ગોપીનાથજી દેવના ચરણોમાં કોટી કોટી વંદન કરી ઉન્મંતગંગાજી નું સ્મરણ કરી નિવેદન કરતા અતિહર્ષ થાય છે કે અમારા ઈષ્ટદેવ શ્રી સ્વામિનારાયણ ભગવાન તેમજ કુળદેવી શ્રી ગેલ માતાજીની અસીમ કૃપાથી\n\nશેડુભાર નિવાસી\nઅ.સૌ. મનિષાબેન તથા શ્રી પ્રવિણભાઈ કડવાભાઈ બાબરીયાની સુપુત્રીઓ\n\nચિ. નિશા ના શુભ લગ્ન ચિ. ધાર્મિક\n(રસનાળ નિવાસી અ.સૌ. લલીતાબેન તથા શ્રી મુકેશભાઈ જેરામભાઈ પાંચાણીના સુપુત્ર સાથે)\n\nચિ. ધ્રુવિકા ના શુભ લગ્ન ચિ. આકાશ\n(ધરાઈ નિવાસી અ.સૌ. ચંદ્રિકાબેન તથા શ્રી અરવિંદભાઈ વાલજીભાઈ માળવિયાના સુપુત્ર સાથે)\n\nસવંત ૨૦૮૩ ના પોષ વદ-૭ ને શુક્રવાર તા. ૨૯-૦૧-૨૦૨૭ ના શુભ દિવસે તોરણ નિરધારેલ છે. ત્યારે દામ્પત્ય જીવન જીવવાના સંકલ્પ સાથે ધર્મ, અર્થ, કામ, મોક્ષરૂપી ચાર ફેરા ફરી પ્રભુતામાં પગલા માંડતા નવદંપતિને આશિર્વાદ આપવા આપ સહકુટુંબ પધારી અમારા આ પ્રસંગને આનંદમય બનાવશો.',

    shloka: 'વક્રતુંડ મહાકાય સુર્યકોટિ સમપ્રભ,\nનિર્વિઘ્ને કુરૂમે દેવ સર્વ કાર્યેષુ સર્વદા।',

    // The date the three plaques roll to (date-reveal.js).
    eventISO: '2027-01-29',
    eventDays: '૨૯',
    revealButton: 'શુભ મુહૂર્ત જુઓ',
    revealAfter: 'શુભ લગ્ન તિથિ • ૨૯ જાન્યુઆરી ૨૦૨૭ (પોષ વદ-૭)',

    // The two family scrolls. The content stays put while a card is switched
    // off, so removing one is reversible.
    groomFamily: {
      enabled: false,
      name: 'ચિ.\u00A0ધાર્મિક & ચિ.\u00A0આકાશ',
      relLabel: 'સુપુત્ર',
      parentA: 'અ.સૌ. લલીતાબેન પાંચાણી',
      parentB: 'શ્રી મુકેશભાઈ જેરામભાઈ પાંચાણી',
      grandLabel: '',
      grandA: '',
      grandB: '',
      residence: 'રસનાળ નિવાસી',
    },
    brideFamily: {
      enabled: false,
      name: 'ચિ.\u00A0નિશા & ચિ.\u00A0ધ્રુવિકા',
      relLabel: 'સુપુત્રીઓ',
      parentA: 'અ.સૌ. મનિષાબેન પ્રવિણભાઈ બાબરીયા',
      parentB: 'શ્રી પ્રવિણભાઈ કડવાભાઈ બાબરીયા',
      grandLabel: '',
      grandA: '',
      grandB: '',
      residence: 'શેડુભાર નિવાસી',
    },

    // The hanging gallery. `type` picks the frame - a portrait or landscape
    // picture, or a text card - and `hang` is its cord length in px, which
    // gallery.js also reads for the swing. An empty picture frame shows its
    // "Your photo here" placeholder to the host and is dropped for guests.
    //
    // `placeholder` marks a frame as the template's own sample, as
    // rose-invitation marks its demo polaroids: it keeps its place in the
    // template's demo, empty, so the gallery is shown as it is meant to hang
    // - portrait and landscape pictures between the two story cards - rather
    // than as the two cards alone. It means nothing once the invitation
    // belongs to a host (see galleryFilled in render.js), so their guests
    // still only ever see the frames that have a picture in them.
    gallery: {
      enabled: false,
      items: [],
    },

    // The six rites, each on its own arched card. `art` is a path under this
    // template folder; the dates are absolute (the editor re-spaces them when
    // the wedding date moves).
    ceremonies: [
      { name: 'ગીત ગુંજન', art: 'media/haldi.webp', date: '2027-01-27', time: '20:00', timeLabel: 'રાત્રે ૮-૦૦ કલાકે', tithi: '', venue: 'સ્થળ: અમારું નિવાસ સ્થાન, શેડુભાર', host: 'અ.સૌ. રમીલાબેન', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Shedubhar,Amreli', enabled: true },
      { name: 'મંડપ મુર્હુત', art: 'media/ring_ceremony.webp', date: '2027-01-28', time: '07:00', timeLabel: 'સવારે ૭-૦૦ કલાકે', tithi: '', venue: 'સ્થળ: અમારું નિવાસ સ્થાન, શેડુભાર', host: 'અ.સૌ. ભાવનાબેન', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Shedubhar,Amreli', enabled: true },
      { name: 'રાસ ગરબા', art: 'media/sangeet.webp', date: '2027-01-28', time: '21:00', timeLabel: 'રાત્રે ૯-૦૦ કલાકે', tithi: '', venue: 'સ્થળ: અમારું નિવાસ સ્થાન, શેડુભાર', host: 'કુમારી દિક્ષા', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Shedubhar,Amreli', enabled: true },
      { name: 'જાન આગમન', art: 'media/ceremony_ring.webp', date: '2027-01-29', time: '07:00', timeLabel: 'સવારે ૭-૦૦ કલાકે', tithi: '', venue: 'સ્થળ: અમારું નિવાસ સ્થાન, શેડુભાર', host: 'અ.સૌ. પૃથાબેન', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Shedubhar,Amreli', enabled: true },
      { name: 'ભોજન સમારંભ', art: 'media/reception.webp', date: '2027-01-29', time: '11:00', timeLabel: 'બપોરે ૧૧-૦૦ કલાકે', tithi: '', venue: 'સ્થળ: અમારું નિવાસ સ્થાન, શેડુભાર', host: 'અ.સૌ. ક્રિષ્નાબેન', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Shedubhar,Amreli', enabled: true },
      { name: 'હસ્ત મેળાપ', art: 'media/vivaah.webp', date: '2027-01-29', time: '11:30', timeLabel: 'બપોરે ૧૧-૩૦ કલાકે', tithi: '', venue: 'સ્થળ: અમારું નિવાસ સ્થાન, શેડુભાર', host: 'અ.સૌ. મનિષાબેન', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Shedubhar,Amreli', enabled: true },
    ],

    compliments: {
      enabled: true,
      lead: '॥ વડિલોની છત્રછાયા ॥',
      sublead: '( લિ. સ્નેહાધીન )',
      familyLeft: [
        'અ.નિ. કડવાભાઈ ગેલાભાઈ બાબરીયા',
        'અ.નિ. મોહનભાઈ ગેલાભાઈ બાબરીયા',
      ],
      familyRight: [
        'શ્રી ભીમજીભાઈ કડવાભાઈ બાબરીયા',
        'શ્રી પ્રવિણભાઈ કડવાભાઈ બાબરીયા',
        'શ્રી મુકેશભાઈ કડવાભાઈ બાબરીયા',
      ],
      footNote: 'અમારા માતૃશ્રી અ.નિ. અંબામાં ના જય સ્વામિનારાયણ.',
      lines: [
        'અ.નિ. કડવાભાઈ ગેલાભાઈ બાબરીયા',
        'અ.નિ. મોહનભાઈ ગેલાભાઈ બાબરીયા',
        'શ્રી ભીમજીભાઈ કડવાભાઈ બાબરીયા',
        'શ્રી પ્રવિણભાઈ કડવાભાઈ બાબરીયા',
        'શ્રી મુકેશભાઈ કડવાભાઈ બાબરીયા',
      ],
    },

    note: {
      enabled: true,
      lead: '... સ્નેહ સંબંધ ...',
      darshanabhilashiLead: '॥ પરિવારનું યુવાવૃંદ ॥',
      darshanabhilashi: [
        'શ્રી ચિરાગભાઈ ભીમજીભાઈ બાબરીયા',
        'શ્રી સંદિપભાઈ ભીમજીભાઈ બાબરીયા',
        'શ્રી જતિનભાઈ પ્રવિણભાઈ બાબરીયા',
        'શ્રી દક્ષભાઈ મુકેશભાઈ બાબરીયા',
        'કુ. દિક્ષાબેન મુકેશભાઈ બાબરીયા',
        'કુ. વેદશ્રી ચિરાગભાઈ બાબરીયા',
      ],
      bhanejLead: '॥ ભાણેજ પક્ષ ॥',
      bhanej: [
        'મનસુખભાઈ બાલુભાઈ સાવલિયા-પીર ખીજડિયા',
        'ધીરૂભાઈ બાલુભાઈ સાવલિયા-પીર ખીજડિયા',
        'પ્રકાશભાઈ બાલુભાઈ સાવલિયા-પીર ખીજડિયા',
        'અતુલભાઈ બાલુભાઈ તળાવિયા-સુરત',
        'નિસર્ગભાઈ બાલુભાઈ તળાવિયા-સુરત',
        'જયદિપભાઈ ભરતભાઈ બોઘરા - રસનાળ',
        'વૈભવ પ્રવિણભાઈ ગજેરા - ગોપાલગ્રામ',
        'દર્શક પ્રવિણભાઈ ગજેરા - ગોપાલગ્રામ',
        'કુ. હેતલબેન જયંતિભાઈ પડસાળા-જુનાપીપળીયા',
      ],
      lunvantiLead: '',
      lunvanti: [],
      mosalLead: '॥ મોસાળ પક્ષ ॥',
      mosal: [
        'શ્રી ચતુરભાઈ ખીમજીભાઈ લીંબાસીયા-ગરણી',
        'શ્રી અલ્પેશભાઈ ખીમજીભાઈ લીંબાસીયા-ગરણી',
      ],
      familyLeft: [
        'શ્રી ચિરાગભાઈ ભીમજીભાઈ બાબરીયા',
        'શ્રી સંદિપભાઈ ભીમજીભાઈ બાબરીયા',
        'શ્રી જતિનભાઈ પ્રવિણભાઈ બાબરીયા',
      ],
      familyRight: [
        'શ્રી દક્ષભાઈ મુકેશભાઈ બાબરીયા',
        'કુ. દિક્ષાબેન મુકેશભાઈ બાબરીયા',
        'કુ. વેદશ્રી ચિરાગભાઈ બાબરીયા',
      ],
    },

    tahukoCard: {
      enabled: true,
      tahukoLead: ':: મધુર કલરવ ::',
      tahukoPoem: 'હરિકૃષ્ણ મહારાજના હેતીલા, લક્ષ્મીનારાયણના લાડીલા,\nગોપીનાથજીના ગમેલા, મદનમોહનજીના મોહીલા,\nરાધારમણના રંગીલા, ગણપતિના ગોડીલા,\nહનુમાનજીના હોશીલા, સિધ્ધેશ્વરના સંપિલા,\nએવા અમારા લાડીલા ફઈના લગ્નમાં જરૂર ને જરૂર આવજો ...',
      tahukoNames: ['... વેદશ્રી'],
      avsarLead: '॥ શુભ લગ્ન સ્થળ ॥',
      nimantrakLead: '॥ નિમંત્રક ॥',
      nimantrakHost: 'શ્રી પ્રવિણભાઈ કડવાભાઈ બાબરીયા',
      nimantrakCo: 'શ્રી જતિનભાઈ પ્રવિણભાઈ બાબરીયા',
      nimantrakAddress: 'મુ. શેડુભાર, તા.જી. અમરેલી.',
      nimantrakMapUrl: 'https://www.google.com/maps/search/?api=1&query=Shedubhar,Amreli',
      nimantrakPhones: ['૯૭૨૪૮ ૦૦૬૯૦', '૮૯૮૦૭ ૭૮૪૪૬'],
      shubhLagnaSthalLead: '',
      shubhLagnaSthalHost: '',
      shubhLagnaSthal: '',
      shubhLagnaMapUrl: '',
      eAamantranLead: '॥ ઈ આમંત્રણ ॥',
      eAamantranGreeting: 'સ્નેહી સ્વજનશ્રી,',
      eAamantranNote: 'આ ડિજીટલ કાર્ડને રૂબરૂ મળ્યા તુલ્ય સમજી અમારા આંગણે આવેલા શુભ પ્રસંગમાં જરૂરથી પધારશોજી.',
      eAamantranFamily: 'બાબરીયા પરિવાર આપની પ્રતિક્ષામાં....',
    },

    // The board on the easel that closes the invitation. The guest's name
    // above it is not config - it comes from ?to= per invite.
    farewell: {
      line: 'સવંત ૨૦૮૩ ના પોષ વદ-૭ ને શુક્રવાર તા. ૨૯-૦૧-૨૦૨૭ ના શુભ દિવસે નવદંપતિને આશિર્વાદ આપવા આપ સહકુટુંબ પધારી અમારા આ પ્રસંગને આનંદમય બનાવશો.\n\nઆ ડિજીટલ કાર્ડને રૂબરૂ મળ્યા તુલ્ય સમજી અમારા આંગણે આવેલા શુભ પ્રસંગમાં જરૂરથી પધારશોજી.',
      family: 'સમસ્ત બાબરીયા પરિવાર',
      waiting: 'આપની પ્રતિક્ષામાં....',
    },

    // The media row at the foot: Instagram, ceremony locations, add-to-
    // calendar (social.js). Only Instagram is stored, because it is the only
    // one with anything to store - the other two are derived from the
    // ceremonies above. `instagram: false` takes the icon off the row; an
    // empty instagramUrl still shows it and opens Instagram itself.
    social: { instagram: true, instagramUrl: '' },

    // Background music - the shared platform control (_platform/music.js)
    // reads and writes this.
    music: { enabled: true, src: 'media/music.mp3', volume: 0.5 },
  };

  // Arrays are replaced wholesale rather than merged index by index, so an
  // invitation that has saved its own gallery or ceremonies keeps exactly what
  // it saved and never inherits a later default.
  function deepMerge(base, over) {
    if (Array.isArray(base) || Array.isArray(over)) return over !== undefined ? over : base;
    if (typeof base !== 'object' || base === null) return over !== undefined ? over : base;
    if (typeof over !== 'object' || over === null) return base;
    const out = {};
    Object.keys(base).forEach((k) => { out[k] = deepMerge(base[k], over[k]); });
    Object.keys(over).forEach((k) => { if (!(k in base)) out[k] = over[k]; });
    return out;
  }

  // Trial editing persists to the SERVER (a trial_drafts row keyed by the
  // shopper's browser), injected synchronously as window.__balconyTrial by
  // /try/royale/draft.js. Non-trial standalone editing uses localStorage
  // (dev/preview only; a purchased host saves over the platform bridge, which
  // platform-adapter.js installs in place of save() below).
  function load() {
    if (trial) {
      const t = window.__balconyTrial;
      return deepMerge(DEFAULTS, (t && t.draft) || {});
    }
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved) return deepMerge(DEFAULTS, saved);
    } catch (_) { /* unreadable storage - fall through to the defaults */ }
    return deepMerge(DEFAULTS, {});
  }

  // The flat fields the platform reads (see RoyaleRuntime) are derived from
  // the couple's names on every save, so they can never drift from them.
  function syncDerived() {
    const cfg = window.Royale.config;
    const bride = (cfg.brideName || '').trim();
    const groom = (cfg.groomName || '').trim();
    cfg.title = [groom, bride].filter(Boolean).join(' & ');
    cfg.hostNames = [groom, bride].filter(Boolean);
  }

  function save() {
    syncDerived();
    if (trial) {
      const t = window.__balconyTrial;
      if (!t || !t.saveUrl) return Promise.resolve(false);
      // `config`, and an Accept of JSON: the endpoint validates on that field
      // name, and without the header a validation failure comes back as a
      // redirect rather than a 422 - a silent no-save.
      return fetch(t.saveUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-TOKEN': t.csrf || '',
        },
        body: JSON.stringify({ config: window.Royale.config }),
        credentials: 'same-origin',
      }).then((r) => r.ok).catch(() => false);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(window.Royale.config));
      return true;
    } catch (_) {
      return false;
    }
  }

  function reset() {
    if (trial) {
      const t = window.__balconyTrial;
      if (t && t.saveUrl) {
        fetch(t.saveUrl, {
          method: 'DELETE',
          headers: { 'X-CSRF-TOKEN': t.csrf || '' },
          credentials: 'same-origin',
        }).catch(() => {});
      }
      return;
    }
    try { localStorage.removeItem(STORAGE_KEY); } catch (_) { /* ignore */ }
  }

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
  ));

  const nl2br = (s) => esc(s).replace(/\n/g, '<br />');

  function guestName() {
    return (params.get('to') || '').trim().slice(0, 80);
  }

  const GUJ_DAYS = ['રવિવાર', 'સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરૂવાર', 'શુક્રવાર', 'શનિવાર'];
  const GUJ_MONTHS = ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઓગસ્ટ', 'સપ્ટેમ્બર', 'ઓક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'];
  const GUJ_DIGITS = { '0': '૦', '1': '૧', '2': '૨', '3': '૩', '4': '૪', '5': '૫', '6': '૬', '7': '૭', '8': '૮', '9': '૯' };

  function toGujDigits(str) {
    return String(str).replace(/[0-9]/g, function (d) { return GUJ_DIGITS[d] || d; });
  }

  // Gujarati date formatting: '2027-01-28', 'પોષ વદ ૭ ને ગુરૂવાર' -> 'તા. ૨૮/૦૧/૨૦૨૭, ગુરૂવાર (પોષ વદ ૭ ને ગુરૂવાર)'
  function fmtDate(iso, tithi) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return '';
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    const dayName = GUJ_DAYS[d.getDay()] || '';
    const dd = toGujDigits(m[3]);
    const mm = toGujDigits(m[2]);
    const yyyy = toGujDigits(m[1]);
    const base = `તા. ${dd}/${mm}/${yyyy}, ${dayName}`;
    return tithi ? `${base} (${tithi})` : base;
  }

  // Gujarati time formatting: '10:00' -> 'સવારે ૧૦:૦૦ કલાકે', '11:00' -> 'બપોરે ૧૧:૦૦ કલાકે'
  function fmtTime(hhmm) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
    if (!m) return '';
    const h = +m[1];
    const mins = toGujDigits(m[2]);
    let prefix = 'સવારે';
    if (h >= 11 && h < 16) prefix = 'બપોરે';
    else if (h >= 16 && h < 19) prefix = 'સાંજે';
    else if (h >= 19 || h < 4) prefix = 'રાત્રે';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    const timeStr = toGujDigits(h12 < 10 ? '0' + h12 : h12) + ':' + mins;
    return `${prefix} ${timeStr} કલાકે`;
  }

  /** An explicit maps link if the host set one, else a search for the venue. */
  function mapLink(c) {
    const own = ((c && c.mapUrl) || '').trim();
    if (own) return own;
    const venue = ((c && c.venue) || '').trim();
    if (venue.indexOf('શેડુભાર') !== -1 || venue.indexOf('Shedubhar') !== -1 || venue.indexOf('નિવાસ સ્થાન') !== -1) {
      return 'https://www.google.com/maps/search/?api=1&query=Shedubhar,Amreli';
    }
    return venue ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(venue) : '';
  }

  // ---- Ceremonies the couple adds themselves -------------------------------
  // Beyond the six rites the template ships with, a host may add up to this
  // many of their own (custom: true), each with a photo they upload in place
  // of the template's artwork. Keep in step with CUSTOM_CEREMONY_MAX in
  // EventEditorController, which refuses a save carrying more.
  //
  // An added ceremony carries a permanent `id`, which is its RSVP key (see
  // RoyaleRuntime::rsvpEvents). The six built-in ones keep the array position
  // they have always been keyed by, so nothing already replied to moves.
  const CUSTOM_CEREMONY_MAX = 5;

  // How far an added ceremony's photo may be zoomed out: below 1 it no
  // longer covers its area, so a cut-out picture can be shown whole. (Zooming
  // in stops at 3, as a gallery picture's does.)
  const CEREMONY_ZOOM_MIN = 0.3;

  /**
   * Does a guest see this ceremony? A built-in one unless the host switched it
   * off. An added one also needs its name and its photo: it has no artwork of
   * its own to fall back on, so until both are in it stays on the host's side.
   * The cards, the locations and calendar popups and the RSVP list all ask
   * this same question (the last in RoyaleRuntime, in PHP).
   */
  function ceremonyLive(c) {
    if (!c || c.enabled === false) return false;
    if (!c.custom) return true;
    return !!((c.art || '').trim() && (c.name || '').trim());
  }

  /**
   * The ceremonies in the order they happen - by date, then time - which is
   * how they are drawn. A copy: the stored array keeps its own order, since
   * that order is what the built-in ceremonies' RSVP keys are. No date sorts
   * last, no time first on its day; equal ones keep their stored order.
   */
  function ceremoniesByDate(list) {
    const when = (c) => (/^\d{4}-\d{2}-\d{2}$/.test(c.date || '') ? c.date : '9999-99-99') + ' ' + (c.time || '');
    return (Array.isArray(list) ? list : []).slice().sort((a, b) => when(a).localeCompare(when(b)));
  }

  window.Royale = {
    mode,
    trial,
    TRIAL_EDITABLE,
    /** Can this config path be edited in the current mode? */
    canEdit: function (path) {
      if (mode !== 'edit') return false;
      return trial ? TRIAL_EDITABLE.indexOf(path) !== -1 : true;
    },
    config: load(),
    DEFAULTS,
    SYMBOLS,
    INVOCATIONS,
    symbolById,
    invocationLines,
    STORAGE_KEY,
    addDaysISO,
    save,
    reset,
    syncDerived,
    esc,
    nl2br,
    guestName,
    fmtDate,
    fmtTime,
    mapLink,
    CUSTOM_CEREMONY_MAX,
    CEREMONY_ZOOM_MIN,
    ceremonyLive,
    ceremoniesByDate,
  };

  if (mode === 'edit') document.body.classList.add('is-editing');
  if (mode === 'preview') document.body.classList.add('is-previewing');
  if (trial) document.body.classList.add('is-trial');
})();
