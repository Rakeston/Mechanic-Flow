import test from 'node:test';
import assert from 'node:assert/strict';
import {
  acceptBid,
  createJob,
  getJob,
  resetBidding,
  sampleJob,
} from '../server/bidding.js';

test('posting a job is free and needs no sign-up', () => {
  resetBidding();
  const job = createJob({ serviceId: 'brake-pads', city: 'austin', description: 'Grinding brakes' });

  assert.equal(job.freeToPost, true);
  assert.equal(job.noSignupRequired, true);
  assert.equal(job.payment, null, 'nothing is charged to post a job');
  assert.equal(job.status, 'bidding');
  assert.equal(job.cityName, 'Austin');
});

test('technicians bid with price, ETA and rating at no cost', () => {
  resetBidding();
  const job = createJob({ serviceId: 'brake-pads', city: 'dallas' });

  assert.ok(job.bids.length >= 3, 'expected several competing bids');
  for (const bid of job.bids) {
    assert.ok(bid.priceCents > 0);
    assert.ok(bid.etaMinutes > 0);
    assert.ok(bid.technician.rating > 0);
    assert.ok(bid.technician.color.startsWith('#'));
    assert.ok(bid.technician.professionLabel.length > 0);
  }

  const prices = job.bids.map((bid) => bid.priceCents);
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b), 'bids are ordered cheapest first');
});

test('a job keeps the same bids between reads', () => {
  resetBidding();
  const created = createJob({ serviceId: 'full-service', city: 'houston' });
  const reread = getJob(created.id);
  assert.deepEqual(
    reread.bids.map((bid) => bid.id),
    created.bids.map((bid) => bid.id),
  );
});

test('accepting a card bid charges the full total and nothing before', () => {
  resetBidding();
  const job = createJob({ serviceId: 'brake-pads', city: 'austin' });
  const bid = job.bids[0];

  const { job: accepted, payment } = acceptBid(job.id, bid.id, 'card');

  assert.equal(accepted.status, 'accepted');
  assert.equal(accepted.acceptedBidId, bid.id);
  assert.equal(payment.method, 'card');
  assert.equal(payment.feeCents, 0, 'card payments carry no cash fee');
  assert.equal(payment.amountDueCents, payment.totalCents);
});

test('accepting a cash bid requires the mandatory 10% card fee', () => {
  resetBidding();
  const job = createJob({ serviceId: 'brake-pads', city: 'phoenix' });
  const { payment } = acceptBid(job.id, job.bids[0].id, 'cash');

  assert.equal(payment.method, 'cash');
  assert.equal(payment.feeCents, Math.round(payment.subtotalCents * 0.1));
  assert.equal(payment.amountDueCents, payment.feeCents);
  assert.match(payment.note, /10% handling fee/i);
});

test('a job cannot accept two bids, and unknown bids are rejected', () => {
  resetBidding();
  const job = createJob({ serviceId: 'full-service', city: 'san-antonio' });
  acceptBid(job.id, job.bids[0].id, 'card');

  assert.throws(() => acceptBid(job.id, job.bids[1].id, 'card'), /already has an accepted bid/);
  assert.throws(() => acceptBid('job_missing', job.bids[0].id, 'card'), /Job not found/);

  const fresh = createJob({ serviceId: 'full-service', city: 'austin' });
  assert.throws(() => acceptBid(fresh.id, 'bid_nope', 'card'), /Bid not found/);
});

test('the sample bid board job is stable and free to post', () => {
  resetBidding();
  const first = sampleJob();
  const second = sampleJob();
  assert.equal(first.id, second.id);
  assert.equal(first.freeToPost, true);
  assert.ok(first.bids.length >= 3);
});

test('unknown services and cities are rejected', () => {
  resetBidding();
  assert.throws(() => createJob({ serviceId: 'not-a-service' }), /Unknown service/);
  assert.throws(() => createJob({ serviceId: 'brake-pads', city: 'atlantis' }), /Unknown city/);
});
