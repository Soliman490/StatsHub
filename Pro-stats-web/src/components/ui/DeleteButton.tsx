interface DeleteButtonProps {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
  className?: string;
  confirmMessage?: string;
}

const DeleteButton: React.FC<DeleteButtonProps> = ({
  onClick,
  label = 'Delete',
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