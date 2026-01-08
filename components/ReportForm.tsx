
import React from 'react';
import { RiskLevel, ReportTemplate, FormData, BottomTableItem, ChecklistItem } from '../types';

interface Props {
  template: ReportTemplate;
  formData: FormData;
  updateFormData: (data: Partial<FormData>) => void;
  isReadOnly?: boolean;
  isEditingTemplate?: boolean;
  onTemplateUpdate?: (template: ReportTemplate) => void;
}

const ReportForm: React.FC<Props> = ({ 
  template, 
  formData, 
  updateFormData, 
  isReadOnly = false,
  isEditingTemplate = false,
  onTemplateUpdate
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

  return (
    <div id="report-content" className="print-page bg-white text-black font-english border-2 border-black p-4 mx-auto max-w-[210mm]">
      {/* Header */}
      <div className="grid grid-cols-3 items-start border-b border-black pb-2 mb-2">
        <div className="text-[11px] font-bold">
          Support Services Division<br />
          Environmental Services
        </div>
        <div className="text-center">
          <h1 className="text-lg font-bold underline leading-tight">DAILY INSPECTION & AUDIT REPORT</h1>
          {isEditingTemplate ? (
            <input 
              type="text" 
              className="font-semibold text-sm text-center border border-orange-300 w-full"
              value={template.title}
              onChange={e => onTemplateUpdate?.({ ...template, title: e.target.value })}
            />
          ) : (
            <p className="font-semibold text-sm">{template.title}</p>
          )}
        </div>
        <div className="text-right text-[11px] font-bold">
          KINGDOM OF SAUDI ARABIA<br />
          National Guard<br />
          Health Affairs King Abdul Aziz Medical City - Jeddah<br />
          {isEditingTemplate ? (
            <input 
              type="text" 
              className="text-right border border-orange-300"
              value={template.formNumber}
              onChange={e => onTemplateUpdate?.({ ...template, formNumber: e.target.value })}
            />
          ) : (
            template.formNumber
          )}
        </div>
      </div>

      {/* Meta Grid */}
      <div className="grid grid-cols-2 border border-black mb-2 text-[12px]">
        <div className="p-1 border-r border-b border-black flex items-center">
          <span className="font-bold mr-2">Area/room#:</span>
          <input 
            type="text" 
            className="flex-1 outline-none border-b border-dotted border-gray-400" 
            value={formData.area} 
            onChange={e => updateFormData({ area: e.target.value })}
            disabled={isReadOnly}
          />
        </div>
        <div className="p-1 border-b border-black flex items-center">
          <span className="font-bold mr-2">Reviewed By Supervisor:</span>
          <input 
            type="text" 
            className="flex-1 outline-none border-b border-dotted border-gray-400"
            value={formData.reviewedBy}
            onChange={e => updateFormData({ reviewedBy: e.target.value })}
            disabled={isReadOnly}
          />
        </div>
        <div className="p-1 border-r border-black flex items-center">
          <span className="font-bold mr-2">Date:</span>
          <input type="date" className="outline-none" value={formData.date} onChange={e => updateFormData({ date: e.target.value })} disabled={isReadOnly} />
          <span className="font-bold mx-2">Time:</span>
          <input type="time" className="outline-none" value={formData.time} onChange={e => updateFormData({ time: e.target.value })} disabled={isReadOnly} />
        </div>
        <div className="p-1 flex items-center">
          <span className="font-bold mr-2">Approved By: PTR/Manager:</span>
          <input 
            type="text" 
            className="flex-1 outline-none border-b border-dotted border-gray-400"
            value={formData.approvedBy}
            onChange={e => updateFormData({ approvedBy: e.target.value })}
            disabled={isReadOnly}
          />
        </div>
        <div className="p-1 col-span-2 border-t border-black flex items-center">
          <span className="font-bold mr-2">Inspected by:</span>
          <input 
            type="text" 
            className="flex-1 outline-none border-b border-dotted border-gray-400"
            value={formData.inspectedBy}
            onChange={e => updateFormData({ inspectedBy: e.target.value })}
            disabled={isReadOnly}
          />
        </div>
      </div>

      {/* Main Checklist Grid */}
      <div className="form-grid">
        {template.items.map((item) => (
          <div key={item.id} className="grid-item flex flex-col min-h-[110px] !p-0">
            {/* Box Header */}
            <div className="bg-gray-100 px-2 py-1 font-bold text-[10px] border-b border-black">
              {isEditingTemplate ? (
                <input 
                  type="text" 
                  className="w-full bg-transparent outline-none border-b border-orange-300" 
                  value={item.label}
                  onChange={e => updateItem(item.id, { label: e.target.value })}
                />
              ) : (
                item.label
              )}
            </div>
            
            <div className="p-1.5 flex-1 flex flex-col">
              {/* Scores Info Line */}
              <div className="flex justify-between text-[8px] text-gray-500 border-b border-gray-50 pb-1 mb-1">
                <div className="flex gap-1.5">
                  {isEditingTemplate ? (
                    <>
                      <span>M: <input type="number" className="w-5 border" value={item.max} onChange={e => updateItem(item.id, { max: parseInt(e.target.value) || 0 })} /></span>
                      <span>E: <input type="number" className="w-5 border" value={item.excellent} onChange={e => updateItem(item.id, { excellent: parseInt(e.target.value) || 0 })} /></span>
                      <span>G: <input type="number" className="w-5 border" value={item.good} onChange={e => updateItem(item.id, { good: parseInt(e.target.value) || 0 })} /></span>
                    </>
                  ) : (
                    <>
                      <span>Max: <b>{item.max}</b></span>
                      <span>Exc: <b>{item.excellent}</b></span>
                      <span>Good: <b>{item.good}</b></span>
                    </>
                  )}
                </div>
                <div className="flex gap-1.5">
                   {isEditingTemplate ? (
                     <>
                        <span>L: <input type="number" className="w-5 border" value={item.low} onChange={e => updateItem(item.id, { low: parseInt(e.target.value) || 0 })} /></span>
                        <span>B: <input type="number" className="w-5 border" value={item.bad} onChange={e => updateItem(item.id, { bad: parseInt(e.target.value) || 0 })} /></span>
                     </>
                   ) : (
                     <>
                        <span>Low: <b>{item.low}</b></span>
                        <span>Bad: <b>{item.bad}</b></span>
                     </>
                   )}
                </div>
              </div>
              
              {/* Options Grid (2 Columns) */}
              <div className="grid grid-cols-2 gap-x-1 gap-y-0.5 mb-1 flex-1">
                {item.options.map((opt, idx) => (
                  <label key={idx} className="flex items-center text-[9px] cursor-pointer hover:bg-gray-50 rounded px-0.5">
                    <input 
                      type="checkbox" 
                      className="mr-1 scale-75" 
                      checked={(formData.selectedOptions[item.id] || []).includes(opt)}
                      onChange={() => handleOptionToggle(item.id, opt)}
                      disabled={isReadOnly || isEditingTemplate}
                    />
                    <span className="truncate">
                      {isEditingTemplate ? (
                         <input 
                          type="text" 
                          className="w-full text-[8px] border border-orange-200 outline-none"
                          value={opt}
                          onChange={e => {
                            const newOpts = [...item.options];
                            newOpts[idx] = e.target.value;
                            updateItem(item.id, { options: newOpts });
                          }}
                         />
                      ) : (
                        opt
                      )}
                    </span>
                  </label>
                ))}
              </div>

              {/* Bottom Score Input Row */}
              <div className="mt-auto pt-1 border-t border-gray-100 flex justify-between items-center">
                 <span className="text-[9px] font-bold text-gray-700">Given Score:</span>
                 <input 
                  type="text" 
                  className="w-12 h-5 text-center border border-gray-300 bg-gray-50 rounded text-[10px] outline-none font-bold"
                  placeholder="0"
                  value={formData.givenScores[item.id] || ''}
                  onChange={e => handleScoreChange(item.id, e.target.value)}
                  disabled={isReadOnly || isEditingTemplate}
                 />
              </div>
            </div>
          </div>
        ))}
        {/* Fillers for layout consistency */}
        {template.items.length % 3 !== 0 && Array.from({ length: 3 - (template.items.length % 3) }).map((_, i) => (
          <div key={`filler-${i}`} className="grid-item bg-gray-50 border-r border-b border-black"></div>
        ))}
      </div>

      {/* Comment / Tools Section */}
      <div className="grid grid-cols-3 border-x border-b border-black text-[11px]">
        <div className="border-r border-black">
          <div className="bg-gray-100 p-1 font-bold text-center border-b border-black">Inspector Comment</div>
          <textarea 
            className="w-full h-32 p-2 resize-none outline-none"
            value={formData.inspectorComment}
            onChange={e => updateFormData({ inspectorComment: e.target.value })}
            disabled={isReadOnly || isEditingTemplate}
          ></textarea>
        </div>
        <div className="border-r border-black">
          <div className="bg-gray-100 p-1 font-bold text-center border-b border-black">Unavailable chemical and tools</div>
          <div className="p-2 space-y-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center">
                <span className="mr-2 text-gray-400">{i + 1}-</span>
                <input 
                  type="text" 
                  className="flex-1 border-b border-dotted border-gray-400 outline-none"
                  value={formData.unavailableTools[i] || ''}
                  onChange={e => {
                    const newTools = [...formData.unavailableTools];
                    newTools[i] = e.target.value;
                    updateFormData({ unavailableTools: newTools });
                  }}
                  disabled={isReadOnly || isEditingTemplate}
                />
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="bg-gray-100 p-1 font-bold text-center border-b border-black">Supervisor</div>
          <div className="p-2">
            <div className="flex gap-4 mb-2">
              <label className="flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="mr-1" 
                  checked={formData.supervisorAvailable === true} 
                  onChange={() => updateFormData({ supervisorAvailable: true })}
                  disabled={isReadOnly || isEditingTemplate}
                /> Available
              </label>
              <label className="flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="mr-1" 
                  checked={formData.supervisorAvailable === false}
                  onChange={() => updateFormData({ supervisorAvailable: false })}
                  disabled={isReadOnly || isEditingTemplate}
                /> Not Available
              </label>
            </div>
            <div className="flex flex-col mt-4">
              <span className="font-bold">Name:</span>
              <input 
                type="text" 
                className="border-b border-dotted border-gray-400 outline-none mt-1"
                value={formData.supervisorName}
                onChange={e => updateFormData({ supervisorName: e.target.value })}
                disabled={isReadOnly || isEditingTemplate}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Arabic Table */}
      <div className="mt-2 flex flex-row-reverse w-full text-[5px] font-arabic overflow-hidden border-t border-black">
        {tableColumns.map((col, colIndex) => (
          <table key={colIndex} className="w-1/3 table-border-all border-collapse" dir="rtl">
            <thead>
              <tr className="bg-white">
                <th className="font-bold border border-black p-0.5 text-center">البند</th>
                <th className="font-bold border border-black p-0.5 text-center w-6">الرقم</th>
                <th className="font-bold border border-black p-0.5 text-center w-10">الدرجة</th>
              </tr>
            </thead>
            <tbody>
              {col.map((item: BottomTableItem) => (
                <tr key={item.id} className="h-6">
                  <td className="border border-black px-1 py-0.5 leading-tight text-right align-middle">
                    {isEditingTemplate ? (
                      <input 
                        type="text" 
                        className="w-full bg-transparent border-none outline-none text-right font-arabic" 
                        value={item.labelAr}
                        onChange={e => updateBottomItem(item.id, { labelAr: e.target.value })}
                      />
                    ) : (
                      item.labelAr
                    )}
                  </td>
                  <td className="border border-black text-center align-middle font-english font-bold">
                    {item.id}
                  </td>
                  <td className="border border-black text-center align-middle font-english">
                    {isEditingTemplate ? (
                      <div className="flex items-center justify-center gap-1">
                        <input 
                          type="text" 
                          className="w-6 border border-orange-200 text-center" 
                          value={item.score}
                          onChange={e => updateBottomItem(item.id, { score: e.target.value })}
                        /> /
                      </div>
                    ) : (
                      <>
                        <span className="font-bold">{formData.givenScores[item.id] || ''}</span> ({item.score}) /
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {Array.from({ length: Math.max(...tableColumns.map(c => c.length)) - col.length }).map((_, i) => (
                <tr key={`spacer-${i}`} className="h-6">
                   <td className="border border-black">&nbsp;</td>
                   <td className="border border-black">&nbsp;</td>
                   <td className="border border-black">&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
    </div>
  );
};

export default ReportForm;
