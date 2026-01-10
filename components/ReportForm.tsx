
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
  const handleOptionToggle = (id: number, option: string) => {
    if (isReadOnly) return;
    const current = formData.selectedOptions[id] || [];
    const updated = current.includes(option) ? current.filter(o => o !== option) : [...current, option];
    updateFormData({ selectedOptions: { ...formData.selectedOptions, [id]: updated } });
  };

  const getThemeStyles = () => {
    switch(theme) {
      case 'clinical': 
        return { 
          primary: '#0f766e', 
          secondary: '#f0fdfa', 
          border: '#0f766e', 
          text: '#ffffff', 
          accent: '#0d9488',
          headerBg: '#134e4a'
        };
      case 'warning': 
        return { 
          primary: '#000000', 
          secondary: '#fffbeb', 
          border: '#000000', 
          text: '#ffffff', 
          accent: '#92400e',
          headerBg: '#000000'
        };
      case 'modern': 
        return { 
          primary: '#1e3a8a', 
          secondary: '#f1f5f9', 
          border: '#1e3a8a', 
          text: '#ffffff', 
          accent: '#2563eb',
          headerBg: '#1e3a8a'
        };
      default: 
        return { 
          primary: '#334155', 
          secondary: '#f8fafc', 
          border: '#000000', 
          text: '#ffffff', 
          accent: '#475569',
          headerBg: '#334155'
        };
    }
  };

  const ts = getThemeStyles();
  
  const rows: ChecklistItem[][] = [];
  for (let i = 0; i < template.items.length; i += 3) {
    rows.push(template.items.slice(i, i + 3));
  }

  const splitArray = <T,>(arr: T[], chunks: number) => {
    const result: T[][] = [];
    if (arr.length === 0) return result;
    const size = Math.ceil(arr.length / chunks);
    for (let i = 0; i < chunks; i++) result.push(arr.slice(i * size, (i + 1) * size));
    return result;
  };

  const tableColumns = splitArray<BottomTableItem>(template.bottomTable, 3);

  const RenderCheckbox = ({ checked, onClick }: { checked: boolean, onClick: () => void }) => (
    <span 
      onClick={onClick}
      style={{ 
        cursor: isReadOnly ? 'default' : 'pointer',
        fontSize: '10.5pt', 
        lineHeight: '1',
        marginRight: '3px',
        display: 'inline-block',
        verticalAlign: 'middle',
        fontFamily: 'Segoe UI Symbol, DejaVu Sans, Arial'
      }}
    >
      {checked ? '☑' : '☐'}
    </span>
  );

  return (
    <div id="report-content" className="print-page bg-white text-black mx-auto relative flex flex-col border-[1px]" style={{ 
      width: '210mm', 
      height: '297mm', 
      padding: '4mm', 
      boxSizing: 'border-box', 
      overflow: 'hidden',
      borderColor: ts.border,
      fontFamily: "'Cairo', 'Inter', 'Segoe UI', sans-serif"
    }}>
      
      {/* HEADER */}
      <table style={{ width: '100%', marginBottom: '4px', borderCollapse: 'collapse' }}>
        <tr>
          <td style={{ width: '30%', fontSize: '7pt', fontWeight: '900', color: '#000', verticalAlign: 'top', lineHeight: '1.1' }}>
            KINGDOM OF SAUDI ARABIA<br />
            SAUDI NATIONAL GUARD HEALTH AFFAIRS<br />
            <span style={{fontSize: '6pt', color: '#666'}}>SUPPORT SERVICES - ENVIRONMENTAL</span>
          </td>
          <td style={{ width: '40%', textAlign: 'center', verticalAlign: 'middle' }}>
             <div style={{ backgroundColor: ts.headerBg, color: ts.text, padding: '4px', borderRadius: '2px', borderBottom: `2px solid ${ts.accent}` }}>
                <h1 style={{ margin: 0, fontSize: '10.5pt', fontWeight: '900', letterSpacing: '0.2px' }}>AUDIT & INSPECTION REPORT</h1>
                <p style={{ margin: 0, fontSize: '7.5pt', fontWeight: '800', textTransform: 'uppercase' }}>{template.title}</p>
             </div>
          </td>
          <td style={{ width: '30%', textAlign: 'right', fontSize: '7pt', fontWeight: '900', color: '#000', verticalAlign: 'top', lineHeight: '1.1' }}>
            {template.formNumber}<br />
            QUALITY CONTROL DEPT.<br />
            <span style={{fontSize: '6pt', color: '#666'}}>CONFIDENTIAL DOCUMENT</span>
          </td>
        </tr>
      </table>

      {/* METADATA BAR */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '4px' }}>
        <tr style={{ backgroundColor: ts.secondary }}>
          <td style={{ border: `1px solid ${ts.border}`, padding: '3px 8px', width: '25%' }}>
            <div style={{ color: ts.primary, fontWeight: '900', fontSize: '6pt' }}>AREA / LOCATION:</div>
            <div style={{ fontWeight: '800', fontSize: '8.5pt' }}>{formData.area || '---'}</div>
          </td>
          <td style={{ border: `1px solid ${ts.border}`, padding: '3px 8px', width: '25%' }}>
            <div style={{ color: ts.primary, fontWeight: '900', fontSize: '6pt' }}>DATE:</div>
            <div style={{ fontWeight: '800', fontSize: '8.5pt' }}>{formData.date || '---'}</div>
          </td>
          <td style={{ border: `1px solid ${ts.border}`, padding: '3px 8px', width: '25%' }}>
            <div style={{ color: ts.primary, fontWeight: '900', fontSize: '6pt' }}>SUPERVISOR:</div>
            <div style={{ fontWeight: '800', fontSize: '8.5pt' }}>{formData.reviewedBy || '---'}</div>
          </td>
          <td style={{ border: `1px solid ${ts.border}`, padding: '3px 8px', width: '25%' }}>
            <div style={{ color: ts.primary, fontWeight: '900', fontSize: '6pt' }}>AUDITOR:</div>
            <div style={{ fontWeight: '800', fontSize: '8.5pt' }}>{formData.inspectedBy || '---'}</div>
          </td>
        </tr>
      </table>

      {/* CHECKLIST GRID */}
      <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${ts.border}` }}>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((item) => (
                <td key={item.id} style={{ 
                  width: '33.33%', 
                  border: `1px solid ${ts.border}`, 
                  verticalAlign: 'top', 
                  padding: 0, 
                  height: '92px', 
                }}>
                  <div style={{ 
                    backgroundColor: theme === 'standard' ? '#f1f5f9' : ts.secondary, 
                    padding: '2px 8px', 
                    borderBottom: `1px solid ${ts.border}`,
                    color: '#000',
                  }}>
                    <b style={{ fontWeight: '900', fontSize: '7.5pt' }}>{item.label}</b>
                  </div>
                  
                  <div style={{ padding: '3px 8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '6.2pt', marginBottom: '2px', fontWeight: '900', color: '#666' }}>
                      <span>MAX: {item.max} | EXC: {item.excellent}</span>
                      <span style={{color: '#b91c1c'}}>LOW: {item.low}</span>
                    </div>
                    
                    <table style={{ width: '100%', border: 'none' }}>
                      {Array.from({ length: Math.ceil(item.options.length / 2) }).map((_, optRowIdx) => (
                        <tr key={optRowIdx}>
                          {[0, 1].map(colOffset => {
                             const opt = item.options[optRowIdx * 2 + colOffset];
                             const isChecked = (formData.selectedOptions[item.id] || []).includes(opt || "");
                             return (
                               <td key={colOffset} style={{ border: 'none', padding: '0px 0', fontSize: '7pt', verticalAlign: 'middle', lineHeight: '1.0' }}>
                                 {opt && (
                                   <div style={{ display: 'flex', alignItems: 'center' }}>
                                      <RenderCheckbox checked={isChecked} onClick={() => handleOptionToggle(item.id, opt)} />
                                      <span style={{ fontWeight: isChecked ? '900' : '500', color: isChecked ? '#000' : '#555' }}>{opt}</span>
                                   </div>
                                 )}
                               </td>
                             )
                          })}
                        </tr>
                      ))}
                    </table>
                  </div>

                  <div style={{ 
                    marginTop: 'auto', 
                    padding: '1px 8px', 
                    textAlign: 'right', 
                    borderTop: '1px solid #f1f5f9',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center'
                  }}>
                    <span style={{ fontSize: '6pt', fontWeight: '900', color: '#666', marginRight: '4px' }}>SCORE:</span>
                    <span style={{ 
                      padding: '0.5px 5px', 
                      backgroundColor: ts.primary, 
                      color: '#fff', 
                      fontWeight: '900', 
                      borderRadius: '1px',
                      fontSize: '8pt'
                    }}>{formData.givenScores[item.id] || '0'}</span>
                  </div>
                </td>
              ))}
              {row.length < 3 && Array.from({ length: 3 - row.length }).map((_, i) => (
                <td key={`fill-${i}`} style={{ width: '33.33%', border: `1px solid ${ts.border}`, backgroundColor: '#f8fafc' }}></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* NEW UPDATED OBSERVATIONS SECTION - MATCHING IMAGE */}
      <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${ts.border}`, borderTop: 'none', marginTop: '4px' }}>
        <tr style={{ backgroundColor: '#f1f5f9', borderBottom: `1px solid ${ts.border}` }}>
          <td style={{ width: '33.33%', textAlign: 'center', padding: '2px', fontWeight: '800', fontSize: '8pt', borderRight: `1px solid ${ts.border}`, letterSpacing: '0.5px' }}>
            COMMENTS
          </td>
          <td style={{ width: '33.33%', textAlign: 'center', padding: '2px', fontWeight: '800', fontSize: '8pt', borderRight: `1px solid ${ts.border}`, letterSpacing: '0.5px' }}>
            MISSING TOOLS
          </td>
          <td style={{ width: '33.33%', padding: '2px' }}></td>
        </tr>
        <tr>
          {/* COMMENTS CELL */}
          <td style={{ width: '33.33%', height: '60px', verticalAlign: 'top', borderRight: `1px solid ${ts.border}`, padding: '4px 8px' }}>
            <div style={{ fontSize: '8pt', color: '#000', fontWeight: '600', lineHeight: '1.2' }}>
              {formData.inspectorComment || '...'}
            </div>
          </td>
          
          {/* MISSING TOOLS CELL WITH DOTTED LINES */}
          <td style={{ width: '33.33%', verticalAlign: 'top', borderRight: `1px solid ${ts.border}`, padding: '2px 8px' }}>
             {[1, 2, 3, 4].map((num) => (
               <div key={num} style={{ display: 'flex', alignItems: 'flex-end', marginBottom: '2px' }}>
                 <span style={{ fontSize: '7.5pt', color: '#94a3b8', marginRight: '4px', fontWeight: '700' }}>{num}.</span>
                 <div style={{ flex: 1, borderBottom: '1px dotted #cbd5e1', height: '12px', fontSize: '7.5pt', fontWeight: '700', paddingLeft: '4px' }}>
                   {formData.unavailableTools[num-1] || ''}
                 </div>
               </div>
             ))}
          </td>

          {/* AVAIL/NA AND SUPERVISOR CELL */}
          <td style={{ width: '33.33%', verticalAlign: 'top', padding: '4px 10px' }}>
             <div style={{ display: 'flex', gap: '15px', marginBottom: '8px', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                   <div style={{ width: '14px', height: '14px', border: '1.5px solid #000', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {formData.supervisorAvailable === true && <div style={{ width: '8px', height: '8px', backgroundColor: '#000', borderRadius: '50%' }} />}
                   </div>
                   <span style={{ fontSize: '8pt', fontWeight: '800', color: '#000' }}>AVAIL</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                   <div style={{ width: '14px', height: '14px', border: '1.5px solid #000', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {formData.supervisorAvailable === false && <div style={{ width: '8px', height: '8px', backgroundColor: '#000', borderRadius: '50%' }} />}
                   </div>
                   <span style={{ fontSize: '8pt', fontWeight: '800', color: '#000' }}>N/A</span>
                </div>
             </div>

             <div style={{ marginTop: '5px' }}>
                <span style={{ fontSize: '7.5pt', fontWeight: '800', color: '#94a3b8', display: 'block' }}>Supervisor Name</span>
                <div style={{ borderBottom: '1px dotted #cbd5e1', width: '100%', height: '14px', fontSize: '8pt', fontWeight: '700', color: '#000' }}>
                   {formData.supervisorName || ''}
                </div>
             </div>
          </td>
        </tr>
      </table>

      {/* SUMMARY TABLE */}
      <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${ts.border}`, marginTop: '4px' }} dir="rtl">
        <tr style={{ backgroundColor: ts.primary, color: ts.text }}>
          {[1, 2, 3].map(i => (
            <td key={i} colSpan={3} style={{ textAlign: 'center', fontSize: '7.8pt', fontWeight: '900', border: `1px solid ${ts.text}`, padding: '1px 0' }}>
              الدرجات التفصيلية (المجموعة {i})
            </td>
          ))}
        </tr>
        <tr>
          {tableColumns.map((col, colIdx) => (
            <td key={colIdx} style={{ padding: 0, verticalAlign: 'top', border: `1px solid ${ts.border}` }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: 'none' }}>
                {col.map((item) => (
                  <tr key={item.id} style={{ height: '11.5px' }}>
                    <td style={{ fontSize: '6.8pt', borderBottom: '1px solid #e2e8f0', padding: '0px 6px', textAlign: 'right', fontWeight: '900', color: '#000', lineHeight: '1' }}>{item.labelAr}</td>
                    <td style={{ width: '16px', textAlign: 'center', borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', fontSize: '6.5pt', fontWeight: '900', color: ts.primary }}>{item.id}</td>
                    <td style={{ width: '34px', textAlign: 'center', borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', fontSize: '7pt', fontWeight: '900' }}>
                      {formData.givenScores[item.id] || '0'}<span style={{color: '#94a3b8', fontSize: '5.5pt'}}>/{item.score}</span>
                    </td>
                  </tr>
                ))}
              </table>
            </td>
          ))}
        </tr>
      </table>

      {/* SIGN-OFF */}
      <table style={{ width: '100%', marginTop: 'auto', border: 'none', marginBottom: '2px' }}>
        <tr>
          <td style={{ width: '45%', textAlign: 'center', padding: '4px' }}>
            <div style={{ borderBottom: `1.5px solid ${ts.primary}`, marginBottom: '3px', height: '28px' }}></div>
            <span style={{ fontSize: '8pt', fontWeight: '900', color: ts.primary }}>AUDITOR SIGNATURE</span>
          </td>
          <td style={{ width: '10%' }}></td>
          <td style={{ width: '45%', textAlign: 'center', padding: '4px' }}>
            <div style={{ borderBottom: `1.5px solid ${ts.primary}`, marginBottom: '3px', height: '28px' }}></div>
            <span style={{ fontSize: '8pt', fontWeight: '900', color: ts.primary }}>OFFICIAL APPROVAL</span>
          </td>
        </tr>
      </table>
    </div>
  );
};

export default ReportForm;
