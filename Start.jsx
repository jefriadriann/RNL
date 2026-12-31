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
              <Truck />
              <div>
                <strong>{t.name}</strong>
                <small className={t.status === "Tersedia" ? "ready" : ""}>
                  {t.status}
                </small>
              </div>
              <ChevronRight />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
