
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
    updateFormData({ givenScores: { ...formData.givenScores, [id]: val } });
  };

  const handleOptionToggle = (id: number, option: string) => {
    const current = formData.selectedOptions[id] || [];
    const updated = current.includes(option) ? current.filter(o => o !== option) : [...current, option];
    updateFormData({ selectedOptions: { ...formData.selectedOptions, [id]: updated } });
  };

  const getThemeStyles = () => {
    switch(theme) {
      case 'clinical': return { headerBg: '#0f766e', headerColor: '#ffffff', boxBg: '#ffffff', headerSub: '#f0fdfa' };
      case 'warning': return { headerBg: '#000000', headerColor: '#ffffff', boxBg: '#ffffff', headerSub: '#fbbf24' };
      case 'modern': return { headerBg: '#1e293b', headerColor: '#ffffff', boxBg: '#f8fafc', headerSub: '#f1f5f9' };
      default: return { headerBg: '#ffffff', headerColor: '#000000', boxBg: '#ffffff', headerSub: '#f3f4f6' };
    }
  };

  const ts = getThemeStyles();
  
  // Create rows of 3 for the checklist table
  const checklistRows: ChecklistItem[][] = [];
  for (let i = 0; i < template.items.length; i += 3) {
    checklistRows.push(template.items.slice(i, i + 3));
  }

  const splitArray = <T,>(arr: T[], chunks: number) => {
    const result: T[][] = [];
    if (arr.length === 0) return result;
    const size = Math.ceil(arr.length / chunks);
    for (let i = 0; i < chunks; i++) result.push(arr.slice(i * size, (i + 1) * size));
    return result;
  };

  const arabicTableCols = splitArray<BottomTableItem>(template.bottomTable, 3);

  return (
    <div id="report-content" className="print-page bg-white text-black mx-auto relative flex flex-col border-[1px] border-black" style={{ width: '210mm', height: '297mm', padding: '10mm', boxSizing: 'border-box' }}>
      
      {/* HEADER TABLE */}
      <table style={{ width: '100%', marginBottom: '5px', border: 'none' }}>
        <tr>
          <td style={{ width: '30%', border: 'none', fontSize: '8pt', fontWeight: 'bold' }}>
            Support Services Division<br />Environmental Services
          </td>
          <td style={{ width: '40%', border: 'none', textAlign: 'center', backgroundColor: ts.headerBg, color: ts.headerColor, padding: '5px' }}>
            <h1 style={{ margin: 0, fontSize: '11pt', fontWeight: 'bold' }}>DAILY INSPECTION & AUDIT REPORT</h1>
            <p style={{ margin: 0, fontSize: '8.5pt', fontWeight: 'bold', textTransform: 'uppercase' }}>{template.title}</p>
          </td>
          <td style={{ width: '30%', border: 'none', textAlign: 'right', fontSize: '8pt', fontWeight: 'bold' }}>
            SAUDI NATIONAL GUARD<br />Health Affairs<br />{template.formNumber}
          </td>
        </tr>
      </table>

      {/* META INFO TABLE */}
      <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid black', marginBottom: '5px' }}>
        <tr style={{ height: '24px' }}>
          <td style={{ width: '50%', border: '1px solid black', padding: '2px 8px', fontSize: '9pt' }}>
            <b>Area:</b> {formData.area}
          </td>
          <td style={{ width: '50%', border: '1px solid black', padding: '2px 8px', fontSize: '9pt' }}>
            <b>Supervisor:</b> {formData.reviewedBy}
          </td>
        </tr>
        <tr style={{ height: '24px' }}>
          <td style={{ border: '1px solid black', padding: '2px 8px', fontSize: '9pt' }}>
            <b>Date:</b> {formData.date} &nbsp; <b>Time:</b> {formData.time}
          </td>
          <td style={{ border: '1px solid black', padding: '2px 8px', fontSize: '9pt' }}>
            <b>Auditor:</b> {formData.inspectedBy}
          </td>
        </tr>
      </table>

      {/* MAIN CHECKLIST TABLE (THE "BOXES" ARE NOW TABLE CELLS) */}
      <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid black' }}>
        <tbody>
          {checklistRows.map((row, rIdx) => (
            <tr key={rIdx}>
              {row.map((item) => (
                <td key={item.id} style={{ width: '33.33%', border: '1px solid black', verticalAlign: 'top', padding: 0, height: '112px' }}>
                  {/* Item Header */}
                  <div style={{ backgroundColor: ts.headerSub, padding: '2px 5px', fontSize: '8.5pt', fontWeight: 'bold', borderBottom: '1px solid #ddd' }}>
                    {item.label}
                  </div>
                  {/* Item Content Wrapper */}
                  <div style={{ padding: '5px', fontSize: '7.5pt' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666', fontWeight: 'bold', marginBottom: '3px' }}>
                      <span>MAX: {item.max} | EXC: {item.excellent}</span>
                      <span>LOW: {item.low}</span>
                    </div>
                    
                    {/* Nested Table for Checkboxes to ensure alignment in Word */}
                    <table style={{ width: '100%', border: 'none' }}>
                      {Array.from({ length: Math.ceil(item.options.length / 2) }).map((_, oIdx) => (
                        <tr key={oIdx}>
                          <td style={{ border: 'none', padding: '0 2px', fontSize: '7.5pt' }}>
                            <input type="checkbox" checked={(formData.selectedOptions[item.id] || []).includes(item.options[oIdx * 2])} onChange={() => handleOptionToggle(item.id, item.options[oIdx * 2])} disabled={isReadOnly} /> {item.options[oIdx * 2]}
                          </td>
                          <td style={{ border: 'none', padding: '0 2px', fontSize: '7.5pt' }}>
                            {item.options[oIdx * 2 + 1] && (
                              <><input type="checkbox" checked={(formData.selectedOptions[item.id] || []).includes(item.options[oIdx * 2 + 1])} onChange={() => handleOptionToggle(item.id, item.options[oIdx * 2 + 1])} disabled={isReadOnly} /> {item.options[oIdx * 2 + 1]}</>
                            )}
                          </td>
                        </tr>
                      ))}
                    </table>
                    
                    {/* Score section within the cell */}
                    <div style={{ marginTop: 'auto', paddingTop: '4px', borderTop: '1px solid #f0f0f0', textAlign: 'right' }}>
                       <span style={{ fontWeight: 'bold', fontSize: '8pt', marginRight: '5px' }}>SCORE:</span>
                       <span style={{ display: 'inline-block', width: '25px', padding: '1px', border: '1px solid #ccc', backgroundColor: '#fdfdfd', textAlign: 'center', fontWeight: 'bold', fontSize: '8pt' }}>
                         {formData.givenScores[item.id] || ''}
                       </span>
                    </div>
                  </div>
                </td>
              ))}
              {/* Fill in empty cells if items aren't divisible by 3 */}
              {row.length < 3 && Array.from({ length: 3 - row.length }).map((_, i) => (
                <td key={`empty-${i}`} style={{ border: '1px solid black', backgroundColor: '#fafafa' }}></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* BOTTOM TOOLS AND COMMENTS TABLE */}
      <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid black', borderTop: 'none' }}>
        <tr style={{ height: '75px' }}>
          <td style={{ width: '33.33%', border: '1px solid black', padding: 0 }}>
             <div style={{ backgroundColor: '#f3f4f6', fontSize: '8pt', fontWeight: 'bold', textAlign: 'center', padding: '1px', borderBottom: '1px solid black' }}>COMMENTS</div>
             <div style={{ padding: '5px', fontSize: '8pt', height: '100%' }}>{formData.inspectorComment}</div>
          </td>
          <td style={{ width: '33.33%', border: '1px solid black', padding: 0 }}>
             <div style={{ backgroundColor: '#f3f4f6', fontSize: '8pt', fontWeight: 'bold', textAlign: 'center', padding: '1px', borderBottom: '1px solid black' }}>UNAVAILABLE TOOLS</div>
             <div style={{ padding: '3px 5px', fontSize: '7.5pt' }}>
               {formData.unavailableTools.slice(0, 4).map((tool, idx) => tool && <div key={idx}>{idx+1}. {tool}</div>)}
             </div>
          </td>
          <td style={{ width: '33.33%', border: '1px solid black', padding: '5px', textAlign: 'center', verticalAlign: 'middle' }}>
             <div style={{ fontSize: '8pt', fontWeight: 'bold' }}>
               Supervisor: {formData.supervisorAvailable ? '(AVAIL)' : '(N/A)'}<br/>
               Name: {formData.supervisorName}
             </div>
          </td>
        </tr>
      </table>

      {/* ARABIC SUMMARY TABLE (Bilingual logic) */}
      <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid black', marginTop: '6px' }} dir="rtl">
        <tr style={{ backgroundColor: ts.headerBg, color: ts.headerColor }}>
          <td colSpan={3} style={{ width: '33.33%', textAlign: 'center', fontSize: '8pt', fontWeight: 'bold', border: '1px solid black' }}>ملخص الدرجات (1)</td>
          <td colSpan={3} style={{ width: '33.33%', textAlign: 'center', fontSize: '8pt', fontWeight: 'bold', border: '1px solid black' }}>ملخص الدرجات (2)</td>
          <td colSpan={3} style={{ width: '33.33%', textAlign: 'center', fontSize: '8pt', fontWeight: 'bold', border: '1px solid black' }}>ملخص الدرجات (3)</td>
        </tr>
        <tr>
          {arabicTableCols.map((col, cIdx) => (
            <td key={cIdx} style={{ padding: 0, verticalAlign: 'top', border: '1px solid black' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: 'none' }}>
                {col.map((item) => (
                  <tr key={item.id} style={{ height: '15px' }}>
                    <td style={{ fontSize: '6pt', borderBottom: '1px solid #eee', padding: '1px 4px', textAlign: 'right' }}>{item.labelAr}</td>
                    <td style={{ width: '18px', textAlign: 'center', borderRight: '1px solid #eee', borderBottom: '1px solid #eee', fontSize: '7pt', fontWeight: 'bold' }}>{item.id}</td>
                    <td style={{ width: '35px', textAlign: 'center', borderRight: '1px solid #eee', borderBottom: '1px solid #eee', fontSize: '7pt' }}>{formData.givenScores[item.id] || '0'}/{item.score}</td>
                  </tr>
                ))}
              </table>
            </td>
          ))}
        </tr>
      </table>

      {/* SIGNATURE SECTION */}
      <table style={{ width: '100%', marginTop: 'auto', border: 'none' }}>
        <tr>
          <td style={{ width: '50%', border: 'none', textAlign: 'center', padding: '15px' }}>
             <div style={{ borderBottom: '1.5pt solid black', height: '25px', marginBottom: '4px' }}></div>
             <span style={{ fontSize: '9pt', fontWeight: 'bold' }}>AUDITOR SIGNATURE</span>
          </td>
          <td style={{ width: '50%', border: 'none', textAlign: 'center', padding: '15px' }}>
             <div style={{ borderBottom: '1.5pt solid black', height: '25px', marginBottom: '4px' }}></div>
             <span style={{ fontSize: '9pt', fontWeight: 'bold' }}>MANAGER APPROVAL</span>
          </td>
        </tr>
      </table>
    </div>
  );
};

export default ReportForm;
