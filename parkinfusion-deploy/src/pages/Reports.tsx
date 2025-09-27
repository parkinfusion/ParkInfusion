import { useState, useEffect } from 'react';
import { getUsageReports, getTherapyLogs } from '@/lib/storage';
import { UsageReport } from '@/lib/types';
import Navigation from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Download, Printer } from 'lucide-react';

export default function Reports() {
  const [reports, setReports] = useState<UsageReport[]>([]);
  const [monthlyDays, setMonthlyDays] = useState<{[key: string]: number}>({});

  useEffect(() => {
    const sortedReports = getUsageReports().sort((a, b) => b.month.localeCompare(a.month));
    setReports(sortedReports);
    
    // Calculate days of usage per month
    const logs = getTherapyLogs();
    const daysPerMonth: {[key: string]: number} = {};
    
    logs.forEach(log => {
      const date = new Date(log.date);
      const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      daysPerMonth[monthKey] = (daysPerMonth[monthKey] || 0) + 1;
    });
    
    setMonthlyDays(daysPerMonth);
  }, []);

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('it-IT', { year: 'numeric', month: 'long' });
  };

  const exportToCSV = () => {
    const headers = ['Mese', 'Giorni Utilizzo', 'Canule', 'Siringhe', 'Adattatori'];
    const csvContent = [
      headers.join(','),
      ...reports.map(report => [
        formatMonth(report.month),
        monthlyDays[report.month] || 0,
        report.canule,
        report.siringhe,
        report.adattatori
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'parkinfusion-report.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const printReport = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-md mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="text-center py-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <BarChart3 className="text-blue-600" size={28} />
            <h1 className="text-2xl font-bold text-gray-800">Report</h1>
          </div>
          <p className="text-gray-600">Utilizzo Mensile Dispositivi</p>
        </div>

        {/* Export Actions */}
        <div className="flex gap-2">
          <Button onClick={exportToCSV} variant="outline" className="flex-1">
            <Download size={16} className="mr-2" />
            Esporta CSV
          </Button>
          <Button onClick={printReport} variant="outline" className="flex-1">
            <Printer size={16} className="mr-2" />
            Stampa
          </Button>
        </div>

        {/* Reports by Month */}
        <div className="space-y-4">
          {reports.length === 0 ? (
            <Card>
              <CardContent className="py-8">
                <p className="text-center text-gray-500">
                  Nessun dato disponibile
                </p>
              </CardContent>
            </Card>
          ) : (
            reports.map((report) => (
              <Card key={report.month}>
                <CardHeader>
                  <CardTitle className="text-lg">{formatMonth(report.month)}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b">
                      <span className="text-sm text-gray-600">Giorni di utilizzo:</span>
                      <span className="font-semibold">{monthlyDays[report.month] || 0}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b">
                      <span className="text-sm text-gray-600">Canule utilizzate:</span>
                      <span className="font-semibold text-purple-600">{report.canule}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b">
                      <span className="text-sm text-gray-600">Siringhe utilizzate:</span>
                      <span className="font-semibold text-green-600">{report.siringhe}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-sm text-gray-600">Adattatori utilizzati:</span>
                      <span className="font-semibold text-blue-600">{report.adattatori}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
      
      <Navigation />
    </div>
  );
}