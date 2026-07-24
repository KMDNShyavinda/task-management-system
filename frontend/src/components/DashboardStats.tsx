import { DashboardStats as Stats } from '../types';

interface Props {
  stats: Stats | null;
  isLoading: boolean;
}

const CARDS: { key: keyof Stats; label: string; accent: string }[] = [
  { key: 'total', label: 'Total Tasks', accent: 'accent-total' },
  { key: 'pending', label: 'Pending', accent: 'accent-pending' },
  { key: 'inProgress', label: 'In Progress', accent: 'accent-progress' },
  { key: 'completed', label: 'Completed', accent: 'accent-completed' },
  { key: 'overdue', label: 'Overdue', accent: 'accent-overdue' },
];

const DashboardStats = ({ stats, isLoading }: Props) => {
  return (
    <div className="stats-grid">
      {CARDS.map((card) => (
        <div className={`stat-card ${card.accent}`} key={card.key}>
          <span className="stat-label">{card.label}</span>
          <span className="stat-value">{isLoading || !stats ? '—' : stats[card.key]}</span>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;
