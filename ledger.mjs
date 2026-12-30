import assert from 'node:assert/strict';

// All values are cents. The fee is paid at setup, never deducted from proceeds.
function quote({ made, sold, returned, price, unit }, terms) {
  for (const n of [made, sold, returned, price, unit]) {
    assert(Number.isSafeInteger(n) && n >= 0 && n <= 100000, 'invalid input');
  }
  assert(returned <= sold && sold <= made, 'inconsistent units');
  const { fee, deposit, rate, day, release } = terms;
  const net = (sold - returned) * price;
  const commission = Math.floor((net * rate + 50) / 100);
  const payout = net - commission;
  const float = made * unit + fee + deposit;
  const inventory = (made - sold) * unit;
  const profit = payout - sold * unit - fee;
  const cash = at => -float + (at >= day ? payout : 0)
                          + (at >= release ? deposit : 0);
  assert.equal(cash(7) + inventory, profit);
  return { payout, commission, float, inventory, profit,
    close: cash(0), day2: cash(2), day7: cash(7) };
}

export function compare(notes) {
  // Extract the rates and flat charges from the same source notes in the image.
  const dollars = (text, pattern) => {
    const match = text.match(pattern);
    assert(match, 'terms changed, check the schedule');
    return Number(match[1]) * 100;
  };
  const terms = notes.slice(0, 2).map((s, i) => {
    assert(s.includes(i ? 'EMBER-27' : 'CEDAR-27'));
    assert(s.includes(i ? 'No deposit is required' : 'seventh calendar day'));
    assert(s.includes(i ? 'same selling day' : 'second calendar day'));
    return { fee: dollars(s, /fixed \$(\d+) stall fee/),
      deposit: i ? 0 : dollars(s, /refundable \$(\d+) deposit/),
      rate: Number(s.match(/(\d+)% commission/)[1]),
      day: i ? 0 : 2, release: i ? 0 : 7 };
  });
  assert(notes[2].includes('RETURNS-27'));
  assert(notes[2].includes('rounding half a cent up'));
  const sheet = notes[3];
  assert(sheet.includes('WREN-19'));
  const cents = pattern => Math.round(100 * Number(sheet.match(pattern)[1]));
  const sale = {
    made: Number(sheet.match(/produces (\d+) custom/)[1]),
    sold: Number(sheet.match(/purchase (\d+) prints/)[1]),
    returned: Number(sheet.match(/confirms (\d+) full/)[1]),
    unit: cents(/for \$([\d.]+) each/),
    price: cents(/at \$([\d.]+) apiece/),
  };
  const budget = cents(/at most \$([\d.]+) before/);
  const [cedar, ember] = terms.map(t => quote(sale, t));
  assert.deepEqual(cedar, { payout: 27000, commission: 3000, float: 21700,
    inventory: 1500, profit: 12800, close: -21700, day2: 5300, day7: 11300 });
  assert.deepEqual(ember, { payout: 28500, commission: 1500, float: 17700,
    inventory: 1500, profit: 12300, close: 10800, day2: 10800, day7: 10800 });
  const eligible = [cedar, ember].filter(x => x.float <= budget && x.close >= 0);
  assert.deepEqual(eligible, [ember]);
  assert.throws(() => quote({ ...sale, returned: 23 }, terms[0]), /inconsistent/);
  assert.throws(() => quote({ ...sale, sold: 26 }, terms[0]), /inconsistent/);
  assert.equal(quote({ ...sale, price: 5, sold: 1, returned: 0 }, terms[0]).commission, 1);
  assert.equal(quote({ ...sale, returned: 22 }, terms[1]).payout, 0);
  const crossover = { ...sale, price: 2000 };
  const [a, b] = terms.map(t => quote(crossover, t));
  assert.equal(a.profit, b.profit);
  return { cedar, ember, decision: 'Ember Yard', unit: 'USD cents' };
}
