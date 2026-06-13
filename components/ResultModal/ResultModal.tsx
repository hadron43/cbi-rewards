'use client';

import { useEffect, useState } from 'react';
import type { Gift } from '../../lib/types';
import classes from './ResultModal.module.css';

interface ResultModalProps {
  gift: Gift;
  onClose: () => void;
}

const CONFETTI_COLORS = [
  '#E6B800', '#A78BFA', '#38BDF8', '#F472B6',
  '#34D399', '#FB923C', '#FBBF24', '#818CF8',
];

function Confetti() {
  const pieces = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 2 + Math.random() * 2,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    size: 6 + Math.random() * 8,
    shape: Math.random() > 0.5 ? '50%' : '2px',
  }));

  return (
    <div className={classes.confettiContainer}>
      {pieces.map((p) => (
        <div
          key={p.id}
          className={classes.confetti}
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            backgroundColor: p.color,
            width: `${p.size}px`,
            height: `${p.size}px`,
            borderRadius: p.shape,
          }}
        />
      ))}
    </div>
  );
}

export function ResultModal({ gift, onClose }: ResultModalProps) {
  const [visible, setVisible] = useState(true);
  const won = gift.won && gift.productSnapshot;

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300);
  };

  // Close on escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  if (!visible) return null;

  return (
    <>
      {won && <Confetti />}
      <div className={classes.overlay} onClick={handleClose}>
        <div
          className={`${classes.modal} ${won ? classes.winModal : classes.loseModal}`}
          onClick={(e) => e.stopPropagation()}
        >
          <span className={classes.emoji}>{won ? '🎉' : '😔'}</span>

          <h2 className={`${classes.title} ${won ? classes.winTitle : classes.loseTitle}`}>
            {won ? 'Congratulations!' : 'Better Luck Next Time!'}
          </h2>

          <p className={classes.description}>
            {won
              ? `You've won an amazing prize! Claim your reward below.`
              : `Don't worry, there are still more chances to win. Keep trying!`}
          </p>

          {won && gift.productSnapshot && (
            <div className={classes.productCard}>
              <img
                src={gift.productSnapshot.thumbUrl}
                alt={gift.productSnapshot.name}
                className={classes.productImage}
              />
              <div className={classes.productInfo}>
                <div className={classes.productName}>{gift.productSnapshot.name}</div>
                <div className={classes.productPrice}>
                  Worth ₹{gift.productSnapshot.sellingPrice.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          )}

          {won && gift.productSnapshot?.link && (
            <a
              href={gift.productSnapshot.link}
              target="_blank"
              rel="noopener noreferrer"
              className={classes.claimButton}
            >
              🎁 Claim Your Prize
            </a>
          )}

          <button className={classes.closeButton} onClick={handleClose}>
            {won ? 'Close' : 'Try Again'}
          </button>
        </div>
      </div>
    </>
  );
}
