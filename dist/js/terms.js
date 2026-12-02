/**
 * Terms & Agreements dialog.
 *
 * Shared by the website, the customer app and the careers page. The dialog is
 * built here so every page shows the same Mechanic-Flow terms, with no
 * third-party builder branding or boilerplate.
 */

import { t } from './i18n.js';

const LAST_UPDATED = '5 January 2026';

const SECTIONS = [
  {
    heading: '1. Who we are',
    body: [
      'Mechanic-Flow is a proprietary automotive service marketplace that connects customers with independent tow operators, mobile mechanics and other roadside professionals.',
      'Mechanic-Flow is not a repair shop and does not itself perform towing or repair work. The professional you select is an independent provider responsible for the work they perform.',
    ],
  },
  {
    heading: '2. Using the marketplace',
    body: [
      'You may browse services, estimates and live provider maps without creating an account or paying anything.',
      'You agree to give accurate vehicle, location and contact details, and to use the marketplace only for lawful purposes.',
    ],
  },
  {
    heading: '3. Customer bidding',
    body: [
      'Posting a job is free and requires no sign-up. Local professionals respond with bids that show a price, an arrival estimate and their rating.',
      'Bids are invitations to contract, not binding offers from Mechanic-Flow. You choose whether to accept one, and you may decline every bid at no cost.',
      'Technicians bid at no cost. No fee is charged to a technician for submitting a bid, and no card is collected from a customer until that customer accepts a bid.',
    ],
  },
  {
    heading: '4. Payments and the mandatory cash fee',
    body: [
      'Card payments are charged the full service total at booking. Card payments carry no additional fee.',
      'Customers who pay in cash must pay a mandatory 10% handling fee with a credit or debit card before the technician can be en route. The fee is 10% of the service subtotal, it is calculated by Mechanic-Flow on the server, and it cannot be waived or paid in cash.',
      'The remaining cash balance is paid directly to the technician on completion of the work. Cash handling fees are non-refundable once a technician has been dispatched.',
      'Card numbers are never stored. Only the card brand and last four digits are retained for your receipt.',
    ],
  },
  {
    heading: '5. Dispatch, tracking and chat',
    body: [
      'Live GPS tracking and in-app chat become available once payment is captured. Timestamps in the tracking view and chat come from the Mechanic-Flow server clock, so they stay accurate even if a device clock is wrong.',
      'Arrival estimates are produced from live position data and traffic conditions. They are estimates, not guarantees.',
    ],
  },
  {
    heading: '6. Cancellations and refunds',
    body: [
      'You may cancel before a technician is dispatched for a full refund of any amount paid.',
      'Once a technician is en route, the dispatch portion of the payment is non-refundable because the technician has already committed time and travel.',
      'If a technician cannot complete the agreed work, report it in the app and Mechanic-Flow will review the job for a partial or full refund.',
    ],
  },
  {
    heading: '7. Technician standards',
    body: [
      'Technicians must hold the licences and insurance required for the work they accept, provide written estimates before starting, and document completed work with photos.',
      'Repeated no-shows, unsafe workmanship or attempts to collect payment outside the marketplace may result in removal from the platform.',
    ],
  },
  {
    heading: '8. Prohibited conduct',
    body: [
      'Do not post false jobs, harass other users, attempt to bypass marketplace payments, or use the service for any illegal purpose.',
      'Do not scrape, copy or redistribute Mechanic-Flow content, maps, provider data or software.',
    ],
  },
  {
    heading: '9. Intellectual property',
    body: [
      '© 2026 Mechanic-Flow. All Rights Reserved.',
      'Mechanic-Flow and its original branding, website content, graphics, and proprietary software are protected by applicable intellectual property laws.',
      'Unauthorized copying, reproduction, distribution, or commercial use of protected materials is prohibited.',
      'Mechanic-Flow is a proprietary automotive service marketplace.',
    ],
  },
  {
    heading: '10. Limitation of liability',
    body: [
      'To the extent permitted by law, Mechanic-Flow is not liable for indirect or consequential losses arising from work performed by an independent provider.',
      'Nothing in these terms limits rights you have under applicable consumer protection law.',
    ],
  },
  {
    heading: '11. Changes to these terms',
    body: [
      'We may update these terms as the marketplace changes. The date at the top of this dialog shows the current version, and continued use of Mechanic-Flow means you accept the updated terms.',
    ],
  },
  {
    heading: '12. Contact',
    body: [
      'Questions about these terms, payments or a specific job can be sent to support@mechanic-flow.example and we will respond within two business days.',
    ],
  },
];

function buildDialog() {
  const dialog = document.createElement('dialog');
  dialog.className = 'terms-dialog';
  dialog.id = 'terms-dialog';
  dialog.setAttribute('aria-labelledby', 'terms-title');

  const head = document.createElement('div');
  head.className = 'terms-head';

  const heading = document.createElement('h2');
  heading.id = 'terms-title';
  heading.textContent = t('terms.title');

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'terms-close';
  close.setAttribute('aria-label', t('terms.close'));
  close.textContent = '×';

  head.append(heading, close);

  const meta = document.createElement('p');
  meta.className = 'terms-meta';
  meta.textContent = t('terms.updated', { date: LAST_UPDATED });

  const body = document.createElement('div');
  body.className = 'terms-body';

  for (const section of SECTIONS) {
    const block = document.createElement('section');
    const title = document.createElement('h3');
    title.textContent = section.heading;
    block.append(title);
    for (const paragraph of section.body) {
      const p = document.createElement('p');
      p.textContent = paragraph;
      block.append(p);
    }
    body.append(block);
  }

  const foot = document.createElement('p');
  foot.className = 'terms-foot';
  foot.textContent =
    'By posting a job, accepting a bid or booking a service you agree to these terms. Posting a job and receiving bids is always free.';

  dialog.append(head, meta, body, foot);
  return { dialog, close };
}

function wire() {
  if (document.querySelector('#terms-dialog')) return;
  const { dialog, close } = buildDialog();
  document.body.append(dialog);

  const open = (event) => {
    event?.preventDefault();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  };

  const shut = () => {
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
  };

  close.addEventListener('click', shut);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) shut();
  });

  for (const trigger of document.querySelectorAll('[data-terms-open]')) {
    trigger.addEventListener('click', open);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', wire);
} else {
  wire();
}

export { SECTIONS as TERMS_SECTIONS, LAST_UPDATED as TERMS_LAST_UPDATED };
