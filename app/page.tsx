"use client";

import { Carousel } from "@mantine/carousel";
import { Loader } from "@mantine/core";
import { useEffect, useState } from "react";
import { CampaignCard } from "../components/CampaignCard/CampaignCard";
import { getCampaigns } from "../lib/api";

import type { Campaign } from "../lib/types";
import { getCampaignStatus } from "../lib/types";
import classes from "./page.module.css";

export default function HomePage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getCampaigns(1, 50);
        setCampaigns(data.items);
      } catch (err) {
        console.error("Failed to load campaigns", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className={classes.loading}>
        <Loader size="lg" color="gold" />
      </div>
    );
  }

  const activeCampaigns = campaigns.filter(
    (c) =>
      getCampaignStatus(c) === "active" || getCampaignStatus(c) === "upcoming",
  );
  const pastCampaigns = campaigns.filter(
    (c) => getCampaignStatus(c) === "ended",
  );

  return (
    <>
      {/* Hero */}
      <section className={classes.hero}>
        <h1 className={classes.heroTitle}>Spin & Win</h1>
        <p className={classes.heroSubtitle}>
          Participate in exciting reward campaigns. Enter your code, spin the
          wheel, and win amazing prizes!
        </p>
      </section>

      {/* Active Campaigns */}
      <section className={classes.section}>
        <div className={classes.sectionHeader}>
          <h2 className={classes.sectionTitle}>🔥 Live Campaigns</h2>
          <div className={classes.sectionLine} />
        </div>

        <div className={classes.carouselWrapper}>
          {activeCampaigns.length > 0 ? (
            <Carousel
              slideSize={{ base: "100%", sm: "50%", md: "33.333%" }}
              slideGap="lg"
              emblaOptions={{
                align: "start",
                loop: activeCampaigns.length > 3,
              }}
              withIndicators
              styles={{
                indicator: {
                  background: "rgba(255, 255, 255, 0.2)",
                  "&[dataActive]": { background: "#e6b800" },
                },
                control: {
                  background: "rgba(255, 255, 255, 0.06)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  color: "#fff",
                  backdropFilter: "blur(10px)",
                  "&:hover": { background: "rgba(255, 255, 255, 0.12)" },
                },
              }}
            >
              {activeCampaigns.map((campaign) => (
                <Carousel.Slide key={campaign._id}>
                  <CampaignCard campaign={campaign} />
                </Carousel.Slide>
              ))}
            </Carousel>
          ) : (
            <div className={classes.emptyState}>
              <span className={classes.emptyIcon}>📭</span>
              No active campaigns right now. Check back soon!
            </div>
          )}
        </div>
      </section>

      {/* Past Campaigns */}
      {pastCampaigns.length > 0 && (
        <section className={classes.section}>
          <div className={classes.sectionHeader}>
            <h2 className={classes.sectionTitle}>📜 Past Campaigns</h2>
            <div className={classes.sectionLine} />
          </div>

          <div className={classes.carouselWrapper}>
            <Carousel
              slideSize={{ base: "100%", sm: "50%", md: "33.333%" }}
              slideGap="lg"
              emblaOptions={{ align: "start", loop: pastCampaigns.length > 3 }}
              styles={{
                control: {
                  background: "rgba(255, 255, 255, 0.04)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                  color: "rgba(255, 255, 255, 0.4)",
                  "&:hover": { background: "rgba(255, 255, 255, 0.08)" },
                },
              }}
            >
              {pastCampaigns.map((campaign) => (
                <Carousel.Slide key={campaign._id}>
                  <CampaignCard campaign={campaign} />
                </Carousel.Slide>
              ))}
            </Carousel>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className={classes.footer}>
        <p>CBI Rewards © {new Date().getFullYear()}. All rights reserved.</p>
      </footer>
    </>
  );
}
