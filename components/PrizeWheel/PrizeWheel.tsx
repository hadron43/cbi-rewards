"use client";

import { PieChart } from "@mantine/charts";
import {
  Modal,
  HoverCard,
  Group,
  Stack,
  Text,
  Title,
  Badge,
  Button,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useEffect, useRef, useState } from "react";
import type { Product } from "../../lib/types";
import classes from "./PrizeWheel.module.css";

// Vibrant, distinct colors for wheel segments
const SEGMENT_COLORS = [
  "#E6B800", // Gold
  "#A78BFA", // Purple
  "#38BDF8", // Sky blue
  "#F472B6", // Pink
  "#34D399", // Emerald
  "#FB923C", // Orange
  "#F87171", // Red
  "#2DD4BF", // Teal
  "#FBBF24", // Amber
  "#818CF8", // Indigo
];

interface PrizeWheelProps {
  products: Product[];
  /** When set, wheel spins and lands on this index. null = no result yet, -1 = lost */
  targetIndex: number | null;
  onSpinComplete?: () => void;
}

export function PrizeWheel({
  products,
  targetIndex,
  onSpinComplete,
}: PrizeWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const animationRef = useRef<number | null>(null);
  const hasSpun = useRef(false);
  const isMobile = useMediaQuery("(max-width: 480px)");
  const size = isMobile ? 280 : 340;

  // Selected item for the modal
  const [selectedProduct, setSelectedProduct] = useState<
    Product | { isNoPrize: boolean; name: string } | null
  >(null);

  // Include a "No Prize" segment — its probability is 1 - sum(product probabilities)
  const totalProductProb = products.reduce((s, p) => s + p.probability, 0);
  const noPrizeProbability = Math.max(0, 1 - totalProductProb);

  interface Segment {
    label: string;
    probability: number;
    color: string;
    isNoPrize: boolean;
  }

  const segments: Segment[] = [
    ...products.map((p, i) => ({
      label: p.name,
      probability: p.probability,
      color: SEGMENT_COLORS[i % SEGMENT_COLORS.length],
      isNoPrize: false,
    })),
    ...(noPrizeProbability > 0.001
      ? [
          {
            label: "Better Luck Next Time",
            probability: noPrizeProbability,
            color: "#374151",
            isNoPrize: true,
          },
        ]
      : []),
  ];

  const chartData = segments.map((seg) => ({
    name: seg.label,
    value: 1, // Make all sections equal size
    color: seg.color,
    isNoPrize: seg.isNoPrize,
    thumbUrl: products.find((p) => p.name === seg.label)?.thumbUrl,
  }));

  // Spin animation when targetIndex changes
  useEffect(() => {
    if (targetIndex === null || hasSpun.current) return;
    hasSpun.current = true;

    setIsSpinning(true);

    // Calculate target angle
    // targetIndex = -1 means lost → land on the "no prize" segment
    const actualIndex = targetIndex === -1 ? products.length : targetIndex;

    // Calculate the angle to land at the center of the target segment
    // Since all slices are equal size, each covers (360 / segments.length) degrees
    const sliceAngle = 360 / segments.length;
    // Add a small random jitter (±30% of slice) so it doesn't always land dead-center
    const jitter = (Math.random() - 0.5) * sliceAngle * 0.6;
    const targetAngle = actualIndex * sliceAngle + sliceAngle / 2 + jitter;

    // Spin multiple full rotations + land on target
    // The pointer is at top (0°). The wheel rotates clockwise.
    // To land segment at top, we need: rotation = -(targetAngle) + 360*N
    const fullRotations = 5 + Math.floor(Math.random() * 4); // 5-8 full rotations (must be integer!)
    const finalRotation = -targetAngle + fullRotations * 360;

    const duration = 4000 + Math.random() * 1000; // 4-5 seconds
    const startTime = performance.now();
    const startRotation = rotation;

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutCubic(progress);

      const currentRot =
        startRotation + (finalRotation - startRotation) * eased;
      setRotation(currentRot);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        onSpinComplete?.();
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [targetIndex]);

  const renderCustomLabel = (props: any) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, payload, index } =
      props;
    const RADIAN = Math.PI / 180;

    // Position the image inside the segment
    const radius = innerRadius + (outerRadius - innerRadius) * 0.6;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    const isNoPrize = payload?.isNoPrize;
    const thumbUrl = payload?.thumbUrl;
    const imgSize = isMobile ? 48 : 72;

    const product = !isNoPrize
      ? products.find((p) => p.name === payload?.name)
      : null;

    const dropdownContent = product ? (
      <Group gap="sm" align="flex-start">
        <img
          src={product.thumbUrl}
          alt={product.name}
          style={{
            width: 60,
            height: 60,
            borderRadius: 8,
            objectFit: "cover",
            border: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        />
        <div style={{ flex: 1 }}>
          <Text size="sm" fw={700} style={{ color: "#fff" }}>
            {product.name}
          </Text>
          <Text size="xs" color="yellow" fw={600} mt={2}>
            Value: ₹{product.sellingPrice.toLocaleString()}
          </Text>
          <Text size="xs" color="dimmed" mt={4}>
            {(product.probability * 100).toFixed(1)}% chance •{" "}
            {product.availableCount} left
          </Text>
        </div>
      </Group>
    ) : (
      <Stack gap={4}>
        <Text size="sm" fw={700} style={{ color: "#fff" }}>
          Better Luck Next Time 😢
        </Text>
        <Text size="xs" color="dimmed">
          A non-prize segment of the wheel. Landing here means no prize is won.
        </Text>
      </Stack>
    );

    const handleLabelClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (product) {
        setSelectedProduct(product);
      } else {
        setSelectedProduct({
          isNoPrize: true,
          name: payload?.name || "Better Luck Next Time",
        });
      }
    };

    return (
      <g key={index} style={{ cursor: "pointer" }} onClick={handleLabelClick}>
        <HoverCard
          width={280}
          shadow="md"
          openDelay={200}
          closeDelay={100}
          withinPortal
        >
          <HoverCard.Target>
            <g>
              <circle
                cx={x}
                cy={y}
                r={imgSize / 2 + 1}
                fill="#1a1a2e"
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth={1}
              />
              {!isNoPrize && thumbUrl ? (
                <image
                  x={x - imgSize / 2}
                  y={y - imgSize / 2}
                  width={imgSize}
                  height={imgSize}
                  href={thumbUrl}
                  style={{ clipPath: "circle(50%)" }}
                />
              ) : (
                <text
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={isMobile ? "18px" : "24px"}
                  fill="#fff"
                >
                  😢
                </text>
              )}
            </g>
          </HoverCard.Target>
          <HoverCard.Dropdown
            style={{
              background: "rgba(26, 26, 46, 0.95)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(10px)",
              color: "#fff",
            }}
          >
            {dropdownContent}
          </HoverCard.Dropdown>
        </HoverCard>
      </g>
    );
  };

  return (
    <div className={classes.wheelContainer}>
      <div className={classes.wheelWrapper}>
        <div className={classes.pointer} />
        <div
          className={`${classes.wheelChart} ${isSpinning ? classes.spinning : ""}`}
          style={{
            width: size,
            height: size,
            transform: `rotate(${rotation}deg)`,
            transformOrigin: "center center",
          }}
        >
          <PieChart
            data={chartData}
            size={size}
            withTooltip={false}
            strokeWidth={2}
            strokeColor="#0a0a1a"
            startAngle={90}
            endAngle={-270}
            pieProps={{
              label: renderCustomLabel,
              isAnimationActive: false,
            }}
            cellProps={(item: any) => ({
              style: { cursor: "pointer" },
              onClick: () => {
                const product = !item.isNoPrize
                  ? products.find((p) => p.name === item.name)
                  : null;
                if (product) {
                  setSelectedProduct(product);
                } else {
                  setSelectedProduct({ isNoPrize: true, name: item.name });
                }
              },
            })}
          />
        </div>
        <div className={classes.centerCircle}>🎯</div>
      </div>

      <div className={classes.legendContainer}>
        {segments.map((seg, i) => {
          const product = !seg.isNoPrize
            ? products.find((p) => p.name === seg.label)
            : null;

          return (
            <HoverCard
              width={280}
              shadow="md"
              key={i}
              openDelay={200}
              closeDelay={100}
            >
              <HoverCard.Target>
                <div
                  className={classes.legendItem}
                  onClick={() => {
                    if (product) {
                      setSelectedProduct(product);
                    } else {
                      setSelectedProduct({ isNoPrize: true, name: seg.label });
                    }
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <div
                    className={classes.legendDot}
                    style={{ background: seg.color }}
                  />
                  <span>{seg.label}</span>
                </div>
              </HoverCard.Target>
              <HoverCard.Dropdown
                style={{
                  background: "rgba(26, 26, 46, 0.95)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  backdropFilter: "blur(10px)",
                  color: "#fff",
                }}
              >
                {product ? (
                  <Group gap="sm" align="flex-start">
                    <img
                      src={product.thumbUrl}
                      alt={product.name}
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 8,
                        objectFit: "cover",
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <Text size="sm" fw={700} style={{ color: "#fff" }}>
                        {product.name}
                      </Text>
                      <Text size="xs" color="yellow" fw={600} mt={2}>
                        Value: ₹{product.sellingPrice.toLocaleString()}
                      </Text>
                      <Text size="xs" color="dimmed" mt={4}>
                        {(product.probability * 100).toFixed(1)}% chance •{" "}
                        {product.availableCount} left
                      </Text>
                    </div>
                  </Group>
                ) : (
                  <Stack gap={4}>
                    <Text size="sm" fw={700} style={{ color: "#fff" }}>
                      Better Luck Next Time 😢
                    </Text>
                    <Text size="xs" color="dimmed">
                      A non-prize segment of the wheel. Landing here means no
                      prize is won.
                    </Text>
                  </Stack>
                )}
              </HoverCard.Dropdown>
            </HoverCard>
          );
        })}
      </div>

      <Modal
        opened={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        title={
          selectedProduct && "isNoPrize" in selectedProduct
            ? "Better Luck Next Time"
            : "🎁 Reward Details"
        }
        centered
        overlayProps={{
          backgroundOpacity: 0.55,
          blur: 3,
        }}
        styles={{
          content: {
            background: "rgba(26, 26, 46, 0.95)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            backdropFilter: "blur(20px)",
            color: "#fff",
          },
          header: {
            background: "transparent",
            color: "#fff",
          },
        }}
      >
        {selectedProduct &&
          ("isNoPrize" in selectedProduct ? (
            <Stack gap="md" align="center">
              <div style={{ fontSize: "4rem" }}>😢</div>
              <Title order={3} ta="center" style={{ color: "#fff" }}>
                No Prize Won
              </Title>
              <Text size="sm" ta="center" color="dimmed">
                Landing on this segment means you did not win a reward this
                time. You can try again in other active campaigns!
              </Text>
              <Button
                onClick={() => setSelectedProduct(null)}
                fullWidth
                mt="md"
              >
                Close
              </Button>
            </Stack>
          ) : (
            <Stack gap="md" align="center">
              <div
                style={{
                  position: "relative",
                  width: 140,
                  height: 140,
                  borderRadius: 16,
                  overflow: "hidden",
                  border: "2px solid #e6b800",
                }}
              >
                <img
                  src={selectedProduct.thumbUrl}
                  alt={selectedProduct.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
              <Title order={3} ta="center" style={{ color: "#fff" }}>
                {selectedProduct.name}
              </Title>
              <Badge size="lg" color="yellow" variant="filled">
                Value: ₹{selectedProduct.sellingPrice.toLocaleString()}
              </Badge>
              <Group grow style={{ width: "100%" }} mt="sm">
                <Stack gap={2} align="center">
                  <Text size="xs" color="dimmed">
                    Win Chance
                  </Text>
                  <Text size="md" fw={700} style={{ color: "#e6b800" }}>
                    {(selectedProduct.probability * 100).toFixed(1)}%
                  </Text>
                </Stack>
                <Stack gap={2} align="center">
                  <Text size="xs" color="dimmed">
                    Left / Total
                  </Text>
                  <Text size="md" fw={700}>
                    {selectedProduct.availableCount} /{" "}
                    {selectedProduct.totalCount}
                  </Text>
                </Stack>
              </Group>
              {selectedProduct.link && (
                <Button
                  component="a"
                  href={selectedProduct.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  fullWidth
                  variant="gradient"
                  gradient={{ from: "#e6b800", to: "#ffcc00" }}
                  mt="md"
                >
                  View Product Details
                </Button>
              )}
            </Stack>
          ))}
      </Modal>
    </div>
  );
}
