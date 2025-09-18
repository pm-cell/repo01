import React, { useState } from 'react';
import { AnalysisLevel, FormData, Position, BusinessModel, DefaultCostsConfig } from '../types';
import { POSITIONS, INDUSTRIES } from '../constants';
import { SparklesIcon } from './common/IconComponents';
import BusinessModelMixer from './BusinessModelMixer';

interface InputFormProps {
  level: AnalysisLevel;
  formData: FormData;
  onFormChange: (data: Partial<FormData>) => void;
  onSubmit: () => void;
  isLoading: boolean;
  defaultCosts: DefaultCostsConfig;
}

const InputField: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="mb-4">
    <label className="block text-gray-700 text-sm font-bold mb-2">{label}</label>
    {children}
  </div>
);

const NumberInput: React.FC<{ name: keyof FormData; value: number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder?: string; }> = ({ name, value, onChange, placeholder }) => (
  <input
    type="number"
    name={name}
    value={value || ''}
    onChange={onChange}
    placeholder={placeholder}
    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
  />
);

const SelectInput: React.FC<{ name: keyof FormData; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: string[]; }> = ({ name, value, onChange, options }) => (
    <select name={name} value={value} onChange={onChange} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline">
        <option value="">Wybierz...</option>
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
);

const SliderInput: React.FC<{ name: keyof FormData; value: number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; min: number; max: number; unit: string }> = ({ name, value, onChange, min, max, unit }) => (
    <div className="flex items-center space-x-4">
        <input type="range" name={name} value={value} onChange={onChange} min={min} max={max} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
        <span className="font-semibold text-blue-600 w-16 text-right">{value}{unit}</span>
    </div>
);

const InputForm: React.FC<InputFormProps> = ({ level, formData, onFormChange, onSubmit, isLoading, defaultCosts }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumeric = e.target.type === 'number' || e.target.type === 'range';
    const parsedValue = isNumeric ? parseFloat(value) || 0 : value;
    
    let updatedData: Partial<FormData> = { [name]: parsedValue };

    if (name === 'stanowisko') {
        const newPosition = value as Position;
        const newTrainingCost = defaultCosts.koszty_szkolenia_wg_stanowiska?.[newPosition] || 0;
        updatedData.koszty_szkolenia = newTrainingCost;
    }

    onFormChange(updatedData);
  };
  
  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Wprowadź dane</h2>
      
      {/* --- Poziom Free --- */}
      <InputField label="Miesięczna pensja brutto pracownika (PLN)">
        <NumberInput name="pensja_brutto_miesiecznie" value={formData.pensja_brutto_miesiecznie} onChange={handleChange} placeholder="np. 5000" />
      </InputField>
      <InputField label="Czas bez pracownika na stanowisku (w miesiącach)">
        <NumberInput name="czas_bez_pracownika" value={formData.czas_bez_pracownika} onChange={handleChange} placeholder="np. 2"/>
      </InputField>

      {/* --- Poziom Prosta Analiza --- */}
      {(level === AnalysisLevel.Simple || level === AnalysisLevel.Professional) && (
        <>
            <hr className="my-6" />
            <InputField label="Stanowisko">
                <SelectInput name="stanowisko" value={formData.stanowisko || ''} onChange={handleChange} options={POSITIONS} />
            </InputField>
            <InputField label="Czas wdrożenia nowego pracownika (w miesiącach)">
                <NumberInput name="czas_wdrozenia_nowego_pracownika" value={formData.czas_wdrozenia_nowego_pracownika || 0} onChange={handleChange} placeholder="np. 3"/>
            </InputField>
            <InputField label="Szacunkowe koszty rekrutacji (PLN)">
                <NumberInput name="koszty_rekrutacji_szacunkowe" value={formData.koszty_rekrutacji_szacunkowe || 0} onChange={handleChange} placeholder="np. 2000"/>
            </InputField>
            <InputField label="Koszty szkolenia i wdrożenia (PLN)">
                <NumberInput name="koszty_szkolenia" value={formData.koszty_szkolenia || 0} onChange={handleChange} placeholder="np. 1500"/>
            </InputField>
            <InputField label="Spadek produktywności zespołu (%)">
                <SliderInput name="spadek_produktywnosci_zespolu" value={formData.spadek_produktywnosci_zespolu || 0} onChange={handleChange} min={0} max={100} unit="%"/>
            </InputField>
        </>
      )}

      {/* --- Poziom Profesjonalna Analiza --- */}
      {level === AnalysisLevel.Professional && (
        <>
            <hr className="my-6"/>
            <InputField label="Branża">
              <SelectInput name="branza" value={formData.branza || ''} onChange={handleChange} options={INDUSTRIES} />
            </InputField>
            {formData.branza === 'Inna' && (
                <InputField label="Wpisz swoją branżę">
                    <input type="text" name="branza_inna" value={formData.branza_inna || ''} onChange={handleChange} placeholder="np. Energia odnawialna" className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" />
                </InputField>
            )}
            <InputField label="Liczba pracowników w firmie">
              <NumberInput name="liczba_pracownikow_w_firmie" value={formData.liczba_pracownikow_w_firmie || 0} onChange={handleChange} />
            </InputField>
            <InputField label="Liczba osób w zespole, w którym był pracownik">
              <NumberInput name="liczba_osob_w_zmiennym_zespole" value={formData.liczba_osob_w_zmiennym_zespole || 0} onChange={handleChange} />
            </InputField>
            <InputField label="Szacowany udział pracownika w generowaniu przychodów (%)">
                <SliderInput name="udzial_w_przychodach" value={formData.udzial_w_przychodach || 0} onChange={handleChange} min={0} max={100} unit="%"/>
            </InputField>
            <InputField label="Udział modeli biznesowych w przychodach firmy (%)">
                <BusinessModelMixer 
                    value={formData.businessModelMix}
                    onChange={(mix) => onFormChange({ businessModelMix: mix })}
                />
            </InputField>
        </>
      )}

      <div className="mt-8 text-center">
        <button
          onClick={onSubmit}
          disabled={isLoading}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-full transition duration-300 ease-in-out transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center w-full sm:w-auto mx-auto"
        >
          {isLoading ? (
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : level === AnalysisLevel.Professional ? <SparklesIcon className="w-5 h-5 mr-2"/> : null}
          {isLoading ? 'Analizuję...' : 'Oblicz koszt rotacji'}
        </button>
      </div>
    </div>
  );
};

export default InputForm;