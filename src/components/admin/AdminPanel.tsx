import React, { useState, useEffect } from 'react';
import { User, SalesLinksConfig, DefaultCostsConfig, Position } from '../../types';
import { getUsers, updateUser, generateNewPassword } from '../../services/authService';
import { getSalesLinksConfig, saveSalesLinksConfig, getDefaultCostsConfig, saveDefaultCostsConfig } from '../../services/configService';
import { UserRow } from './UserRow';
import { UserCircleIcon } from '../common/IconComponents';
import { POSITIONS } from '../../constants';

interface AdminPanelProps {
  currentUser: User;
  onLogout: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ currentUser, onLogout }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [salesLinks, setSalesLinks] = useState<SalesLinksConfig>(getSalesLinksConfig());
  const [linksConfigSaved, setLinksConfigSaved] = useState(false);

  const [defaultCosts, setDefaultCosts] = useState<DefaultCostsConfig>(getDefaultCostsConfig());
  const [costsConfigSaved, setCostsConfigSaved] = useState(false);

  const fetchUsers = async () => {
    setIsLoading(true);
    const userList = await getUsers();
    setUsers(userList);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateUser = async (updatedUser: User) => {
    const updated = await updateUser(updatedUser);
    setUsers(users.map(u => u.id === updated.id ? updated : u));
  };

  const handleGeneratePassword = async (userId: number) => {
    const newPassword = await generateNewPassword(userId);
    const userEmail = users.find(u => u.id === userId)?.email;
    alert(`Wygenerowano nowe hasło dla ${userEmail}:\n\n${newPassword}\n\n(Symulacja wysłania e-maila)`);
  };

  const handleLinkConfigChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSalesLinks(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveLinkConfig = () => {
    saveSalesLinksConfig(salesLinks);
    setLinksConfigSaved(true);
    setTimeout(() => setLinksConfigSaved(false), 2000);
  };

  const handleDefaultsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDefaultCosts(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
  };
  
  const handleTrainingDefaultsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const position = name as Position;
    setDefaultCosts(prev => ({
        ...prev,
        koszty_szkolenia_wg_stanowiska: {
            ...prev.koszty_szkolenia_wg_stanowiska,
            [position]: parseFloat(value) || 0,
        } as Record<Position, number>,
    }));
  };

  const handleSaveDefaultsConfig = () => {
    saveDefaultCostsConfig(defaultCosts);
    setCostsConfigSaved(true);
    setTimeout(() => setCostsConfigSaved(false), 2000);
  };

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const ConfigInput: React.FC<{label: string, name: keyof Omit<DefaultCostsConfig, 'koszty_szkolenia_wg_stanowiska'>, value: number | undefined}> = ({ label, name, value }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input type="number" name={name} value={value || ''} onChange={handleDefaultsChange} className="shadow-sm border rounded w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
    </div>
  );

  return (
    <div className="bg-gray-100 min-h-screen font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <UserCircleIcon className="w-8 h-8 text-blue-600 mr-2" />
              <h1 className="text-xl font-bold text-gray-800">Panel Administratora</h1>
            </div>
            <div className="flex items-center">
              <span className="text-sm text-gray-600 mr-4">Zalogowano jako: <strong>{currentUser.email}</strong></span>
              <button onClick={onLogout} className="text-sm font-semibold text-blue-600 hover:underline">Wyloguj</button>
            </div>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* Configurations */}
        <div className="space-y-8">
            {/* Sales Links Configuration */}
            <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-lg font-semibold text-gray-700 mb-4">Konfiguracja Linków Sprzedażowych</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Link do Ogólnej Oferty (Logowanie)</label>
                        <input type="text" name="generalOffer" value={salesLinks.generalOffer} onChange={handleLinkConfigChange} className="shadow-sm border rounded w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Link dla Użytkowników Free</label>
                        <input type="text" name="free" value={salesLinks.free} onChange={handleLinkConfigChange} className="shadow-sm border rounded w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Link dla Użytkowników Aktywnych</label>
                        <input type="text" name="active" value={salesLinks.active} onChange={handleLinkConfigChange} className="shadow-sm border rounded w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Link dla Użytkowników Nieaktywnych</label>
                        <input type="text" name="inactive" value={salesLinks.inactive} onChange={handleLinkConfigChange} className="shadow-sm border rounded w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                </div>
                <div className="flex justify-end items-center">
                    {linksConfigSaved && <span className="text-green-600 text-sm mr-4">Zapisano!</span>}
                    <button onClick={handleSaveLinkConfig} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">Zapisz Konfigurację Linków</button>
                </div>
            </div>

            {/* Default Costs Configuration */}
            <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-lg font-semibold text-gray-700 mb-4">Konfiguracja Domyślnych Wartości Kalkulatora</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
                    <ConfigInput label="Domyślna pensja brutto (PLN)" name="pensja_brutto_miesiecznie" value={defaultCosts.pensja_brutto_miesiecznie} />
                    <ConfigInput label="Domyślne koszty rekrutacji (PLN)" name="koszty_rekrutacji_szacunkowe" value={defaultCosts.koszty_rekrutacji_szacunkowe} />
                    <ConfigInput label="Domyślny czas bez pracownika (m-ce)" name="czas_bez_pracownika" value={defaultCosts.czas_bez_pracownika} />
                    <ConfigInput label="Domyślny czas wdrożenia (m-ce)" name="czas_wdrozenia_nowego_pracownika" value={defaultCosts.czas_wdrozenia_nowego_pracownika} />
                    <ConfigInput label="Domyślny spadek prod. zespołu (%)" name="spadek_produktywnosci_zespolu" value={defaultCosts.spadek_produktywnosci_zespolu} />
                    <ConfigInput label="Domyślna l. prac. w firmie" name="liczba_pracownikow_w_firmie" value={defaultCosts.liczba_pracownikow_w_firmie} />
                    <ConfigInput label="Domyślna l. osób w zespole" name="liczba_osob_w_zmiennym_zespole" value={defaultCosts.liczba_osob_w_zmiennym_zespole} />
                    <ConfigInput label="Domyślny udział w przychodach (%)" name="udzial_w_przychodach" value={defaultCosts.udzial_w_przychodach} />
                </div>
                <hr className="my-6" />
                <h3 className="text-md font-semibold text-gray-700 mb-4">Domyślne Koszty Szkolenia wg Stanowiska (PLN)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
                    {POSITIONS.map(position => (
                        <div key={position}>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{position}</label>
                            <input 
                                type="number" 
                                name={position} 
                                value={defaultCosts.koszty_szkolenia_wg_stanowiska?.[position] || ''} 
                                onChange={handleTrainingDefaultsChange} 
                                className="shadow-sm border rounded w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                            />
                        </div>
                    ))}
                </div>

                <div className="flex justify-end items-center mt-6">
                    {costsConfigSaved && <span className="text-green-600 text-sm mr-4">Zapisano!</span>}
                    <button onClick={handleSaveDefaultsConfig} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">Zapisz Wartości Domyślne</button>
                </div>
            </div>
        </div>

        {/* Users Management */}
        <div className="bg-white p-6 rounded-lg shadow mt-8">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-700 mb-3 sm:mb-0">Użytkownicy</h2>
            <input
              type="text"
              placeholder="Filtruj przez e-mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="shadow-sm appearance-none border rounded w-full sm:w-64 py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Użytkownik</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan Subskrypcji</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Wygasa</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Akcje</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {isLoading ? (
                  <tr><td colSpan={5} className="text-center py-4">Ładowanie...</td></tr>
                ) : (
                  filteredUsers.map(user => (
                    <UserRow
                      key={user.id}
                      user={user}
                      onUpdate={handleUpdateUser}
                      onGeneratePassword={handleGeneratePassword}
                    />
                  ))
                )}
              </tbody>
            </table>
            {!isLoading && filteredUsers.length === 0 && (
                <p className="text-center py-4 text-gray-500">Nie znaleziono użytkowników.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminPanel;
