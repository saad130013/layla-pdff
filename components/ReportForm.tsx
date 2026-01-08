
import React from 'react';
import { RiskLevel, ReportTemplate, FormData, BottomTableItem, ChecklistItem, AppTheme } from '../types';

interface Props {
  template: ReportTemplate;
  formData: FormData;
  updateFormData: (data: Partial<FormData>) => void;
  isReadOnly?: boolean;
  isEditingTemplate?: boolean;
  onTemplateUpdate?: (template: ReportTemplate) => void;
  theme?: AppTheme;
}

const ReportForm: React.FC<Props> = ({ 
  template, 
  formData, 
  updateFormData, 
  isReadOnly = false,
  isEditingTemplate = false,
  onTemplateUpdate,
  theme = 'standard'
}) => {
  const handleScoreChange = (id: number, val: string) => {
    updateFormData({
      givenScores: { ...formData.givenScores, [id]: val }
    });
  };

  const handleOptionToggle = (id: number, option: string) => {
    const current = formData.selectedOptions[id] || [];
    const updated = current.includes(option)
      ? current.filter(o => o !== option)
      : [...current, option];
    updateFormData({
      selectedOptions: { ...formData.selectedOptions, [id]: updated }
    });
  };

  const updateItem = (itemId: number, updates: Partial<ChecklistItem>) => {
    if (!onTemplateUpdate) return;
    const newItems = template.items.map(item => 
      item.id === itemId ? { ...item, ...updates } : item
    );
    onTemplateUpdate({ ...template, items: newItems });
  };

  const updateBottomItem = (itemId: number, updates: Partial<BottomTableItem>) => {
    if (!onTemplateUpdate) return;
    const newBottom = template.bottomTable.map(item => 
      item.id === itemId ? { ...item, ...updates } : item
    );
    onTemplateUpdate({ ...template, bottomTable: newBottom });
  };

  const splitArray = <T,>(arr: T[], chunks: number) => {
    const result: T[][] = [];
    if (arr.length === 0) return result;
    const size = Math.ceil(arr.length / chunks);
    for (let i = 0; i < chunks; i++) {
      result.push(arr.slice(i * size, (i + 1) * size));
    }
    return result;
  };

  const tableColumns = splitArray<BottomTableItem>(template.bottomTable, 3);

  const getThemeStyles = () => {
    switch(theme) {
      case 'clinical':
        return {
          headerBg: 'bg-teal-700 text-white',
          itemHeader: 'bg-teal-50 text-teal-800 border-b border-teal-200',
          boxClass: 'rounded-lg overflow-hidden border border-teal-200 bg-white',
          accent: 'teal', font: 'font-sans'
        };
      case 'warning':
        return {
          headerBg: 'bg-black text-white',
          itemHeader: 'bg-amber-400 text-black border-b border-black font-bold uppercase',
          boxClass: 'border-2 border-black bg-white',
          accent: 'amber', font: 'font-english'
        };
      case 'modern':
        return {
          headerBg: 'bg-slate-800 text-white',
          itemHeader: 'bg-gray-50 text-slate-800 border-b border-slate-100 font-bold',
          boxClass: 'rounded-xl border border-slate-200 bg-slate-50/20',
          accent: 'indigo', font: 'font-english'
        };
      default:
        return {
          headerBg: 'bg-white text-black',
          itemHeader: 'bg-gray-100 text-black border-b border-black font-bold',
          boxClass: 'border-r border-b border-black bg-white',
          accent: 'blue', font: 'font-english'
        };
    }
  };

  const ts = getThemeStyles();

  return (
    <div id="report-content" className={`print-page bg-white text-black ${ts.font} border-2 border-black mx-auto relative flex flex-col`}>
      {/* Header - Compact */}
      <div className={`grid grid-cols-3 items-center pb-1 mb-1 ${theme === 'standard' ? 'border-b border-black' : 'p-2 rounded-t-lg ' + ts.headerBg}`}>
        <div className="text-[8px] font-bold leading-none">
          Support Services Division<br />Environmental Services
        </div>
        <div className="text-center">
          <h1 className={`text-[12px] font-bold underline leading-none mb-0.5 ${theme !== 'standard' ? 'no-underline' : ''}`}>AUDIT REPORT</h1>
          <p className="font-bold text-[9px] uppercase tracking-tighter">{template.title}</p>
        </div>
        <div className="text-right text-[8px] font-bold leading-none">
          SAUDI NATIONAL GUARD<br />Health Affairs<br />{template.formNumber}
        </div>
      </div>

      {/* Meta Info - Very Compact */}
      <div className={`grid grid-cols-2 border border-black mb-1 text-[10px]`}>
        <div className="p-1 border-r border-b border-black flex items-center h-6">
          <span className="font-bold mr-2">Area:</span>
          <input type="text" className="flex-1 outline-none border-b border-dotted border-gray-300 bg-transparent" value={formData.area} onChange={e => updateFormData({ area: e.target.value })} disabled={isReadOnly} />
        </div>
        <div className="p-1 border-b border-black flex items-center h-6">
          <span className="font-bold mr-2">Supervisor:</span>
          <input type="text" className="flex-1 outline-none border-b border-dotted border-gray-300 bg-transparent" value={formData.reviewedBy} onChange={e => updateFormData({ reviewedBy: e.target.value })} disabled={isReadOnly} />
        </div>
        <div className="p-1 border-r border-black flex items-center h-6">
          <span className="font-bold mr-2">Date/Time:</span>
          <input type="date" className="bg-transparent" value={formData.date} onChange={e => updateFormData({ date: e.target.value })} disabled={isReadOnly} />
          <input type="time" className="ml-2 bg-transparent" value={formData.time} onChange={e => updateFormData({ time: e.target.value })} disabled={isReadOnly} />
        </div>
        <div className="p-1 flex items-center h-6">
          <span className="font-bold mr-2">Auditor:</span>
          <input type="text" className="flex-1 outline-none border-b border-dotted border-gray-300 bg-transparent" value={formData.inspectedBy} onChange={e => updateFormData({ inspectedBy: e.target.value })} disabled={isReadOnly} />
        </div>
      </div>

      {/* Main Checklist - Optimized Item Height */}
      <div className={`${theme === 'standard' ? 'form-grid' : 'grid grid-cols-3 gap-1 pt-1'}`}>
        {template.items.map((item) => (
          <div key={item.id} className={`${ts.boxClass} flex flex-col min-h-[105px] !p-0`}>
            <div className={`px-1.5 py-0.5 text-[9px] ${ts.itemHeader} truncate`}>
              {item.label}
            </div>
            <div className="px-1.5 py-1 flex-1 flex flex-col justify-between">
              <div className="flex justify-between text-[7px] text-gray-500 mb-0.5 font-bold">
                <span>MAX: {item.max} | EXC: {item.excellent}</span>
                <span>LOW: {item.low}</span>
              </div>
              <div className="grid grid-cols-2 gap-0.5 mb-1">
                {item.options.map((opt, idx) => (
                  <label key={idx} className="flex items-center text-[8px] leading-none cursor-pointer">
                    <input type="checkbox" className="mr-1 scale-75" checked={(formData.selectedOptions[item.id] || []).includes(opt)} onChange={() => handleOptionToggle(item.id, opt)} disabled={isReadOnly} />
                    <span className="truncate">{opt}</span>
                  </label>
                ))}
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-gray-50">
                <span className="text-[8px] font-bold">SCORE:</span>
                <input type="text" className="w-8 h-4 text-center border border-gray-300 bg-gray-50 rounded text-[9px] font-bold" value={formData.givenScores[item.id] || ''} onChange={e => handleScoreChange(item.id, e.target.value)} disabled={isReadOnly} />
              </div>
            </div>
          </div>
        ))}
        {theme === 'standard' && template.items.length % 3 !== 0 && Array.from({ length: 3 - (template.items.length % 3) }).map((_, i) => (
          <div key={`filler-${i}`} className="grid-item bg-gray-50 border-r border-b border-black h-[105px]"></div>
        ))}
      </div>

      {/* Tools & Comments Section - Reduced height */}
      <div className={`grid grid-cols-3 border-x border-b border-black text-[9px] mt-1`}>
        <div className="border-r border-black">
          <div className="bg-gray-100 p-0.5 font-bold text-center border-b border-black text-[8px]">COMMENTS</div>
          <textarea className="w-full h-16 p-1 resize-none outline-none text-[8px] bg-white" placeholder="..." value={formData.inspectorComment} onChange={e => updateFormData({ inspectorComment: e.target.value })} disabled={isReadOnly}></textarea>
        </div>
        <div className="border-r border-black">
          <div className="bg-gray-100 p-0.5 font-bold text-center border-b border-black text-[8px]">MISSING TOOLS</div>
          <div className="p-1 grid grid-cols-1 gap-0.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <input key={i} type="text" className="border-b border-dotted border-gray-300 outline-none text-[8px] bg-transparent h-3" placeholder={`${i+1}.`} value={formData.unavailableTools[i] || ''} onChange={e => { const t = [...formData.unavailableTools]; t[i] = e.target.value; updateFormData({ unavailableTools: t }); }} disabled={isReadOnly} />
            ))}
          </div>
        </div>
        <div className="p-1 flex flex-col justify-center">
          <div className="flex gap-2 mb-1">
            <label className="flex items-center text-[8px] font-bold"><input type="radio" name="av" className="mr-1" checked={formData.supervisorAvailable === true} onChange={() => updateFormData({ supervisorAvailable: true })} disabled={isReadOnly} /> AVAIL</label>
            <label className="flex items-center text-[8px] font-bold"><input type="radio" name="av" className="mr-1" checked={formData.supervisorAvailable === false} onChange={() => updateFormData({ supervisorAvailable: false })} disabled={isReadOnly} /> N/A</label>
          </div>
          <input type="text" className="border-b border-dotted border-gray-400 outline-none text-[8px] font-bold mt-1" placeholder="Supervisor Name" value={formData.supervisorName} onChange={e => updateFormData({ supervisorName: e.target.value })} disabled={isReadOnly} />
        </div>
      </div>

      {/* Arabic Summary Table - Compact */}
      <div className={`mt-1 flex flex-row-reverse w-full text-[5px] font-arabic overflow-hidden border-t border-black`}>
        {tableColumns.map((col, colIndex) => (
          <table key={colIndex} className="w-1/3 table-border-all border-collapse" dir="rtl">
            <thead className={ts.headerBg + (theme === 'standard' ? '' : ' text-white')}>
              <tr>
                <th className="border border-black p-0.5 text-[7px] text-right">البند</th>
                <th className="border border-black p-0.5 w-5 text-center text-[7px]">#</th>
                <th className="border border-black p-0.5 w-8 text-center text-[7px]">الدرجة</th>
              </tr>
            </thead>
            <tbody>
              {col.map((item: BottomTableItem) => (
                <tr key={item.id} className="h-4">
                  <td className="border border-black px-1 text-right text-[6px] truncate leading-none">{item.labelAr}</td>
                  <td className="border border-black text-center font-bold text-[6px]">{item.id}</td>
                  <td className="border border-black text-center text-[6px]">{formData.givenScores[item.id] || '0'} / {item.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>

      {/* Footer - Signatures */}
      <div className="mt-auto pt-2 grid grid-cols-2 gap-4">
        <div className="text-center">
          <div className="border-b border-black h-6 mb-1"></div>
          <span className="text-[8px] font-bold uppercase tracking-widest">Auditor Signature</span>
        </div>
        <div className="text-center">
          <div className="border-b border-black h-6 mb-1"></div>
          <span className="text-[8px] font-bold uppercase tracking-widest">Manager Approval</span>
        </div>
      </div>
    </div>
  );
};

export default ReportForm;
