interface DeleteButtonProps {
  onClick: () => void;
  label?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  confirmMessage?: string;
}

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
  </svg>
);

const DeleteButton: React.FC<DeleteButtonProps> = ({
  onClick,
  label = <TrashIcon />,
  disabled = false,
  className = '',
  confirmMessage = 'Are you sure? This cannot be undone.',
}) => {
  const handleClick = () => {
    if (window.confirm(confirmMessage)) {
      onClick();
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`bg-red-600/20 hover:bg-red-600/40 text-red-400 border border-red-600/50 px-3 py-1.5 rounded-md text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {label}
    </button>
  );
};

export default DeleteButton;