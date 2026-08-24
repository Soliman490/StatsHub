interface UpdateButtonProps {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

const UpdateButton: React.FC<UpdateButtonProps> = ({
  onClick,
  label = 'Edit',
  disabled = false,
  className = '',
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`bg-green-600/20 hover:bg-green-600/40 text-green-400 border border-green-600/50 px-3 py-1.5 rounded-md text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {label}
    </button>
  );
};

export default UpdateButton;