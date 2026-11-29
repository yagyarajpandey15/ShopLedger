'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function figures(items, coupon = '') {
  const checkout = pricing.computeTotals(items, coupon);
  const printed = invoice.computeInvoiceFigures({ items, coupon, total: checkout.total });
  return { checkout, printed };
}

test('CURRENT BEHAVIOUR: #1001-style mixed HSN slabs match checkout', () => {
  // Checkout persists HSN but omits gstRate on newly created lines.
  const items = [
    { name: 'Rice', price: 100, qty: 1, hsn: '1006' },
    { name: 'Ghee', price: 200, qty: 1, hsn: '0405' },
  ];
  const { checkout, printed } = figures(items);

  assert.deepEqual(checkout.lines.map(line => line.gstPercent), [5, 12]);
  assert.equal(checkout.tax, 29);
  assert.equal(checkout.total, 329);
  assert.deepEqual(printed, {
    subtotal: 300, discount: 0, tax: 29, cgst: 14.5, sgst: 14.5, total: 329,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 100, gstPercent: 5, line: 100, lineTax: 5 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 200, gstPercent: 12, line: 200, lineTax: 24 },
    ],
  });
});

test('CURRENT BEHAVIOUR: #1002-style SAVE10 matches checkout GST, discount, and total', () => {
  const items = [{ price: 500, qty: 2, hsn: '0902' }];
  const { checkout, printed } = figures(items, 'SAVE10');

  assert.equal(checkout.discount, 100);
  assert.equal(checkout.tax, 162);
  assert.equal(checkout.total, 1062);
  assert.equal(printed.subtotal, 1000);
  assert.equal(printed.discount, 100);
  assert.equal(printed.tax, 162);
  assert.equal(printed.cgst, 81);
  assert.equal(printed.sgst, 81);
  assert.equal(printed.total, 1062);
  assert.equal(printed.rows[0].lineTax, 162);
});

test('CURRENT BEHAVIOUR: #1004-style SAVE10 applies the checkout cap on the invoice', () => {
  const items = [{ price: 560, qty: 4, hsn: '0902' }];
  const { checkout, printed } = figures(items, 'SAVE10');

  assert.equal(checkout.subtotal, 2240);
  assert.equal(checkout.discount, 150);
  assert.equal(checkout.tax, 376.2);
  assert.equal(checkout.total, 2466.2);
  assert.equal(printed.subtotal, 2240);
  assert.equal(printed.discount, 150);
  assert.equal(printed.tax, 376.2);
  assert.equal(printed.cgst, 188.1);
  assert.equal(printed.sgst, 188.1);
  assert.equal(printed.total, 2466.2);
  assert.equal(printed.rows[0].lineTax, 376.2);
});

test('CURRENT BEHAVIOUR: #1008-style 18% items without a coupon match checkout', () => {
  const items = [
    { price: 200, qty: 2, hsn: '0902' },
    { price: 100, qty: 1, hsn: '0901', gstRate: 18 },
  ];
  const { checkout, printed } = figures(items);

  assert.equal(checkout.discount, 0);
  assert.equal(checkout.tax, 90);
  assert.equal(checkout.total, 590);
  assert.equal(printed.subtotal, 500);
  assert.equal(printed.discount, 0);
  assert.equal(printed.tax, 90);
  assert.equal(printed.cgst, 45);
  assert.equal(printed.sgst, 45);
  assert.equal(printed.total, 590);
  assert.deepEqual(printed.rows.map(row => row.gstPercent), [18, 18]);
  assert.deepEqual(printed.rows.map(row => row.lineTax), [72, 18]);
});

test('invoice matches checkout for mixed HSN slabs and a capped SAVE10 discount', () => {
  const items = [
    { name: 'Rice', price: 1000, qty: 1, hsn: '1006' },
    { name: 'Ghee', price: 620, qty: 2, hsn: '0405' },
  ];
  const { checkout, printed } = figures(items, 'SAVE10');

  assert.deepEqual({
    subtotal: printed.subtotal,
    discount: printed.discount,
    tax: printed.tax,
    cgst: printed.cgst,
    sgst: printed.sgst,
    total: printed.total,
    rates: printed.rows.map(row => row.gstPercent),
    lineTaxes: printed.rows.map(row => row.lineTax),
  }, {
    subtotal: checkout.subtotal,
    discount: 150,
    tax: checkout.tax,
    cgst: checkout.cgst,
    sgst: checkout.sgst,
    total: checkout.total,
    rates: [5, 12],
    lineTaxes: checkout.lines.map(line => line.tax),
  });
});
