import { useState } from 'react';
import { useCreateSeason } from '../../hooks/api/useSeasons';

interface AddSeasonModalProps {
  isOpen: boolean;
  onClose: () => void;
  competitionId: string;
  competitionName: string;
}

const AddSeasonModal: React.FC<AddSeasonModalProps> = ({ isOpen, onClose, competitionId, competitionName }) => {
  const [label, setLabel] = useState('');
  const { mutateAsync: createSeason, isPending } = useCreateSeason();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  // 1. التأكد من الشكل العام (4 أرقام / 4 أرقام)
  const seasonRegex = /^(\d{4})\/(\d{4})$/;
  const match = label.match(seasonRegex);

  if (!match) {
    alert("Invalid format! Please use the format YYYY/YYYY (e.g., 2025/2026)");
    return;
  }

  // 2. التأكد من المنطق (السنة التانية = السنة الأولى + 1)
  const year1 = parseInt(match[1]);
  const year2 = parseInt(match[2]);

  if (year2 !== year1 + 1) {
    alert(`Invalid season! The second year must be ${year1 + 1} (e.g., ${year1}/${year1 + 1}).`);
    return;
  }

  try {
    await createSeason({ competitionId, label });
    setLabel('');
    onClose();
  } catch (error) {
    console.error('Failed to create season', error);
    alert('Failed to add season.');
  }
};

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-1 border-b border-gray-700 pb-2">Add Season</h2>
        <p className="text-gray-400 text-sm mb-6">for {competitionName}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Season Label</label>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. 2026/2027"
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
            />
          </div>
          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-700">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded text-gray-300 hover:bg-gray-700 transition-colors font-medium">Cancel</button>
            <button type="submit" disabled={isPending} className="px-4 py-2 rounded bg-green-600 hover:bg-green-500 text-white font-medium transition-colors disabled:opacity-50">
              {isPending ? 'Adding...' : 'Add Season'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSeasonModal;