"use client";

import React from "react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { AppShell } from "@/components/AppShell";
import { HomeDashboard } from "@/components/views/HomeDashboard";
import { AajKotoView } from "@/components/views/AajKotoView";
import { TransferView } from "@/components/views/TransferView";
import { PaymentsView } from "@/components/views/PaymentsView";
import { CardsView } from "@/components/views/CardsView";
import { SavingsView } from "@/components/views/SavingsView";
import { SplitNowView } from "@/components/views/SplitNowView";
import { PrimeAiView } from "@/components/views/PrimeAiView";
import { NowMemesView } from "@/components/views/NowMemesView";
import { InsightsView } from "@/components/views/InsightsView";
import { RewardsView } from "@/components/views/RewardsView";
import { SettingsView } from "@/components/views/SettingsView";

export default function Page() {
  const { activeSection } = usePrimeNow();

  const renderSection = () => {
    switch (activeSection) {
      case "home":
        return <HomeDashboard />;
      case "aaj-koto":
        return <AajKotoView />;
      case "transfer":
        return <TransferView />;
      case "payments":
        return <PaymentsView />;
      case "cards":
        return <CardsView />;
      case "savings":
        return <SavingsView />;
      case "split":
        return <SplitNowView />;
      case "ai":
        return <PrimeAiView />;
      case "memes":
        return <NowMemesView />;
      case "insights":
        return <InsightsView />;
      case "rewards":
        return <RewardsView />;
      case "settings":
        return <SettingsView />;
      default:
        return <HomeDashboard />;
    }
  };

  return <AppShell>{renderSection()}</AppShell>;
}
