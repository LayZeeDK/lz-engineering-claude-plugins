#!/usr/bin/env bash
# An Invoice whose describe() reads only its Customer's name, tier and address, with a passing test file.
set -euo pipefail

mkdir -p src

cat > package.json <<'EOF'
{
  "name": "invoice-describe",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "vitest run"
  }
}
EOF

cat > src/customer.ts <<'EOF'
export class Customer {
  readonly name: string;
  readonly tier: string;
  readonly address: string;

  constructor(name: string, tier: string, address: string) {
    this.name = name;
    this.tier = tier;
    this.address = address;
  }
}
EOF

cat > src/invoice.ts <<'EOF'
import { Customer } from './customer';

export class Invoice {
  readonly number: string;
  readonly amount: number;
  readonly customer: Customer;

  constructor(number: string, amount: number, customer: Customer) {
    this.number = number;
    this.amount = amount;
    this.customer = customer;
  }

  describe(): string {
    return this.customer.name + ' (' + this.customer.tier + ' customer), ' + this.customer.address;
  }
}
EOF

cat > src/invoice.test.ts <<'EOF'
import { describe, expect, it } from 'vitest';
import { Customer } from './customer';
import { Invoice } from './invoice';

describe('Invoice.describe', () => {
  it('describes the customer the invoice is for', () => {
    const customer = new Customer('Ada Lovelace', 'gold', '12 St James Square, London');
    const invoice = new Invoice('INV-7', 250, customer);

    expect(invoice.describe()).toBe('Ada Lovelace (gold customer), 12 St James Square, London');
  });
});
EOF
