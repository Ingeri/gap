"use client";

import { FormEvent, useEffect, useState } from "react";
import { useAuthModal } from "@/components/auth/AuthModalContext";

export default function BidPanel({ exhibitionId, artworkId }: { exhibitionId: string; artworkId: string }) {
  const [info, setInfo] = useState<{ currentHighest: number; bidCount: number } | null>(null);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { openLogin } = useAuthModal();

  useEffect(() => {
    fetch(`/api/exhibitions/${exhibitionId}/bids?artworkId=${encodeURIComponent(artworkId)}`)
      .then((response) => response.json())
      .then(setInfo)
      .catch(() => setInfo({ currentHighest: 0, bidCount: 0 }));
  }, [exhibitionId, artworkId]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/exhibitions/${exhibitionId}/bids`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artworkId, amount: Number(amount) }),
      });
      const data = await response.json();
      if (response.status === 401) {
        setMessage("Sign in to place a bid.");
        openLogin("/exhibition");
        return;
      }
      if (!response.ok) {
        setMessage(data.error);
        return;
      }
      setMessage("Your bid is in.");
      setInfo((current) =>
        current ? { ...current, currentHighest: data.amount, bidCount: current.bidCount + 1 } : current,
      );
    } catch {
      setMessage("Unable to place your bid.");
    } finally {
      setBusy(false);
    }
  }

  const minimum = (info?.currentHighest ?? 0) + 1;
  return (
    <div className="mt-8 border border-gallery-stone bg-white p-5">
      <p className="text-xs uppercase tracking-widest text-gallery-gold">Exhibition bidding</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-gallery-ink">Current highest bid</p>
          <p className="mt-1 font-display text-2xl">{info ? info.currentHighest.toFixed(2) : "—"}</p>
        </div>
        <div>
          <p className="text-xs text-gallery-ink">Total bids</p>
          <p className="mt-1 font-display text-2xl">{info?.bidCount ?? "—"}</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-gallery-ink">Minimum next bid: {minimum.toFixed(2)}</p>
      <form onSubmit={submit} className="mt-4 flex gap-2">
        <input aria-label="Bid amount" type="number" min={minimum} step="0.01" required value={amount} onChange={(event) => setAmount(event.target.value)} className="min-w-0 flex-1 border border-gallery-stone px-3 py-2 text-sm" />
        <button disabled={busy} className="bg-gallery-charcoal px-4 py-2 text-sm text-gallery-cream">{busy ? "Placing…" : "Place Bid"}</button>
      </form>
      <button type="button" onClick={() => openLogin("/exhibition")} className="mt-3 inline-block text-xs underline decoration-gallery-gold underline-offset-4">Sign in to Bid</button>
      {message && <p role="status" className="mt-3 text-xs text-gallery-ink">{message}</p>}
    </div>
  );
}
