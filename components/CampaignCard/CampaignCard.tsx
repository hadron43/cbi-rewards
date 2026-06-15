"use client";

import { Badge } from "@mantine/core";
import { IconCalendar } from "@tabler/icons-react";
import Link from "next/link";
import type { Campaign, CampaignStatus } from "../../lib/types";
import { getCampaignStatus } from "../../lib/types";
import classes from "./CampaignCard.module.css";

interface CampaignCardProps {
  campaign: Campaign;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const STATUS_CONFIG: Record<CampaignStatus, { label: string; color: string }> =
  {
    active: { label: "🟢 LIVE", color: "green" },
    upcoming: { label: "🔵 UPCOMING", color: "blue" },
    ended: { label: "ENDED", color: "gray" },
  };

export function CampaignCard({ campaign }: CampaignCardProps) {
  const status = getCampaignStatus(campaign);
  const config = STATUS_CONFIG[status];
  const isEnded = status === "ended";
  const maxThumbs = 4;
  const extraProducts = campaign.products.length - maxThumbs;
  const totalPrizes = campaign.products.reduce(
    (sum, p) => sum + p.totalCount,
    0,
  );

  const cardContent = (
    <div className={`${classes.card} ${isEnded ? classes.endedCard : ""}`}>
      <div>
        <div className={classes.statusBadge}>
          <Badge
            size="sm"
            variant="light"
            color={config.color}
            radius="md"
            styles={{
              root: {
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                fontWeight: 700,
              },
            }}
          >
            {config.label}
          </Badge>
        </div>

        <h3 className={classes.campaignName}>{campaign.name}</h3>

        <div className={classes.dateRange}>
          <IconCalendar size={14} stroke={1.5} />
          {formatDate(campaign.validFrom)} — {formatDate(campaign.validUntil)}
        </div>

        <div className={classes.productsPreview}>
          {campaign.products.slice(0, maxThumbs).map((product) => (
            <img
              key={product._id}
              src={product.thumbUrl}
              alt={product.name}
              className={classes.productThumb}
            />
          ))}
          {extraProducts > 0 && (
            <div className={classes.moreProducts}>+{extraProducts}</div>
          )}
        </div>
      </div>

      <div className={classes.footer}>
        <div className={classes.prizeCount}>
          <span className={classes.prizeCountNumber}>{totalPrizes}</span> prizes
        </div>
        {!isEnded && <div className={classes.enterButton}>Enter Now →</div>}
      </div>
    </div>
  );

  if (isEnded) {
    return cardContent;
  }

  return (
    <Link href={`/campaign/${campaign._id}`} style={{ textDecoration: "none" }}>
      {cardContent}
    </Link>
  );
}
