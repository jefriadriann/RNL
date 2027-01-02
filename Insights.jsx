import React from "react";
import {
  ChartColumn,
  ChartPie,
  Truck,
  Users,
  ArrowRight,
  ChartLine,
  Wallet,
  FileText,
  Container,
} from "lucide-react";
import { sum, rp, due, shift, find } from "./core";
import FleetPhoto from "./FleetPhoto";
const palette = ["#0eae5e", "#ff9e21", "#e51b35", "#275ccc", "#8696ab"];
const uniq = (rows) => new Set(rows.filter(Boolean)).size;
const revenue = (rows) =>
  rows
    .filter((i) => i.status === "Terbit")
    .reduce(
      (s, i) => s + sum(i.lines.map((l) => ({ amount: l.qty * l.price }))),
      0,
    );
export function Ring({ title, items, center }) {
  const total = items.reduce((s, [, n]) => s + n, 0);
  let start = 0;
  const stops = items.map(
    ([, n], i) =>
      palette[i % 5] +
      " " +
      start +
      "% " +
      (start += total ? (n * 100) / total : 0) +
      "%",
  );
  return (
    <section className="card insight">
      <h3>
        <ChartPie />
        {title}
      </h3>
      <div className="ringRow">
        <div
          className="ring"
          style={{
            background: total
              ? "conic-gradient(" + stops.join(",") + ")"
              : "#eaf0f6",
          }}
        >
          <strong>{center ?? total}</strong>
        </div>
        <div>
          {items.map(([s, n, value], i) => (
            <div className="statLine" key={i}>
              <i style={{ background: palette[i % 5] }} />
              {s}
              <b>{value ?? n}</b>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Series({ title, rows, unit = "", bars = false }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  const x = (i) => 26 + (288 * i) / Math.max(1, rows.length - 1),
    y = (n) => 105 - (86 * n) / max;
  const line = rows.map(([, n], i) => x(i) + "," + y(n)).join(" ");
  return (
    <section className="card insight">
      <h3>
        <ChartLine />
        {title}
      </h3>
      <svg className="series" viewBox="0 0 340 133">
        {[19, 48, 77, 106].map((n) => (
          <path key={n} d={"M8 " + n + "H332"} stroke="#dbe3eb" />
        ))}
        {!bars && (
          <>
            <polygon
              fill="#2073ff1c"
              points={"26,105 " + line + " " + x(rows.length - 1) + ",105"}
            />
            <polyline
              fill="none"
              stroke="#175cca"
              strokeWidth="2.6"
              points={line}
            />
          </>
        )}
        {rows.map(([date, n], i) => (
          <g key={i}>
            <title>
              {date} • {n.toLocaleString("id-ID")}
              {unit}
            </title>
            {bars ? (
              <rect
                fill="#df102b"
                x={x(i) - 12}
                y={y(n)}
                width="24"
                height={105 - y(n)}
                rx="3"
              />
            ) : (
              <circle
                cx={x(i)}
                cy={y(n)}
                r="3.4"
                fill="white"
                stroke="#125de1"
              />
            )}
            <text
              x={x(i)}
              y="124"
              textAnchor="middle"
              fontSize="11"
              fill="#314865"
            >
              {date.slice(8)}/{date.slice(5, 7)}
            </text>
          </g>
        ))}
      </svg>
    </section>
  );
}
export function Insights({ k, d, day, trips, inv, edit, periodEnd = day }) {
  const dates = Array.from({ length: 7 }, (_, i) => shift(periodEnd, i - 6));
  if (k === "vehicles") {
    const active = d.drivers.filter((a) => a.status === "Aktif");
    const busy = active.filter((a) =>
      d.trips.some((t) => t.driver === a.id && t.status === "Berjalan"),
    );
    return (
      <div className="insights">
        <Ring
          title="Status Armada"
          items={[...new Set(d.vehicles.map((v) => v.status))].map((s) => [
            s,
            d.vehicles.filter((v) => v.status === s).length,
          ])}
        />
        <Series
          title="Penggunaan Armada · 7 Hari"
          unit="%"
          rows={dates.map((date) => [
            date,
            Math.round(
              (100 *
                uniq(
                  d.trips
                    .filter(
                      (t) =>
                        t.date === date &&
                        ["Berjalan", "Selesai"].includes(t.status),
                    )
                    .map((t) => t.vehicle),
                )) /
                Math.max(1, d.vehicles.length),
            ),
          ])}
        />
        <section className="card insight">
          <h3>
            <Users />
            Sopir Aktif
          </h3>
          <h2>{active.length} orang</h2>
          <div className="statLine">
            Dalam perjalanan<b>{busy.length}</b>
          </div>
          <div className="statLine">
            Di luar perjalanan<b>{active.length - busy.length}</b>
          </div>
        </section>
      </div>
    );
  }
  if (k === "clients") {
    const ranked = d.clients
      .map((c) => [c, revenue(d.invoices.filter((i) => i.client === c.id))])
      .sort((a, b) => b[1] - a[1]);
    const top = ranked.slice(0, 3);
    if (ranked.length > 3)
      top.push([
        { name: "Lainnya" },
        ranked.slice(3).reduce((n, [, v]) => n + v, 0),
      ]);
    return (
      <div className="insights">
        <Ring
          title="Revenue per Klien"
          center={rp(revenue(d.invoices))}
          items={top.map(([c, n]) => [c.name, n, rp(n)])}
        />
        <Series
          title="Tren Revenue · 7 Hari"
          rows={dates.map((date) => [
            date,
            revenue(d.invoices.filter((i) => i.date === date)),
          ])}
        />
        <section className="card insight">
          <h3>
            <Users />
            Peringkat Klien
          </h3>
          {ranked.filter(([, n]) => n).length ? (
            ranked
              .filter(([, n]) => n)
              .slice(0, 4)
              .map(([c, n]) => (
                <button
                  key={c.id}
                  className="statLine"
                  onClick={() => edit("clients", c, true)}
                >
                  {c.name}
                  <b>{rp(n)}</b>
                </button>
              ))
          ) : (
            <p>Belum ada invoice terbit.</p>
          )}
        </section>
      </div>
    );
  }
  if (k === "reports") {
    const aging = [0, 0, 0, 0, 0];
    inv.forEach((i) => {
      let n = (Date.parse(day) - Date.parse(i.due)) / 86400000;
      aging[n <= 0 ? 0 : Math.min(4, Math.ceil(n / 30))] += due(d, i);
    });
    const counts = d.vehicles
      .map((v) => [
        v,
        trips.filter((t) => t.vehicle === v.id && t.status !== "Dibatalkan")
          .length,
      ])
      .sort((a, b) => b[1] - a[1]);
    return (
      <div className="analysisPair">
        <section className="card insight">
          <h3>
            <ChartColumn />
            Rit per Armada
          </h3>
          {counts.slice(0, 6).map(([v, n]) => (
            <div className="statLine" key={v.id}>
              {v.name}
              <progress value={n} max={counts[0][1] || 1} />
              <b>{n} rit</b>
            </div>
          ))}
        </section>
        <Ring
          title="Umur Piutang · Invoice Terpilih"
          center={rp(aging.reduce((a, b) => a + b, 0))}
          items={[
            "Belum lewat tempo",
            "1–30 hari",
            "31–60 hari",
            "61–90 hari",
            ">90 hari",
          ].map((s, i) => [s, aging[i], rp(aging[i])])}
        />
      </div>
    );
  }
  return null;
}
export function GalleryItem({ r, d, k, Badge }) {
  const client = k === "clients";
  const trips = d.trips.filter(
    (t) =>
      (client ? t.client : t.vehicle) === r.id && t.status !== "Dibatalkan",
  );
  const invoices = d.invoices.filter((i) => i.client === r.id);
  const driver = find(
    d,
    "drivers",
    trips.find((t) => t.status === "Berjalan")?.driver,
  );
  const photo = (
    <div className="truck">
      <FleetPhoto />
    </div>
  );
  if (!client)
    return (
      <>
        {photo}
        <Badge>{r.status}</Badge>
        <h3>{r.name}</h3>
        <div className="facts">
          <span>
            <Truck />
            {r.model || "Tipe belum diisi"}
          </span>
          <span>
            <Container />
            {r.capacity || "Kapasitas belum diisi"}
          </span>
          <span>
            <Users />
            {driver?.name || "Belum bertugas"}
          </span>
        </div>
        <strong className="cardAction">
          Detail Armada <ArrowRight />
        </strong>
      </>
    );
  return (
    <>
      <div className="clientTop">
        {r.id === "cc" ? <div className="harbor" /> : photo}
        {r.id === "gi" ? (
          <img
            className="giant-logo"
            alt="Giant Transporter Indonesia"
            src="/giant-transparent.png"
          />
        ) : (
          <strong>{r.name}</strong>
        )}
        <div>
          <h3>{r.name}</h3>
          <Badge>{r.status || "Aktif"}</Badge>
        </div>
      </div>
      <div className="clientNumbers">
        {[
          ["Order", d.orders.filter((o) => o.client === r.id).length],
          ["Rit", trips.length],
          ["Kontainer / DO", uniq(trips.map((t) => t.container))],
          ["Revenue", rp(revenue(invoices))],
        ].map(([s, v]) => (
          <span key={s}>
            {s}
            <b>{v}</b>
          </span>
        ))}
      </div>
      <div className="clientBottom">
        <span>
          <FileText />
          Piutang {rp(invoices.reduce((s, i) => s + due(d, i), 0))}
        </span>
        <strong className="cardAction">
          Detail Klien <ArrowRight />
        </strong>
      </div>
    </>
  );
}
export function AdvanceEntry({ d, edit, day }) {
  const [id, select] = React.useState("");
  const trip = find(d, "trips", id);
  return (
    <section className="card insight">
      <h3>
        <Wallet />
        Catat Uang Jalan
      </h3>
      <form
        className="fundStart"
        onSubmit={(e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget));
          edit("advances", { ...f, amount: +f.amount, status: "Diberikan" });
        }}
      >
        <label>
          Rit
          <select
            name="trip"
            required
            value={id}
            onChange={(e) => select(e.target.value)}
          >
            <option value="">Pilih rit dengan sopir</option>
            {d.trips
              .filter((t) => t.driver && t.status !== "Dibatalkan")
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.container} · {t.from} → {t.to}
                </option>
              ))}
          </select>
        </label>
        <div className="statLine">
          Sopir<b>{find(d, "drivers", trip?.driver)?.name || "—"}</b>
        </div>
        <div className="statLine">
          Armada<b>{find(d, "vehicles", trip?.vehicle)?.name || "—"}</b>
        </div>
        <label>
          Tanggal
          <input required type="date" defaultValue={day} name="date" />
        </label>
        <label>
          Akun sumber
          <select name="account" required>
            <option value="">Pilih akun</option>
            {d.accounts.map((a) => (
              <option value={a.id} key={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Nominal (Rp)
          <input type="number" name="amount" min="1" required />
        </label>
        <button className="primary">
          Tinjau Pemberian <ArrowRight />
        </button>
      </form>
    </section>
  );
}
