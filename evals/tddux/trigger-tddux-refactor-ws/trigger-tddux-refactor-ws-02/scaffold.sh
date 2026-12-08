#!/usr/bin/env bash
# Three services that each carry the same copy-pasted DD.MM.YYYY date-formatting block, with a passing test file.
set -euo pipefail

mkdir -p src/services

cat > package.json <<'EOF'
{
  "name": "date-services",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "vitest run"
  }
}
EOF

cat > src/services/orders.ts <<'EOF'
export interface Order {
  readonly id: string;
  readonly placedAt: Date;
}

export function orderSummary(order: Order): string {
  const date = order.placedAt;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const formatted = day + '.' + month + '.' + year;

  return 'Order ' + order.id + ' was placed on ' + formatted + '.';
}
EOF

cat > src/services/invoices.ts <<'EOF'
export interface Invoice {
  readonly number: string;
  readonly issuedAt: Date;
}

export function invoiceHeader(invoice: Invoice): string {
  const date = invoice.issuedAt;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const formatted = day + '.' + month + '.' + year;

  return 'Invoice ' + invoice.number + ' issued ' + formatted + '.';
}
EOF

cat > src/services/shipments.ts <<'EOF'
export interface Shipment {
  readonly trackingCode: string;
  readonly shippedAt: Date;
}

export function shipmentLabel(shipment: Shipment): string {
  const date = shipment.shippedAt;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const formatted = day + '.' + month + '.' + year;

  return 'Shipment ' + shipment.trackingCode + ' left the warehouse on ' + formatted + '.';
}
EOF

cat > src/services/services.test.ts <<'EOF'
import { describe, expect, it } from 'vitest';
import { invoiceHeader } from './invoices';
import { orderSummary } from './orders';
import { shipmentLabel } from './shipments';

describe('date formatting in the services', () => {
  it('puts the order date in the summary', () => {
    expect(orderSummary({ id: 'O-1', placedAt: new Date(2026, 0, 5) })).toContain('05.01.2026');
  });

  it('puts the issue date in the invoice header', () => {
    expect(invoiceHeader({ number: 'I-1', issuedAt: new Date(2026, 0, 5) })).toContain('05.01.2026');
  });

  it('puts the ship date on the shipment label', () => {
    expect(shipmentLabel({ trackingCode: 'S-1', shippedAt: new Date(2026, 0, 5) })).toContain('05.01.2026');
  });
});
EOF
