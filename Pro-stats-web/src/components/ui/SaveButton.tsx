interface SaveButtonProps {
  onClick?: () => void;
  label?: string;
  loadingLabel?: string;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}

const SaveButton: React.FC<SaveButtonProps> = ({
  onClick,
  label = 'Save',
  loadingLabel = 'Saving...',
  isLoading = false,
  disabled = false,
  className = '',
  type = 'button',
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`px-4 py-2 bg-green-600 text-white rounded hover:bg-green-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {isLoading ? loadingLabel : label}
    </button>
  );
};

export default SaveButton;