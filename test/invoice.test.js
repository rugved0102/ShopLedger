const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(name, sku, hsn, gstRate, price, qty) {
  return { name, sku, hsn, gstRate, price, qty };
}

const orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      line('Assam CTC Masala Chai 250g', 'BEV-001', '0902', 18, 140, 2),
      line('Unpolished Toor Dal 1kg', 'GRN-002', '0713', 5, 165, 2)
    ],
    invoiceExpected: {
      subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9,
      rows: [
        { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', qty: 2, price: 140, gstPercent: 18, line: 280, lineTax: 50.4 },
        { name: 'Unpolished Toor Dal 1kg', sku: 'GRN-002', hsn: '0713', qty: 2, price: 165, gstPercent: 5, line: 330, lineTax: 16.5 }
      ]
    },
    checkoutExpected: { subtotal: 610, discount: 0, tax: 66.9, total: 676.9 }
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      line('Indrayani Basmati Rice 5kg', 'GRN-001', '1006', 5, 640, 1),
      line('Cold-Pressed Sunflower Oil 1L', 'OIL-001', '1512', 5, 190, 2)
    ],
    invoiceExpected: {
      subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9,
      rows: [
        { name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
        { name: 'Cold-Pressed Sunflower Oil 1L', sku: 'OIL-001', hsn: '1512', qty: 2, price: 190, gstPercent: 5, line: 380, lineTax: 17.1 }
      ]
    },
    checkoutExpected: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      line('Cold-Pressed Groundnut Oil 5L', 'OIL-002', '1508', 5, 1120, 2)
    ],
    invoiceExpected: {
      subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5,
      rows: [
        { name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
      ]
    },
    checkoutExpected: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  },
  {
    id: 1008,
    coupon: '',
    items: [
      line('Assam CTC Masala Chai 250g', 'BEV-001', '0902', 18, 140, 1),
      line('Kokum Sherbet Concentrate 750ml', 'BEV-003', '2106', 18, 180, 2)
    ],
    invoiceExpected: {
      subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590,
      rows: [
        { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
        { name: 'Kokum Sherbet Concentrate 750ml', sku: 'BEV-003', hsn: '2106', qty: 2, price: 180, gstPercent: 18, line: 360, lineTax: 64.8 }
      ]
    },
    checkoutExpected: { subtotal: 500, discount: 0, tax: 90, total: 590 }
  }
];

for (const order of orders) {
  test(`CURRENT BEHAVIOUR: order #${order.id} invoice figures`, () => {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepStrictEqual(invoiceFigures, order.invoiceExpected);
    assert.deepStrictEqual(
      {
        subtotal: checkoutFigures.subtotal,
        discount: checkoutFigures.discount,
        tax: checkoutFigures.tax,
        total: checkoutFigures.total
      },
      order.checkoutExpected
    );
  });
}

test('Invoice figures match checkout for HSN GST and capped coupon order', () => {
  const originalOrder = orders.find((candidate) => candidate.id === 1004);
  const order = {
    ...originalOrder,
    items: originalOrder.items.map((item) => ({ ...item, gstRate: undefined }))
  };
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepStrictEqual(
    {
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total
    },
    {
      subtotal: checkoutFigures.subtotal,
      discount: checkoutFigures.discount,
      tax: checkoutFigures.tax,
      cgst: checkoutFigures.cgst,
      sgst: checkoutFigures.sgst,
      total: checkoutFigures.total
    }
  );
  assert.deepStrictEqual(
    invoiceFigures.rows.map(({ hsn, gstPercent, lineTax }) => ({ hsn, gstPercent, lineTax })),
    checkoutFigures.lines.map(({ hsn, gstPercent, tax }) => ({ hsn, gstPercent, lineTax: tax }))
  );
});
