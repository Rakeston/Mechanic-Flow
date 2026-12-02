/**
 * Customer bidding.
 *
 * A customer posts a job for free, local technicians place bids, and nothing is
 * charged to the customer or the technician until the customer accepts one bid.
 * There is no sign-up required to post a job or to read the bids back.
 */
import { randomUUID } from 'node:crypto';
import { CITIES, PROFESSIONS } from './cities.js';
import { getService, quoteService } from './store.js';

const TECHNICIANS = [
  { name: 'Alicia Reyes', profession: 'mechanic', rating: 4.9, jobs: 412, note: 'Brakes and suspension specialist, usually free within the hour.' },
  { name: 'Marcus Hill', profession: 'mechanic', rating: 4.8, jobs: 356, note: 'Electrical and diagnostics, brings a full OBD-II kit.' },
  { name: 'Priya Raman', profession: 'mechanic', rating: 5.0, jobs: 289, note: 'Engine and drivetrain, mobile lift on board.' },
  { name: 'Dwayne Carter', profession: 'tow', rating: 4.9, jobs: 640, note: 'Flatbed tow, 24/7 dispatch, no hook-up fee.' },
  { name: 'Sofia Marquez', profession: 'tow', rating: 4.7, jobs: 518, note: 'Light-duty towing and jump starts, arrives with a flatbed.' },
  { name: 'Ben Okafor', profession: 'tire', rating: 4.8, jobs: 302, note: 'Roadside tyre changes and plug repairs, van fully stocked.' },
  { name: 'Hannah Weiss', profession: 'locksmith', rating: 4.9, jobs: 271, note: 'Lockouts and key programming, no damage entry.' },
  { name: 'Tomas Silva', profession: 'electric', rating: 4.8, jobs: 233, note: 'No-start diagnosis and battery testing at your door.' },
  { name: 'Grace Lin', profession: 'fuel', rating: 4.9, jobs: 410, note: 'Fuel delivery and wrong-fuel rescue.' },
  { name: 'Omar Haddad', profession: 'mechanic', rating: 4.6, jobs: 198, note: 'Mobile oil changes and pre-purchase inspections.' },
  { name: 'Rosa Delgado', profession: 'tire', rating: 4.7, jobs: 265, note: 'Tyre rotation, balancing and pressure checks.' },
  { name: 'Curtis Boone', profession: 'tow', rating: 4.8, jobs: 587, note: 'Accident recovery and long-distance towing.' },
];

const PRICE_FACTORS = [0.86, 0.92, 0.97, 1.0, 1.06, 1.12];

const jobs = new Map();
let demoJobId = null;

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function notFound(message, code) {
  const error = new Error(message);
  error.status = 404;
  if (code) error.code = code;
  return error;
}

function conflict(message, code) {
  const error = new Error(message);
  error.status = 409;
  if (code) error.code = code;
  return error;
}

function cleanText(value, maxLength) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/** Small deterministic PRNG so a job's bids stay stable between reads. */
function seededRandom(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return () => {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
    return ((hash ^= hash >>> 16) >>> 0) / 4294967296;
  };
}

function professionMeta(id) {
  return PROFESSIONS.find((profession) => profession.id === id) ?? PROFESSIONS[0];
}

function buildBids(job) {
  const service = getService(job.serviceId);
  const random = seededRandom(job.id);
  const count = 3 + Math.floor(random() * 4);
  const pool = TECHNICIANS.slice();
  const bids = [];

  for (let index = 0; index < count && pool.length > 0; index += 1) {
    const [technician] = pool.splice(Math.floor(random() * pool.length), 1);
    const factor = PRICE_FACTORS[Math.floor(random() * PRICE_FACTORS.length)];
    const profession = professionMeta(technician.profession);
    const etaMinutes = 20 + Math.round(random() * 70);
    const createdAtMs = job.createdAtMs + Math.round(random() * 90000);

    bids.push({
      id: `bid_${job.id.slice(4)}_${index + 1}`,
      jobId: job.id,
      technician: {
        name: technician.name,
        profession: technician.profession,
        professionLabel: profession.label,
        color: profession.color,
        rating: technician.rating,
        jobsCompleted: technician.jobs,
      },
      priceCents: Math.round((service.priceCents * factor) / 100) * 100,
      etaMinutes,
      note: technician.note,
      createdAtMs,
      createdAt: new Date(createdAtMs).toISOString(),
    });
  }

  return bids.sort((left, right) => left.priceCents - right.priceCents);
}

function serializeJob(job) {
  if (!job) return null;
  return {
    ...job,
    bids: job.bids.map((bid) => ({ ...bid, technician: { ...bid.technician } })),
    payment: job.payment ? { ...job.payment } : null,
    acceptedBid: job.acceptedBid
      ? { ...job.acceptedBid, technician: { ...job.acceptedBid.technician } }
      : null,
  };
}

export function createJob(input = {}) {
  const service = getService(input.serviceId);
  if (!service) throw badRequest('Unknown service');

  const cityId = cleanText(input.city, 40) || 'austin';
  const city = CITIES.find((entry) => entry.id === cityId);
  if (!city) throw badRequest('Unknown city');

  const createdAtMs = Date.now();
  const job = {
    id: `job_${randomUUID().slice(0, 8)}`,
    status: 'bidding',
    freeToPost: true,
    noSignupRequired: true,
    city: city.id,
    cityName: city.name,
    serviceId: service.id,
    serviceName: service.name,
    serviceMinutes: service.minutes,
    description: cleanText(input.description, 400) || `Mobile ${service.name.toLowerCase()} request`,
    customerName: cleanText(input.customerName, 80) || 'Guest customer',
    createdAtMs,
    createdAt: new Date(createdAtMs).toISOString(),
    bids: [],
    acceptedBidId: null,
    acceptedBid: null,
    acceptedAtMs: null,
    payment: null,
  };

  job.bids = buildBids(job);
  jobs.set(job.id, job);
  return serializeJob(job);
}

export function getJob(id) {
  return serializeJob(jobs.get(id));
}

/**
 * Accept a bid. This is the first moment money is involved: until now the
 * customer and every bidding technician have spent nothing.
 */
export function acceptBid(jobId, bidId, paymentMethod = 'card') {
  const job = jobs.get(jobId);
  if (!job) throw notFound('Job not found', 'JOB_NOT_FOUND');
  if (job.status === 'accepted') {
    throw conflict('This job already has an accepted bid', 'JOB_ALREADY_ACCEPTED');
  }

  const bid = job.bids.find((entry) => entry.id === bidId);
  if (!bid) throw notFound('Bid not found', 'BID_NOT_FOUND');

  const quote = quoteService({ serviceId: job.serviceId, paymentMethod });
  const isCash = quote.paymentMethod === 'cash';
  const amountDueCents = isCash ? quote.cashFeeCents : quote.totalCents;

  job.status = 'accepted';
  job.acceptedBidId = bid.id;
  job.acceptedBid = bid;
  job.acceptedAtMs = Date.now();
  job.payment = {
    method: quote.paymentMethod,
    status: 'unpaid',
    currency: quote.currency,
    subtotalCents: quote.subtotalCents,
    feeCents: quote.cashFeeCents,
    totalCents: quote.totalCents,
    amountDueCents,
    note: isCash
      ? 'Cash job: pay the mandatory 10% handling fee by credit or debit card before the technician can be en route.'
      : 'Card job: the full total is charged to your credit or debit card before the technician can be en route.',
  };

  return { job: serializeJob(job), payment: { ...job.payment } };
}

/** A stable example job used by the home page bid board. */
export function sampleJob() {
  if (demoJobId && jobs.has(demoJobId)) return serializeJob(jobs.get(demoJobId));

  const job = createJob({
    serviceId: 'brake-pads',
    city: 'austin',
    description: 'Front brake pads grinding — 2018 Toyota Corolla, parked at home.',
    customerName: 'Guest customer',
  });

  demoJobId = job.id;
  return job;
}

/** Test helper. */
export function resetBidding() {
  jobs.clear();
  demoJobId = null;
}
