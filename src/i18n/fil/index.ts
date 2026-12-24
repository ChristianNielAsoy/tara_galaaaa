export default {
  common: {
    close: 'Isara',
    cancel: 'Kanselahin',
    back: 'Bumalik',
    tryAgain: 'Subukan ulit',
    formerMember: 'Dating miyembro'
  },
  offline: {
    syncing: 'Sine-save ang {n} pagbabago | Sine-save ang {n} pagbabago',
    offlineN: 'Offline — {n} pending | Offline — {n} pending',
    cached: 'Naka-cache na data ang pinapakita'
  },
  errorBoundary: {
    title: 'May nangyaring problema',
    body: 'May hindi inaasahang error. Ligtas ang data mo — subukang i-reload ang pahinang ito.',
    retry: 'Subukan ulit',
    report: 'I-report ito',
    technical: 'Technical details'
  },
  legal: {
    privacyTitle: 'Patakaran sa Pagkapribado',
    termsTitle: 'Mga Tuntunin ng Paggamit'
  },
  clone: {
    sectionTitle: 'Ulitin ito',
    sectionHint:
      'Gumawa ng bagong trip base dito. Sumasama ang miyembro at mga lugar; hindi sumasama ang gastos.',
    cta: 'I-clone ang trip na ito',
    title: 'I-clone ang trip',
    subtitle:
      'Bagong trip base sa "{name}". Sumasama ang miyembro, lugar, at istraktura ng itinerary.',
    defaultName: '{name} (ulit)',
    nameLabel: 'Pangalan ng bagong trip',
    namePlaceholder: 'hal. Boracay take two',
    startsOnLabel: 'Magsisimula sa',
    cloning: 'Kino-clone…',
    errName: 'Bigyan ng pangalan ang trip.',
    errStartsPast: 'Pumili ng future na petsa.',
    errNotFound: 'Hindi nakita ang orihinal na trip.',
    errNotMember: 'Kailangan kang miyembro ng orihinal na trip para ma-clone.',
    errGeneric: 'Hindi ma-clone. Subukan ulit.'
  },
  importIcs: {
    title: 'I-import ang itinerary',
    subtitle:
      'I-paste ang calendar text o mag-upload ng .ics file. Tingnan bago idagdag.',
    upload: 'Mag-upload ng .ics',
    pasteLabel: 'O i-paste ang calendar text',
    pastePlaceholder: 'BEGIN:VCALENDAR…',
    parse: 'Basahin',
    parsing: 'Binabasa…',
    foundN: 'May {n} event | May {n} events',
    summary: 'Pangalan ng event',
    importing: 'Idinadagdag…',
    importN: 'Idagdag ang {n} | Idagdag ang {n}',
    errGeneric: 'Hindi ma-import. Subukan ulit.'
  },
  bakit: {
    paidBy: 'Binayaran ni {name}',
    equalSplit: '{total} ÷ {n} = {perPerson} bawat isa',
    customSplit: 'Custom split',
    breakdown: 'Paano hati-hati',
    relativeTime: {
      justNow: 'ngayon lang',
      minutesAgo: '{n}m na ang nakalipas',
      hoursAgo: '{n}h na ang nakalipas',
      daysAgo: '{n}d na ang nakalipas'
    },
    historyError: 'Hindi ma-load ang kasaysayan.',
    systemAction: 'Sistema',
    action: {
      create: 'Ginawa',
      update: 'In-edit',
      delete: 'Binura',
      restore: 'Na-restore'
    },
    voucherSpread: 'Voucher paghati-hati sa lahat',
    voucherTarget: 'Voucher kay {name}',
    seniorPwd: 'Senior / PWD — 20% off kay {name}'
  },
  pwa: {
    install: {
      title: 'Ilagay sa home screen?',
      appInfo: 'Gala · 1.2 MB · walang ads',
      appHint: 'Parang app, galing sa browser mo',
      offline: {
        title: 'Gumagana kahit offline',
        hint: 'Itinerary, ID, mapa — naka-save'
      },
      shortcuts: { title: 'Shortcuts', hint: 'Quick expense · Today · SOS' },
      reminders: { title: 'Reminders', hint: 'Ikaw ang magpipili' },
      cta: 'I-install ang Gala',
      later: 'Mamaya na'
    }
  },
  nav: {
    home: 'Home',
    barkada: 'Barkada',
    inbox: 'Inbox',
    ako: 'Ako',
    trip: 'Byahe',
    pera: 'Pera',
    chat: 'Chat',
    mapa: 'Mapa',
    add: 'Idagdag',
    quickAdd: 'Mabilisang dagdag',
    railCollapse: 'I-collapse ang nav',
    railExpand: 'I-expand ang nav',
    landmark: {
      app: 'App tabs',
      trip: 'Trip tabs'
    }
  },
  shortcuts: {
    title: 'Mga keyboard shortcut',
    global: 'Pangkalahatan',
    navigation: 'Nabigasyon',
    openPalette: 'Mabilisang gastos',
    toggleHelp: 'I-toggle ang tulong',
    closeSheet: 'Isara ang dialog',
    submitForm: 'I-submit',
    hint: 'Gumagana ang shortcuts sa desktop. Hindi ginagamit ng touch.'
  },
  pocket: {
    akin: 'Akin',
    group: 'Group',
    section: {
      envelopes: 'Mga envelope',
      recent: 'Kamakailan'
    },
    wallet: {
      title: 'Budget Ko',
      total: 'Kabuuang budget',
      days: 'araw',
      dailyRate: 'bawat araw',
      setup: 'I-set up ang budget ko',
      edit: 'I-edit ang budget',
      countGroupShares: 'Isama ang group shares sa budget',
      saveError: 'Hindi na-save ang budget. Subukan ulit.',
      remainingOf: 'sa {amount}'
    },
    envelope: {
      daily: 'Pang-araw-araw',
      setAside: 'Nakatabi',
      remaining: 'Natitira',
      spent: 'Nagastos',
      add: 'Magdagdag ng envelope',
      name: 'Pangalan ng envelope',
      plannedAmount: 'Planong halaga',
      empty: 'Wala pang envelope',
      kind: 'Uri',
      kindAria: 'Uri ng envelope',
      deleteAria: 'Burahin ang {name}',
      namePlaceholder: 'hal. Pagkain, Pasalubong'
    },
    log: {
      title: 'I-log ang personal na gastos',
      amount: 'Halaga',
      what: 'Ano ito?',
      whatPlaceholder: 'hal. merienda, taxi, pasalubong',
      envelope: 'Envelope',
      noEnvelope: 'Walang envelope',
      save: 'I-save',
      empty: 'Wala pang personal na gastos',
      deleteAria: 'Burahin ang {title}'
    },
    promote: 'Idagdag sa group expenses'
  },
  decide: {
    costEstimator: 'Magkano per head?',
    confirmedCount: '{n} confirmed',
    whosComing: 'Sinong sasama',
    rsvp: {
      title: 'Ang RSVP Mo',
      interested: 'Interesado',
      going: 'Pumupunta!',
      confirmed: 'Confirmed ✓',
      update: 'I-update ang RSVP'
    },
    polls: {
      title: 'Mga Poll',
      empty: 'Wala pang poll',
      addPoll: 'Magdagdag ng poll',
      vote: 'Bumoto',
      shortlist: 'Shortlist',
      shortlisted: 'Naka-shortlist ✓',
      decide: 'Pumili ng winner',
      close: 'Isara ang poll',
      winner: 'Winner ✓',
      winnerAria: 'Winner',
      typeLabel: 'Uri',
      typeAria: 'Uri ng poll',
      type: {
        destination: 'Destination',
        date: 'Petsa',
        custom: 'Custom'
      },
      votes: '{n} boto | {n} mga boto',
      noVotes: 'Wala pang boto',
      addOption: 'Magdagdag ng option',
      optionPlaceholder: 'Option {n}',
      removeOption: 'Alisin ang option {n}',
      question: 'Tanong',
      questionPlaceholder: 'hal. Saan tayo pupunta?',
      multiVote: 'Payagan ang maraming boto',
      create: 'Gumawa ng poll',
      createError: 'Hindi nagawa ang poll. Subukan ulit.',
      status: {
        open: 'Bukas',
        closed: 'Sarado',
        decided: 'Napagpasyahan'
      }
    }
  },
  plan: {
    itinerary: {
      title: 'Itinerary',
      empty: 'Wala pang naplanong araw',
      addDay: 'Magdagdag ng araw',
      noSlots: 'Walang naplanong aktibidad ngayong araw',
      addSlot: 'Magdagdag ng slot',
      arrival: 'Oras ng dating',
      departure: 'Oras ng alis',
      notes: 'Mga tala',
      notesPlaceholder: 'Opsyonal na tala',
      place: 'Lugar',
      placePlaceholder: 'hal. Coron Town Proper',
      date: 'Petsa',
      label: 'Label (opsyonal)',
      labelPlaceholder: 'hal. Travel day, Beach day',
      deleteDay: 'Burahin ang {date}',
      deleteSlot: 'Burahin ang slot {title}'
    },
    tasks: {
      title: 'Mga Gawain',
      empty: 'Wala pang gawain',
      add: 'Magdagdag ng gawain',
      addPlaceholder: 'hal. Mag-book ng ferry tickets',
      assignTo: 'Italaga kay',
      dueDate: 'Deadline',
      done: 'Tapos na',
      deleteTask: 'Burahin ang {title}'
    },
    places: {
      title: 'Mga Lugar',
      empty: 'Wala pang lugar',
      add: 'Magdagdag ng lugar',
      search: 'Maghanap (OpenStreetMap)',
      name: 'Pangalan ng lugar',
      hoursUnverified: 'Hindi pa na-verify ang oras',
      opens: 'Bumubukas',
      closes: 'Nagsasara',
      lastOrder: 'Huling order'
    },
    ambagan: {
      title: 'Trip Fund',
      noFund: 'Wala pang trip fund',
      setup: 'Mag-set up ng fund',
      setupError: 'Hindi na-setup ang fund. Subukan ulit.',
      target: 'Target',
      perPerson: 'Bawat tao',
      deadline: 'Deadline',
      totalCollected: 'Nakolekta',
      remaining: 'Natitira',
      addContrib: 'I-log ang bayad',
      contribError: 'Hindi na-log ang bayad. Subukan ulit.',
      confirmed: 'Confirmed ✓',
      pending: 'Hindi pa na-confirm',
      confirm: 'I-confirm ang resibo',
      labelPlaceholder: 'hal. Palawan Fund',
      whoPaid: 'Sino ang nagbayad?'
    }
  },
  collect: {
    title: 'Kolekta',
    status: 'Status ng koleksyon',
    noFund: 'Mag-set up muna ng trip fund sa Plan.',
    paid: 'Bayad na',
    partial: 'Parsyal',
    notPaid: 'Hindi pa',
    reminder: 'Magpadala ng reminder',
    amount: 'Halaga (₱)',
    whoPaid: 'Sino ang nagbayad?',
    contribError: 'Hindi na-log ang bayad. Subukan ulit.'
  },
  home: {
    noTrips: 'Wala pang trip',
    noTripsHint: 'I-tap ang + para mag-plano ng unang barkada trip.',
    createTrip: 'Gumawa ng trip',
    sectionTrips: 'Mga Trip',
    sectionBarkadas: 'Mga Barkada',
    membersN: '{n} pupunta',
    barkadaMembersN: '{n} miyembro',
    onThisDay: {
      aria: 'Mga trip noong araw na ito',
      oneYear: '1 taon na ang nakalipas',
      nYears: '{n} taon na ang nakalipas'
    }
  },
  ai: {
    hint: {
      dismiss: 'I-dismiss ang hint'
    },
    smartCat: {
      suggested: 'Mungkahi: {label}. Tap ng ibang chip kung gusto mo.'
    },
    describeReceipt: {
      cta: 'Ilarawan gamit ang AI',
      running: 'Inilalarawan…',
      error: 'Hindi mailarawan ang resibo. Subukan ulit.'
    },
    rateLimited: 'Nasaid na ang quota ng AI nitong oras. Subukan ulit mamaya.'
  },
  trip: {
    create: {
      title: 'Bagong Trip',
      name: 'Pangalan ng trip',
      namePlaceholder: 'hal. Boracay Summer 2026',
      nameRequired: 'Bigyan ng pangalan ang trip.',
      destination: 'Destination',
      destinationPlaceholder: 'hal. Boracay, Aklan',
      currency: 'Pera',
      cta: 'Gumawa ng trip',
      creating: 'Ginagawa…',
      cancel: 'Kanselahin',
      error: 'Hindi nagawa ang trip. Subukan ulit.'
    },
    stage: {
      decide: 'Decide',
      plan: 'Plan',
      collect: 'Kolekta',
      go: 'Go',
      settle: 'Bayaran',
      recap: 'Recap'
    },
    menu: {
      members: 'Mga miyembro',
      settings: 'Mga setting ng trip',
      inviteLink: 'Invite link',
      regenerateLink: 'Gumawa ng bagong link',
      archive: 'I-archive ang trip',
      delete: 'Burahin ang trip',
      allTrips: 'Lahat ng trip',
      backToHome: 'Bumalik sa Home'
    },
    header: {
      backTo: 'Bumalik sa {name}',
      notifications: 'Mga notification',
      menu: 'Trip menu'
    },
    members: {
      title: 'Mga miyembro',
      remove: 'Alisin',
      removeConfirm: 'Aalisin si {name} sa trip?',
      removeBlocked: 'Hindi maaalis — may bukas na balanse.',
      removeError: 'Hindi maaalis. Maaaring may bukas na balanse.',
      role: {
        owner: 'May-ari',
        'co-organizer': 'Co-organizer',
        member: 'Miyembro',
        guest: 'Guest'
      },
      promote: 'Gawing co-organizer',
      demote: 'Gawing miyembro',
      joinRequests: 'Mga kahilingang sumali',
      approve: 'Aprubahan',
      reject: 'Tanggihan',
      noRequests: 'Walang kahilingang naghihintay.'
    },
    settings: {
      title: 'Mga setting ng trip',
      name: 'Pangalan ng trip',
      destination: 'Destination',
      currency: 'Pera',
      save: 'I-save ang mga pagbabago',
      saving: 'Sine-save…'
    },
    archive: {
      confirmTitle: 'I-archive ang trip?',
      confirmBody:
        'Magiging read-only ang trip. Maaari mo itong ibalik mamaya.',
      cta: 'I-archive'
    },
    inviteLink: {
      copied: 'Nakopya ang link!',
      copy: 'Kopyahin ang invite link',
      regenerateConfirm: 'Hindi na gagana ang lumang link. Ituloy?',
      regenerating: 'Ginagawa…',
      regenerated: 'Bagong invite link na',
      regenerateError: 'Hindi nagawa ang bagong link. Subukan ulit.',
      qrAria: 'QR code para sa invite link ng trip na ito',
      qrHint: 'I-scan para sumali sa trip.'
    },
    mute: {
      title: 'I-mute ang trip na ito',
      hint: 'Walang mga push reminder galing sa trip na ito.',
      error: 'Hindi na-update. Subukan ulit.'
    },
    templates: {
      pickerAria: 'Pumili ng template ng trip',
      blank: 'Blangkong simula',
      blankSub: 'Gawin ang sariling itinerary',
      daysN: '{n}A',
      startsOn: 'Petsa ng simula',
      startsOnRequired: 'Pumili ng petsa para sa itinerary.',
      startsOnPast: 'Pumili ng petsa ngayon o mamaya.',
      notFound: 'Wala na ang template na iyan. Pumili ng iba.',
      startError: 'Hindi masimulan ang trip. Subukan ulit.'
    }
  },
  join: {
    loading: 'Nilo-load…',
    notFound: 'Hindi nahanap ang invite link.',
    expired: 'Nag-expire na ang invite link na ito.',
    members: '{n} miyembro | {n} mga miyembro',
    alreadyMember: 'Miyembro ka na ng trip na ito.',
    goToTrip: 'Pumunta sa trip',
    joinAsGuest: 'Sumali bilang guest',
    join: 'Sumali sa trip',
    joining: 'Sumasali…',
    yourName: 'Paano ka tinatawag ng barkada mo?',
    yourNamePlaceholder: 'hal. Bea, Migs, Kat',
    nameRequired: 'Ilagay ang iyong pangalan.',
    errorJoin: 'Hindi makasali. Subukan ulit.'
  },
  pera: {
    balance: {
      youOwe: 'Utang mo',
      owedToYou: 'Utang sa iyo',
      settled: 'Settled ✓'
    },
    noExpenses: 'Wala pang gastos',
    noExpensesHint: 'I-tap ang + para i-log ang unang gastos.',
    addExpense: {
      title: 'Magdagdag ng Gastos',
      amount: 'Halaga',
      description: 'Para sa ano?',
      descriptionPlaceholder: 'hal. Jollibee, tricycle, Kuya Boy',
      category: 'Kategorya',
      paidBy: 'Sino ang nagbayad?',
      cta: 'I-save',
      saving: 'Sine-save…',
      addPhoto: 'Magdagdag ng resibo',
      changePhoto: 'Palitan ang resibo',
      receiptAlt: 'Preview ng resibo',
      photoError:
        'Hindi na-upload ang resibo. Na-save ang gastos nang walang litrato.',
      saveError: 'Hindi ma-save. Subukan ulit.',
      changeCurrency: 'Palitan ang pera',
      currency: 'Pera',
      exchangeRate: 'Palitan sa ₱',
      ocr: {
        reading: 'Binabasa ang resibo…',
        prefilled: 'Napuno mula sa resibo — pwede mo pang baguhin',
        lowConfidence: 'Mahirap basahin — ilagay nang manu-mano'
      },
      fetchRate: 'Palitan ngayon',
      fetchingRate: 'Kinukuha…',
      rateAsOf: 'Simula {date} UTC',
      rateError: 'Hindi makuha ang palitan. I-type na lang.'
    },
    editExpense: {
      title: 'I-edit ang Gastos',
      cta: 'I-save ang mga pagbabago',
      saving: 'Sine-save…',
      delete: 'Burahin ang gastos',
      saveError: 'Hindi ma-save ang mga pagbabago. Subukan ulit.'
    },
    historyEmpty: 'Wala pang mga pagbabago',
    deleted: 'Natanggal ang gastos',
    restored: 'Naibalik ang gastos',
    undo: 'I-undo',
    restore: 'Ibalik',
    bakit: 'Bakit?',
    bakitHint: 'i-tap para makita ang matematika',
    bakitTitle: 'Paano hinati-hati ito',
    history: 'Kasaysayan ng pagbabago'
  },
  category: {
    food: 'Pagkain',
    transport: 'Byahe',
    stay: 'Tulugan',
    activities: 'Aktibidad',
    other: 'Iba pa'
  },
  expense: {
    you: 'Ikaw'
  },
  split: {
    title: 'Paano hahati-hatiin?',
    pantay: 'Pantay',
    custom: 'Custom',
    shares: 'Ayon sa shares',
    byShares: 'Ayon sa shares',
    perItem: 'Per item',
    pasalo: 'Pasalo',
    exclusion: 'Laktawan ang isa',
    libre: 'Libre',
    roomCount: 'Per kwarto',
    moreWays: 'Iba pang paraan ng paghati',
    moreModes: 'Iba pang paraan',
    fewerModes: 'Mas kaunting paraan',
    splitAmong: 'Pantay na hahati sa {n}',
    each: 'bawat isa',
    balanced: 'Balanced ✓',
    unassigned: 'hindi pa naka-assign',
    over: 'sobra sa total',
    whoTreats: 'Sino ang mag-li-libre?',
    libreInfo: 'ang mag-li-libre. Walang utang.',
    sharesHint:
      'Mag-set ng weight bawat tao. Ang total ay hahatiin nang proporsyonal.',
    perItemHint: 'Idagdag ang bawat item, tapos tap ang mga kumain.',
    itemDescPlaceholder: 'hal. Sinigang na baboy',
    itemDescAria: 'Deskripsiyon ng item {n}',
    itemAmountAria: 'Halaga ng item {n}',
    itemMembersAria: 'Mga taong nakakuha ng item na ito',
    addItem: 'Magdagdag ng item',
    removeItem: 'Tanggalin ang item',
    noItems: 'Wala pang items',
    exclusionHint:
      'Laktawan ang ilang tao. Pwedeng i-spread o sagot ng partner.',
    overflowLabel: 'Sino ang sasagot sa nilaktawan',
    overflowSpread: 'I-spread sa iba',
    overflowPartner: 'Sagot ng partner',
    partnerFor: 'Partner ni {name}',
    partnerPick: 'Pumili ng partner…',
    pasaloHint: 'Pasaloob lang. Walang utang ang hindi nag-pledge.',
    pledgeAria: 'Pledge ni {name}',
    pledgeBarAria: 'Progreso ng mga pledge',
    pledgedOf: '{pledged} sa {total} naipledge',
    whoWasHere: 'Sinong nandito?',
    whoWasHereHint: 'Ang naka-check lang ang hati sa gastos na ito.',
    groupUnits: 'Pagsamahin bilang isa',
    groupUnitsHint:
      'Mag-asawa, pamilya, barkada subset — tap ang mga tao para pagsamahin. Ang una ang sasagot sa buong hati.',
    unitN: 'Unit {n}',
    unitMembersAria: 'Mga tao sa unit na ito',
    addUnit: 'Magdagdag ng unit',
    removeUnit: 'Tanggalin ang unit',
    kidsLabel: 'Libre ang mga bata',
    kidsHint: 'Ang hati nila ay i-spread sa mga matatanda.',
    addOns: 'Service charge, buwis, tip',
    serviceCharge: 'Serbisyo %',
    tax: 'Buwis %',
    tip: 'Tip (₱)',
    addOnsHint: 'Idinadagdag nang proporsyonal sa subtotal ng bawat isa.',
    roomCountHint:
      'Hatiin sa bilang ng kwarto, tapos piliin ang nasa bawat kwarto.',
    roomCountLabel: 'Mga kwarto',
    roomN: 'Kwarto {n}',
    perRoom: 'bawat kwarto',
    roomMembersAria: 'Mga nasa kwarto {n}',
    roomCountCaveat:
      'Darating ang full picker kapag na-ship na ang Rooms (Phase 5d).'
  },
  settle: {
    title: 'Bayaran',
    noSettlements: 'Lahat ay settled na ✓',
    status: {
      pending: 'Hindi pa',
      paid: 'Bayad na',
      verified: 'Verified ✓',
      cancelled: 'Cancelled'
    },
    markPaid: 'Markahan bilang bayad',
    verify: 'I-verify',
    markPaidTitle: 'Markahan bilang bayad',
    markPaidCta: 'Nagbayad na ako',
    verifyTitle: 'I-verify ang bayad',
    verifyCta: 'Na-confirm, verified',
    queryBtn: 'I-query',
    markPaidError: 'Hindi ma-mark bilang bayad. Subukan ulit.',
    verifyError: 'Hindi ma-verify ang bayad. Subukan ulit.',
    partial: {
      title: 'Bayad nang bahagya',
      payTo: 'Bayad kay {name}',
      youOwe: 'Utang mo',
      howMuchNow: 'Magkano ang ibabayad ngayon?',
      quickPick: 'Mabilis na halaga',
      half: 'Kalahati',
      full: 'Buo',
      customAmount: 'O mag-type ng halaga',
      nowLabel: 'Ngayon',
      stillOpen: 'Natitira',
      confirmCta: 'Nagbayad na ako {amount}',
      saveError: 'Hindi ma-save ang bahaging bayad. Subukan ulit.'
    },
    lastCall: {
      title: 'Last call → I-lock ang balances',
      body: 'Pagkatapos nito, read-only na ang trip. Ang mga late expenses ay sa barkada balance pupunta.',
      cta: 'I-lock ang balances',
      confirm: 'I-lock na ba ang balances? Hindi na ito maibabalik.',
      locked: 'Settled na at naka-lock ang trip.',
      lockError: 'Hindi ma-lock ang balances. Subukan ulit.'
    }
  },
  mapa: {
    title: 'Mapa',
    loading: 'Loading ang mapa…',
    error: 'Hindi ma-load ang mapa.',
    permissionDenied: 'Hindi pinayagan ang location.',
    searchPlaceholder: 'Maghanap ng lugar…',
    searchError: 'Hindi nag-search. Subukan ulit.',
    searchNearby: 'Malapit',
    locateMe: 'Lokasyon ko',
    category: {
      food: 'Pagkain',
      transit: 'Byahe',
      attractions: 'Attraction',
      attraction: 'Attraction',
      stay: 'Tulugan'
    },
    overpassError: 'Hindi makuha ang mga malapit na lugar.',
    overpassEmpty: 'Walang nakita sa paligid.',
    overpassFound: '{n} malapit',
    addPlace: 'Magdagdag ng lugar',
    placeName: 'Pangalan ng lugar',
    placeNamePlaceholder: 'hal. Siargao Pier',
    placeAdded: 'Nadagdag ang lugar',
    addToTrip: 'Idagdag sa trip',
    addError: 'Hindi maidagdag ang lugar. Subukan ulit.',
    attribution: '© OpenStreetMap · Protomaps',
    showEveryone: 'Ipakita lahat',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    seeAllPlaces: 'Mga lugar',
    seeAllBarkada: 'Barkada',
    legend: {
      open: 'Legend',
      title: 'Legend ng mapa',
      tripPin: 'Lugar sa trip',
      barkada: 'Barkada mo',
      arrived: 'Dumating na sa stop',
      lowBattery: 'Konting bateriya',
      noSignal: 'Walang signal'
    },
    explore: {
      title: 'Mga lugar sa paligid',
      empty: 'Wala pang lugar — i-tap ang chip para maghanap.',
      count: '{n} lugar | {n} na lugar',
      barkadaStar: 'Barkada ★ {n}',
      openNow: 'Bukas ngayon',
      closed: 'Sarado ngayon',
      hoursUnknown: 'Wala pang oras',
      addInfo: 'Dagdag',
      addInfoFor: 'Dagdagan ang info ng {name}',
      focusOn: 'I-center sa {name}'
    },
    barkada: {
      title: 'Barkada',
      empty: 'Wala pang nagshe-share ng lokasyon sa trip na ito.',
      rollCall: 'Kumpleto na ba?',
      complete: '{n} sa {total} dumating na',
      nudge: 'I-nudge',
      nudged: 'Na-nudge si {name}',
      nudgeAria: 'I-nudge si {name}',
      status: {
        arrived: 'Dumating na',
        enroute: 'Palapit na',
        noSignal: 'Walang signal',
        notSharing: 'Hindi nagshe-share',
        lowBattery: 'Konting bateriya ({pct}%)'
      }
    },
    directions: {
      title: 'Direksyon',
      loading: 'Kinakalkula ang mga leg…',
      empty: 'Magplano ng dalawang itinerary stops para makita ang direksyon.',
      estimate: 'Tantsa',
      estimateShort: 'EST',
      openIn: 'Buksan sa',
      changeMode: 'Palitan ang mode',
      actions: 'Leg actions',
      openActionsFor: 'Actions para sa leg mula {from} papuntang {to}',
      logFare: 'I-log ang pamasahe',
      fareLogged: 'Suhestiyon ng pamasahe — i-save sa Pera · {km} km',
      legSummary: '{distance} · {duration}',
      mode: {
        driving: 'Sakay',
        walking: 'Lakad',
        transit: 'Sakay-publiko',
        cycling: 'Bisikleta'
      }
    },
    betterOrder: {
      cta: 'Mas magandang order',
      title: 'Subukan ang mas magandang order',
      saved: 'Makakatipid ng {min} min',
      alreadyOptimal: 'Pinakamaikli na ang order mo.',
      yourOrder: 'Order mo',
      suggested: 'Suhestiyon',
      fixed: 'Fixed',
      fixedAria: 'May fixed na oras — hindi gagalaw',
      apply: 'Gamitin ang order na ito',
      applied: 'Na-save bilang suhestiyon (i-apply sa Plan muna).'
    },
    share: {
      cta: 'I-share ang lokasyon ko',
      title: 'Nakabukas ang sharing',
      sharingUntil: 'Share hanggang {time}',
      pausedUntil: 'Pause hanggang {time}',
      changeTime: 'Palitan ang oras',
      plusHours: '+{n} oras',
      audience: 'Sino ang nakakakita',
      audAll: 'Lahat ng barkada',
      audBuddy: 'Buddy lang',
      pause30: 'Pause 30 min',
      resume: 'Ituloy',
      stop: 'Itigil ang sharing'
    },
    offline: {
      manage: 'Mapa offline',
      title: 'Mapa offline',
      totalCached: '{mb} naka-cache',
      wifiOnly: 'Wi-Fi lang',
      empty:
        'Wala pang offline area. Buksan ang trip habang online at mag-aalok ng download.',
      tripArea: 'Trip area',
      cached: '{mb} na-download',
      notDownloaded: 'Hindi pa na-download',
      downloadFor: 'I-download ang {name}',
      cancelFor: 'I-cancel ang download ng {name}',
      deleteFor: 'I-delete ang {name}',
      noPmtilesUrl: 'Hindi naka-set ang offline map source.'
    },
    addNote: {
      title: 'Idagdag ang alam mo',
      hours: 'Oras ng bukas',
      hoursHint: 'Iwan kung hindi sigurado — huwag mag-guess.',
      hoursIncomplete:
        'Puna-in ang bukas at sarado para sa bawat araw na pupunan.',
      openAt: 'Bukas — {day}',
      closeAt: 'Sarado — {day}',
      day: {
        mon: 'Lun',
        tue: 'Mar',
        wed: 'Miy',
        thu: 'Huw',
        fri: 'Biy',
        sat: 'Sab',
        sun: 'Lin'
      },
      price: 'Karaniwang gastos (₱)',
      pricePlaceholder: 'hal. 250',
      rating: 'Rating ng barkada',
      stars: '{n} na bituin',
      photo: 'Larawan',
      note: 'Paalala para sa barkada',
      notePlaceholder: 'hal. Hingin ang likurang table',
      save: 'I-save ang alam ko',
      saved: 'Na-save — salamat!',
      saveError: 'Hindi na-save. Subukan ulit.'
    },
    sos: {
      button: 'SOS',
      title: 'Emergency',
      body: 'Tumawag ng tulong o i-share ang iyong lokasyon sa group.',
      call911: 'Tawagan ang 911',
      call117: 'Tawagan ang 117 (PNP)',
      shareLocation: 'I-share ang aking lokasyon',
      locationShareText: 'SOS — kailangan ko ng tulong dito:',
      copied: 'Nakopya ang link'
    }
  },
  recap: {
    title: 'Recap',
    open: 'Buksan ang Recap',
    loadError: 'Hindi ma-load ang recap.',
    emptyExpenses: 'Wala pang gastos — walang ire-recap.',
    byCategory: 'Ayon sa kategorya',
    spentAcross: 'sa {n}',
    expensesLogged: '{n} gastos',
    stat: {
      totalSpent: 'kabuuang gastos',
      perHead: 'bawat ulo',
      days: 'araw',
      expensesCount: 'gastos',
      biggestExpense: 'Pinakamalaking gastos',
      biggestSpender: 'Pinakamalaking gumastos',
      mostActiveDay: 'Pinaka-abalang araw'
    },
    export: {
      title: 'I-export',
      json: 'JSON',
      csv: 'CSV',
      pdf: 'I-download ang scrapbook PDF',
      pdfCover: 'I-download ang 1-page cover',
      generating: 'Ginagawa ang scrapbook…',
      success: 'Nai-download ang export',
      pdfError: 'Hindi magawa ang PDF. Subukan ang CSV/JSON.',
      ical: 'I-download ang .ics calendar',
      googleCal: 'Idagdag sa Google Calendar',
      icalEmpty: 'Magdagdag ng oras ng dating sa itinerary para ma-export.',
      icalError: 'Hindi nagawa ang calendar file. Subukan ulit.',
      share: 'I-share ang recap card',
      shareError: 'Hindi nagawa ang share card. Subukan ulit.'
    }
  },
  today: {
    title: 'Ngayon',
    open: 'Buksan ang Today',
    openHint:
      'Live trip-day screen: alerts, current stop, check-in at check-out.',
    loadError: 'Hindi ma-load ang today.',
    yourPart: 'Sa iyo',
    nextSlot: 'Susunod',
    unnamedPlace: '(walang pangalan)',
    checkIn: 'Check in',
    checkingIn: 'Nag-che-check in…',
    checkOut: 'Check out',
    checkingOut: 'Nag-che-check out…',
    checkinError: 'Hindi nakapasok. Subukan ulit.',
    checkoutError: 'Hindi nakaalis. Subukan ulit.',
    withN: 'Kasama ng {n} pa | Kasama ng {n} pa',
    nowLabel: 'Ngayon',
    inMinutes: 'sa {n} min',
    inHoursMinutes: 'sa {h}h {m}m',
    laterToday: 'Mamayang hapon',
    permissionDenied:
      'Hindi pinayagan ang location — pwede pa rin mag-check in.',
    restDay: {
      title: 'Rest day',
      hint: 'Walang planado ngayon. Enjoy!'
    },
    empty: {
      title: 'Wala pang plano',
      hint: 'Magdagdag ng araw at stops sa Plan para makita dito.',
      cta: 'Pumunta sa Plan'
    },
    alert: {
      dismiss: 'I-dismiss ang alert'
    },
    ride: {
      title: 'Ang sasakyan mo',
      aria: 'Ang sasakyan mo para ngayon',
      leaves: 'alis {time}'
    }
  },
  chat: {
    placeholder: 'Mensahe…',
    send: 'Send',
    reply: 'Reply',
    react: 'Reaction',
    delete: 'Burahin',
    deleteConfirm: 'Burahin ang mensaheng ito?',
    deleted: '(binurang mensahe)',
    edited: 'edited',
    loadOlder: 'Mas lumang mensahe',
    loading: 'Loading…',
    today: 'Ngayon',
    yesterday: 'Kahapon',
    attachImage: 'Mag-attach ng litrato',
    imageAlt: 'Shinared na litrato',
    reactionsN: '{n} reactions',
    unreadAria: '{base}, {n} hindi pa nabasa',
    empty: {
      title: 'Wala pang mensahe',
      hint: 'Mag-"G ka ba?" para masimulan.'
    },
    mentionPicker: 'I-mention ang kasama',
    mentionEveryoneHint: 'Tawagin lahat',
    mentionOrgsHint: 'Tawagin ang organizers',
    actions: {
      title: 'Mga aksyon',
      reactAria: 'React sa mensaheng ito',
      reply: 'Sagutin sa thread',
      pin: 'I-pin',
      unpin: 'I-unpin',
      pinned: 'Naka-pin',
      unpinned: 'Hindi na naka-pin',
      task: 'Gawing task',
      taskSoon: 'Task mula sa mensahe — paparating pa',
      copy: 'I-copy',
      copied: 'Nakopya',
      copyFailed: 'Di makopya',
      delete: 'Burahin'
    },
    plus: {
      open: 'Mga karagdagan',
      title: 'Ibahagi sa chat',
      expense: 'Mag-log ng gastos',
      poll: 'Magsimula ng poll',
      pollHint: 'Bumukas ang Decide — magsimula ng poll doon',
      location: 'Ibahagi ang lokasyon',
      locationFailed: 'Walang available na lokasyon',
      otw: 'Papunta na',
      otwText: '🏃 Papunta na ako!',
      photo: 'Litrato',
      voice: 'Voice note'
    },
    voice: {
      open: 'Mag-record ng voice note',
      soon: 'Paparating na ang voice notes'
    }
  },
  location: {
    title: 'Live location',
    offTitle: 'I-share ang lokasyon',
    sharingTitle: 'Nagshe-share ng lokasyon',
    hint: 'Opt-in kada trip. Auto-stop sa loob ng 4 oras.',
    honestNote: 'Nag-u-update lang habang bukas ang Gala sa iyong phone.',
    autoStop: 'Auto-stop {time}',
    expired: 'expired',
    inMinutes: 'sa {n} min',
    inHours: 'sa {n} h'
  },
  abono: {
    openCta: 'I-record ang abono / pahiram',
    title: 'Abono / pahiram',
    hint: 'May nagpahiram sa labas ng expense. Maging direct transfer sa settle list.',
    from: 'Sino ang nagbayad (galing)',
    to: 'Sino ang tumanggap (para kay)',
    amount: 'Halaga',
    note: 'Note (opsyonal)',
    notePlaceholder: 'hal. Agahan nitong Lunes, utang sa tanim',
    caveat: 'Dalawang tao lang ang kasali. Walang gastos na binabago.',
    cta: 'I-record',
    saving: 'Sine-save…',
    saveError: 'Hindi ma-save. Subukan ulit.'
  },
  discount: {
    title: 'Voucher at discounts',
    active: 'Active',
    voucher: 'Voucher (₱)',
    voucherPlaceholder: '0',
    voucherTarget: 'Para kanino ang voucher?',
    voucherSpread: 'Paghatiin sa lahat',
    seniorPWD: 'Senior / PWD (20% off sa kanyang share)',
    hint: 'Senior/PWD muna bago voucher. Ia-adjust ang totals kapag na-save.'
  },
  docs: {
    heading: 'Docs',
    openCta: 'Buksan ang docs vault',
    menuHint: 'Mga pasaporte, booking, waiver, QR code',
    uploadCta: 'I-upload',
    loading: 'Nilo-load ang docs…',
    caveat: 'Huwag mag-upload ng password, PIN, o card number.',
    openAria: 'Buksan ang {title}',
    deleteAria: 'Burahin ang {title}',
    openError: 'Hindi mabuksan. Subukan ulit.',
    deleted: 'Natanggal ang {title}',
    undo: 'I-undo',
    undoError: 'Hindi na-undo. Subukan ulit.',
    empty: {
      title: 'Wala pang docs',
      hint: 'Mag-upload ng pasaporte, booking, waiver, o QR para sa barkada.'
    },
    kind: {
      passport: 'Pasaporte at ID',
      booking: 'Mga booking',
      waiver: 'Waiver',
      insurance: 'Insurance',
      other: 'Iba pa'
    },
    upload: {
      title: 'I-upload sa vault',
      kind: 'Uri',
      docTitle: 'Pamagat',
      titlePlaceholder: 'hal. Pasaporte ni Bea, Villa booking',
      note: 'Note (opsyonal)',
      notePlaceholder: 'hal. Check-in Biyernes 3pm',
      file: 'Pumili ng file',
      pick: 'Pumili ng file',
      replace: 'Iba pang file',
      unknownType: 'file',
      cta: 'I-upload',
      uploading: 'Ina-upload…',
      tooLarge: 'Masyadong malaki — higit 10 MB.',
      emptyFile: 'Walang laman ang file.',
      notSignedIn: 'Mag-sign in muna para mag-upload.',
      saveError: 'Hindi na-upload. Subukan ulit.'
    }
  },
  rooms: {
    title: 'Mga kwarto',
    add: 'Magdagdag ng kwarto',
    loading: 'Nilo-load ang mga kwarto…',
    empty: 'Wala pang kwarto. Magdagdag para hatiin ang tulugan per room.',
    labelField: 'Pangalan',
    labelPlaceholder: 'hal. Villa A, Kwarto 1',
    capacity: 'Kapasidad (opsyonal)',
    capacityPlaceholder: 'Ilan ang kasya?',
    notes: 'Note (opsyonal)',
    notesPlaceholder: 'hal. 2 kama + sofa',
    assign: 'I-assign',
    pickAria: 'Mga miyembrong pwedeng i-assign',
    occupancy: '{n}/{cap}',
    nMembers: '{n} miyembro | {n} mga miyembro',
    unassign: 'Tanggalin si {name}',
    remove: 'Burahin ang {label}',
    removeConfirm: 'Burahin ang {label}?',
    saveError: 'Hindi na-save ang kwarto. Subukan ulit.',
    unassignedN: '{n} walang kwarto | {n} walang kwarto'
  },
  rides: {
    title: 'Mga sasakyan',
    add: 'Magdagdag ng sasakyan',
    loading: 'Nilo-load ang mga sasakyan…',
    empty: 'Wala pang sasakyan. Magdagdag ng van, kotse, o motor.',
    labelField: 'Pangalan',
    labelPlaceholder: 'hal. Van 1, Kotse ni Kuya Boy',
    driverField: 'Driver (opsyonal)',
    driverNone: 'Walang driver',
    driver: 'Driver: {name}',
    capacity: 'Upuan (opsyonal)',
    capacityPlaceholder: 'Ilang upuan?',
    departure: 'Alis ng',
    leaves: 'alis {time}',
    notes: 'Note (opsyonal)',
    notesPlaceholder: 'hal. Meet sa lobby',
    assign: 'I-assign',
    pickAria: 'Mga miyembrong pwedeng i-assign',
    passengers: '{n}/{cap} upuan',
    nPassengers: '{n} pasahero | {n} mga pasahero',
    unassign: 'Tanggalin si {name}',
    remove: 'Burahin ang {label}',
    removeConfirm: 'Burahin ang {label}?',
    saveError: 'Hindi na-save ang sasakyan. Subukan ulit.',
    unassignedN: '{n} walang sasakyan | {n} walang sasakyan'
  },
  barkada: {
    title: 'Barkada',
    create: 'Bagong barkada',
    name: 'Pangalan',
    namePlaceholder: 'hal. Tropa ng UP',
    addMembers: 'Magdagdag ng members mula sa dating trips',
    members: '{n} miyembro | {n} miyembro',
    membersTitle: 'Miyembro',
    pastTrips: 'Dating trips',
    noPastTrips: 'Wala pang trip. Magsimula para makita dito.',
    rollup: {
      aria: 'Stats ng barkada ngayong taon',
      title: '{name} · {year}',
      trips: '{n} trip | {n} trip',
      daysAway: 'araw na lakad',
      totalSpent: 'kabuuang gastos',
      biggest: 'Pinakamalaking trip: {name} · {amount}'
    },
    awards: {
      title: 'Mga parangal',
      planner: 'Pinakamagaling mag-plano',
      slotsN: '{n} slot | {n} mga slot',
      umaabsent: 'Pambansang umaabsent',
      checkinRate: '{pct}% na nag-check in',
      alalay: 'Alalay ng taon',
      abonosN: '{n} abono | {n} mga abono'
    },
    noDestination: 'Walang destinasyon',
    leave: 'Umalis',
    leaveConfirm: 'Aalis sa barkada na ito? Pwede ka pang i-re-add ulit.',
    leaveError: 'Hindi nakaalis. Subukan ulit.',
    kickAria: 'Tanggalin si {name}',
    kickConfirm: 'Tanggalin si {name} sa barkada?',
    kickError: 'Hindi matanggal. Subukan ulit.',
    kickedN: 'Tinanggal si {name}',
    undoError: 'Hindi ma-undo. Subukang ibalik.',
    createError: 'Hindi magawa ang barkada. Subukan ulit.',
    notFound: 'Barkada hindi mahanap.',
    empty: {
      title: 'Wala pang barkada',
      hint: 'Ang barkada ay saved na grupo — convenient para sa regular na trips.'
    }
  },
  ako: {
    nameLabel: 'Iyong pangalan',
    email: 'Email',
    editName: 'I-edit ang pangalan',
    saveName: 'I-save',
    cancelEdit: 'Kanselahin',
    paymentHandles: {
      title: 'Paano magbayad sa akin',
      subtitle:
        'Ibahagi ang iyong payment details para malaman ng grupo kung paano ka bayaran.',
      empty: 'Wala pang paraan ng pagbabayad.',
      add: '+ Magdagdag ng paraan',
      methods: {
        gcash: 'GCash',
        maya: 'Maya',
        bank: 'Bank',
        cash: 'Cash'
      },
      number: 'Numero / Account',
      makeDefault: 'Itakda bilang default',
      save: 'I-save',
      cancel: 'Kanselahin',
      delete: 'Alisin',
      default: 'Default'
    },
    language: {
      title: 'Wika',
      en: 'English',
      fil: 'Taglish'
    },
    push: {
      title: 'Mga reminder',
      subtitle:
        'Mapapadala sa iyo pag may deadline, overdue na task, o mention sa chat.',
      allowLabel: 'Payagan ang mga reminder',
      on: 'Bukas',
      off: 'Sarado',
      blocked:
        'Naka-block sa browser mo — paganahin ang notifications sa settings.',
      unsupported:
        'Hindi sinusuportahan ng browser na ito ang push notifications.',
      permissionDenied: 'Hindi pinayagan. Paganahin sa browser settings.',
      noKey: 'Kulang ang VAPID key sa server. Pakitingnan ng organizer.',
      toggleError: 'Hindi na-change ang reminders. Subukan ulit.'
    },
    ai: {
      title: 'AI assistance',
      subtitle:
        'Opt-in. Hindi nag-co-commit ang mungkahi — ikaw ang nag-confirm.',
      allowLabel: 'Payagan ang AI suggestions',
      on: 'Bukas',
      off: 'Sarado',
      callsLeft: '{n} sa 5 AI calls na natitira ngayong oras',
      hint: 'Free tier. May rate limit bawat device. Walang lumalabas na data kung hindi mo ini-trigger.'
    },
    openWith: {
      title: 'Buksan kasama ang barkada',
      subtitle: "Mga hindi pa settled sa iba't ibang trip.",
      youOwe: 'May utang ka kay {name}',
      owesYou: 'May utang si {name} sa iyo'
    },
    export: {
      title: 'Data mo',
      subtitle:
        'Mag-download ng kopya ng profile, trips, expenses, at settlements mo.',
      cta: 'I-export ang data ko',
      building: 'Hinahanda…',
      error: 'Hindi nagawa ang export. Subukan ulit.'
    },
    legal: {
      title: 'Tungkol & legal',
      privacy: 'Patakaran sa pagkapribado',
      terms: 'Mga tuntunin ng paggamit',
      support: 'Makipag-ugnayan sa support'
    },
    signOut: 'Mag-sign out',
    delete: {
      cta: 'Burahin ang account',
      title: 'Burahin ang iyong account?',
      body: 'Permanente ito. Hindi na maibabalik kapag na-confirm mo.',
      loseTrips: 'Mawawalan ka ng access sa lahat ng trips mo.',
      loseExpenses:
        'Ang mga nalog na gastos at resibo ay mananatili sa grupo pero hindi na magiging sa iyo.',
      staysAsFormer:
        'Papalitan ng "Former member" ang pangalan mo sa trips ng iba.',
      acknowledge: 'Naiintindihan ko na permanente ito.',
      confirmCta: 'Burahin ang account ko',
      deleting: 'Bina-burang…',
      balanceOpen: 'May bukas ka pang balanse.',
      balanceOpenHint: '{n} settlement ang hindi pa verified. Mag-settle muna.',
      goHome: 'Pumunta sa mga trip ko',
      genericError: 'Hindi maalis ang account. Subukan ulit.'
    }
  },
  auth: {
    splash: {
      tagline: 'Mag-plano ng trip. Hati-hatiin ang gastos. Magkaibigan pa rin.',
      subtitle: 'Para sa barkada: mula "G ka ba?" hanggang "bayad na lahat."',
      badgeNoAds: 'Walang ads',
      badgeFree: 'Libre',
      badgePesoFirst: 'Peso muna'
    },
    continueGoogle: 'Ituloy gamit ang Google',
    continueFacebook: 'Ituloy gamit ang Facebook',
    orEmail: 'o gamitin ang email',
    guestUpgrade: {
      title: 'I-save ang iyong mga trip',
      body: 'Mayroon kang mga naka-record na gastos at bayad. Gumawa ng account para hindi mawala.',
      cta: 'Gumawa ng account',
      skip: 'Manatiling guest'
    },
    pwaInstall: {
      title: 'Idagdag ang Gala sa home screen',
      body: 'Makuha ang buong app experience — gumagana kahit offline.',
      cta: 'Idagdag sa home screen',
      skip: 'Hindi muna'
    },
    signIn: {
      tab: 'Mag-sign in',
      tabsLabel: 'Mag-sign in o gumawa ng account',
      tabLogin: 'Mag-log in',
      tabCreate: 'Gumawa ng account',
      title: 'Mag-sign in sa Gala',
      subtitle: 'Ilagay ang iyong email at password.',
      email: 'Email',
      emailPlaceholder: "ikaw{'@'}email.com",
      password: 'Password',
      passwordPlaceholder: '••••••••',
      showPassword: 'Ipakita ang password',
      hidePassword: 'Itago ang password',
      forgot: 'Nalimutan ang password?',
      forgotNeedEmail: 'Ilagay muna ang email sa itaas.',
      forgotSent: 'Nakapagpadala kami ng reset link. Tingnan ang inbox.',
      forgotError: 'Hindi naipadala ang reset link. Subukan ulit.',
      orContinueWith: 'o ituloy gamit ang',
      agreement: 'Sa pagtutuloy, sumasang-ayon ka sa {terms} at {privacy}.',
      cta: 'Mag-sign in',
      sending: 'Nagsi-sign in…',
      error: 'Mali ang email o password. Subukan ulit.'
    },
    signUp: {
      tab: 'Mag-sign up',
      title: 'Gumawa ng account',
      subtitle: 'Sumali sa barkada sa Gala.',
      confirm: 'Kumpirmahin ang password',
      confirmPlaceholder: 'Ulitin ang password',
      cta: 'Gumawa ng account',
      creating: 'Ginagawa…',
      passwordTooShort: 'Dapat ay hindi bababa sa 6 na karakter ang password.',
      passwordMismatch: 'Hindi magkapareho ang mga password.',
      sentTitle: 'Tingnan ang iyong email',
      sent: 'Nagpadala kami ng confirmation link. I-click ito para ma-activate ang account, tapos mag-sign in.',
      error: 'Hindi makagawa ng account. Subukan ulit.'
    },
    verify: {
      title: 'Tingnan ang iyong email',
      subtitle: 'Nagpadala kami ng sign-in link sa',
      info: 'I-click ang link sa email para mag-sign in.',
      resend: 'Magpadala ulit',
      resendIn: 'Magpadala ulit sa {sec}s',
      wrongEmail: 'Mali ang email? Bumalik',
      waiting: 'Naghihintay ng sign-in…'
    },
    setup: {
      title: 'Paano ka tinatawag ng barkada mo?',
      subtitle: 'Ganito ka lalabas sa mga trip at split.',
      name: 'Iyong pangalan',
      namePlaceholder: 'hal. Bea, Migs, Kat',
      cta: 'Ituloy',
      saving: 'Sine-save…',
      nameRequired: 'Ilagay ang iyong pangalan.'
    }
  },
  // Empty-state copy per design/EMPTY_STATES.md (phase 2.6). Same strings
  // as en-US — the Taglish copy already matches the design's voice.
  empty: {
    pera: {
      balances: {
        title: 'Walang utang, walang problema',
        body: 'Balances show up after the first expense.',
        button: 'Add expense'
      },
      gastos: {
        title: 'Wala pang gastos',
        body: 'Log the first one. Three taps lang.',
        button: 'Add expense'
      }
    },
    ambagan: {
      title: 'Wala pang ambagan',
      body: 'Collect money before you book anything.',
      button: 'Set up ambagan'
    },
    chat: {
      title: 'Tahimik pa dito',
      body: 'Say hi, or ask what time the ferry is.',
      button: 'Send a message'
    },
    inbox: {
      title: 'Wala kang kailangang gawin',
      body: 'Payments, polls and invites will show here.'
    },
    barkada: {
      title: 'Wala ka pang barkada',
      body: 'Make a group once, use it for every trip.',
      button: 'New barkada'
    },
    gawain: {
      title: 'Wala pang gagawin',
      body: 'List what needs booking, then share the load.',
      button: 'Add a task'
    },
    rooms: {
      title: 'Wala pang kwarto',
      body: 'Add rooms and Gala splits the cost by who sleeps where.',
      button: 'Add a room'
    },
    docs: {
      title: 'Wala pang files',
      body: 'Keep tickets, IDs and bookings here. They open offline.',
      button: 'Upload a file'
    }
  }
}
