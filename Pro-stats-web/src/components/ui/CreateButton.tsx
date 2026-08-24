interface CreateButtonProps {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

const CreateButton: React.FC<CreateButtonProps> = ({
  onClick,
  label = '+ Add New Player',
  disabled = false,
  className = '',
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`bg-green-600 hover:bg-green-500 text-white px-6 py-3 rounded-lg font-medium transition-colors shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      <span className="text-xl">+</span> {label}
    </button>
  );
};

export default CreateButton;