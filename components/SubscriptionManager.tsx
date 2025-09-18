import React from 'react';
import { User, SubscriptionStatus, SubscriptionPlanName } from '../types';
import { SUBSCRIPTION_PLANS } from '../constants';
import { CreditCardIcon } from './common/IconComponents';

interface SubscriptionManagerProps {
  user: User;
  onClose: () => void;
  salesLinks: {
      free: string;
      active: string;
      inactive: string;
  }
}

const SubscriptionManager: React.FC<SubscriptionManagerProps> = ({ user, onClose, salesLinks }) => {

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('pl-PL');
  };

  const currentPlan = user.subscription.planName ? SUBSCRIPTION_PLANS[user.subscription.planName] : null;

  const getSalesLink = () => {
      switch(user.subscription.status) {
          case SubscriptionStatus.ACTIVE:
              return salesLinks.active;
          case SubscriptionStatus.EXPIRED:
              return salesLinks.inactive;
          case SubscriptionStatus.NONE:
          default:
              return salesLinks.free;
      }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6 sm:p-8 max-h-full overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center">
            <CreditCardIcon className="w-7 h-7 sm:w-8 sm:h-8 mr-3 text-blue-600" />
            Zarządzaj Subskrypcją
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-3xl leading-none">&times;</button>
        </div>

        {/* Current Subscription Info */}
        <div className="bg-gray-100 p-6 rounded-lg mb-8">
          <h3 className="font-semibold text-lg text-gray-700 mb-4">Twój obecny plan</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm text-gray-500">Plan</p>
              <p className="font-bold text-blue-600 text-lg">{currentPlan ? currentPlan.name : 'Brak'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Status</p>
              <p className={`font-bold text-lg ${user.subscription.status === SubscriptionStatus.ACTIVE ? 'text-green-600' : 'text-red-600'}`}>
                {user.subscription.status === SubscriptionStatus.ACTIVE ? "Aktywny" : (user.subscription.status === SubscriptionStatus.EXPIRED ? "Wygasły" : "Brak")}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Wygasa dnia</p>
              <p className="font-bold text-gray-800 text-lg">{formatDate(user.subscription.expiryDate)}</p>
            </div>
          </div>
        </div>

        {/* Available Plans */}
        <div>
          <h3 className="font-semibold text-lg text-gray-700 mb-4">Wybierz lub zmień plan</h3>
          <div className="space-y-4">
            {Object.entries(SUBSCRIPTION_PLANS).map(([planKey, planDetails]) => {
              const isCurrentPlan = user.subscription.planName === planKey;
              const isCurrentActive = isCurrentPlan && user.subscription.status === SubscriptionStatus.ACTIVE;
              return (
                <div key={planKey} className={`p-4 border rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between ${isCurrentActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                  <div className="mb-3 sm:mb-0">
                    <p className="font-bold text-gray-800">{planDetails.name}</p>
                    <p className="text-sm text-gray-600">{planDetails.price}</p>
                  </div>
                  <a
                    href={`${getSalesLink()}?plan=${planKey}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-5 rounded-lg transition-transform transform hover:scale-105 text-center w-full sm:w-auto ${isCurrentActive ? 'bg-gray-400 hover:bg-gray-400 cursor-not-allowed' : ''}`}
                    onClick={(e) => { if (isCurrentActive) e.preventDefault(); }}
                  >
                    {isCurrentActive ? 'Aktywny' : 'Kup teraz'}
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionManager;