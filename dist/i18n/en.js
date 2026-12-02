/**
 * English dictionary — the canonical key set.
 *
 * Every other language pack is a flat map with the same keys. Missing keys fall
 * back to these strings, so a new language can be added incrementally without
 * ever leaving a blank label on the page.
 */
export default {
  // ------------------------------------------------------------- page meta
  'page.title.home': 'Mechanic-Flow — Mobile mechanics, live tracking and upfront pricing',
  'page.title.careers':
    'Careers at Mechanic-Flow — hundreds of openings for tow operators and mobile mechanics',
  'page.title.cities': 'Mechanic-Flow — live city maps',
  'page.title.app': 'Mechanic-Flow app — book, pay and track your mechanic',
  'page.desc.home':
    'Mechanic-Flow is a proprietary automotive service marketplace. Book a certified mobile mechanic, track the drive in real time and chat while they are on the way.',
  'page.desc.careers':
    'Join Mechanic-Flow. Hundreds of openings for tow operators and mobile mechanics across Austin, Dallas, Houston, San Antonio and Phoenix. Free to apply, no dispatch fees.',
  'page.desc.cities':
    'Live maps for every Mechanic-Flow city. Watch tow operators, mobile mechanics, tire techs and other professions move along city streets and highways.',
  'page.desc.app':
    'Book a mobile mechanic, pay securely by card, then follow the drive with live GPS tracking and chat.',

  // ------------------------------------------------------------------ nav
  'nav.main': 'Main',
  'nav.language': 'Language',
  'nav.liveMaps': 'Live maps',
  'nav.bidding': 'Bidding',
  'nav.services': 'Services',
  'nav.howItWorks': 'How it works',
  'nav.payments': 'Payments',
  'nav.careers': 'Careers',
  'nav.openApp': 'Open the app',
  'nav.website': 'Website',
  'nav.customerApp': 'Customer app',
  'nav.liveCityMaps': 'Live city maps',
  'nav.seeOpenings': 'See openings',
  'nav.cashPolicy': 'Cash payment policy',
  'nav.footer': 'Footer',

  // ----------------------------------------------------------------- hero
  'hero.eyebrow': 'Certified mobile mechanics',
  'hero.title': 'Your mechanic comes to you — and you watch every minute.',
  'hero.lede':
    'Book a vetted mechanic for your driveway, track their GPS position live and chat in the app while they drive. Prices are confirmed before a single tool comes out of the van.',
  'hero.book': 'Book a service',
  'hero.cashPolicy': 'Cash payment policy',
  'hero.cardAria': 'Example cash quote',
  'hero.cardTitle': 'Example: brake pads, paid in cash',
  'hero.pill': '10% fee applies',
  'hero.service': 'Brake Pad Replacement',
  'hero.feeLabel': 'Cash handling fee (mandatory 10%)',
  'hero.totalLabel': 'Charged to your card now',
  'hero.hint':
    'The 10% fee is charged to a credit or debit card before dispatch. The remaining $189.50 is paid in cash to the mechanic on completion.',

  // --------------------------------------------------------- reassurance
  're.eyebrow': 'Help is on the way',
  're.title': 'Post free. Pick a bid. Pay only when you accept.',
  're.sub': 'No account and no card to see bids — and technicians bid at no cost either.',
  're.dismiss': 'Dismiss',

  // ------------------------------------------------------------- banners
  'bn.1t': 'Bidding is live',
  'bn.1x': 'Post your job free and let tow operators, mobile mechanics and tyre techs bid for it.',
  'bn.2t': 'You choose the bid',
  'bn.2x': 'Compare price, ETA and rating side by side before you commit to anything.',
  'bn.3t': 'No sign-up to look',
  'bn.3x': 'Browse services, live bids and estimates without creating an account.',
  'bn.4t': 'Nothing charged yet',
  'bn.4x': 'No card is taken until you accept a bid — and technicians bid at no cost either.',
  'bn.5t': 'Help is on the way',
  'bn.5x': 'Accept a bid and a vetted technician heads straight to you, tracked live.',
  'bn.6t': 'Live GPS + chat',
  'bn.6x': 'Watch the drive on the map and message your technician with accurate times.',
  'bn.7t': 'Cash? 10% fee by card',
  'bn.7x': 'Cash jobs carry the mandatory 10% fee by card before dispatch — shown upfront.',
  'bn.8t': 'Every city covered',
  'bn.8x': 'Austin, Dallas, Houston, San Antonio and Phoenix, with live provider maps.',

  // ------------------------------------------------------------- bidding
  'bid.eyebrow': 'Customer bidding',
  'bid.title': 'Name the job. Let technicians bid for it.',
  'bid.lede':
    'Posting a job is free and needs no account. Technicians bid free too, and no card is charged until you accept one bid.',
  'bid.p1t': 'Free to post',
  'bid.p1x': 'No sign-up, no listing fee, no card needed to read the bids.',
  'bid.p2t': 'Price, ETA and rating together',
  'bid.p2x': 'Every bid shows what you pay, when they arrive and how they are rated.',
  'bid.p3t': 'Nothing charged until you accept',
  'bid.p3x': 'Cash jobs add the mandatory 10% card fee, shown before you confirm.',
  'bid.board': 'Live bid board',
  'bid.loading': 'Loading bids…',
  'bid.postFree': 'Post a job free',
  'bid.techOpenings': 'Technicians: {count} openings',
  'bid.status': '{bids} bids on “{service}” in {city} · free to post',
  'bid.unavailable': 'Bid feed unavailable',
  'bid.error': 'Bids are unavailable right now: {message}',
  'bid.lowest': 'Lowest bid',
  'bid.away': '{min} min away',
  'bid.rating': '★ {rating} · {jobs} jobs',

  // ---------------------------------------------------------------- maps
  'map.eyebrow': 'Live coverage',
  'map.title': 'Live maps in every city',
  'map.ledeHome':
    'Each dot is a working provider moving along real streets and highways, colour coded by profession — tow operators included.',
  'map.openFull': 'Open the full map view',
  'map.ledeCities':
    'Every dot is a working provider moving along real city streets and highways. Colours tell you the profession at a glance — tow operators, mobile mechanics, tire techs, locksmiths, auto electricians and fuel delivery.',
  'map.legendAria': 'Profession colours',
  'map.connecting': 'Connecting to the live feed…',
  'map.status': '{total} providers live across {cities} cities · updated just now',
  'map.interrupted': 'Live feed interrupted — reconnecting…',
  'map.restored': 'Live feed restored.',
  'map.aria': 'Live map of {city}, {state}',
  'map.local': '{time} local',
  'map.unit': '{label} · {way} · {speed} mph',
  'map.live': 'Live',
  'map.highways': '{highways} highways · {corridors} corridors',
  'map.live': 'Live',
  'map.status': '{total} providers live across {cities} cities · updated just now',
  'map.localTime': '{time} local',
  'map.reconnect': 'Live feed interrupted — reconnecting…',
  'map.restored': 'Live feed restored.',

  // ------------------------------------------------------ terms dialog chrome
  'terms.title': 'Terms & Agreements',
  'terms.close': 'Close terms and agreements',
  'terms.updated': 'Mechanic-Flow · Last updated {date}',
  'foot.privacy': 'Privacy',

  // ---------------------------------------------------- professions (legend)
  'prof.mechanic': 'Mobile mechanic',
  'prof.tow': 'Tow operator',
  'prof.tire': 'Tire tech',
  'prof.locksmith': 'Locksmith',
  'prof.electric': 'Auto electrician',
  'prof.fuel': 'Fuel delivery',
  'map.count': '{count} {label}',

  // ------------------------------------------------------------ services
  'svc.eyebrow': 'Marketplace',
  'svc.title': 'Services booked through Mechanic-Flow',
  'svc.lede': 'Every price below is the cash price. Card payments show the same subtotal with no fee.',
  'svc.loading': 'Loading services…',
  'svc.cashTotal': 'Cash total incl. mandatory 10% fee',
  'svc.minutes': '{n} min',
  'svc.cashFee': 'Cash fee {amount}',
  'svc.error': 'Could not load services: {message}',
  'svc.oil-change.name': 'Oil & Filter Change',
  'svc.oil-change.desc':
    'Full synthetic oil, new filter and a 20-point fluid check at your driveway.',
  'svc.brake-pads.name': 'Brake Pad Replacement',
  'svc.brake-pads.desc':
    'Front or rear pads, rotor inspection and a road test by a certified mechanic.',
  'svc.battery.name': 'Battery Replacement',
  'svc.battery.desc': 'New battery, terminal clean-up and a charging system test.',
  'svc.diagnostic.name': 'Diagnostic Scan',
  'svc.diagnostic.desc': 'OBD-II scan, fault tracing and a written report of what needs attention.',
  'svc.tire-rotation.name': 'Tire Rotation & Balance',
  'svc.tire-rotation.desc': 'Four-wheel rotation, pressure set and tread depth check.',
  'svc.full-service.name': 'Full Service Inspection',
  'svc.full-service.desc':
    'Oil, filters, brakes, suspension and a 60-point inspection before your trip.',

  // -------------------------------------------------------- how it works
  'how.eyebrow': 'How it works',
  'how.title': 'From booking to driveway in four steps',
  'how.s1t': 'Choose the job',
  'how.s1x': 'Pick a service and see the fixed price before you commit.',
  'how.s2t': 'Confirm payment',
  'how.s2x': 'Pay by card, or pay the mandatory 10% cash fee by card to lock in a cash job.',
  'how.s3t': 'Watch the drive',
  'how.s3x': 'Live GPS tracking with an ETA, plus a chat box that shows accurate server times.',
  'how.s4t': 'Get it fixed',
  'how.s4x': 'The mechanic completes the work and hands over a digital service record.',

  // ------------------------------------------------------------ payments
  'pay.eyebrow': 'Payments',
  'pay.title': 'Cash jobs carry a mandatory 10% fee',
  'pay.strong': 'Cash payment policy.',
  'pay.body':
    'Customers who pay in cash must pay a mandatory 10% handling fee with a credit or debit card before the technician can be en route. The fee is 10% of the service subtotal, it is calculated by Mechanic-Flow on the server, and it cannot be waived or paid in cash. The remaining balance is paid in cash to the mechanic.',
  'pay.bodyApp':
    'Customers who pay in cash must pay a mandatory 10% handling fee with a credit or debit card before the technician can be en route. The fee is 10% of the service subtotal, calculated by Mechanic-Flow on the server, and it cannot be waived or paid in cash. The remaining balance is paid in cash to the mechanic.',

  // -------------------------------------------------------------- footer
  'foot.customerApp': 'Customer app',
  'foot.bidding': 'Customer bidding',
  'foot.services': 'Services',
  'foot.cashPolicy': 'Cash payment policy',
  'foot.careers': 'Careers',
  'foot.terms': 'Terms & Agreements',
  'foot.pricesNote':
    'Prices in USD. Card payments are processed at booking. Cash handling fees are non-refundable once a mechanic is dispatched.',
  'foot.careersNote':
    'Mechanic-Flow never charges technicians to bid, and never charges customers to post a job.',
  'foot.chatNote':
    "Chat and GPS timestamps come from the Mechanic-Flow server clock and are shown in your device's timezone.",
  'foot.marketplace': 'Marketplace',
  'foot.policy': 'Payment policy',
  'foot.book': 'Book a service',
  'foot.track': 'Track your mechanic',
  'foot.liveMaps': 'Live city maps',
  'foot.cardSettles': 'Card payments settle the full total',
  'foot.cashRequires': 'Cash jobs require the 10% fee by card',
  'foot.noDispatch': 'No dispatch until the payment clears',

  // ----------------------------------------------------------- copyright
  'copy.line1': '© 2026 Mechanic-Flow. All Rights Reserved.',
  'copy.line2':
    'Mechanic-Flow and its original branding, website content, graphics, and proprietary software are protected by applicable intellectual property laws.',
  'copy.line3':
    'Unauthorized copying, reproduction, distribution, or commercial use of protected materials is prohibited.',
  'copy.line4': 'Mechanic-Flow is a proprietary automotive service marketplace.',

  // ------------------------------------------------------------- careers
  'car.eyebrow': 'Careers · hiring across five cities',
  'car.h1': 'Work when you want. Get paid the same day.',
  'car.lede':
    'Mechanic-Flow is hiring tow operators and mobile mechanics at scale — not a token listing. Every opening below is live, broken down by city, and free to apply for. No dispatch fees, no franchise costs, no sign-up charges.',
  'car.browse': 'Browse the openings',
  'car.how': 'How hiring works',
  'car.summaryAria': 'Open roles summary',
  'car.openNow': 'Open right now',
  'car.loadingCounts': 'Loading live opening counts…',
  'car.updated': 'Updated',
  'car.weekly': 'weekly',
  'car.applyFree': 'Applying costs nothing.',
  'car.summaryNote': '{roles} trades hiring across {cities} cities — free to apply.',
  'car.rolesEyebrow': 'Two trades, hundreds of seats',
  'car.rolesTitle': 'Open roles',
  'car.rolesLede':
    'Each role is hiring across every covered city. Counts update with the live openings feed.',
  'car.loadingRoles': 'Loading openings…',
  'car.hiringEyebrow': 'Hiring process',
  'car.hiringTitle': 'From application to first job in four steps',
  'car.s1t': 'Apply free',
  'car.s1x': 'Send your details for a city and role. No application fee, no sign-up charge.',
  'car.s2t': 'Verify credentials',
  'car.s2x':
    'We check your licence, insurance and trade experience — usually within two business days.',
  'car.s3t': 'Set your terms',
  'car.s3x': 'Choose your hours, coverage radius and the minimum payout you will accept.',
  'car.s4t': 'Start bidding',
  'car.s4x': 'Live jobs appear in the app with the payout shown before you accept anything.',
  'car.openRoles': 'open roles',
  'car.openings': '{count} openings',
  'car.whatYouNeed': 'What you need',
  'car.whatYouGet': 'What you get',
  'car.byCity': 'Openings by city — {count}',
  'car.apply': 'Apply for this role',
  'car.applyCount': 'Apply — {count} openings',
  'car.error': 'Could not load openings: {message}',
  'car.unavailable': 'Openings feed unavailable right now — please try again shortly.',
  'car.per': 'per {unit}',
  'unit.hour': 'hour',

  'role.tow-operator.title': 'Tow Operator',
  'role.tow-operator.employment': 'Full-time · Part-time · Owner-operator',
  'role.tow-operator.blurb':
    'Recover vehicles, run flatbed tows and help stranded drivers get moving again. Dispatch, routing and payment are handled in the Mechanic-Flow app.',
  'role.tow-operator.req0': 'Valid driver licence and a clean towing record',
  'role.tow-operator.req1':
    'Flatbed or wheel-lift experience (training provided for the right candidate)',
  'role.tow-operator.req2': 'Ability to secure a load and complete a damage-free hook-up',
  'role.tow-operator.req3': 'Smartphone for live dispatch and GPS tracking',
  'role.tow-operator.ben0': 'Weekly payouts with no dispatch fees',
  'role.tow-operator.ben1': 'Choose your own hours and coverage area',
  'role.tow-operator.ben2': 'Live job offers with the payout shown before you accept',
  'role.tow-operator.ben3': 'Insurance and equipment discounts through Mechanic-Flow partners',

  'role.mobile-mechanic.title': 'Mobile Mechanic',
  'role.mobile-mechanic.employment': 'Full-time · Part-time · 1099 contractor',
  'role.mobile-mechanic.blurb':
    'Fix cars in driveways and car parks instead of a shop bay. You keep your own schedule, quote your own jobs and let customers bid on your time.',
  'role.mobile-mechanic.req0': '2+ years of professional automotive repair experience',
  'role.mobile-mechanic.req1': 'Your own hand tools and a reliable service vehicle',
  'role.mobile-mechanic.req2': 'ASE certification preferred, not required',
  'role.mobile-mechanic.req3': 'Commitment to written estimates and photo documentation',
  'role.mobile-mechanic.ben0': 'No shop rent and no franchise fees',
  'role.mobile-mechanic.ben1': 'Customers come to you through live bids',
  'role.mobile-mechanic.ben2': 'Same-day payout on card jobs',
  'role.mobile-mechanic.ben3': 'Free access to service manuals and diagnostic guides',

  // --------------------------------------------------------------- terms
  'terms.title': 'Terms & Agreements',
  'terms.close': 'Close terms and agreements',
  'terms.meta': 'Mechanic-Flow · Last updated {date}',
  'terms.note':
    'This agreement is provided in English. The English text is the binding version.',
  'terms.foot':
    'By posting a job, accepting a bid or booking a service you agree to these terms. Posting a job and receiving bids is always free.',
  'terms.h1': '1. Who we are',
  'terms.h2': '2. Using the marketplace',
  'terms.h3': '3. Customer bidding',
  'terms.h4': '4. Payments and the mandatory cash fee',
  'terms.h5': '5. Dispatch, tracking and chat',
  'terms.h6': '6. Cancellations and refunds',
  'terms.h7': '7. Technician standards',
  'terms.h8': '8. Prohibited conduct',
  'terms.h9': '9. Intellectual property',
  'terms.h10': '10. Limitation of liability',
  'terms.h11': '11. Changes to these terms',
  'terms.h12': '12. Contact',

  // ------------------------------------------------------------ app page
  'app.paymentRequired': 'Payment required',
  'app.dispatched': 'Mechanic dispatched',
  'app.bookTitle': '1 · Book a service',
  'app.quotePill': 'Upfront price',
  'app.service': 'Service',
  'app.vehicle': 'Vehicle',
  'app.vehiclePh': '2018 Toyota Corolla',
  'app.name': 'Your name',
  'app.namePh': 'Jordan Blake',
  'app.address': 'Service address',
  'app.addressPh': '1100 Barton Springs Rd, Austin, TX',
  'app.methodAria': 'Payment method',
  'app.card': 'Card',
  'app.cardNote': 'Full total charged now',
  'app.cash': 'Cash',
  'app.cashNote': 'Mandatory 10% fee by card',
  'app.calculating': 'Calculating…',
  'app.continue': 'Continue to payment',
  'app.bookHint':
    'No mechanic is dispatched until the card payment is captured. Cash customers must pay the mandatory 10% fee by credit or debit card first.',
  'app.payTitle': '2 · Pay by card',
  'app.cardName': 'Name on card',
  'app.cardNamePh': 'JORDAN BLAKE',
  'app.cardNumber': 'Card number',
  'app.expiry': 'Expiry',
  'app.cvc': 'CVC',
  'app.payButton': 'Pay by card',
  'app.payHint':
    'Sandbox processor — use test card 4242 4242 4242 4242 with any future expiry and any CVC. No real charge is made. Card numbers are never stored; only the brand and last four digits are kept.',
  'app.trackTitle': '3 · Live tracking & chat',
  'app.waitingPayment': 'Waiting for payment',
  'app.clockSyncing': 'Syncing server clock…',
  'app.locked':
    'A mechanic cannot be en route until the card payment is captured. Cash customers must pay the mandatory 10% fee by credit or debit card first.',
  'app.mapAria': 'Live mechanic location map',
  'app.gpsWaiting': 'GPS waiting…',
  'app.eta': 'ETA',
  'app.progress': 'Progress',
  'app.mechanic': 'Mechanic',
  'app.chatRoleAria': 'Send message as',
  'app.customer': 'Customer',
  'app.mechanicRole': 'Mechanic',
  'app.chatPh': 'Message your mechanic…',
  'app.send': 'Send',
  'app.emptyChat': 'No messages yet — say hello to your mechanic.',
  'app.quoteSubtotal': 'Service subtotal',
  'app.quoteFee': 'Mandatory cash handling fee (10%)',
  'app.quoteFeeNone': 'Not applicable — paying by card',
  'app.quoteTotal': 'Service total',
  'app.quoteDue': 'Due now by credit or debit card',
  'app.quoteCashHint':
    'Cash jobs need the 10% fee ({fee}) paid by card before dispatch. The remaining {rest} is paid in cash to the mechanic.',
  'app.validation': 'Add the service, your vehicle and your name to continue.',
  'app.priceError': 'Could not price this job: {message}',
  'app.servicesError': 'Could not load services: {message}',
  'app.dueNow': '{amount} due now',
  'app.cashNotice':
    'Cash job {id}: the mandatory 10% cash handling fee of {fee} must be paid by credit or debit card before the technician can be en route. The remaining {rest} is paid in cash to the mechanic.',
  'app.cardNotice':
    'Card job {id}: {amount} is charged now and your mechanic is dispatched as soon as the payment clears.',
  'app.payAmount': 'Pay {amount} by card',
  'app.paidDispatching': 'Paid — dispatching',
  'app.receiptPaid': 'Paid {amount} with {brand} ending {last4}.',
  'app.receiptId': 'Receipt {id} · processor {processor} (sandbox, no real charge).',
  'app.receiptAt': 'Paid at {time}.',
  'app.cashBalance': 'Cash balance payable to the mechanic: {amount}.',
  'app.enRoute': '{mechanic} is en route to {destination}',
  'app.clockSynced': 'Server clock synced · device offset {offset} · {time}',
  'app.clockUnsynced': 'Using this device clock — not synced with the server yet',
  'app.reconnecting': 'Live stream reconnecting…',
  'app.gpsUpdated': 'GPS updated {ago}',
  'app.stampTitle': '{time} — server timestamp, shown in your timezone',
  'app.arrived': 'Arrived',
  'app.minutes': '{n} min',

  // ------------------------------------------------------------- relative
  'ago.now': 'just now',
  'ago.seconds': '{n}s ago',
  'ago.minutes': '{n} min ago',
  'ago.hours': '{n} hr ago',
  'ago.days': '{n} d ago',
};
