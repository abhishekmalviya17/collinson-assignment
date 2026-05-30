import { render, screen } from '@testing-library/react';
import { ActivityRecommendations } from './ActivityRecommendations';
import type { RankingResult } from '@/lib/activities/types';

const RANKING: RankingResult = {
  overall: [
    { activity: 'skiing', score: 88, reasons: ['Fresh snowfall'] },
    { activity: 'indoor_sightseeing', score: 60, reasons: ['Snowy — cozy indoors'] },
    { activity: 'outdoor_sightseeing', score: 30, reasons: ['Too cold to wander'] },
    { activity: 'surfing', score: 10, reasons: ['Too cold for surfing'] },
  ],
  perDay: [],
};

describe('ActivityRecommendations', () => {
  it('renders activities in ranked order with #1 first', () => {
    render(<ActivityRecommendations ranking={RANKING} />);
    // One meter per activity card, rendered in ranked order.
    const meters = screen.getAllByRole('meter');
    expect(meters).toHaveLength(4);
    expect(meters[0]).toHaveAttribute('aria-label', 'Skiing suitability');
    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Skiing' }),
    ).toBeInTheDocument();
  });

  it('shows each activity score and its reasons', () => {
    render(<ActivityRecommendations ranking={RANKING} />);
    expect(screen.getByText('88')).toBeInTheDocument();
    expect(screen.getByText('Fresh snowfall')).toBeInTheDocument();
  });

  it('exposes scores as accessible meters', () => {
    render(<ActivityRecommendations ranking={RANKING} />);
    const meters = screen.getAllByRole('meter');
    expect(meters).toHaveLength(4);
    expect(meters[0]).toHaveAttribute('aria-valuenow', '88');
  });
});
