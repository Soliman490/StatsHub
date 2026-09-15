interface UpdateButtonProps {
  onClick: () => void;
  label?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

const PencilIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
  </svg>
);

const UpdateButton: React.FC<UpdateButtonProps> = ({
  onClick,
  label = <PencilIcon />,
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