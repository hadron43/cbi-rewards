"use client";

import { Badge, Loader } from "@mantine/core";
import { IconArrowLeft, IconCalendar, IconGift } from "@tabler/icons-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ParticipateForm } from "../../../components/ParticipateForm/ParticipateForm";
import { PrizeWheel } from "../../../components/PrizeWheel/PrizeWheel";
import { ResultModal } from "../../../components/ResultModal/ResultModal";
import { WinnersList } from "../../../components/WinnersList/WinnersList";
import {
  getCampaignById,
  getCampaignGifts,
  participate,
} from "../../../lib/api";
import {
  getCampaignStatus,
  type Campaign,
  type Gift,
} from "../../../lib/types";
import classes from "./page.module.css";

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function CampaignPage() {
  const params = useParams();
  const id = params.id as string;

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [giftsTotal, setGiftsTotal] = useState(0);
  const [giftsPage, setGiftsPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [giftsLoading, setGiftsLoading] = useState(false);
  const [error, setError] = useState("");

  // Wheel state
  const [wheelTarget, setWheelTarget] = useState<number | null>(null);
  const [resultGift, setResultGift] = useState<Gift | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [hasParticipated, setHasParticipated] = useState(false);

  // Load campaign
  useEffect(() => {
    async function load() {
      // Try API first
      try {
        const data = await getCampaignById(id);
        setCampaign(data);
        try {
          const giftsData = await getCampaignGifts(id, 1, 20);
          setGifts(giftsData.items);
          setGiftsTotal(giftsData.total);
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error("Failed to load gifts", err);
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error("Failed to load campaign", err);
        setError("Campaign not found");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  // Load more gifts
  const loadMoreGifts = useCallback(async () => {
    if (giftsLoading) {
      return;
    }
    setGiftsLoading(true);
    try {
      const nextPage = giftsPage + 1;
      const data = await getCampaignGifts(id, nextPage, 20);
      setGifts((prev) => [...prev, ...data.items]);
      setGiftsPage(nextPage);
      setGiftsTotal(data.total);
    } catch {
      // ignore
    } finally {
      setGiftsLoading(false);
    }
  }, [id, giftsPage, giftsLoading]);

  // Handle participation
  const handleParticipate = async (data: {
    code: string;
    name: string;
    mobile: string;
    email: string;
  }) => {
    const gift = await participate(data);
    setResultGift(gift);
    setWheelTarget(gift.won ? (gift.productIndex ?? -1) : -1);
    setHasParticipated(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSpinComplete = () => {
    // Show result modal after wheel stops
    setTimeout(() => setShowResult(true), 500);
  };

  const handleCloseResult = () => {
    setShowResult(false);
    // Add the new gift to winners list if they won
    if (resultGift?.won) {
      setGifts((prev) => [resultGift, ...prev]);
      setGiftsTotal((prev) => prev + 1);
    }
  };

  if (loading) {
    return (
      <div className={classes.loading}>
        <Loader size="lg" color="gold" />
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className={classes.errorContainer}>
        <span className={classes.errorEmoji}>😕</span>
        <h1 className={classes.errorTitle}>Campaign Not Found</h1>
        <p className={classes.errorMessage}>
          This campaign may have been removed or doesn't exist.
        </p>
        <Link href="/" className={classes.errorLink}>
          ← Back to Campaigns
        </Link>
      </div>
    );
  }

  const status = getCampaignStatus(campaign);
  const isEnded = status === "ended";
  const totalPrizes = campaign.products.reduce(
    (sum, p) => sum + p.totalCount,
    0,
  );

  return (
    <div className={classes.container}>
      <Link href="/" className={classes.backLink}>
        <IconArrowLeft size={16} />
        Back to Campaigns
      </Link>

      {/* Header */}
      <div className={classes.campaignHeader}>
        <h1 className={classes.campaignName}>{campaign.name}</h1>
        <div className={classes.campaignMeta}>
          <div className={classes.metaItem}>
            <IconCalendar size={16} />
            {formatDate(campaign.validFrom)} — {formatDate(campaign.validUntil)}
          </div>
          <div className={classes.metaItem}>
            <IconGift size={16} />
            {totalPrizes} prizes
          </div>
          <Badge
            size="sm"
            variant="light"
            color={isEnded ? "gray" : "green"}
            radius="md"
          >
            {isEnded ? "ENDED" : "🟢 LIVE"}
          </Badge>
        </div>
      </div>

      {isEnded && (
        <div className={classes.endedBanner}>
          ⚠️ This campaign has ended. You can no longer participate.
        </div>
      )}

      {/* Two column layout */}
      <div className={classes.layout}>
        <div className={classes.leftColumn}>
          {/* Prize Wheel */}
          <PrizeWheel
            products={campaign.products}
            targetIndex={wheelTarget}
            onSpinComplete={handleSpinComplete}
          />

          {/* Participate Form */}
          {!isEnded && (
            <ParticipateForm
              onSubmit={handleParticipate}
              disabled={hasParticipated}
            />
          )}
        </div>

        <div className={classes.rightColumn}>
          <WinnersList
            gifts={gifts}
            total={giftsTotal}
            loading={giftsLoading}
            onLoadMore={loadMoreGifts}
            hasMore={gifts.length < giftsTotal}
          />
        </div>
      </div>

      {/* Result Modal */}
      {showResult && resultGift && (
        <ResultModal gift={resultGift} onClose={handleCloseResult} />
      )}
    </div>
  );
}
