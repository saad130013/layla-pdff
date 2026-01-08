
import React, { useState } from 'react';
import { RiskLevel, FormData, ReportTemplate, AppTheme } from './types';
import { TEMPLATES as DEFAULT_TEMPLATES } from './constants';
import ReportForm from './components/ReportForm';
import { 
  FileText, Settings, ShieldAlert, Users, Info, 
  Printer, Edit3, Save, Download, Palette, 
  Stethoscope, AlertTriangle, Layout
} from 'lucide-react';

const INITIAL_FORM_DATA: FormData = {
  area: '',
  date: new Date().toISOString().split('T')[0],
  time: new Date().toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit' }),
  inspectedBy: '',
  reviewedBy: '',
  approvedBy: '',
  givenScores: {},
  selectedOptions: {},
  inspectorComment: '',
  unavailableTools: Array(6).fill(''),
  supervisorName: '',
  supervisorAvailable: null,
};

const App: React.FC = () => {
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('MID');
  const [theme, setTheme] = useState<AppTheme>('standard');
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM_DATA);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);
  const [customTemplates, setCustomTemplates] = useState<Record<string, ReportTemplate>>(DEFAULT_TEMPLATES);

  const activeTemplate = customTemplates[riskLevel];

  const updateFormData = (data: Partial<FormData>) => {
    setFormData(prev => ({ ...prev, ...data }));
  };

  const updateTemplate = (updatedTemplate: ReportTemplate) => {
    setCustomTemplates(prev => ({
      ...prev,
      [riskLevel]: updatedTemplate
    }));
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadWord = () => {
    const content = document.getElementById('report-content');
    if (!content) return;

    // Word specific headers to ensure it opens as A4 and preserves table layout
    const header = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <style>
          @page Section1 {size:595.3pt 841.9pt; margin:0.5in 0.5in 0.5in 0.5in; mso-header-margin:35.4pt; mso-footer-margin:35.4pt; mso-paper-source:0;}
          div.Section1 {page:Section1;}
          table { border-collapse: collapse; width: 100%; font-family: 'Arial Unicode MS', sans-serif; }
          td, th { border: 1px solid black; padding: 4px; font-size: 9pt; vertical-align: top; }
          .bg-header { background-color: #1e293b !important; color: #ffffff !important; }
          .bg-sub { background-color: #f3f4f6 !important; }
          .text-center { text-align: center; }
          .font-bold { font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="Section1">
          ${content.innerHTML}
        </div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', header], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Audit_Report_${riskLevel}_${new Date().toISOString().split('T')[0]}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to clear all fields?')) {
      setFormData(INITIAL_FORM_DATA);
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      <aside className="no-print w-full md:w-72 bg-slate-900 text-white p-6 flex flex-col shadow-2xl z-10 overflow-y-auto max-h-screen">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-blue-600 p-2 rounded-lg">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">AuditPro</h1>
            <p className="text-[10px] text-slate-400">SAUDI NATIONAL GUARD</p>
          </div>
        </div>

        <nav className="flex-1 space-y-6">
          <div>
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-3 block">1. Risk Level</label>
            <div className="grid grid-cols-1 gap-1.5">
              {(['MID', 'HIGH', 'PUBLIC'] as RiskLevel[]).map((level) => (
                <button 
                  key={level}
                  onClick={() => { setRiskLevel(level); setIsEditingTemplate(false); }}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${riskLevel === level ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-slate-800 text-slate-400'}`}
                >
                  {level === 'MID' && <Info className="w-4 h-4" />}
                  {level === 'HIGH' && <ShieldAlert className="w-4 h-4" />}
                  {level === 'PUBLIC' && <Users className="w-4 h-4" />}
                  <span className="font-medium">{level} Risk</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-3 block">2. Visual Style</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'standard', icon: Layout, label: 'Standard' },
                { id: 'clinical', icon: Stethoscope, label: 'Clinical' },
                { id: 'warning', icon: AlertTriangle, label: 'Alert' },
                { id: 'modern', icon: Palette, label: 'Modern' }
              ].map((t) => (
                <button 
                  key={t.id}
                  onClick={() => setTheme(t.id as AppTheme)}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${theme === t.id ? 'border-blue-500 bg-blue-500/10 text-blue-400' : 'border-slate-700 bg-slate-800/50 text-slate-500 hover:text-slate-300'}`}
                >
                  <t.icon className="w-4 h-4 mb-1" />
                  <span className="text-[10px] font-bold">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-3 block">3. Customization</label>
            <button 
              onClick={() => setIsEditingTemplate(!isEditingTemplate)}
              className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-all ${isEditingTemplate ? 'bg-orange-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}
            >
              {isEditingTemplate ? <Save className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
              <span className="font-medium">{isEditingTemplate ? 'Save Layout' : 'Modify Template'}</span>
            </button>
          </div>

          <div className="pt-4 border-t border-slate-800">
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-3 block">4. Output</label>
            <div className="space-y-2">
              <button onClick={handlePrint} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-lg transition-all">
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </button>
              <button onClick={handleDownloadWord} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-lg transition-all">
                <Download className="w-4 h-4" />
                Download Word
              </button>
              <button onClick={handleReset} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 text-sm transition-all">
                <Settings className="w-4 h-4" />
                Clear Form
              </button>
            </div>
          </div>
        </nav>

        <div className="mt-auto pt-6 text-[9px] text-slate-500 text-center border-t border-slate-800">
          SYSTEM VERSION 2.1.0<br />
          &copy; 2025 ALL RIGHTS RESERVED
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center items-start bg-slate-100">
        <div className="w-full max-w-[210mm] no-print">
           <div className="bg-white p-3 rounded-t-2xl border-b border-gray-100 flex justify-between items-center shadow-sm">
              <div className="flex items-center gap-3">
                 <div className="flex bg-slate-100 p-1 rounded-xl">
                   <button onClick={() => setViewMode('edit')} className={`px-4 py-1.5 text-xs rounded-lg transition-all ${viewMode === 'edit' ? 'bg-white shadow-sm text-blue-600 font-bold' : 'text-gray-500 hover:text-gray-700'}`}>Fill Form</button>
                   <button onClick={() => setViewMode('preview')} className={`px-4 py-1.5 text-xs rounded-lg transition-all ${viewMode === 'preview' ? 'bg-white shadow-sm text-blue-600 font-bold' : 'text-gray-500 hover:text-gray-700'}`}>Preview Mode</button>
                 </div>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {riskLevel} Risk &bull; {theme} Theme
              </div>
           </div>
           
           <div className="bg-slate-200 p-1 md:p-6 rounded-b-2xl overflow-x-auto shadow-inner">
             <ReportForm 
                template={activeTemplate} 
                formData={formData} 
                updateFormData={updateFormData}
                isReadOnly={viewMode === 'preview' && !isEditingTemplate}
                isEditingTemplate={isEditingTemplate}
                onTemplateUpdate={updateTemplate}
                theme={theme}
             />
           </div>
        </div>

        <div className="hidden print:block">
           <ReportForm template={activeTemplate} formData={formData} updateFormData={updateFormData} isReadOnly={true} isEditingTemplate={false} theme={theme} />
        </div>
      </main>
    </div>
  );
};

export default App;
