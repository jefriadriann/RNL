import React from "react";
import {
  Truck,
  ArrowRight,
  ChevronRight,
  Wallet,
  Building2,
  Check,
  UserRoundPlus,
  ClipboardList,
} from "lucide-react";

function Trailer() {
  return (
    <svg className="trailer" aria-hidden="true" viewBox="0 0 112 42">
      <ellipse cx="56" cy="37" rx="55" ry="2.3" fill="#dce3ec" />
      <path d="M3 30V17L11 6H26V30" fill="white" stroke="#8293a9" />
      <path d="M6 17L12 8H21V17Z" fill="#153352" />
      <path d="M22 8V27M4 21H12" stroke="#b0bdcc" />
      <path d="M1 28H109V32H1Z" fill="#10253b" />
      <rect x="29" y="2" width="80" height="25" fill="#cc1c2d" rx="1.5" />
      {Array.from({ length: 18 }, (_, i) => (
        <path
          key={i}
          d={"M" + (33 + i * 4.2) + " 4v21"}
          stroke="#951323"
          strokeWidth="1.45"
        />
      ))}
      <path d="M30 3h78M3 26H22" stroke="#f95a5f" />
      {[15, 33, 44, 84, 95].map((x) => (
        <g key={x}>
          <circle cx={x} cy="32" r="5.5" fill="#122338" />
          <circle cx={x} cy="32" r="2.7" fill="#a7b6c5" />
          <circle cx={x} cy="32" r="1.2" fill="#475973" />
        </g>
      ))}
    </svg>
  );
}
export default function Start({ d, edit, go, admin }) {
  const tasks = [
    [
      Building2,
      "Lengkapi profil perusahaan",
      d.profile.address && d.profile.bank && d.profile.verified === "Ya",
      "profile",
    ],
    [Wallet, "Atur saldo awal kas", d.accounts.length, "accounts"],
    [UserRoundPlus, "Tambah sopir", d.drivers.length, "drivers"],
    [ClipboardList, "Buat order pertama", d.orders.length, "orders"],
  ];
  let count = tasks.filter((t) => t[2]).length;
  if (!admin || count === tasks.length) return null;
  return (
    <div className="launch">
      <section className="card setup">
        <div className="row">
          <h3>Langkah awal</h3>
          <span>
            {count} dari {tasks.length} selesai
          </span>
        </div>
        <progress
          aria-label="Persiapan operasional"
          max={tasks.length}
          value={count}
        />
        {tasks.map(([Icon, label, done, key]) => (
          <button
            key={key}
            className={done ? "done" : ""}
            onClick={() =>
              done && key !== "profile"
                ? go({ accounts: 4, drivers: 2, orders: 1 }[key], key)
                : edit(key, key === "profile" ? d.profile : {})
            }
          >
            <span>{done ? <Check /> : <Icon />}</span>
            {label}
            <ChevronRight />
          </button>
        ))}
      </section>
      <section className="card fleet">
        <div className="row">
          <h3>
            Armada <span>{d.vehicles.length} unit</span>
          </h3>
          <button className="link" onClick={() => go(2)}>
            Kelola Armada <ArrowRight />
          </button>
        </div>
        <div>
          {d.vehicles.slice(0, 6).map((t) => (
            <button key={t.id} onClick={() => edit("vehicles", t)}>
              <Trailer />
              <strong>{t.name}</strong>
              <small className={t.status === "Tersedia" ? "ready" : ""}>
                {t.status}
              </small>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
