import React from "react";
import {
  ChevronRight,
  ChartNoAxesCombined,
  CheckCircle2,
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  ListChecks,
} from "lucide-react";
import { sum, rp } from "./core";
export default function Pulse({ d, points, period, D, actions }) {
  const rows = points.map((p) => ({
    ...p,
    balance:
      sum(
        d.accounts.filter((a) => a.date <= p.last),
        "balance",
      ) + sum(d.cash.filter((c) => c.date <= p.last)),
  }));
  const vals = rows.flatMap((p) => [p.in, p.out, p.balance]);
  const min = Math.min(0, ...vals),
    max = Math.max(1, ...vals);
  const y = (n) => 145 - ((n - min) * 125) / (max - min);
  const w = 420 / rows.length;
  const hasData = vals.some(Boolean);
  return (
    <div className="pulse">
      <section className="card">
        <div className="row">
          <h3>
            <ChartNoAxesCombined />
            Tren Arus Kas
          </h3>
          <div className="ranges">
            {[
              [0, "7 Hari"],
              [2, "30 Hari"],
              [6, "3 Bulan"],
            ].map(([n, s]) => (
              <button key={n} aria-pressed={period === n} onClick={() => D(n)}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="flow">
          <div>
            <svg
              viewBox="-42 0 502 176"
              className="cashPlot"
              aria-label="Arus kas dan saldo akhir"
            >
              {[0, 1, 2, 3, 4].map((i) => {
                const n = min + ((max - min) * i) / 4;
                return (
                  <g key={i}>
                    <path d={"M18 " + y(n) + "H442"} stroke="#dee5eb" />
                    <text
                      x="9"
                      y={y(n) + 4}
                      fontSize="11"
                      textAnchor="end"
                      fill="#40516a"
                    >
                      {hasData || i === 0
                        ? "Rp " +
                          n.toLocaleString("id-ID", {
                            notation: "compact",
                            maximumFractionDigits: 2,
                          })
                        : ""}
                    </text>
                  </g>
                );
              })}
              <defs>
                <linearGradient id="balanceShade" x2="0" y2="1">
                  <stop stopColor="#3284bb" stopOpacity=".25" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon
                fill="url(#balanceShade)"
                points={[
                  [20 + w / 2, y(0)],
                  ...rows.map((p, i) => [20 + w * (i + 0.5), y(p.balance)]),
                  [440 - w / 2, y(0)],
                ].join(" ")}
              />
              {rows.map((p, i) => (
                <g
                  key={p.date}
                  transform={"translate(" + (20 + w * (i + 0.5)) + " 0)"}
                >
                  {["in", "out"].map((key, j) => (
                    <rect
                      key={key}
                      x={j ? 2 : -16}
                      y={y(p[key])}
                      width="14"
                      height={y(0) - y(p[key])}
                      rx="3"
                      fill={j ? "#ed4353" : "#11b981"}
                    />
                  ))}
                  <text
                    textAnchor="middle"
                    y="166"
                    fontSize="11"
                    fill="#536276"
                  >
                    {p.date.slice(8)}{" "}
                    {new Date(p.date).toLocaleString("id-ID", {
                      month: "short",
                    })}
                  </text>
                </g>
              ))}
              <polyline
                fill="none"
                stroke="#11385c"
                strokeWidth="2.5"
                points={rows
                  .map((p, i) => [20 + w * (i + 0.5), y(p.balance)].join(","))
                  .join(" ")}
              />
              {rows.map((p, i) => (
                <g key={p.date}>
                  <circle
                    cx={20 + w * (i + 0.5)}
                    cy={y(p.balance)}
                    r="4"
                    stroke="white"
                    fill="#11385c"
                  />
                  <rect
                    x={20 + w * i}
                    width={w}
                    height="170"
                    fill="transparent"
                  >
                    <title>
                      {p.date +
                        " – " +
                        p.last +
                        " • Masuk " +
                        rp(p.in) +
                        " • Keluar " +
                        rp(p.out) +
                        " • Saldo " +
                        rp(p.balance)}
                    </title>
                  </rect>
                </g>
              ))}
            </svg>
            <div className="keyline">
              <span>Kas Masuk</span>
              <span>Kas Keluar</span>
              <span>Saldo Kas</span>
            </div>
            {!hasData && (
              <small>Belum ada mutasi atau saldo pada periode ini.</small>
            )}
          </div>
          <div>
            {[
              [ArrowDownLeft, "Kas Masuk", sum(rows, "in"), "green"],
              [ArrowUpRight, "Kas Keluar", sum(rows, "out"), "red"],
              [Landmark, "Saldo Akhir", rows.at(-1).balance, "blue"],
            ].map(([Icon, s, v, color]) => (
              <div className="total" key={s}>
                <span className={"tile " + color}>
                  <Icon />
                </span>
                <div>
                  {s}
                  <b>{rp(v)}</b>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="card">
        <h3>
          <ListChecks />
          Perlu Tindakan
        </h3>
        {actions.map(([Icon, title, n, open, color]) => (
          <button className="task" key={title} disabled={!n} onClick={open}>
            <span className={"tile " + color}>
              <Icon />
            </span>
            <span>
              {title}
              <small>
                {
                  {
                    red: "Jatuh tempo hari ini atau terlambat",
                    amber: "Menunggu penyelesaian",
                    blue: "Dijadwalkan atau berjalan",
                    green: "Alokasi tagihan masih tersedia",
                  }[color]
                }
              </small>
            </span>
            <b className={color}>
              {n}{" "}
              {color === "red"
                ? "invoice"
                : color === "amber"
                  ? "pemberian"
                  : "rit"}
            </b>
            <ChevronRight />
          </button>
        ))}
      </section>
    </div>
  );
}
