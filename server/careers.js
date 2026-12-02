/**
 * Careers data for Mechanic-Flow.
 *
 * Both roles are open at scale: hundreds of openings each, broken down per
 * covered city, so the careers page never shows a token two-job listing.
 */
import { CITIES } from './cities.js';

export const CAREER_ROLES = [
  {
    id: 'tow-operator',
    title: 'Tow Operator',
    professionId: 'tow',
    employment: 'Full-time · Part-time · Owner-operator',
    payRange: { minCents: 2800, maxCents: 4600, unit: 'hour' },
    blurb:
      'Recover vehicles, run flatbed tows and help stranded drivers get moving again. Dispatch, routing and payment are handled in the Mechanic-Flow app.',
    requirements: [
      'Valid driver licence and a clean towing record',
      'Flatbed or wheel-lift experience (training provided for the right candidate)',
      'Ability to secure a load and complete a damage-free hook-up',
      'Smartphone for live dispatch and GPS tracking',
    ],
    benefits: [
      'Weekly payouts with no dispatch fees',
      'Choose your own hours and coverage area',
      'Live job offers with the payout shown before you accept',
      'Insurance and equipment discounts through Mechanic-Flow partners',
    ],
    openingsByCity: {
      austin: 96,
      dallas: 104,
      houston: 88,
      'san-antonio': 61,
      phoenix: 72,
    },
  },
  {
    id: 'mobile-mechanic',
    title: 'Mobile Mechanic',
    professionId: 'mechanic',
    employment: 'Full-time · Part-time · 1099 contractor',
    payRange: { minCents: 3400, maxCents: 6200, unit: 'hour' },
    blurb:
      'Fix cars in driveways and car parks instead of a shop bay. You keep your own schedule, quote your own jobs and let customers bid on your time.',
    requirements: [
      '2+ years of professional automotive repair experience',
      'Your own hand tools and a reliable service vehicle',
      'ASE certification preferred, not required',
      'Commitment to written estimates and photo documentation',
    ],
    benefits: [
      'No shop rent and no franchise fees',
      'Customers come to you through live bids',
      'Same-day payout on card jobs',
      'Free access to service manuals and diagnostic guides',
    ],
    openingsByCity: {
      austin: 112,
      dallas: 98,
      houston: 90,
      'san-antonio': 58,
      phoenix: 66,
    },
  },
];

const AS_OF = '2026-01-05';

export function getCareers() {
  const roles = CAREER_ROLES.map((role) => {
    const cities = CITIES.map((city) => ({
      id: city.id,
      name: city.name,
      state: city.state,
      openings: role.openingsByCity[city.id] ?? 0,
    }));

    return {
      ...role,
      cities,
      openings: cities.reduce((total, city) => total + city.openings, 0),
    };
  });

  return {
    roles,
    totalOpenings: roles.reduce((total, role) => total + role.openings, 0),
    updatedAt: AS_OF,
    applyEmail: 'careers@mechanic-flow.example',
    freeToApply: true,
  };
}
