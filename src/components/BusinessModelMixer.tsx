import React from 'react';
import { BusinessModel } from '../types';

interface BusinessModelMixerProps {
  value: { [key in BusinessModel]: number };
  onChange: (newValue: { [key in BusinessModel]: number }) => void;
}

const BusinessModelMixer: React.FC<BusinessModelMixerProps> = ({ value, onChange }) => {
  const models = Object.values(BusinessModel);

  const handleSliderChange = (modelChanged: BusinessModel, newValue: number) => {
    const oldValue = value[modelChanged];
    const diff = newValue - oldValue;

    let updatedMix = { ...value, [modelChanged]: newValue };

    // Distribute the difference among other sliders
    const otherModels = models.filter(m => m !== modelChanged);
    let totalOfOthers = otherModels.reduce((sum, m) => sum + value[m], 0);

    if (totalOfOthers > 0) {
      let remainingDiff = diff;
      for (const model of otherModels) {
        const proportion = value[model] / totalOfOthers;
        let change = remainingDiff * proportion;
        
        let newModelValue = updatedMix[model] - change;
        if(newModelValue < 0) {
            change += newModelValue; // only subtract what is available
            newModelValue = 0;
        }
        updatedMix[model] = newModelValue;
      }
    }
    
    // Final check to ensure sum is 100 due to rounding
    let currentSum = Object.values(updatedMix).reduce((sum, val) => sum + val, 0);
    const roundingError = 100 - currentSum;
    
    // Apply rounding error to the largest value that is not the one being changed
    if (Math.abs(roundingError) > 0.01) {
        const modelToAdjust = otherModels
            .map(m => ({ model: m, value: updatedMix[m] }))
            .sort((a,b) => b.value - a.value)[0]?.model || modelChanged;

        updatedMix[modelToAdjust] += roundingError;
    }
    
    // Clamp values between 0 and 100
    const finalMix = Object.fromEntries(
        Object.entries(updatedMix).map(([model, val]) => [model, Math.max(0, Math.min(100, val))])
    ) as { [key in BusinessModel]: number };
    
    // Recalculate sum and adjust the last item to be exactly 100
    let finalSum = Object.values(finalMix).reduce((sum, v) => sum + v, 0);
    finalMix[models[models.length-1]] += (100 - finalSum);


    onChange(finalMix);
  };

  return (
    <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
      {models.map(model => (
        <div key={model}>
          <label className="block text-sm font-medium text-gray-600">{model}</label>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={value[model]}
              onChange={(e) => handleSliderChange(model, parseInt(e.target.value, 10))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-semibold text-blue-600 w-16 text-right">{Math.round(value[model])}%</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BusinessModelMixer;
