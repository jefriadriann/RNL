import React from "react";
import {
  Container,
  CalendarDays,
  Wallet,
  Truck,
  CheckCircle2,
  FileText,
  Landmark,
  ArrowRight,
  MapPin,
  Printer,
} from "lucide-react";
import { due, paid, rp, sum, remaining, find } from "./core";
export default function TripSummary({ d, r, act }) {
  const funds = d.advances.filter(
    (a) => a.trip === r.id && a.status !== "Draft",
  );
  const invoices = d.invoices.filter(
    (i) => i.status === "Terbit" && i.lines.some((l) => l.trip === r.id),
  );
  const cost = sum(
    funds.filter((a) => a.status === "Selesai").flatMap((a) => a.expenses),
  );
  const finished = r.status === "Selesai";
  const order = find(d, "orders", r.order);
  const full = finished && remaining(d, r.id) === 0;
  const settled =
    funds.length > 0 && funds.every((a) => a.status === "Selesai");
  const milestones = [
    ["Order", order?.date],
    ["Jadwal", r.date],
    ["Uang Jalan", funds.length ? rp(sum(funds)) : null],
    ["Perjalanan", r.status],
    ["Penyelesaian", settled ? "Selesai" : null],
    ["Invoice", full ? "Lengkap" : invoices.length ? "Sebagian" : null],
    [
      "Pembayaran",
      full && invoices.every((i) => !due(d, i))
        ? "Lunas"
        : invoices.some((i) => paid(d, i))
          ? "Sebagian"
          : null,
    ],
  ];
  return (
    <section className="journey">
      <div className="row">
        <h3>
          {order?.name} · {r.container}
        </h3>
        <button onClick={() => window.print()}>
          <Printer />
          Cetak Rit
        </button>
      </div>
      <h3>
        <Truck />
        Timeline Perjalanan
      </h3>
      <ol>
        {milestones.map(([label, value], index) => (
          <li key={label} className={value ? "known" : ""}>
            <span>
              {React.createElement(
                [
                  Container,
                  CalendarDays,
                  Wallet,
                  Truck,
                  CheckCircle2,
                  FileText,
                  Landmark,
                ][index],
              )}
            </span>
            {label}
            <strong>{value || "—"}</strong>
          </li>
        ))}
      </ol>
      <div className="routeLine">
        <MapPin />
        {r.from}
        <ArrowRight />
        {r.to}
        <a
          href={
            "https://www.google.com/maps/dir/?api=1&origin=" +
            encodeURIComponent(r.from) +
            "&destination=" +
            encodeURIComponent(r.to)
          }
          target="_blank"
          rel="noreferrer"
        >
          Buka peta
        </a>
      </div>
      <div className="fields tripStats">
        <div>
          Klien<b>{find(d, "clients", r.client)?.name}</b>
        </div>
        <div>
          Armada<b>{find(d, "vehicles", r.vehicle)?.name || "—"}</b>
        </div>
        <div>
          Sopir<b>{find(d, "drivers", r.driver)?.name || "—"}</b>
        </div>
      </div>
      <div className="fields">
        <div>
          Nilai Rit<b>{rp(r.price * r.qty)}</b>
        </div>
        <div>
          Biaya Aktual<b>{rp(cost)}</b>
        </div>
        <div>
          Margin Rit
          <b>
            {settled && finished ? rp(r.price * r.qty - cost) : "Belum lengkap"}
          </b>
        </div>
      </div>
      {finished &&
        !full &&
        act("invoices", "Buat Invoice", {
          client: r.client,
          receiver:
            find(d, "clients", r.client)?.legal ||
            find(d, "clients", r.client)?.name,
          address: find(d, "clients", r.client)?.address || "",
          lines: [
            {
              trip: r.id,
              container: r.container,
              date: r.date,
              to: r.to,
              size: r.size || "",
              type: r.type || "",
              grade: r.grade || "",
              load: r.load || "",
              qty: remaining(d, r.id),
              price: r.price,
            },
          ],
        })}
    </section>
  );
}
