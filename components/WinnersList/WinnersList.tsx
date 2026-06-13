'use client';

import { Loader } from '@mantine/core';
import type { Gift } from '../../lib/types';
import classes from './WinnersList.module.css';

interface WinnersListProps {
  gifts: Gift[];
  total: number;
  loading?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

function maskName(name: string): string {
  if (name.length <= 3) return name[0] + '***';
  return name.slice(0, 2) + '***' + name.slice(-1);
}

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function WinnersList({ gifts, total, loading, onLoadMore, hasMore }: WinnersListProps) {
  // Only show winners
  const winners = gifts.filter((g) => g.won && g.productSnapshot);

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>🏆 Recent Winners</h3>
        <span className={classes.count}>
          {total} {total === 1 ? 'participant' : 'participants'}
        </span>
      </div>

      <div className={classes.list}>
        {winners.length === 0 && !loading && (
          <div className={classes.emptyState}>
            <span className={classes.emptyIcon}>🎲</span>
            No winners yet. Be the first!
          </div>
        )}

        {winners.map((gift) => (
          <div key={gift._id} className={classes.giftItem}>
            {gift.productSnapshot?.thumbUrl ? (
              <img
                src={gift.productSnapshot.thumbUrl}
                alt={gift.productSnapshot.name}
                className={classes.productThumb}
              />
            ) : (
              <div className={classes.noThumb}>🎁</div>
            )}

            <div className={classes.giftInfo}>
              <div className={classes.winnerName}>
                {maskName(gift.participantName)}
              </div>
              <div className={classes.productName}>
                Won {gift.productSnapshot?.name}
              </div>
            </div>

            <div className={classes.timeAgo}>{timeAgo(gift.createdAt)}</div>
          </div>
        ))}

        {loading && (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Loader size="sm" color="gold" />
          </div>
        )}
      </div>

      {hasMore && !loading && (
        <div className={classes.loadMore} onClick={onLoadMore}>
          Load More
        </div>
      )}
    </div>
  );
}
