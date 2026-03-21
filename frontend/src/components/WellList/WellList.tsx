import React, { useState, useEffect } from 'react';
import { Well } from '../../types';
import { wellService } from '../../services/api';

interface WellListProps {
  selectedWellId?: string;
  onWellSelect: (well: Well) => void;
}

const WellList: React.FC<WellListProps> = ({ selectedWellId, onWellSelect }) => {
  const [wells, setWells] = useState<Well[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWells = async () => {
      try {
        const wellsData = await wellService.getAllWells();
        setWells(wellsData);
      } catch (error) {
        console.error('Error fetching wells:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchWells();
  }, []);

  if (loading) {
    return (
      <div className="p-3 space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-2 space-y-1">
      {wells.map((well) => (
        <button
          key={well.id}
          onClick={() => onWellSelect(well)}
          className={`w-full text-left px-3 py-2.5 rounded-md transition-colors cursor-pointer
            ${
              selectedWellId === well.id
                ? 'bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700'
                : 'hover:bg-gray-50 dark:hover:bg-gray-800/50 border border-transparent'
            }`}
        >
          <div className="font-semibold text-sm text-gray-800 dark:text-gray-200 truncate">
            {well.name}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Depth: {well.depth.toLocaleString()} ft
          </div>
        </button>
      ))}
    </div>
  );
};

export default WellList;
