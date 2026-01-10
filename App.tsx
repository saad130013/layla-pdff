
import React, { useState } from 'react';
import { RiskLevel, FormData, ReportTemplate, AppTheme } from './types';
import { TEMPLATES as DEFAULT_TEMPLATES } from './constants';
import ReportForm from './components/ReportForm';
import { 
  FileText, Settings, ShieldAlert, Users, Info, 
  Printer, Edit3, Save, Download, Palette, 
  Stethoscope, AlertTriangle, Layout, CheckCircle,
  Building2, Briefcase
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

    const styles = `
      <style>
        @page Section1 { size: 595.3pt 841.9pt; margin: 0.3in 0.3in 0.3in 0.3in; mso-header-margin:35.4pt; mso-footer-margin:35.4pt; mso-paper-source:0; }
        div.Section1 { page: Section1; }
        table { border-collapse: collapse; width: 100%; mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
        td { border: 1px solid #000; padding: 4pt; font-family: 'Segoe UI', Arial, sans-serif; font-size: 9pt; }
        .bold { font-weight: bold; }
        .extra-bold { font-weight: 900; }
        h1 { font-size: 14pt; font-weight: 900; }
        .arabic { direction: rtl; font-family: 'Cairo', 'Arial', sans-serif; }
      </style>
    `;

    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head><meta charset='utf-8'>${styles}</head>
        <body>
          <div class="Section1">
            ${content.innerHTML}
          </div>
        </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Audit_Report_${riskLevel}_${theme}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (confirm('هل أنت متأكد من مسح جميع البيانات؟')) {
      setFormData(INITIAL_FORM_DATA);
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-200">
      <aside className="no-print w-full md:w-80 bg-[#1e293b] text-white p-6 flex flex-col shadow-2xl z-10 overflow-y-auto max-h-screen sticky top-0 border-r border-slate-700">
        <div className="flex items-center gap-3 mb-12 border-b border-slate-700 pb-8">
          <div className="bg-gradient-to-tr from-blue-600 to-blue-400 p-3 rounded-2xl shadow-lg ring-4 ring-blue-500/20">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter leading-none">AUDIT<span className="text-blue-400">CONTROL</span></h1>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Quality Assurance Dept</p>
          </div>
        </div>

        <nav className="flex-1 space-y-10">
          <div>
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] mb-5 block">Audit Environment</label>
            <div className="space-y-2.5">
              {(['MID', 'HIGH', 'PUBLIC'] as RiskLevel[]).map((level) => (
                <button 
                  key={level}
                  onClick={() => { setRiskLevel(level); setIsEditingTemplate(false); }}
                  className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl text-sm transition-all border-2 ${riskLevel === level ? 'bg-blue-600 border-blue-400 text-white shadow-xl scale-[1.02]' : 'bg-slate-800/40 border-transparent text-slate-400 hover:bg-slate-800/80 hover:text-white'}`}
                >
                  <div className="flex items-center gap-4 font-black">
                    {level === 'MID' && <Info className="w-4 h-4" />}
                    {level === 'HIGH' && <ShieldAlert className="w-4 h-4" />}
                    {level === 'PUBLIC' && <Users className="w-4 h-4" />}
                    <span>{level} RISK AREA</span>
                  </div>
                  {riskLevel === level && <div className="w-2 h-2 rounded-full bg-white animate-pulse" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] mb-5 block">Official Visual Theme</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'standard', icon: Briefcase, label: 'The Bureau' },
                { id: 'clinical', icon: Stethoscope, label: 'The Clinic' },
                { id: 'warning', icon: AlertTriangle, label: 'The Sentinel' },
                { id: 'modern', icon: Palette, label: 'The Suite' }
              ].map((t) => (
                <button 
                  key={t.id}
                  onClick={() => setTheme(t.id as AppTheme)}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${theme === t.id ? 'border-blue-500 bg-blue-500/10 text-blue-400' : 'border-slate-800 bg-slate-800/20 text-slate-500 hover:border-slate-700 hover:text-white'}`}
                >
                  <t.icon className={`w-6 h-6 mb-2 ${theme === t.id ? 'text-blue-400' : 'text-slate-600'}`} />
                  <span className="text-[9px] font-black uppercase tracking-tight">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-8 border-t border-slate-700 space-y-4">
            <button onClick={handlePrint} className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black shadow-xl shadow-emerald-900/20 transition-all active:scale-95 group">
              <Printer className="w-5 h-5 group-hover:animate-bounce" />
              PRINT TO PDF
            </button>
            <button onClick={handleDownloadWord} className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black shadow-xl shadow-blue-900/20 transition-all active:scale-95 group">
              <Download className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
              EXPORT TO WORD
            </button>
          </div>
        </nav>

        <div className="mt-auto pt-10 flex items-center justify-between text-[10px] text-slate-500 font-black border-t border-slate-700 uppercase tracking-widest">
          <span>SECURE SYSTEM V3.0</span>
          <button onClick={handleReset} className="hover:text-red-400 transition-colors">RESET DATA</button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-4 md:p-16 flex flex-col items-center">
        <div className="w-full max-w-[210mm] no-print mb-20">
           <div className="bg-white p-5 rounded-t-[2.5rem] border-b border-slate-100 flex justify-between items-center shadow-2xl">
              <div className="flex items-center gap-4">
                 <div className="flex bg-slate-100 p-2 rounded-2xl shadow-inner">
                   <button onClick={() => setViewMode('edit')} className={`px-8 py-2.5 text-xs font-black rounded-xl transition-all ${viewMode === 'edit' ? 'bg-white shadow-md text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}>FORM EDITOR</button>
                   <button onClick={() => setViewMode('preview')} className={`px-8 py-2.5 text-xs font-black rounded-xl transition-all ${viewMode === 'preview' ? 'bg-white shadow-md text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}>FINAL PREVIEW</button>
                 </div>
              </div>
              <div className="hidden md:flex items-center gap-3 px-6 py-3 bg-blue-50 rounded-2xl text-[10px] font-black text-blue-500 uppercase tracking-widest border border-blue-100 shadow-sm">
                <CheckCircle className="w-4 h-4" />
                {riskLevel} RISK ENVIRONMENT &bull; {theme} THEME
              </div>
           </div>
           
           <div className="bg-slate-400/20 p-2 md:p-10 rounded-b-[2.5rem] overflow-x-auto shadow-2xl border border-white/60 backdrop-blur-md">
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

        {/* PRINT HIDDEN LAYER */}
        <div className="hidden print:block">
           <ReportForm template={activeTemplate} formData={formData} updateFormData={updateFormData} isReadOnly={true} isEditingTemplate={false} theme={theme} />
        </div>
      </main>
    </div>
  );
};

export default App;
