
import React, { useState } from 'react';
import { RiskLevel, FormData, ReportTemplate } from './types';
import { TEMPLATES as DEFAULT_TEMPLATES } from './constants';
import ReportForm from './components/ReportForm';
import { FileText, Settings, ShieldAlert, Users, Info, Printer, Edit3, Save, Download } from 'lucide-react';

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
    const content = document.getElementById('report-content')?.innerHTML;
    if (!content) return;

    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' "+
            "xmlns:w='urn:schemas-microsoft-com:office:word' "+
            "xmlns='http://www.w3.org/TR/REC-html40'>"+
            "<head><meta charset='utf-8'><title>Export HTML to Word</title></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + content + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `Audit_Report_${riskLevel}.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to clear all fields?')) {
      setFormData(INITIAL_FORM_DATA);
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="no-print w-full md:w-72 bg-slate-900 text-white p-6 flex flex-col shadow-2xl z-10">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 p-2 rounded-lg">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Report Gen</h1>
            <p className="text-xs text-slate-400">Environmental Services</p>
          </div>
        </div>

        <nav className="flex-1 space-y-8">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 block">Risk Level Selection</label>
            <div className="space-y-2">
              {(['MID', 'HIGH', 'PUBLIC'] as RiskLevel[]).map((level) => (
                <button 
                  key={level}
                  onClick={() => { setRiskLevel(level); setIsEditingTemplate(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${riskLevel === level ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-slate-800 text-slate-400'}`}
                >
                  {level === 'MID' && <Info className="w-5 h-5" />}
                  {level === 'HIGH' && <ShieldAlert className="w-5 h-5" />}
                  {level === 'PUBLIC' && <Users className="w-5 h-5" />}
                  <span className="font-medium">{level.charAt(0) + level.slice(1).toLowerCase()} Risk Area</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 block">Template Control</label>
            <button 
              onClick={() => setIsEditingTemplate(!isEditingTemplate)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isEditingTemplate ? 'bg-orange-600 text-white shadow-inner' : 'bg-slate-800 hover:bg-slate-700 text-white'}`}
            >
              {isEditingTemplate ? <Save className="w-5 h-5" /> : <Edit3 className="w-5 h-5 text-orange-400" />}
              <span className="font-medium">{isEditingTemplate ? 'Save Template Structure' : 'Edit Template Structure'}</span>
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 block">Actions</label>
            <div className="space-y-2">
              <button 
                onClick={handlePrint}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-all"
              >
                <Printer className="w-5 h-5 text-blue-400" />
                <span className="font-medium">Print / Export PDF</span>
              </button>
              <button 
                onClick={handleDownloadWord}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-all"
              >
                <Download className="w-5 h-5 text-green-400" />
                <span className="font-medium">Download Word</span>
              </button>
              <button 
                onClick={handleReset}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-all"
              >
                <Settings className="w-5 h-5 text-gray-400" />
                <span className="font-medium">Reset Fields</span>
              </button>
            </div>
          </div>
        </nav>

        <div className="pt-6 border-t border-slate-800 text-[10px] text-slate-500 text-center">
          Professional Inspection System v1.1<br />
          Kingdom of Saudi Arabia
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center items-start">
        <div className="w-full max-w-[210mm] shadow-2xl no-print mb-8">
           <div className="bg-white p-4 rounded-t-xl border-b border-gray-100 flex justify-between items-center no-print">
              <div className="flex items-center gap-4">
                 <span className="text-sm font-bold text-gray-500">Mode:</span>
                 <div className="flex bg-gray-100 p-1 rounded-lg">
                   <button 
                    onClick={() => setViewMode('edit')}
                    className={`px-4 py-1 text-sm rounded-md transition-all ${viewMode === 'edit' ? 'bg-white shadow text-blue-600 font-bold' : 'text-gray-500'}`}
                   >Fill Form</button>
                   <button 
                    onClick={() => setViewMode('preview')}
                    className={`px-4 py-1 text-sm rounded-md transition-all ${viewMode === 'preview' ? 'bg-white shadow text-blue-600 font-bold' : 'text-gray-500'}`}
                   >Preview</button>
                 </div>
                 {isEditingTemplate && (
                   <span className="bg-orange-100 text-orange-700 text-[10px] font-bold px-2 py-1 rounded-full animate-pulse">
                     STRUCTURE EDIT MODE
                   </span>
                 )}
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400 italic">
                A4 Paper Dimensions (210mm x 297mm)
              </div>
           </div>
           
           <div className="bg-slate-200 p-1 md:p-8 rounded-b-xl overflow-x-auto">
             <ReportForm 
                template={activeTemplate} 
                formData={formData} 
                updateFormData={updateFormData}
                isReadOnly={viewMode === 'preview' && !isEditingTemplate}
                isEditingTemplate={isEditingTemplate}
                onTemplateUpdate={updateTemplate}
             />
           </div>
        </div>

        {/* Printer Friendly Rendering (Hidden normally) */}
        <div className="hidden print:block">
           <ReportForm 
              template={activeTemplate} 
              formData={formData} 
              updateFormData={updateFormData}
              isReadOnly={true}
              isEditingTemplate={false}
           />
        </div>
      </main>
    </div>
  );
};

export default App;
