import type { Status } from '../../types/common';

const icons: Record<Status, string> = {
  pending:   'schedule',
  running:   'sync',
  completed: 'check_circle',
  failed:    'error',
};

const colors: Record<Status, string> = {
  pending:   'text-[#c4c6d0]',
  running:   'text-[#b7c4ff] animate-spin',
  completed: 'text-[#6dd58c]',
  failed:    'text-[#ffb4ab]',
};

export function StatusIcon({ status, size = 20 }: { status: Status; size?: number }) {
  return (
    <span
      className={`material-symbols-outlined ${colors[status]}`}
      style={{ fontSize: size }}
    >
      {icons[status]}
    </span>
  );
}
