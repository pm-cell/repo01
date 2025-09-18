import React, { useState } from 'react';
import { User, Subscription, SubscriptionPlanName, SubscriptionTier, SubscriptionStatus } from '../../types';
import { SUBSCRIPTION_PLANS } from '../../constants';

interface UserRowProps {
  user: User;
  onUpdate: (user: User) => void;
  onGeneratePassword: (userId: number) => void;
}

export const UserRow: React.FC<UserRowProps> = ({ user, onUpdate, onGeneratePassword }) => {
  const [daysToAdd, setDaysToAdd] = useState(30);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanName | ''>(user.subscription.planName || '');

  const handleUpdateSubscription = () => {
    if (!selectedPlan) return;
    
    const planDetails = SUBSCRIPTION_PLANS[selectedPlan];
    const today = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(today.getDate() + planDetails.durationDays);

    const newSubscription: Subscription = {
        planName: selectedPlan,
        status: SubscriptionStatus.ACTIVE,
        startDate: today.toISOString(),
        expiryDate: expiryDate.toISOString(),
        tier: planDetails.tier
    };
    onUpdate({ ...user, subscription: newSubscription });
  };
  
  const handleAddDays = () => {
    const currentExpiry = user.subscription.expiryDate ? new Date(user.subscription.expiryDate) : new Date();
    if(user.subscription.status === SubscriptionStatus.EXPIRED || user.subscription.status === SubscriptionStatus.NONE) {
        currentExpiry.setTime(new Date().getTime());
    }
    
    currentExpiry.setDate(currentExpiry.getDate() + daysToAdd);

    const newSubscription: Subscription = {
        ...user.subscription,
        expiryDate: currentExpiry.toISOString(),
        status: SubscriptionStatus.ACTIVE,
    };
    onUpdate({ ...user, subscription: newSubscription });
  };
  
  const currentPlanName = user.subscription.planName ? SUBSCRIPTION_PLANS[user.subscription.planName].name : "Brak";
  const expiryDate = user.subscription.expiryDate ? new Date(user.subscription.expiryDate).toLocaleDateString('pl-PL') : 'N/A';

  const statusMap: Record<SubscriptionStatus, {text: string, color: string}> = {
      [SubscriptionStatus.ACTIVE]: { text: 'Aktywna', color: 'bg-green-100 text-green-800' },
      [SubscriptionStatus.EXPIRED]: { text: 'Wygasła', color: 'bg-red-100 text-red-800' },
      [SubscriptionStatus.NONE]: { text: 'Brak', color: 'bg-gray-100 text-gray-800' },
  }
  const statusInfo = statusMap[user.subscription.status];

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.email}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{currentPlanName}</td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusInfo.color}`}>
          {statusInfo.text}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{expiryDate}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-y-2 sm:space-y-0 sm:space-x-2">
        <div className="flex flex-col sm:flex-row gap-2">
            {/* Change Plan */}
            <select value={selectedPlan} onChange={e => setSelectedPlan(e.target.value as SubscriptionPlanName)} className="text-xs border rounded p-1">
                <option value="" disabled>Zmień plan...</option>
                {Object.keys(SUBSCRIPTION_PLANS).map(key => (
                    <option key={key} value={key}>{SUBSCRIPTION_PLANS[key as SubscriptionPlanName].name}</option>
                ))}
            </select>
            <button onClick={handleUpdateSubscription} disabled={!selectedPlan} className="text-xs bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded disabled:bg-gray-300">Zapisz</button>
            
            {/* Add Time */}
            <input type="number" value={daysToAdd} onChange={e => setDaysToAdd(parseInt(e.target.value))} className="text-xs border rounded p-1 w-16"/>
            <button onClick={handleAddDays} className="text-xs bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded">Dodaj Dni</button>

            {/* Generate Password */}
            <button onClick={() => onGeneratePassword(user.id)} className="text-xs bg-yellow-500 hover:bg-yellow-600 text-white px-2 py-1 rounded">Nowe Hasło</button>
        </div>
      </td>
    </tr>
  );
};
