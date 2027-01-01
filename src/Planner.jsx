import React from "react";
import { Download, Plus, Trash2 } from "lucide-react";
import { amount, blankDebt, compare, minimums, payoff, protectionEstimate } from "./planning.mjs";
export { words } from "./words.mjs";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format;
const conflict = moves => ["home", "rent"].every(key => moves.some(m => m.key === key));

function scenarios({ available, selected, t, w, cushion, savings, saved }) {
  const groups = [[w.now, []], ...available.map(m => [t(m.label), [m]])];
  if (selected.length > 1 && !conflict(selected))
    groups.push([w.combo + ": " + selected.map(m => t(m.label)).join(" + "), selected]);
  return groups.map(([name, moves]) => {
    const row = compare(moves, cushion, savings);
    return { name, ...row, extra: row.remaining - amount(saved.extra),
      free: row.remaining + minimums(saved.debts) };
  });
}

function results({ w, saved }) {
  return ["avalanche", "snow"].map(key => [w[key], ...[0, saved.extra].map(extra => {
    const r = payoff(saved.debts, extra, key);
    return r.error ? w[r.error] : r.months + " " + w.months + " · " + w.interest + ": " + usd(r.interest);
  })]);
}

function protectionRows({ saved, w, savings, cushion }) {
  const p = saved.protection;
  const r = protectionEstimate(p, saved.debts, savings);
  return [[w.listed, usd(r.balances)], [w.liquid, usd(r.liquid)],
    [w.gap, usd(r.gap)], [cushion < amount(p.premium) ? w.shortage : w.left, usd(cushion - amount(p.premium))]];
}

function reportText(props) {
  const { w, saved, income, spend, selected, t } = props;
  const lines = ["Our Dasar · USD · " + new Date().toISOString().slice(0,10),
    w.private, w.income + ": " + usd(income), w.spend + ": " + usd(spend),
    t("Emergency floor") + ": " + usd(amount(saved.life.emergencyKeep)),
    "", w.combo + ": " + (selected.map(m => t(m.label)).join(" + ") || "—")];
  if (conflict(selected)) lines.push(w.conflict);
  for (const row of scenarios(props)) {
    lines.push("", row.name, t("Monthly impact") + ": " + usd(row.monthly),
      t("Upfront cash") + ": " + usd(row.upfront), w.left + ": " + usd(row.remaining),
      w.cash + ": " + usd(row.savings), w.plus + ": " + usd(row.extra), w.free + ": " + usd(row.free));
  }
  lines.push("", w.debts, w.note, w.extra + ": " + usd(amount(saved.extra)));
  saved.debts.forEach((d, i) => lines.push((i+1) + ". " + w.balance + ": " + usd(amount(d.balance)) +
    " · " + w.apr + ": " + amount(d.apr) + " · " + w.minimum + ": " + usd(amount(d.minimum))));
  for (const [title, base, plus] of results(props)) lines.push(title, w.base + ": " + base, w.plus + ": " + plus);
  lines.push(w.assume, "", w.protection);
  for (const [key,value] of Object.entries(saved.protection)) {
    if (key !== "liquid") lines.push(w[key] + ": " + (key === "years" ? amount(value) : usd(amount(value))));
  }
  return [...lines, ...protectionRows(props).map(pair => pair.join(": ")), w.formula, w.education].join("\n");
}

export function Report(props) {
  const { w } = props;
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF", reportText(props)], {type:"text/plain;charset=utf-8"}));
    a.download = "Our-Dasar.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  return <div className="plan-tools">
    <details>
      <summary>{w.preview}</summary>
      <div className="offers">
        <section><strong>{w.pass}</strong><b>{w.intro}</b>{w.renew}</section>
        <section><strong>{w.bundle}</strong><b>{w.once}</b>{w.files}</section>
      </div>
      <p>{w.disabled}</p>
    </details>
    <button title={w.private} onClick={download}><Download size={17}/>{w.report}</button>
  </div>;
}

export function Comparison(props) {
  const { w, selected, saved, debtView } = props;
  const rows = scenarios(props);
  const max = Math.max(1, ...rows.map(r => Math.abs(r.remaining)));
  return <>
    {conflict(selected) && <p role="alert">{w.conflict}</p>}
    <table className="plan-table">
      <thead><tr><th>{debtView ? w.left : w.combo}</th><th>{debtView ? w.plus : w.left}</th>
        <th>{debtView ? w.free : w.cash}</th></tr></thead>
      <tbody>{rows.map(r => <tr key={r.name}>
        <th scope="row">{r.name}
          {debtView ? <small>{usd(r.remaining)}</small> :
            <span aria-hidden="true" className="plan-bar" style={{width: 100*Math.abs(r.remaining)/max+"%",background:r.remaining<0?"var(--deficit)":undefined}}/>}
        </th>
        {[debtView ? r.extra : r.remaining, debtView ? r.free : r.savings].map((n,i) =>
          <td key={i} className={n<0 ? "short" : ""}>{usd(n)}</td>)}
      </tr>)}</tbody>
    </table>
    {debtView && <p>{w.minimums}: {usd(minimums(saved.debts))}</p>}
  </>;
}

function Entry({ label, value, update }) {
  return <label className="haf-field">{label}
    <span className="haf-input"><input inputMode="decimal" value={value}
      onFocus={e => e.target.select()} onChange={e => {
        const next = e.target.value.replace(",", ".");
        if (/^(?:\d{1,10}(\.\d{0,2})?)?$/.test(next)) update(next);
      }}/></span>
  </label>;
}

export function Planner(props) {
  const { saved, setSaved, page, w } = props;
  const { debts, protection } = saved;
  const change = patch => setSaved(s => ({...s, ...patch}));
  if (page === "protection") return <main className="planning">
    <section><h2>{w.protection}</h2>
      <div className="plan-fields">{Object.keys(protection).map(key => <Entry key={key}
        label={w[key] + (key === "years" ? "" : " ($)")} value={protection[key]}
        update={value => change({protection:{...protection,[key]:value}})}/>)}</div>
    </section>
    <section aria-live="polite">
      {protectionRows(props).map(([label,value]) => <div className="haf-row" key={label}>
        <span>{label}</span><b>{value}</b></div>)}
      <p>{w.formula}</p><p>{w.education}</p>
    </section>
  </main>;
  return <main className="planning">
    <section><h2>{w.debts}</h2><p>{w.note}</p>
      {debts.map((d,i) => <fieldset key={i}>
        <legend>{w.balance} {i+1}</legend>
        <div className="plan-fields">{Object.keys(blankDebt).map(key =>
          <Entry key={key} label={w[key] + (key === "apr" ? "" : " ($)")} value={d[key]}
            update={value => change({debts:debts.map((item,j) => i===j ? {...item,[key]:value} : item)})}/>)}
          <button title={w.remove} aria-label={w.remove+" "+(i+1)}
            onClick={() => change({debts:debts.filter((_,j) => i!==j)})}><Trash2 size={17}/></button>
        </div>
      </fieldset>)}
      <button onClick={() => change({debts:[...debts, blankDebt]})}><Plus size={16}/>{w.add}</button>
      <Entry label={w.extra+" ($)"} value={saved.extra} update={extra=>change({extra})}/>
    </section>
    <section>
      {props.cushion < 0 && <p role="alert"><strong className="short">{w.base} · {w.shortage}: {usd(-props.cushion)}</strong></p>}
      {props.cushion < amount(saved.extra) && <p role="alert"><strong className="short">{w.plus} · {w.shortage}: {usd(amount(saved.extra)-props.cushion)}</strong></p>}
      <table className="plan-table" aria-live="polite">
        <thead><tr><th>{w.debts}</th><th>{w.base}</th><th>{w.plus}</th></tr></thead>
        <tbody>{results(props).map(([title, base, plus]) =>
          <tr key={title}><th scope="row">{title}</th><td>{base}</td><td>{plus}</td></tr>)}</tbody>
      </table>
      <Comparison {...props} debtView/>
      <p>{w.assume}</p>
    </section>
  </main>;
}
