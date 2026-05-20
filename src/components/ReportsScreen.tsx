import React, { useRef, useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Upload, FileText, Sparkles, Download, TrendingUp, Printer, Loader2 } from 'lucide-react';
import { TopBar } from './TopBar';
import { toast } from 'sonner';
import { useApp } from '../contexts/AppContext';
import { downloadHealthReport, printHealthReport } from '../utils/exportHealthReport';
import { uploadHealthReport } from '../services/reportService';

const mockBloodTests = [
  { id: 1, name: 'Hormone Panel', date: 'Nov 1, 2024', metrics: [{ name: 'TSH', value: '2.5 mIU/L', status: 'normal', range: '0.5-5.0' }, { name: 'FSH', value: '6.8 mIU/mL', status: 'normal', range: '3.0-10.0' }, { name: 'LH', value: '12.4 mIU/mL', status: 'elevated', range: '2.0-10.0' }] },
  { id: 2, name: 'Metabolic Panel', date: 'Oct 15, 2024', metrics: [{ name: 'Glucose', value: '95 mg/dL', status: 'normal', range: '70-100' }, { name: 'HbA1c', value: '5.4%', status: 'normal', range: '<5.7%' }, { name: 'Insulin', value: '18 μU/mL', status: 'borderline', range: '2-15' }] },
];
const mockUltrasound = [{ id: 1, name: 'Pelvic Ultrasound', date: 'Oct 20, 2024', findings: 'Multiple small follicles observed in both ovaries. Consistent with PCOS presentation.', doctor: 'Dr. Sharma' }];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'normal': return 'text-green-600 bg-green-50';
    case 'elevated': return 'text-orange-600 bg-orange-50';
    case 'borderline': return 'text-yellow-600 bg-yellow-50';
    default: return 'text-muted-foreground bg-muted';
  }
};

export function ReportsScreen() {
  const { user, cycleEntries, weightEntries, assessments, healthProfile, reports, addReport, getStats } = useApp();
  const [activeTab, setActiveTab] = useState('blood');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const stats = getStats();
    downloadHealthReport({
      userName: user?.name || 'User',
      cycleEntries, weightEntries, assessments, healthProfile, stats,
    });
    toast.success('Health report downloaded! 📄');
  };

  const handlePrint = () => {
    const stats = getStats();
    printHealthReport({
      userName: user?.name || 'User',
      cycleEntries, weightEntries, assessments, healthProfile, stats,
    });
  };

  const handleFileUpload = async (file?: File) => {
    if (!file) return;
    if (!user?.uid) {
      toast.error('Please sign in before uploading reports.');
      return;
    }

    try {
      setIsUploading(true);
      const report = await uploadHealthReport(user.uid, file);
      addReport(report);
      setActiveTab(report.type);
      toast.success('Report uploaded securely.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Report upload failed';
      toast.error(message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const uploadedBloodReports = reports.filter(report => report.type === 'blood');
  const uploadedUltrasoundReports = reports.filter(report => report.type === 'ultrasound');

  return (
    <div className="pb-24">
      <TopBar title="Health Reports" subtitle="Upload and track your medical reports" />
      <div className="px-6 space-y-6">
        {/* Export Actions */}
        <Card className="p-4 rounded-3xl border-0 shadow-sm bg-gradient-to-r from-secondary/10 to-primary/10">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-sm font-bold text-foreground">Export Health Summary</h4>
              <p className="text-[10px] text-muted-foreground mt-0.5">Download or print your complete health data</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleExport} size="sm" className="flex-1 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 h-10">
              <Download className="w-4 h-4 mr-1.5" /> Download
            </Button>
            <Button onClick={handlePrint} size="sm" variant="outline" className="flex-1 rounded-xl h-10">
              <Printer className="w-4 h-4 mr-1.5" /> Print
            </Button>
          </div>
        </Card>

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,image/png,image/jpeg,image/jpg"
          onChange={(event) => handleFileUpload(event.target.files?.[0])}
        />
        <Card onClick={() => fileInputRef.current?.click()} className="p-6 rounded-3xl border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-3">
              {isUploading ? <Loader2 className="w-8 h-8 text-primary animate-spin" /> : <Upload className="w-8 h-8 text-primary" />}
            </div>
            <h4 className="mb-1 text-foreground font-medium">Upload New Report</h4>
            <p className="text-sm text-muted-foreground mb-4">PDF, JPG, PNG up to 10MB</p>
            <Button className="rounded-full bg-primary hover:bg-primary/90" disabled={isUploading}>
              {isUploading ? 'Uploading...' : 'Choose File'}
            </Button>
          </div>
        </Card>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-2 h-12 bg-muted/50 rounded-2xl p-1">
            <TabsTrigger value="blood" className="rounded-xl">🩸 Blood Tests</TabsTrigger>
            <TabsTrigger value="ultrasound" className="rounded-xl">📊 Ultrasound</TabsTrigger>
          </TabsList>
          <TabsContent value="blood" className="mt-6 space-y-4">
            {uploadedBloodReports.map(report => (
              <Card key={report.id} className="p-5 rounded-3xl border-none shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="text-foreground font-medium">{report.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{new Date(report.date).toLocaleDateString()}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{Math.round((report.size || 0) / 1024)} KB</p>
                    </div>
                  </div>
                  {report.fileUrl && (
                    <a href={report.fileUrl} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground">
                      <Download className="w-5 h-5" />
                    </a>
                  )}
                </div>
              </Card>
            ))}
            {mockBloodTests.map(report => (
              <Card key={report.id} className="p-5 rounded-3xl border-none shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3"><div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center"><FileText className="w-6 h-6 text-primary" /></div>
                    <div><h4 className="text-foreground font-medium">{report.name}</h4><p className="text-xs text-muted-foreground mt-1">{report.date}</p></div></div>
                  <button className="text-muted-foreground hover:text-foreground"><Download className="w-5 h-5" /></button>
                </div>
                <div className="space-y-3"><p className="text-sm text-foreground font-medium">Key Metrics</p>
                  {report.metrics.map((m, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-muted/30 rounded-xl">
                      <div><p className="text-sm text-foreground">{m.name}</p><p className="text-xs text-muted-foreground mt-0.5">{m.value}</p></div>
                      <span className={`text-xs px-3 py-1 rounded-full capitalize ${getStatusColor(m.status)}`}>{m.status}</span>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </TabsContent>
          <TabsContent value="ultrasound" className="mt-6 space-y-4">
            {uploadedUltrasoundReports.map(report => (
              <Card key={report.id} className="p-5 rounded-3xl border-none shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-secondary/20 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-secondary" />
                    </div>
                    <div>
                      <h4 className="text-foreground font-medium">{report.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{new Date(report.date).toLocaleDateString()}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{Math.round((report.size || 0) / 1024)} KB</p>
                    </div>
                  </div>
                  {report.fileUrl && (
                    <a href={report.fileUrl} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground">
                      <Download className="w-5 h-5" />
                    </a>
                  )}
                </div>
              </Card>
            ))}
            {mockUltrasound.map(report => (
              <Card key={report.id} className="p-5 rounded-3xl border-none shadow-sm">
                <div className="flex items-start gap-3 mb-4"><div className="w-12 h-12 rounded-2xl bg-secondary/20 flex items-center justify-center"><FileText className="w-6 h-6 text-secondary" /></div>
                  <div><h4 className="text-foreground font-medium">{report.name}</h4><p className="text-xs text-muted-foreground mt-1">{report.date}</p></div></div>
                <div className="bg-muted/30 rounded-2xl p-4 mb-4"><p className="text-sm mb-2 text-foreground font-medium">Findings</p><p className="text-sm text-muted-foreground leading-relaxed">{report.findings}</p>
                  <p className="text-xs text-muted-foreground mt-3">Reviewed by: {report.doctor}</p></div>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
        <Card className="p-5 rounded-3xl border-none bg-gradient-to-br from-secondary/10 to-accent/10 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-secondary/30 flex items-center justify-center flex-shrink-0"><Sparkles className="w-5 h-5 text-secondary-foreground" /></div>
            <div><h4 className="mb-2 text-foreground font-medium">AI Health Summary</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">Based on your recent reports, your hormone levels show typical PCOS patterns. Consider discussing insulin management with your doctor.</p>
              <div className="flex items-center gap-2 mt-3"><TrendingUp className="w-4 h-4 text-green-600" /><span className="text-xs text-green-600">Steady improvement</span></div></div>
          </div>
        </Card>
      </div>
    </div>
  );
}
