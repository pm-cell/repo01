import React, { useRef } from 'react';
// @ts-ignore
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { CalculationResults, GeminiInsights, AnalysisLevel } from '../types';
import { CHART_COLORS } from '../constants';
import { ChartPieIcon, DownloadIcon, SparklesIcon, InfoIcon } from './common/IconComponents';

interface ResultsDisplayProps {
  results: CalculationResults;
  geminiInsights: GeminiInsights | null;
  level: AnalysisLevel;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, geminiInsights, level }) => {
  const printRef = useRef<HTMLDivElement>(null);
  
  if (!results.totalCost) return null;

  const handlePrint = () => {
    window.print();
  };

  const chartData = Object.keys(results.breakdown)
    .filter(key => results.breakdown[key].value > 0)
    .map(key => ({
      name: results.breakdown[key].label,
      value: results.breakdown[key].value,
  }));

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' }).format(value);
  };
  
  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({ cx, cy, midAngle, outerRadius, percent, name }: any) => {
    if (percent < 0.03) { // Nie pokazuj etykiet dla bardzo małych fragmentów
      return null;
    }
    const radius = outerRadius + 25;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="#374151"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        className="text-sm"
      >
        {`${name} (${(percent * 100).toFixed(0)}%)`}
      </text>
    );
  };

  return (
    <div className="mt-10">
      <div ref={printRef} className="printable-content bg-white p-8 rounded-2xl shadow-lg w-full max-w-4xl mx-auto">
        <div className="flex justify-between items-start">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Podsumowanie kosztów</h2>
            {(level === AnalysisLevel.Simple || level === AnalysisLevel.Professional) && (
                <button
                    onClick={handlePrint}
                    className="flex items-center space-x-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-lg transition duration-300 no-print"
                >
                    <DownloadIcon className="w-5 h-5" />
                    <span>Pobierz PDF</span>
                </button>
            )}
        </div>
        
        <div className="text-center bg-blue-50 border-2 border-blue-200 rounded-lg p-6 mb-8">
            <p className="text-lg text-gray-600">Całkowity szacowany koszt rotacji pracownika:</p>
            <p className="text-5xl font-extrabold text-blue-600 my-2">{formatCurrency(results.totalCost)}</p>
        </div>

        {level === AnalysisLevel.Free && (
            <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 p-4 rounded-lg flex items-center space-x-3">
                <InfoIcon className="w-6 h-6"/>
                <p>To jest uproszczona analiza. Wybierz <strong>Prostą</strong> lub <strong>Profesjonalną Analizę</strong>, aby uzyskać szczegółowy raport i możliwość jego pobrania.</p>
            </div>
        )}

        {(level === AnalysisLevel.Simple || level === AnalysisLevel.Professional) && (
            <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                    <h3 className="text-xl font-bold text-gray-700 mb-4 flex items-center"><ChartPieIcon className="w-6 h-6 mr-2 text-blue-500" />Struktura kosztów</h3>
                    <ul className="space-y-2">
                        {chartData.map((item, index) => (
                            <li key={item.name} className="flex justify-between items-center p-2 rounded-md bg-gray-50">
                                <div className="flex items-center">
                                    <span style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} className="w-3 h-3 rounded-full mr-3"></span>
                                    <span>{item.name}</span>
                                </div>
                                <span className="font-semibold text-gray-800">{formatCurrency(item.value)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="w-full h-96">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart margin={{ top: 20, right: 40, left: 40, bottom: 20 }}>
                            <Pie 
                              data={chartData} 
                              dataKey="value" 
                              nameKey="name" 
                              cx="50%" 
                              cy="50%" 
                              outerRadius={90} 
                              fill="#8884d8" 
                              labelLine={true}
                              label={renderCustomizedLabel}
                            >
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => [formatCurrency(value), "Koszt"]} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        )}

        {level === AnalysisLevel.Professional && geminiInsights && (
            <div className="mt-10 border-t-2 pt-6">
                <h3 className="text-xl font-bold text-gray-700 mb-4 flex items-center"><SparklesIcon className="w-6 h-6 mr-2 text-purple-500" />Analiza AI dla Twojej branży</h3>
                <div className="grid md:grid-cols-3 gap-4 text-center mb-6">
                    <div className="bg-purple-50 p-4 rounded-lg">
                        <p className="text-sm text-purple-800">Średnie wynagrodzenie</p>
                        <p className="text-xl font-bold text-purple-900">{formatCurrency(geminiInsights.srednieWynagrodzenie)}</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                        <p className="text-sm text-purple-800">Śr. koszt rekrutacji</p>
                        <p className="text-xl font-bold text-purple-900">{geminiInsights.kosztRekrutacjiProcent}% rocznej pensji</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                        <p className="text-sm text-purple-800">Śr. rotacja w branży</p>
                        <p className="text-xl font-bold text-purple-900">{geminiInsights.sredniWskaznikRotacji}%</p>
                    </div>
                </div>
                <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Kluczowe czynniki wpływające na rotację:</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-600">
                        {geminiInsights.czynnikiWplywajaceNaRotacje.map((factor, index) => (
                            <li key={index}>{factor}</li>
                        ))}
                    </ul>
                </div>
            </div>
        )}
      </div>
      <style>{`
        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none;
          }
          body * {
            visibility: hidden;
          }
          .printable-content, .printable-content * {
            visibility: visible;
          }
          .printable-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            box-shadow: none;
            border: none;
          }
        }
      `}</style>
    </div>
  );
};

export default ResultsDisplay;