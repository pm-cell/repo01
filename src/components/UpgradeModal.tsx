import React from 'react';
import { AnalysisLevel, SubscriptionTier } from '../types';
import { SUBSCRIPTION_PLANS } from '../constants';
import { SparklesIcon } from './common/IconComponents';

interface UpgradeModalProps {
  level: AnalysisLevel;
  onClose: () => void;
  salesLink: string;
}

const UpgradeModal: React.FC<UpgradeModalProps> = ({ level, onClose, salesLink }) => {
  const targetTier = level === AnalysisLevel.Simple ? SubscriptionTier.SIMPLE : SubscriptionTier.PROFESSIONAL;
  
  const relevantPlan = Object.values(SUBSCRIPTION_PLANS).find(plan => plan.tier === targetTier);

  if (!relevantPlan) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 sm:p-8 text-center">
        <SparklesIcon className="w-12 h-12 text-blue-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Odblokuj {level}
        </h2>
        <p className="text-gray-600 mb-6">
          Przejdź na wyższy plan, aby uzyskać dostęp do zaawansowanych funkcji i dokładniejszych analiz.
        </p>
        
        <div className="bg-gray-50 p-4 rounded-lg text-left mb-6">
            <h3 className="font-semibold text-gray-800 mb-2">Kluczowe funkcje tego planu:</h3>
            <ul className="list-disc list-inside space-y-1 text-gray-700">
                {relevantPlan.features.map((feature, index) => <li key={index}>{feature}</li>)}
            </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={onClose} className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors">
            Może później
          </button>
          <a
            href={salesLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors text-center"
          >
            Kup Teraz
          </a>
        </div>
      </div>
    </div>
  );
};

export default UpgradeModal;
