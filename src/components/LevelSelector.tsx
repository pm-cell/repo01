import React from 'react';
import { AnalysisLevel, SubscriptionStatus, SubscriptionTier, User } from '../types';
import { ANALYSIS_LEVELS } from '../constants';

interface LevelSelectorProps {
  selectedLevel: AnalysisLevel;
  onSelectLevel: (level: AnalysisLevel) => void;
  onUpgradeClick: (level: AnalysisLevel) => void;
  currentUser: User;
}

const LevelSelector: React.FC<LevelSelectorProps> = ({ selectedLevel, onSelectLevel, currentUser, onUpgradeClick }) => {
  const getButtonState = (level: AnalysisLevel) => {
    let disabled = false;
    let tooltip = '';
    const { subscription } = currentUser;
    let requiresUpgrade = false;

    if (level === AnalysisLevel.Free) {
        return { disabled, tooltip, requiresUpgrade };
    }

    if (subscription.status !== SubscriptionStatus.ACTIVE) {
      disabled = true;
      requiresUpgrade = true;
      tooltip = subscription.status === SubscriptionStatus.EXPIRED ? 'Twoja subskrypcja wygasła. Kliknij, aby odnowić.' : 'Wymagana jest aktywna subskrypcja. Kliknij, aby zobaczyć plany.';
    } else {
        if (level === AnalysisLevel.Simple && subscription.tier !== SubscriptionTier.SIMPLE && subscription.tier !== SubscriptionTier.PROFESSIONAL) {
            disabled = true;
            requiresUpgrade = true;
            tooltip = 'Wymaga subskrypcji Prostej lub Profesjonalnej. Kliknij, aby ulepszyć.';
        }
        if (level === AnalysisLevel.Professional && subscription.tier !== SubscriptionTier.PROFESSIONAL) {
            disabled = true;
            requiresUpgrade = true;
            tooltip = 'Wymaga subskrypcji Profesjonalnej. Kliknij, aby ulepszyć.';
        }
    }
    
    return { disabled, tooltip, requiresUpgrade };
  };

  const handleClick = (level: AnalysisLevel) => {
    const { disabled, requiresUpgrade } = getButtonState(level);
    if(disabled && requiresUpgrade) {
        onUpgradeClick(level);
    } else if (!disabled) {
        onSelectLevel(level);
    }
  }

  return (
    <div className="flex justify-center mb-8">
      <div className="flex p-1 bg-gray-200 rounded-full">
        {ANALYSIS_LEVELS.map((level) => {
          const { disabled, tooltip } = getButtonState(level);
          return (
            <div key={level} className="relative">
              <button
                onClick={() => handleClick(level)}
                className={`px-4 sm:px-8 py-2 text-sm sm:text-base font-semibold rounded-full transition-colors duration-300 ${
                  selectedLevel === level
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-300'
                } ${disabled ? 'opacity-50 cursor-pointer' : ''}`} // cursor-pointer to allow clicks for upgrade
                title={tooltip}
              >
                {level}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LevelSelector;
