export default {
  common: {
    close: 'Close',
    cancel: 'Cancel',
    back: 'Back',
    tryAgain: 'Try again',
    formerMember: 'Former member'
  },
  offline: {
    syncing: 'Syncing {n} change | Syncing {n} changes',
    offlineN: 'Offline — {n} change pending | Offline — {n} changes pending',
    cached: 'Showing cached data'
  },
  errorBoundary: {
    title: 'Something went wrong',
    body: 'Gala hit an unexpected error. Your data is safe — try reloading this page.',
    retry: 'Try again',
    report: 'Report this',
    technical: 'Technical details'
  },
  legal: {
    privacyTitle: 'Privacy Policy',
    termsTitle: 'Terms of Service'
  },
  clone: {
    sectionTitle: 'Loop it back',
    sectionHint:
      'Make a fresh trip from this one. Members and places carry over; expenses do not.',
    cta: 'Clone this trip',
    title: 'Clone this trip',
    subtitle:
      'New trip based on "{name}". Members, places, and itinerary structure carry over.',
    defaultName: '{name} (again)',
    nameLabel: 'New trip name',
    namePlaceholder: 'e.g. Boracay take two',
    startsOnLabel: 'Starts on',
    cloning: 'Cloning…',
    errName: 'Give your trip a name.',
    errStartsPast: 'Pick a future date.',
    errNotFound: 'Could not find the original trip.',
    errNotMember: 'You need to be a member of the original trip to clone it.',
    errGeneric: 'Could not clone. Try again.'
  },
  importIcs: {
    title: 'Import itinerary',
    subtitle:
      'Paste calendar text or upload a .ics file. Review before adding.',
    upload: 'Upload .ics',
    pasteLabel: 'Or paste calendar text',
    pastePlaceholder: 'BEGIN:VCALENDAR…',
    parse: 'Parse',
    parsing: 'Parsing…',
    foundN: 'Found {n} event | Found {n} events',
    summary: 'Event name',
    importing: 'Adding…',
    importN: 'Add {n} | Add {n}',
    errGeneric: 'Could not import. Try again.'
  },
  bakit: {
    paidBy: 'Paid by {name}',
    equalSplit: '{total} ÷ {n} = {perPerson} each',
    customSplit: 'Custom split',
    breakdown: 'Breakdown',
    relativeTime: {
      justNow: 'just now',
      minutesAgo: '{n}m ago',
      hoursAgo: '{n}h ago',
      daysAgo: '{n}d ago'
    },
    historyError: 'Could not load history.',
    systemAction: 'System',
    action: {
      create: 'Created',
      update: 'Edited',
      delete: 'Deleted',
      restore: 'Restored'
    },
    voucherSpread: 'Voucher spread across all',
    voucherTarget: 'Voucher for {name}',
    seniorPwd: 'Senior / PWD — 20% off {name}'
  },
  pwa: {
    install: {
      title: 'Add to home screen?',
      appInfo: 'Gala · 1.2 MB · no ads',
      appHint: 'Works like an app, from your browser',
      offline: { title: 'Works offline', hint: 'Itinerary, IDs, map saved' },
      shortcuts: { title: 'Shortcuts', hint: 'Quick expense · Today · SOS' },
      reminders: { title: 'Reminders', hint: 'Only the ones you choose' },
      cta: 'Install Gala',
      later: 'Later'
    }
  },
  nav: {
    home: 'Home',
    barkada: 'Barkada',
    inbox: 'Inbox',
    ako: 'Ako',
    trip: 'Trip',
    pera: 'Pera',
    chat: 'Chat',
    mapa: 'Mapa',
    add: 'Add',
    quickAdd: 'Quick add',
    railCollapse: 'Collapse nav',
    railExpand: 'Expand nav',
    landmark: {
      app: 'App tabs',
      trip: 'Trip tabs'
    }
  },
  shortcuts: {
    title: 'Keyboard shortcuts',
    global: 'General',
    navigation: 'Navigation',
    openPalette: 'Quick expense',
    toggleHelp: 'Toggle this help',
    closeSheet: 'Close dialog',
    submitForm: 'Submit form',
    hint: 'Shortcuts work on desktop. Touch devices ignore these.'
  },
  pocket: {
    akin: 'Akin',
    group: 'Group',
    section: {
      envelopes: 'Envelopes',
      recent: 'Recent'
    },
    wallet: {
      title: 'My Budget',
      total: 'Total budget',
      days: 'days',
      dailyRate: 'per day',
      setup: 'Set up my budget',
      edit: 'Edit budget',
      countGroupShares: 'Count group shares against budget',
      saveError: 'Could not save budget. Try again.',
      remainingOf: 'of {amount}'
    },
    envelope: {
      daily: 'Daily',
      setAside: 'Set aside',
      remaining: 'Remaining',
      spent: 'Spent',
      add: 'Add envelope',
      name: 'Envelope name',
      plannedAmount: 'Planned amount',
      empty: 'No envelopes yet',
      kind: 'Kind',
      kindAria: 'Envelope kind',
      deleteAria: 'Delete {name}',
      namePlaceholder: 'e.g. Food, Pasalubong'
    },
    log: {
      title: 'Log personal expense',
      amount: 'Amount',
      what: 'What was it?',
      whatPlaceholder: 'e.g. snacks, taxi, souvenir',
      envelope: 'Envelope',
      noEnvelope: 'No envelope',
      save: 'Save',
      empty: 'No personal expenses yet',
      deleteAria: 'Delete {title}'
    },
    promote: 'Add to group expenses'
  },
  decide: {
    costEstimator: 'Magkano per head?',
    confirmedCount: '{n} confirmed',
    whosComing: "Who's coming",
    rsvp: {
      title: 'Your RSVP',
      interested: 'Interested',
      going: 'Going!',
      confirmed: 'Confirmed ✓',
      update: 'Update RSVP'
    },
    polls: {
      title: 'Polls',
      empty: 'No polls yet',
      addPoll: 'Add poll',
      vote: 'Vote',
      shortlist: 'Shortlist',
      shortlisted: 'Shortlisted ✓',
      decide: 'Pick winner',
      close: 'Close poll',
      winner: 'Winner ✓',
      winnerAria: 'Winner',
      typeLabel: 'Type',
      typeAria: 'Poll type',
      type: {
        destination: 'Destination',
        date: 'Date',
        custom: 'Custom'
      },
      votes: '{n} vote | {n} votes',
      noVotes: 'No votes yet',
      addOption: 'Add option',
      optionPlaceholder: 'Option {n}',
      removeOption: 'Remove option {n}',
      question: 'Question',
      questionPlaceholder: 'e.g. Where should we go?',
      multiVote: 'Allow multiple votes',
      create: 'Create poll',
      createError: 'Could not create poll. Try again.',
      status: {
        open: 'Open',
        closed: 'Closed',
        decided: 'Decided'
      }
    }
  },
  plan: {
    itinerary: {
      title: 'Itinerary',
      empty: 'No days planned yet',
      addDay: 'Add day',
      noSlots: 'Nothing planned for this day',
      addSlot: 'Add slot',
      arrival: 'Arrival',
      departure: 'Departure',
      notes: 'Notes',
      notesPlaceholder: 'Optional notes',
      place: 'Place',
      placePlaceholder: 'e.g. Coron Town Proper',
      date: 'Date',
      label: 'Label (optional)',
      labelPlaceholder: 'e.g. Travel day, Beach day',
      deleteDay: 'Delete {date}',
      deleteSlot: 'Delete slot {title}'
    },
    tasks: {
      title: 'Tasks',
      empty: 'No tasks yet',
      add: 'Add task',
      addPlaceholder: 'e.g. Book ferry tickets',
      assignTo: 'Assign to',
      dueDate: 'Due date',
      done: 'Done',
      deleteTask: 'Delete {title}'
    },
    places: {
      title: 'Places',
      empty: 'No places yet',
      add: 'Add place',
      search: 'Search (OpenStreetMap)',
      name: 'Place name',
      hoursUnverified: 'Hours unverified',
      opens: 'Opens',
      closes: 'Closes',
      lastOrder: 'Last order'
    },
    ambagan: {
      title: 'Trip Fund',
      noFund: 'No trip fund set up',
      setup: 'Set up fund',
      setupError: 'Could not set up fund. Try again.',
      target: 'Target',
      perPerson: 'Per person',
      deadline: 'Deadline',
      totalCollected: 'Collected',
      remaining: 'Remaining',
      addContrib: 'Log payment',
      contribError: 'Could not log payment. Try again.',
      confirmed: 'Confirmed ✓',
      pending: 'Pending',
      confirm: 'Confirm receipt',
      labelPlaceholder: 'e.g. Palawan Fund',
      whoPaid: 'Who paid?'
    }
  },
  collect: {
    title: 'Collect',
    status: 'Collection status',
    noFund: 'Set up a trip fund in Plan first.',
    paid: 'Paid',
    partial: 'Partial',
    notPaid: 'Not yet',
    reminder: 'Send reminder',
    amount: 'Amount (₱)',
    whoPaid: 'Who paid?',
    contribError: 'Could not log payment. Try again.'
  },
  home: {
    noTrips: 'No trips yet',
    noTripsHint: 'Tap + to plan your first barkada trip.',
    createTrip: 'Create a trip',
    sectionTrips: 'Trips',
    sectionBarkadas: 'Barkadas',
    membersN: '{n} going',
    barkadaMembersN: '{n} members',
    onThisDay: {
      aria: 'Past trips on this day',
      oneYear: '1 year ago today',
      nYears: '{n} years ago today'
    }
  },
  ai: {
    hint: {
      dismiss: 'Dismiss hint'
    },
    smartCat: {
      suggested: 'Suggested: {label}. Tap a different chip to change.'
    },
    describeReceipt: {
      cta: 'Describe with AI',
      running: 'Describing…',
      error: 'Could not describe the receipt. Try again.'
    },
    rateLimited: 'AI quota reached for this hour. Try again later.'
  },
  trip: {
    create: {
      title: 'New Trip',
      name: 'Trip name',
      namePlaceholder: 'e.g. Boracay Summer 2026',
      nameRequired: 'Give your trip a name.',
      destination: 'Destination',
      destinationPlaceholder: 'e.g. Boracay, Aklan',
      currency: 'Currency',
      cta: 'Create trip',
      creating: 'Creating…',
      cancel: 'Cancel',
      error: 'Could not create trip. Try again.'
    },
    stage: {
      decide: 'Decide',
      plan: 'Plan',
      collect: 'Collect',
      go: 'Go',
      settle: 'Settle',
      recap: 'Recap'
    },
    menu: {
      members: 'Members',
      settings: 'Trip settings',
      inviteLink: 'Invite link',
      regenerateLink: 'Regenerate link',
      archive: 'Archive trip',
      delete: 'Delete trip',
      allTrips: 'All trips',
      backToHome: 'Back to Home'
    },
    header: {
      backTo: 'Back to {name}',
      notifications: 'Notifications',
      menu: 'Trip menu'
    },
    members: {
      title: 'Members',
      remove: 'Remove',
      removeConfirm: 'Remove {name} from this trip?',
      removeBlocked: 'Cannot remove — open balance.',
      removeError: 'Could not remove. They may have an open balance.',
      role: {
        owner: 'Owner',
        'co-organizer': 'Co-organizer',
        member: 'Member',
        guest: 'Guest'
      },
      promote: 'Make co-organizer',
      demote: 'Make member',
      joinRequests: 'Join requests',
      approve: 'Approve',
      reject: 'Decline',
      noRequests: 'No pending join requests.'
    },
    settings: {
      title: 'Trip settings',
      name: 'Trip name',
      destination: 'Destination',
      currency: 'Currency',
      save: 'Save changes',
      saving: 'Saving…'
    },
    archive: {
      confirmTitle: 'Archive trip?',
      confirmBody: 'The trip will be read-only. You can restore it later.',
      cta: 'Archive'
    },
    inviteLink: {
      copied: 'Link copied!',
      copy: 'Copy invite link',
      regenerateConfirm: 'The old link will stop working. Continue?',
      regenerating: 'Regenerating…',
      regenerated: 'New invite link created',
      regenerateError: 'Could not regenerate link. Try again.',
      qrAria: "QR code for this trip's invite link",
      qrHint: 'Scan to join this trip.'
    },
    mute: {
      title: 'Mute this trip',
      hint: "You won't get push reminders from this trip.",
      error: 'Could not update. Try again.'
    },
    templates: {
      pickerAria: 'Pick a trip template',
      blank: 'Start blank',
      blankSub: 'Build your own itinerary',
      daysN: '{n}D',
      startsOn: 'Start date',
      startsOnRequired: 'Pick a start date for the itinerary.',
      startsOnPast: 'Pick a date today or later.',
      notFound: 'That template is gone. Pick another.',
      startError: 'Could not start trip. Try again.'
    }
  },
  join: {
    loading: 'Loading invite…',
    notFound: 'Invite link not found or already used.',
    expired: 'This invite link has expired.',
    members: '{n} member | {n} members',
    alreadyMember: "You're already in this trip.",
    goToTrip: 'Go to trip',
    joinAsGuest: 'Join as guest',
    join: 'Join trip',
    joining: 'Joining…',
    yourName: 'What do your barkada call you?',
    yourNamePlaceholder: 'e.g. Bea, Migs, Kat',
    nameRequired: 'Please enter your name.',
    errorJoin: 'Could not join trip. Try again.'
  },
  pera: {
    balance: {
      youOwe: 'You owe',
      owedToYou: 'Owed to you',
      settled: 'Settled ✓'
    },
    noExpenses: 'No expenses yet',
    noExpensesHint: 'Tap + to log the first gastos.',
    addExpense: {
      title: 'Add Expense',
      amount: 'Amount',
      description: 'What for?',
      descriptionPlaceholder: 'e.g. Jollibee, tricycle, Kuya Boy',
      category: 'Category',
      paidBy: 'Who paid?',
      cta: 'Save',
      saving: 'Saving…',
      addPhoto: 'Add receipt',
      changePhoto: 'Change receipt',
      receiptAlt: 'Receipt preview',
      photoError: 'Receipt upload failed. Expense saved without photo.',
      saveError: 'Could not save. Try again.',
      changeCurrency: 'Change currency',
      currency: 'Currency',
      exchangeRate: 'Rate to ₱',
      ocr: {
        reading: 'Reading receipt…',
        prefilled: 'Filled from receipt — edit anything',
        lowConfidence: 'Hard to read — add details manually'
      },
      fetchRate: "Today's rate",
      fetchingRate: 'Fetching…',
      rateAsOf: 'As of {date} UTC',
      rateError: 'Could not fetch rate. Type one in.'
    },
    editExpense: {
      title: 'Edit Expense',
      cta: 'Save changes',
      saving: 'Saving…',
      delete: 'Delete expense',
      saveError: 'Could not save changes. Try again.'
    },
    historyEmpty: 'No edits yet',
    deleted: 'Expense removed',
    restored: 'Expense restored',
    undo: 'Undo',
    restore: 'Restore',
    bakit: 'Bakit?',
    bakitHint: 'tap to see the math',
    bakitTitle: 'How this was split',
    history: 'Edit history'
  },
  category: {
    food: 'Food',
    transport: 'Transport',
    stay: 'Stay',
    activities: 'Activities',
    other: 'Other'
  },
  expense: {
    you: 'You'
  },
  split: {
    title: 'How to split?',
    pantay: 'Pantay',
    custom: 'Custom',
    shares: 'By shares',
    byShares: 'By shares',
    perItem: 'Per item',
    pasalo: 'Pasalo',
    exclusion: 'Skip someone',
    libre: 'Libre',
    roomCount: 'Per room',
    moreWays: 'More ways to split',
    moreModes: 'More ways',
    fewerModes: 'Fewer ways',
    splitAmong: 'Split equally among {n}',
    each: 'each',
    balanced: 'Balanced ✓',
    unassigned: 'unassigned',
    over: 'over total',
    whoTreats: "Who's treating?",
    libreInfo: 'is treating everyone. No one owes them.',
    sharesHint: 'Set a weight per person. The total is split proportionally.',
    perItemHint: 'Add each line item, then tap the people who got it.',
    itemDescPlaceholder: 'e.g. Sinigang na baboy',
    itemDescAria: 'Item {n} description',
    itemAmountAria: 'Item {n} amount',
    itemMembersAria: 'People who got this item',
    addItem: 'Add item',
    removeItem: 'Remove item',
    noItems: 'No items yet',
    exclusionHint:
      'Skip people from this bill. Their share can be spread or covered by a partner.',
    overflowLabel: 'Who covers skipped shares',
    overflowSpread: 'Spread to others',
    overflowPartner: 'Partner covers',
    partnerFor: 'Partner for {name}',
    partnerPick: 'Pick partner…',
    pasaloHint: 'Pledges only. Anyone not pledging owes nothing.',
    pledgeAria: '{name} pledge',
    pledgeBarAria: 'Pledges progress',
    pledgedOf: '{pledged} of {total} pledged',
    whoWasHere: 'Who was here?',
    whoWasHereHint: 'Only ticked people share this expense.',
    groupUnits: 'Link as one unit',
    groupUnitsHint:
      'Couples, families, barkada subsets — tap members to link them. The first one bears the shared cost.',
    unitN: 'Unit {n}',
    unitMembersAria: 'Members in this unit',
    addUnit: 'Add unit',
    removeUnit: 'Remove unit',
    kidsLabel: 'Kids pay nothing',
    kidsHint: 'Their share is spread evenly across the remaining adults.',
    addOns: 'Service charge, tax, tip',
    serviceCharge: 'Service %',
    tax: 'Tax %',
    tip: 'Tip (₱)',
    addOnsHint: "Added proportionally to each person's subtotal.",
    roomCountHint: "Split by room count, then pick who's in each room.",
    roomCountLabel: 'Rooms',
    roomN: 'Room {n}',
    perRoom: 'per room',
    roomMembersAria: 'Room {n} members',
    roomCountCaveat: 'Full room picker arrives when Rooms ships (Phase 5d).'
  },
  settle: {
    title: 'Bayaran',
    noSettlements: 'Everyone is settled ✓',
    status: {
      pending: 'Pending',
      paid: 'Paid',
      verified: 'Verified ✓',
      cancelled: 'Cancelled'
    },
    markPaid: 'Mark as paid',
    verify: 'Verify',
    markPaidTitle: 'Mark as paid',
    markPaidCta: 'Nagbayad na ako',
    verifyTitle: 'Verify payment',
    verifyCta: 'Confirmed, verified',
    queryBtn: 'Query',
    markPaidError: 'Could not mark as paid. Try again.',
    verifyError: 'Could not verify payment. Try again.',
    partial: {
      title: 'Pay part of a transfer',
      payTo: 'Bayad kay {name}',
      youOwe: 'You owe',
      howMuchNow: 'Magkano ang ibabayad ngayon?',
      quickPick: 'Quick amounts',
      half: 'Half',
      full: 'Buo',
      customAmount: 'Or type an amount',
      nowLabel: 'Now',
      stillOpen: 'Still open',
      confirmCta: 'Nagbayad na ako {amount}',
      saveError: 'Could not save partial payment. Try again.'
    },
    lastCall: {
      title: 'Last call → Lock balances',
      body: 'After this, the trip becomes read-only. Late expenses go to the barkada balance.',
      cta: 'Lock balances',
      confirm: 'Lock balances? This cannot be undone.',
      locked: 'Trip is settled and locked.',
      lockError: 'Could not lock balances. Try again.'
    }
  },
  mapa: {
    title: 'Map',
    loading: 'Loading map…',
    error: 'Could not load the map.',
    permissionDenied: 'Location permission denied.',
    searchPlaceholder: 'Search a place…',
    searchError: 'Search failed. Try again.',
    searchNearby: 'Nearby',
    locateMe: 'My location',
    category: {
      food: 'Food',
      transit: 'Transit',
      attractions: 'Attractions',
      attraction: 'Attractions',
      stay: 'Stay'
    },
    overpassError: 'Could not fetch nearby places.',
    overpassEmpty: 'No results in this area.',
    overpassFound: '{n} nearby',
    addPlace: 'Add place',
    placeName: 'Place name',
    placeNamePlaceholder: 'e.g. Siargao Pier',
    placeAdded: 'Place added',
    addToTrip: 'Add to trip',
    addError: 'Could not add place. Try again.',
    attribution: '© OpenStreetMap · Protomaps',
    showEveryone: 'Show everyone',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    seeAllPlaces: 'See all places',
    seeAllBarkada: 'Barkada',
    legend: {
      open: 'Legend',
      title: 'Map legend',
      tripPin: 'Trip place',
      barkada: 'Your barkada',
      arrived: 'Arrived at stop',
      lowBattery: 'Low battery',
      noSignal: 'No signal'
    },
    explore: {
      title: 'Nearby places',
      empty: 'No places yet — tap a category chip to look around.',
      count: '{n} place | {n} places',
      barkadaStar: 'Barkada ★ {n}',
      openNow: 'Open now',
      closed: 'Closed now',
      hoursUnknown: 'Hours not added yet',
      addInfo: 'Add',
      addInfoFor: 'Add info for {name}',
      focusOn: 'Center on {name}'
    },
    barkada: {
      title: 'Barkada',
      empty: 'Nobody is sharing location in this trip yet.',
      rollCall: 'Kumpleto na ba?',
      complete: '{n} of {total} arrived',
      nudge: 'Nudge',
      nudged: 'Nudged {name}',
      nudgeAria: 'Nudge {name}',
      status: {
        arrived: 'Arrived',
        enroute: 'On the way',
        noSignal: 'No signal',
        notSharing: 'Not sharing',
        lowBattery: 'Low battery ({pct}%)'
      }
    },
    directions: {
      title: 'Directions',
      loading: 'Calculating legs…',
      empty: 'Plan at least two itinerary stops to get directions.',
      estimate: 'Estimate',
      estimateShort: 'EST',
      openIn: 'Open in',
      changeMode: 'Change mode',
      actions: 'Leg actions',
      openActionsFor: 'Actions for leg from {from} to {to}',
      logFare: 'Log fare as expense',
      fareLogged: 'Fare suggestion ready — add in Pera · {km} km',
      legSummary: '{distance} · {duration}',
      mode: {
        driving: 'Drive',
        walking: 'Walk',
        transit: 'Transit',
        cycling: 'Bike'
      }
    },
    betterOrder: {
      cta: 'Better order',
      title: 'Try a better order',
      saved: 'Saves {min} min',
      alreadyOptimal: 'Your order is already as short as it gets.',
      yourOrder: 'Your order',
      suggested: 'Suggested',
      fixed: 'Fixed',
      fixedAria: 'Fixed-time stop — stays in place',
      apply: 'Use this order',
      applied: 'Saved as suggestion (apply manually in Plan for now).'
    },
    share: {
      cta: 'Share my location',
      title: 'Sharing is on',
      sharingUntil: 'Sharing until {time}',
      pausedUntil: 'Paused until {time}',
      changeTime: 'Change time',
      plusHours: '+{n} h',
      audience: 'Who sees it',
      audAll: 'All barkada',
      audBuddy: 'Buddy only',
      pause30: 'Pause 30 min',
      resume: 'Resume',
      stop: 'Stop sharing'
    },
    offline: {
      manage: 'Offline maps',
      title: 'Offline maps',
      totalCached: '{mb} cached',
      wifiOnly: 'Wi-Fi only',
      empty:
        'No offline areas yet. Open this trip while online and it will offer a download.',
      tripArea: 'Trip area',
      cached: '{mb} downloaded',
      notDownloaded: 'Not downloaded yet',
      downloadFor: 'Download {name}',
      cancelFor: 'Cancel download of {name}',
      deleteFor: 'Delete {name}',
      noPmtilesUrl: 'Offline map source not configured.'
    },
    addNote: {
      title: 'Add what you know',
      hours: 'Opening hours',
      hoursHint: 'Leave blank if you’re not sure — never guess.',
      hoursIncomplete: 'Enter both open and close for every day you fill in.',
      openAt: 'Opens — {day}',
      closeAt: 'Closes — {day}',
      day: {
        mon: 'Mon',
        tue: 'Tue',
        wed: 'Wed',
        thu: 'Thu',
        fri: 'Fri',
        sat: 'Sat',
        sun: 'Sun'
      },
      price: 'Typical spend (₱)',
      pricePlaceholder: 'e.g. 250',
      rating: 'Barkada rating',
      stars: '{n} stars',
      photo: 'Photo',
      note: 'Note for the barkada',
      notePlaceholder: 'e.g. Ask for the back-table view',
      save: 'Save what I know',
      saved: 'Saved — salamat!',
      saveError: 'Could not save. Try again.'
    },
    sos: {
      button: 'SOS',
      title: 'Emergency',
      body: 'Call for help or share your location with the group.',
      call911: 'Call 911',
      call117: 'Call 117 (PNP)',
      shareLocation: 'Share my location',
      locationShareText: 'SOS — I need help here:',
      copied: 'Link copied to clipboard'
    }
  },
  recap: {
    title: 'Recap',
    open: 'Open Recap',
    loadError: 'Could not load recap.',
    emptyExpenses: 'No expenses yet — nothing to recap.',
    byCategory: 'By category',
    spentAcross: 'across {n}',
    expensesLogged: '{n} expenses',
    stat: {
      totalSpent: 'total spent',
      perHead: 'per head',
      days: 'days',
      expensesCount: 'expenses',
      biggestExpense: 'Biggest expense',
      biggestSpender: 'Biggest spender',
      mostActiveDay: 'Busiest day'
    },
    export: {
      title: 'Export',
      json: 'JSON',
      csv: 'CSV',
      pdf: 'Download scrapbook PDF',
      pdfCover: 'Download 1-page cover',
      generating: 'Generating scrapbook…',
      success: 'Export downloaded',
      pdfError: 'Could not make the PDF. Try CSV/JSON instead.',
      ical: 'Download .ics calendar',
      googleCal: 'Add to Google Calendar',
      icalEmpty: 'Add arrival times to your itinerary to export a calendar.',
      icalError: 'Could not make the calendar file. Try again.',
      share: 'Share recap card',
      shareError: 'Could not make the share card. Try again.'
    }
  },
  today: {
    title: 'Today',
    open: 'Open Today',
    openHint:
      'Live trip-day screen: alerts, your current stop, check-in & check-out.',
    loadError: 'Could not load today.',
    yourPart: 'Your part',
    nextSlot: 'Next',
    unnamedPlace: '(unnamed stop)',
    checkIn: 'Check in',
    checkingIn: 'Checking in…',
    checkOut: 'Check out',
    checkingOut: 'Checking out…',
    checkinError: 'Could not check in. Try again.',
    checkoutError: 'Could not check out. Try again.',
    withN: 'With {n} other | With {n} others',
    nowLabel: 'Now',
    inMinutes: 'in {n} min',
    inHoursMinutes: 'in {h}h {m}m',
    laterToday: 'Later today',
    permissionDenied: 'Location permission denied — check-in works without it.',
    restDay: {
      title: 'Rest day',
      hint: 'Nothing planned for today. Enjoy!'
    },
    empty: {
      title: 'No plan yet',
      hint: 'Add days and stops in Plan to see them here.',
      cta: 'Go to Plan'
    },
    alert: {
      dismiss: 'Dismiss alert'
    },
    ride: {
      title: 'Your ride',
      aria: 'Your ride for today',
      leaves: 'leaves {time}'
    }
  },
  chat: {
    placeholder: 'Message…',
    send: 'Send',
    reply: 'Reply',
    react: 'React',
    delete: 'Delete',
    deleteConfirm: 'Delete this message?',
    deleted: '(message deleted)',
    edited: 'edited',
    loadOlder: 'Load older',
    loading: 'Loading…',
    today: 'Today',
    yesterday: 'Yesterday',
    attachImage: 'Attach image',
    imageAlt: 'Shared image',
    reactionsN: '{n} reactions',
    unreadAria: '{base}, {n} unread',
    empty: {
      title: 'No messages yet',
      hint: 'Say "G ka ba?" to kick things off.'
    },
    mentionPicker: 'Mention a member',
    mentionEveryoneHint: 'Notify everyone',
    mentionOrgsHint: 'Notify organizers',
    actions: {
      title: 'Message actions',
      reactAria: 'React to this message',
      reply: 'Reply in thread',
      pin: 'Pin',
      unpin: 'Unpin',
      pinned: 'Pinned',
      unpinned: 'Unpinned',
      task: 'Make it a task',
      taskSoon: 'Task from message — coming soon',
      copy: 'Copy',
      copied: 'Copied',
      copyFailed: 'Could not copy',
      delete: 'Delete'
    },
    plus: {
      open: 'More options',
      title: 'Share to chat',
      expense: 'Log expense',
      poll: 'Start a poll',
      pollHint: 'Opens Decide — start a new poll there',
      location: 'Share location',
      locationFailed: 'Location not available',
      otw: 'On my way',
      otwText: '🏃 On my way!',
      photo: 'Photo',
      voice: 'Voice note'
    },
    voice: {
      open: 'Record voice note',
      soon: 'Voice notes coming soon'
    }
  },
  location: {
    title: 'Live location',
    offTitle: 'Share my location',
    sharingTitle: 'Sharing my location',
    hint: 'Opt-in per trip. Auto-stops in 4 hours.',
    honestNote: 'Updates only while Gala is open on your phone.',
    autoStop: 'Auto-stops {time}',
    expired: 'expired',
    inMinutes: 'in {n} min',
    inHours: 'in {n} h'
  },
  abono: {
    openCta: 'Record abono / pahiram',
    title: 'Abono / pahiram',
    hint: 'Someone lent money outside an expense. It becomes a direct transfer in the settle list.',
    from: 'Who paid (from)',
    to: 'Who received (to)',
    amount: 'Amount',
    note: 'Note (optional)',
    notePlaceholder: 'e.g. Breakfast Mon, borrowed tanim',
    caveat:
      'This moves money between two people only. It does not change any expense.',
    cta: 'Record',
    saving: 'Saving…',
    saveError: 'Could not save. Try again.'
  },
  discount: {
    title: 'Vouchers & discounts',
    active: 'Active',
    voucher: 'Voucher amount (₱)',
    voucherPlaceholder: '0',
    voucherTarget: 'Who gets the voucher?',
    voucherSpread: 'Spread across all',
    seniorPWD: 'Senior / PWD (20% off their own share)',
    hint: 'Senior/PWD applies before voucher. Totals are recalculated on save.'
  },
  docs: {
    heading: 'Docs',
    openCta: 'Open docs vault',
    menuHint: 'Passports, bookings, waivers, QR codes',
    uploadCta: 'Upload',
    loading: 'Loading docs…',
    caveat: "Don't upload passwords, PINs, or card numbers.",
    openAria: 'Open {title}',
    deleteAria: 'Delete {title}',
    openError: 'Could not open file. Try again.',
    deleted: '{title} removed',
    undo: 'Undo',
    undoError: 'Could not undo. Try again.',
    empty: {
      title: 'No docs yet',
      hint: 'Upload passports, bookings, waivers, or QR codes to share with the barkada.'
    },
    kind: {
      passport: 'Passports & IDs',
      booking: 'Bookings',
      waiver: 'Waivers',
      insurance: 'Insurance',
      other: 'Other'
    },
    upload: {
      title: 'Upload to vault',
      kind: 'Type',
      docTitle: 'Title',
      titlePlaceholder: 'e.g. Bea passport, Villa booking',
      note: 'Note (optional)',
      notePlaceholder: 'e.g. Check-in Fri 3pm',
      file: 'Pick a file',
      pick: 'Pick file',
      replace: 'Pick different file',
      unknownType: 'file',
      cta: 'Upload',
      uploading: 'Uploading…',
      tooLarge: 'File is bigger than 10 MB. Try a smaller one.',
      emptyFile: 'File is empty.',
      notSignedIn: 'Please sign in to upload.',
      saveError: 'Could not upload. Try again.'
    }
  },
  rooms: {
    title: 'Rooms',
    add: 'Add room',
    loading: 'Loading rooms…',
    empty: 'No rooms yet. Add one to split lodging by room.',
    labelField: 'Label',
    labelPlaceholder: 'e.g. Villa A, Room 1',
    capacity: 'Capacity (optional)',
    capacityPlaceholder: 'How many people fit?',
    notes: 'Notes (optional)',
    notesPlaceholder: 'e.g. 2 beds + sofa',
    assign: 'Assign',
    pickAria: 'Members available to assign',
    occupancy: '{n}/{cap}',
    nMembers: '{n} member | {n} members',
    unassign: 'Remove {name}',
    remove: 'Delete {label}',
    removeConfirm: 'Delete {label}?',
    saveError: 'Could not save room. Try again.',
    unassignedN: '{n} member unassigned | {n} members unassigned'
  },
  rides: {
    title: 'Rides',
    add: 'Add ride',
    loading: 'Loading rides…',
    empty: 'No rides yet. Add vans, cars, or motorbikes to group passengers.',
    labelField: 'Label',
    labelPlaceholder: "e.g. Van 1, Kuya Boy's car",
    driverField: 'Driver (optional)',
    driverNone: 'No driver assigned',
    driver: 'Driver: {name}',
    capacity: 'Seats (optional)',
    capacityPlaceholder: 'How many seats?',
    departure: 'Leaves at',
    leaves: 'leaves {time}',
    notes: 'Notes (optional)',
    notesPlaceholder: 'e.g. Meet at lobby',
    assign: 'Assign',
    pickAria: 'Members available to assign',
    passengers: '{n}/{cap} seats',
    nPassengers: '{n} passenger | {n} passengers',
    unassign: 'Remove {name}',
    remove: 'Delete {label}',
    removeConfirm: 'Delete {label}?',
    saveError: 'Could not save ride. Try again.',
    unassignedN: '{n} member no ride | {n} members no ride'
  },
  barkada: {
    title: 'Barkada',
    create: 'New barkada',
    name: 'Name',
    namePlaceholder: 'e.g. Tropa ng UP',
    addMembers: 'Add members from past trips',
    members: '{n} member | {n} members',
    membersTitle: 'Members',
    pastTrips: 'Past trips',
    noPastTrips: 'No trips yet. Start one to see it here.',
    rollup: {
      aria: 'Barkada stats this year',
      title: '{name} · {year}',
      trips: '{n} trip | {n} trips',
      daysAway: 'days away',
      totalSpent: 'total spent',
      biggest: 'Biggest trip: {name} · {amount}'
    },
    awards: {
      title: 'Awards',
      planner: 'Biggest planner',
      slotsN: '{n} slot | {n} slots',
      umaabsent: 'Pambansang umaabsent',
      checkinRate: '{pct}% check-in rate',
      alalay: 'Alalay of the year',
      abonosN: '{n} abono | {n} abonos'
    },
    noDestination: 'No destination',
    leave: 'Leave',
    leaveConfirm: 'Leave this barkada? You can be re-added later.',
    leaveError: 'Could not leave. Try again.',
    kickAria: 'Remove {name}',
    kickConfirm: 'Remove {name} from the barkada?',
    kickError: 'Could not remove. Try again.',
    kickedN: '{name} removed',
    undoError: 'Could not undo. Try adding them again.',
    createError: 'Could not create barkada. Try again.',
    notFound: 'Barkada not found.',
    empty: {
      title: 'No barkadas yet',
      hint: 'A barkada is a saved group — handy for recurring trips.'
    }
  },
  ako: {
    nameLabel: 'Your name',
    email: 'Email',
    editName: 'Edit name',
    saveName: 'Save',
    cancelEdit: 'Cancel',
    paymentHandles: {
      title: 'Paano magbayad sa akin',
      subtitle: 'Share your payment details so the group knows how to pay you.',
      empty: 'No payment methods yet.',
      add: '+ Add payment method',
      methods: {
        gcash: 'GCash',
        maya: 'Maya',
        bank: 'Bank',
        cash: 'Cash'
      },
      number: 'Number / Account',
      makeDefault: 'Set as default',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Remove',
      default: 'Default'
    },
    language: {
      title: 'Language',
      en: 'English',
      fil: 'Taglish'
    },
    push: {
      title: 'Reminders',
      subtitle: 'Get a nudge for deadlines, overdue tasks, and chat mentions.',
      allowLabel: 'Allow reminders',
      on: 'On',
      off: 'Off',
      blocked:
        'Blocked in your browser — enable notifications in settings to turn these on.',
      unsupported: "This browser doesn't support push notifications.",
      permissionDenied:
        'Permission denied. Enable notifications in browser settings.',
      noKey: 'Server VAPID key is missing. Ask the organizer to set it up.',
      toggleError: 'Could not change reminders. Try again.'
    },
    ai: {
      title: 'AI assistance',
      subtitle: 'Opt-in. Suggestions never commit — you always confirm.',
      allowLabel: 'Allow AI suggestions',
      on: 'On',
      off: 'Off',
      callsLeft: '{n} of 5 AI calls left this hour',
      hint: 'Free tier. Rate-limited per device. No data leaves without your action.'
    },
    openWith: {
      title: 'Open with your barkada',
      subtitle: "Running tabs that haven't been settled yet.",
      youOwe: 'You owe {name}',
      owesYou: '{name} owes you'
    },
    export: {
      title: 'Your data',
      subtitle:
        'Download a copy of your profile, trips, expenses, and settlements.',
      cta: 'Export my data',
      building: 'Preparing…',
      error: 'Could not build export. Try again.'
    },
    legal: {
      title: 'About & legal',
      privacy: 'Privacy policy',
      terms: 'Terms of service',
      support: 'Contact support'
    },
    signOut: 'Sign out',
    delete: {
      cta: 'Delete account',
      title: 'Delete your account?',
      body: 'This is permanent. We cannot undo it after you confirm.',
      loseTrips: 'You lose access to all your trips.',
      loseExpenses:
        'Your logged expenses and receipts stay in the group but no longer count as yours.',
      staysAsFormer:
        'Your name is replaced by "Former member" in other people\'s trips.',
      acknowledge: 'I understand this is permanent.',
      confirmCta: 'Delete my account',
      deleting: 'Deleting…',
      balanceOpen: 'You still have open balances.',
      balanceOpenHint:
        '{n} settlement(s) are not verified yet. Settle up first.',
      goHome: 'Go to my trips',
      genericError: 'Could not delete the account. Try again.'
    }
  },
  auth: {
    splash: {
      tagline: 'Plan the trip. Split the gastos. Stay friends.',
      subtitle: 'For your barkada: from "G ka ba?" to "bayad na lahat."',
      badgeNoAds: 'No ads',
      badgeFree: 'Free',
      badgePesoFirst: 'Peso first'
    },
    continueGoogle: 'Continue with Google',
    continueFacebook: 'Continue with Facebook',
    orEmail: 'or use email',
    guestUpgrade: {
      title: 'Save your trips',
      body: "You have expenses and payments recorded. Create an account so you don't lose them.",
      cta: 'Create account',
      skip: 'Stay as guest'
    },
    pwaInstall: {
      title: 'Add Gala to your home screen',
      body: 'Get the full app experience — works offline too.',
      cta: 'Add to home screen',
      skip: 'Not now'
    },
    signIn: {
      tab: 'Sign in',
      tabsLabel: 'Sign in or create account',
      tabLogin: 'Log in',
      tabCreate: 'Create account',
      title: 'Sign in to Gala',
      subtitle: 'Enter your email and password.',
      email: 'Email',
      emailPlaceholder: "migs{'@'}email.com",
      password: 'Password',
      passwordPlaceholder: '••••••••',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      forgot: 'Forgot password?',
      forgotNeedEmail: 'Type your email above first.',
      forgotSent: 'We sent a reset link. Check your inbox.',
      forgotError: 'Could not send the reset link. Try again.',
      orContinueWith: 'or continue with',
      agreement: 'By continuing you agree to the {terms} and {privacy}.',
      cta: 'Sign in',
      sending: 'Signing in…',
      error: 'Wrong email or password. Try again.'
    },
    signUp: {
      tab: 'Sign up',
      title: 'Create account',
      subtitle: 'Join your barkada on Gala.',
      confirm: 'Confirm password',
      confirmPlaceholder: 'Repeat password',
      cta: 'Create account',
      creating: 'Creating…',
      passwordTooShort: 'Password must be at least 6 characters.',
      passwordMismatch: 'Passwords do not match.',
      sentTitle: 'Check your email',
      sent: 'We sent a confirmation link. Click it to activate your account, then sign in.',
      error: 'Could not create account. Try again.'
    },
    verify: {
      title: 'Check your email',
      subtitle: 'We sent a sign-in link to',
      info: 'Click the link in the email to sign in. You can close this tab if you need to open another browser.',
      resend: 'Resend link',
      resendIn: 'Resend in {sec}s',
      wrongEmail: 'Wrong email? Go back',
      waiting: 'Waiting for sign-in…'
    },
    setup: {
      title: 'What do your barkada call you?',
      subtitle: "This is how you'll appear in trips and splits.",
      name: 'Your name',
      namePlaceholder: 'e.g. Bea, Migs, Kat',
      cta: 'Continue',
      saving: 'Saving…',
      nameRequired: 'Please enter your name.'
    }
  },
  // Empty-state copy per design/EMPTY_STATES.md (phase 2.6). Same strings
  // in both locales — Taglish titles + lightly Taglish bodies are Gala's
  // brand voice and match the mocks verbatim.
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
