# Apple App Store — App Store Connect metadata

## Identity

| Field | Value |
| --- | --- |
| App name (30 chars max) | `Mechanic-Flow` |
| Subtitle (30 chars max) | `Mobile mechanics, live tracking` |
| Bundle ID | `com.mechanicflow.app` |
| SKU | `MECHANICFLOW001` |
| Primary category | Navigation (secondary: Business) |
| Content rights | Does not use third-party content |

## Promotional text (170 chars max)

```
Post your job free, compare bids from local mechanics and tow operators, then track them live. No card needed until you accept a bid.
```

## Keywords (100 chars max, comma separated)

```
mechanic,towing,roadside assistance,mobile mechanic,car repair,roadside,tow truck,auto repair
```

## Description

```
Mechanic-Flow brings the shop to you. Describe what your vehicle needs, compare bids from independent tow operators, mobile mechanics, tire techs, locksmiths and auto electricians, then follow your technician to your door in real time.

HELP IS ON THE WAY — BEFORE YOU SPEND ANYTHING
Posting a job is free and needs no account. Browsing services, live city maps and provider bids costs nothing, and no card is taken until you accept a bid.

CUSTOMER BIDDING, NOT GUESSWORK
Technicians answer your job with a price, an arrival time and their rating. You compare the offers side by side and accept only the one you want, with the full price shown up front.

LIVE GPS TRACKING AND CHAT
Once you accept a bid, watch your technician approach on the map with an arrival estimate that updates as they move, and message them about gate codes, parking or a change of address. Chat timestamps come from our server clock, so the thread reads correctly even if your phone's time zone is wrong.

CASH JOBS AND THE MANDATORY 10% FEE
Pay by credit or debit card in the app, or pay the technician in cash on completion. Cash jobs carry a mandatory 10% cash handling fee charged to your card before the technician is dispatched; the remaining balance is paid in cash. The fee is shown in your quote before you confirm.

LIVE CITY MAPS
See provider availability across Austin, Dallas, Houston, San Antonio and Phoenix on street and highway maps, with dots colour coded by profession and moving along real roads.

FOR TECHNICIANS
Browse open work, bid at no cost, and get paid for the jobs you win. Hundreds of openings are listed across every covered city.

LANGUAGES
English, Spanish, French and Arabic, switchable from any page and remembered on your device.

© 2026 Mechanic-Flow. All Rights Reserved.
Mechanic-Flow is a proprietary automotive service marketplace.
```

## URLs

| Field | Value |
| --- | --- |
| Support URL | `https://l1u4xebgwr.dev.onappjet.com/` |
| Marketing URL | `https://l1u4xebgwr.dev.onappjet.com/` |
| Privacy policy URL | `https://l1u4xebgwr.dev.onappjet.com/privacy.html` |

## App Privacy answers (App Store Connect)

Data linked to the user, used for app functionality — no tracking, no advertising:

| Data type | Linked | Tracking | Purpose |
| --- | --- | --- | --- |
| Name | Yes | No | Booking and dispatch |
| Phone number | Yes | No | Technician contact about the job |
| Email address | Yes | No | Receipts and support |
| Physical address | Yes | No | Where the service happens |
| Precise location | Yes | No | Live dispatch tracking while a job is active |
| Payment info | Yes | No | Card payments handled by the processor |
| User content (chat) | Yes | No | Customer–technician messaging |

Also declare: data is encrypted in transit, no data is sold, users can request
deletion by emailing support@mechanic-flow.example.

## Age rating questionnaire

- Cartoon or realistic violence, horror, sexual content, nudity, profanity,
  alcohol/tobacco/drugs, gambling, contests: none.
- Unrestricted web access: no (the wrapper only loads the Mechanic-Flow domain).
- User-generated content: private chat with the assigned technician only.
- Location sharing: precise location while a job is active.
- Expected rating: 4+.

## Export compliance

The app uses only standard HTTPS/TLS provided by the operating system, so it
qualifies for the exemption in category 5 part 2 of the U.S. Export
Administration Regulations. Answer **No** to "Does your app use encryption?" and
add the note: *Only standard OS-provided TLS for network communication.*

## App Review notes

> No sign-in is required to review. Open the app to browse services and live city
> maps. To see the bidding flow, post the sample job on the home page — bids
> appear without an account. Payments run against a sandbox processor, so no real
> card is charged; test card 4242 4242 4242 4242 with any future expiry works.
> Cash jobs require the mandatory 10% handling fee by card before dispatch, which
> is shown in the quote before confirmation.

## Screenshot requirements

| Slot | Size |
| --- | --- |
| iPhone 6.9" | 1320×2868 |
| iPhone 6.5" | 1242×2688 |
| iPhone 5.5" (optional) | 1242×2208 |
| iPad 13" (if tablet supported) | 2064×2752 |

Suggested frames: home hero with cash-fee card, live city map with colour-coded
provider dots, bidding board, and the tracking screen with chat.
