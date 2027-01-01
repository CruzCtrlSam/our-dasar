export const blankDebt = { balance: "", apr: "0", minimum: "" };
export const defaults = {
  debts: [], extra: "0",
  protection: { monthly: "0", years: "5", obligations: "0", final: "0", coverage: "0", liquid: "0", premium: "0" }
};

export function amount(value) {
  const number = Number(String(value).replace(/,/g, ""));
  return Number.isFinite(number) && number >= 0 ? number : 0;
}

const cents = value => Math.round(amount(value) * 100);
export const minimums = debts => debts.reduce((sum, d) =>
  sum + (cents(d.balance) ? cents(d.minimum) : 0), 0) / 100;

// Fixed monthly budget. Pay all minimums before distributing any rollover.
export function payoff(debts, extra, strategy) {
  const open = debts.map(d => ({
    balance: cents(d.balance), apr: amount(d.apr), minimum: cents(d.minimum)
  })).filter(d => d.balance);
  if (!open.length) return { error: "empty" };
  if (open.some(d => !d.minimum)) return { error: "missing" };
  const budget = cents(minimums(debts)) + cents(extra);
  let interest = 0;
  for (let months = 1; months <= 1200; months++) {
    let left = budget;
    for (const d of open) {
      d.before = d.balance;
      const charge = Math.round(d.balance * d.apr / 1200);
      interest += charge;
      d.balance += charge;
      const paid = Math.min(d.balance, d.minimum);
      d.balance -= paid;
      left -= paid;
    }
    open.sort((a, b) => strategy === "snow" ? a.balance - b.balance : b.apr - a.apr);
    for (const d of open) {
      const paid = Math.min(left, d.balance);
      left -= paid;
      d.balance -= paid;
      if (d.balance && d.balance >= d.before) return { error: "stall" };
    }
    if (open.every(d => !d.balance)) return { months, interest: interest / 100 };
  }
  return { error: "limit" };
}

export function protectionEstimate(p, debts, savings) {
  const balances = debts.reduce((sum,d) => sum + amount(d.balance), 0);
  const liquid = Math.min(amount(p.liquid), Math.max(0, savings));
  const need = amount(p.monthly) * 12 * amount(p.years) + balances + amount(p.obligations) + amount(p.final);
  return { balances, liquid, gap: Math.max(0, need - liquid - amount(p.coverage)) };
}

export function compare(moves, cushion, savings) {
  const monthly = moves.reduce((sum, move) => sum + move.monthly, 0);
  const upfront = moves.reduce((sum, move) => sum + move.upfront, 0);
  return { monthly, upfront, remaining: cushion - monthly, savings: savings - upfront };
}
