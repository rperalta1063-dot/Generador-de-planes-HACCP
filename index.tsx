
import React, { useState, useCallback, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// --- TYPES ---
type TeamMember = { id: string; name: string; position: string; experience: string; };
type FlowStep = { id: string; name: string; };
type HazardAnalysis = {
  [flowStepId: string]: {
    hazards: string;
    isCcp: boolean;
    justification: string;
    criticalLimits: string;
    monitoring: string;
    correctiveActions: string;
    verification: string;
    records: string;
    prerequisitePrograms: string;
  }
};

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- UI COMPONENTS ---
const Stepper = ({ currentStep }: { currentStep: number }) => {
  const steps = [
    'Datos Empresa',
    'Equipo HACCP',
    'Descripción',
    'Diagrama de Flujo',
    'Análisis de Peligros'
  ];

  return (
    <div className="stepper">
      {steps.map((name, index) => {
        const stepClass =
          index + 1 === currentStep ? 'active' :
          index + 1 < currentStep ? 'completed' : '';
        return (
          <div key={name} className={`step ${stepClass}`}>
            <div className="step-number">{index + 1}</div>
            <div className="step-name">{name}</div>
          </div>
        );
      })}
    </div>
  );
};

const ValidationModal = ({ content, onClose }) => (
    <div className="modal-overlay">
        <div className="modal-content">
            <div className="modal-header">
                <h2>Resultados de la Validación (IA)</h2>
                <button onClick={onClose} className="close-button">&times;</button>
            </div>
            <div className="modal-body">
                <p>{content}</p>
            </div>
            <div className="modal-footer">
                <button onClick={onClose} className="button">Cerrar</button>
            </div>
        </div>
    </div>
);

// --- MODULE COMPONENTS ---
const Module1_CompanyInfo = ({ companyName, setCompanyName, companyLogo, setCompanyLogo, companyEmail, setCompanyEmail, companyPhone, setCompanyPhone }) => {
    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCompanyLogo(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="module">
            <h2>Módulo 1: Datos de la Empresa</h2>
            <div className="form-group">
                <label htmlFor="companyName">Nombre de la Empresa</label>
                <input type="text" id="companyName" value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Ej: Alimentos Frescos S.A." />
            </div>
            <div className="form-group">
                <label htmlFor="companyEmail">Email de Contacto</label>
                <input type="email" id="companyEmail" value={companyEmail} onChange={e => setCompanyEmail(e.target.value)} placeholder="Ej: contacto@empresa.com" />
            </div>
            <div className="form-group">
                <label htmlFor="companyPhone">Teléfono de Contacto</label>
                <input type="tel" id="companyPhone" value={companyPhone} onChange={e => setCompanyPhone(e.target.value)} placeholder="Ej: +54 11 1234 5678" />
            </div>
            <div className="form-group">
                <label>Logo de la Empresa</label>
                <div>
                    <label htmlFor="companyLogo" className="button button-secondary">Seleccionar Archivo</label>
                    <input type="file" id="companyLogo" accept="image/png, image/jpeg" onChange={handleLogoChange} style={{ display: 'none' }} />
                </div>
                {companyLogo && <img src={companyLogo} alt="Previsualización del Logo" className="logo-preview" />}
            </div>
        </div>
    );
};


const Module2_Team = ({ team, setTeam, description, setDescription }) => {
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [experience, setExperience] = useState('');

  const addMember = () => {
    if (name && position) {
      const newMember: TeamMember = { id: Date.now().toString(), name, position, experience };
      setTeam([...team, newMember]);
      setName('');
      setPosition('');
      setExperience('');
    }
  };
  
  const removeMember = (id: string) => {
    setTeam(team.filter(m => m.id !== id));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setDescription({ ...description, [e.target.name]: e.target.value });
  };

  return (
    <div className="module">
      <h2>Módulo 2: Formación del equipo HACCP</h2>
      <div className="form-group">
        <label htmlFor="name">Nombre Completo</label>
        <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} placeholder="Ej: Dr. Ana Torres" />
      </div>
      <div className="form-group">
        <label htmlFor="position">Cargo/Rol</label>
        <input type="text" id="position" value={position} onChange={e => setPosition(e.target.value)} placeholder="Ej: Jefe de Calidad" />
      </div>
      <div className="form-group">
        <label htmlFor="experience">Experiencia y Formación</label>
        <textarea id="experience" value={experience} onChange={e => setExperience(e.target.value)} placeholder="Ej: Microbióloga con 10 años de experiencia en seguridad alimentaria. Certificación HACCP avanzada."></textarea>
      </div>
      <button onClick={addMember} className="button">Añadir Miembro</button>
      
      {team.length > 0 && (
        <table className="dynamic-table">
          <thead>
            <tr><th>Nombre</th><th>Cargo</th><th>Experiencia</th><th>Acción</th></tr>
          </thead>
          <tbody>
            {team.map(member => (
              <tr key={member.id}>
                <td>{member.name}</td>
                <td>{member.position}</td>
                <td>{member.experience}</td>
                <td><button onClick={() => removeMember(member.id)} className="button button-danger">Eliminar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '2rem', paddingTop: '1.5rem' }}>
        <h3>Descripción del Producto</h3>
        <div className="form-group">
          <label>Nombre del Producto</label>
          <input type="text" name="productName" value={description.productName} onChange={handleChange} placeholder="Ej: Yogur Griego Natural" />
        </div>
        <div className="form-group">
          <label>Ingredientes</label>
          <textarea name="ingredients" value={description.ingredients} onChange={handleChange} placeholder="Ej: Leche pasteurizada, cultivos lácticos vivos..."></textarea>
        </div>
         <div className="form-group">
          <label>Métodos de Procesamiento</label>
          <textarea name="processing" value={description.processing} onChange={handleChange} placeholder="Ej: Pasteurización, fermentación, enfriamiento..."></textarea>
        </div>
         <div className="form-group">
          <label>Envasado y Almacenamiento</label>
          <textarea name="packaging" value={description.packaging} onChange={handleChange} placeholder="Ej: Envase de polipropileno sellado. Almacenar refrigerado a 4°C."></textarea>
        </div>
         <div className="form-group">
          <label>Vida Útil, Distribución y Uso Previsto</label>
          <textarea name="shelfLife" value={description.shelfLife} onChange={handleChange} placeholder="Ej: 30 días. Distribución en cadena de frío. Consumo directo."></textarea>
        </div>
      </div>
    </div>
  );
};

const Module3_Description = ({ description, setDescription }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setDescription({ ...description, [e.target.name]: e.target.value });
  };

  return (
    <div className="module">
      <h2>Módulo 3: Descripción del Alimento/Producto</h2>
       <div className="form-group">
        <label>Poblaciones vulnerables (si aplica)</label>
        <input type="text" name="vulnerablePopulations" value={description.vulnerablePopulations} onChange={handleChange} placeholder="Ej: Niños pequeños, ancianos, inmunodeprimidos" />
      </div>
    </div>
  );
};

const Module4_Flow = ({ flowSteps, setFlowSteps, productDescription }: { flowSteps: FlowStep[], setFlowSteps: React.Dispatch<React.SetStateAction<FlowStep[]>>, productDescription: any }) => {
  const [stepName, setStepName] = useState('');
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const addStep = () => {
    if (stepName) {
      setFlowSteps([...flowSteps, { id: Date.now().toString(), name: stepName }]);
      setStepName('');
    }
  };
  
  const removeStep = (id: string) => {
    setFlowSteps(flowSteps.filter(s => s.id !== id));
  };
  
  const getFlowSuggestion = async () => {
    if (flowSteps.length > 0) {
        if (!confirm('Esto reemplazará el diagrama de flujo actual. ¿Deseas continuar?')) {
            return;
        }
    }
    
    setIsLoading(true);
    setError('');

    if (!productDescription.productName) {
        setError('Para obtener una sugerencia de la IA, es necesario completar el "Nombre del Producto" en el Módulo 2.');
        setIsLoading(false);
        return;
    }
    
    try {
        const prompt = `Como experto en procesos alimentarios, crea un diagrama de flujo simple y lógico para la fabricación de "${productDescription.productName}".
        Considera la siguiente descripción del producto:
        - Ingredientes: ${productDescription.ingredients}
        - Procesamiento: ${productDescription.processing}
        - Envasado: ${productDescription.packaging}

        Genera una lista de etapas del proceso, una por línea. No incluyas números ni guiones. Sé conciso y utiliza términos estándar de la industria.

        Ejemplo de formato de respuesta para "Yogur":
        Recepción de leche
        Pasteurización
        Enfriamiento
        Inoculación de cultivos
        Fermentación
        Envasado
        Almacenamiento en frío`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const text = response.text;
        const suggestedSteps = text.split('\n').filter(line => line.trim() !== '').map(name => ({
            id: Date.now().toString() + Math.random(),
            name: name.trim()
        }));
        
        if (suggestedSteps.length > 0) {
            setFlowSteps(suggestedSteps);
        } else {
            setError('La IA no pudo generar un diagrama de flujo. Inténtalo de nuevo con una descripción de producto más detallada.');
        }

    } catch (e) {
        console.error("Error al obtener sugerencia de IA para diagrama de flujo:", e);
        setError('Ocurrió un error al obtener la sugerencia de la IA. Por favor, revisa tu conexión y la configuración.');
    } finally {
        setIsLoading(false);
    }
  };


  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragItem.current = index;
    setDragging(true);
  };
  
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragOverItem.current = index;
    const list = [...flowSteps];
    const draggedItemContent = list[dragItem.current!];
    list.splice(dragItem.current!, 1);
    list.splice(dragOverItem.current!, 0, draggedItemContent);
    dragItem.current = dragOverItem.current;
  };

  const handleDragEnd = () => {
    setDragging(false);
    dragItem.current = null;
    dragOverItem.current = null;
    // We need a clean way to apply the final state
    // Let's re-evaluate the drop logic
  };

  const handleDrop = () => {
    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
        const list = [...flowSteps];
        const draggedItemContent = list.splice(dragItem.current, 1)[0];
        list.splice(dragOverItem.current, 0, draggedItemContent);
        setFlowSteps(list);
    }
    setDragging(false);
    dragItem.current = null;
    dragOverItem.current = null;
  };


  return (
    <div className="module">
      <h2>Módulo 4: Construcción del Diagrama de Flujo</h2>
      <div className="form-group d-flex align-items-center">
        <input 
          type="text" 
          value={stepName} 
          onChange={e => setStepName(e.target.value)} 
          placeholder="Ej: Recepción de materia prima" 
          className="w-100" 
          onKeyDown={(e) => { if(e.key === 'Enter') addStep()}}
        />
        <button onClick={addStep} className="button" style={{marginLeft: '1rem', whiteSpace: 'nowrap'}}>Añadir Etapa</button>
      </div>
      
       <div className="text-center" style={{marginBottom: '1rem'}}>
          {isLoading ? <div className="loading-spinner"></div> :
            <button onClick={getFlowSuggestion} className="button button-ai">
              Sugerir Diagrama (IA)
            </button>
          }
        </div>
        {error && <p className="error-message">{error}</p>}
      
      <div className="flow-diagram-container">
        {flowSteps.length === 0 && <p className="placeholder-text">Añade tu primera etapa del proceso para empezar a construir el diagrama.</p>}
        {flowSteps.map((step, index) => (
          <div 
            key={step.id} 
            className={`draggable-step ${dragging && dragItem.current === index ? 'dragging' : ''}`}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragEnter={(e) => handleDragEnter(e, index)}
            onDragEnd={handleDrop}
            onDragOver={(e) => e.preventDefault()}
          >
            <div className="drag-handle">⠿</div>
            <span className="step-index">{index + 1}</span>
            <span className="step-name-text">{step.name}</span>
            <button onClick={() => removeStep(step.id)} className="button button-danger button-small">Eliminar</button>
          </div>
        ))}
      </div>
    </div>
  );
};

const Module5_Analysis = ({ flowSteps, analysis, setAnalysis, productDescription }) => {
  const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string[] }>({});

  React.useEffect(() => {
      const newErrors: { [key: string]: string[] } = {};
      flowSteps.forEach(step => {
        const stepAnalysis = analysis[step.id];
        const missingFields = [];

        // Always validate these fields
        if (!stepAnalysis?.hazards?.trim()) missingFields.push('hazards');
        if (!stepAnalysis?.prerequisitePrograms?.trim()) missingFields.push('prerequisitePrograms');
        
        // Validate these only if it's a CCP
        if (stepAnalysis && stepAnalysis.isCcp) {
          if (!stepAnalysis.criticalLimits?.trim()) missingFields.push('criticalLimits');
          if (!stepAnalysis.monitoring?.trim()) missingFields.push('monitoring');
          if (!stepAnalysis.correctiveActions?.trim()) missingFields.push('correctiveActions');
        }
        
        if (missingFields.length > 0) {
          newErrors[step.id] = missingFields;
        }
      });
      setValidationErrors(newErrors);
  }, [analysis, flowSteps]);

  const handleAnalysisChange = (stepId, field, value) => {
    setAnalysis(prev => ({
      ...prev,
      [stepId]: {
        ...(prev[stepId] || {}),
        [field]: value,
      },
    }));
  };
  
  const formatHazardsWithIcons = (text: string) => {
    return text
        .replace(/- \*\*Biológicos:\*\*/g, '🦠 - **Biológicos:**')
        .replace(/- \*\*Químicos:\*\*/g, '🧪 - **Químicos:**')
        .replace(/- \*\*Físicos:\*\*/g, '🔩 - **Físicos:**')
        .replace(/- \*\*Alérgenos:\*\*/g, '🥜 - **Alérgenos:**');
  };

  const getHazardSuggestion = async (step: FlowStep) => {
    setLoadingStates(prev => ({ ...prev, [step.id]: true }));
    setError('');

    const missingFields = [];
    if (!productDescription.productName) missingFields.push("'Nombre del Producto'");
    if (!productDescription.ingredients) missingFields.push("'Ingredientes'");
    if (!productDescription.processing) missingFields.push("'Métodos de Procesamiento'");

    if (missingFields.length > 0) {
        setError(`Para obtener sugerencias de la IA, es necesario completar los siguientes campos en el Módulo 2: ${missingFields.join(', ')}.`);
        setLoadingStates(prev => ({ ...prev, [step.id]: false }));
        return;
    }

    try {
      const prompt = `Como un auditor experto en seguridad alimentaria y HACCP, tu tarea es identificar peligros potenciales para una etapa específica del proceso de fabricación de un alimento.

      **Contexto Completo del Producto:**
      - **Nombre:** ${productDescription.productName}
      - **Ingredientes:** ${productDescription.ingredients}
      - **Procesamiento General:** ${productDescription.processing}
      - **Envasado y Almacenamiento:** ${productDescription.packaging}
      - **Vida Útil y Distribución:** ${productDescription.shelfLife}
      - **Poblaciones Vulnerables:** ${productDescription.vulnerablePopulations || 'No especificadas'}
      
      **Etapa Específica a Analizar:**
      **"${step.name}"**

      **Tu Misión:**
      Considerando TODO el contexto del producto proporcionado, identifica y clasifica los peligros significativos y específicos para la etapa de **"${step.name}"**. Sé conciso y directo.
      
      **Formato de Respuesta (usa exactamente este formato):**
      - **Biológicos:** (Ej: Crecimiento de *Listeria monocytogenes* si la temperatura es incorrecta. Contaminación cruzada con *Salmonella*.)
      - **Químicos:** (Ej: Residuos de agentes de limpieza. Contaminación con lubricantes de maquinaria.)
      - **Físicos:** (Ej: Fragmentos de metal de la mezcladora. Trozos de plástico del empaque.)
      - **Alérgenos:** (Ej: Contaminación cruzada con soja por equipo mal limpiado.)

      Si una categoría no presenta un peligro significativo para ESTA etapa, indica "Ninguno significativo".`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const text = response.text;
      const formattedText = formatHazardsWithIcons(text);
      handleAnalysisChange(step.id, 'hazards', formattedText);

    } catch (e) {
        console.error("Error al obtener sugerencia de IA:", e);
        let errorMessage = 'Ocurrió un error inesperado al obtener la sugerencia.';
    
        if (!navigator.onLine) {
            errorMessage = 'No hay conexión a internet. Por favor, comprueba tu conexión y vuelve a intentarlo.';
        } else if (e instanceof Error) {
            const lowerCaseMessage = e.message.toLowerCase();
            if (lowerCaseMessage.includes('api key not valid')) {
                errorMessage = 'La clave API no es válida. Por favor, verifica que la configuración sea correcta.';
            } else if (lowerCaseMessage.includes('429') || lowerCaseMessage.includes('resource has been exhausted') || lowerCaseMessage.includes('quota')) {
                errorMessage = 'Se ha excedido el límite de solicitudes (cuota). Por favor, espera un momento antes de volver a intentarlo.';
            } else if (lowerCaseMessage.includes('fetch') || lowerCaseMessage.includes('network')) {
                errorMessage = 'Error de red. Por favor, comprueba tu conexión a internet e inténtalo de nuevo.';
            } else if (lowerCaseMessage.includes('safety') || lowerCaseMessage.includes('blocked')) {
                errorMessage = 'La solicitud fue bloqueada por políticas de seguridad. Intenta reformular los datos del producto o la etapa del proceso.';
            } else {
                errorMessage = `Error del servicio de IA. Inténtalo de nuevo más tarde.`;
            }
        }
        setError(errorMessage);
    } finally {
        setLoadingStates(prev => ({ ...prev, [step.id]: false }));
    }
  };
  
  const renderError = (stepId: string, fieldName: string) => {
    const isCcpSpecificField = ['criticalLimits', 'monitoring', 'correctiveActions'].includes(fieldName);
    const message = "Este campo es obligatorio.";

    if (validationErrors[stepId]?.includes(fieldName)) {
        if(isCcpSpecificField) return <p className="validation-error">Este campo es obligatorio para un PCC.</p>
        return <p className="validation-error">{message}</p>
    }
    return null;
  }

  return (
    <div className="module">
      <h2>Módulo 5: Análisis de Peligros y Plan HACCP</h2>
      {error && <p className="error-message">{error}</p>}
      <div style={{overflowX: 'auto'}}>
        <table className="dynamic-table haccp-plan-table">
          <thead>
            <tr>
              <th>Etapa del Proceso</th>
              <th>Peligros Potenciales (B, Q, F, A)</th>
              <th>¿Es PCC?</th>
              <th>Justificación</th>
              <th>Límites Críticos</th>
              <th>Monitoreo</th>
              <th>Acciones Correctivas</th>
              <th>Verificación</th>
              <th>Registros</th>
              <th>Programas de prerrequisitos</th>
            </tr>
          </thead>
          <tbody>
            {flowSteps.map(step => (
              <tr key={step.id} className={validationErrors[step.id] ? 'row-with-errors' : ''}>
                <td><strong>{step.name}</strong></td>
                <td className="hazard-cell">
                  <textarea 
                    className={validationErrors[step.id]?.includes('hazards') ? 'input-error' : ''}
                    value={analysis[step.id]?.hazards || ''}
                    onChange={e => handleAnalysisChange(step.id, 'hazards', e.target.value)}
                    placeholder="Identificar peligros biológicos, químicos, físicos y alérgenos..."
                  />
                  {renderError(step.id, 'hazards')}
                   <div className="text-center mt-1">
                        {loadingStates[step.id] ? <div className="loading-spinner"></div> : 
                        <button className="button button-ai" onClick={() => getHazardSuggestion(step)}>
                            Sugerir Peligros (IA)
                        </button>}
                   </div>
                </td>
                 <td>
                  <div className="ccp-toggle">
                    <span>No</span>
                    <label className="switch">
                      <input 
                        type="checkbox" 
                        checked={analysis[step.id]?.isCcp || false} 
                        onChange={e => handleAnalysisChange(step.id, 'isCcp', e.target.checked)}
                      />
                      <span className="slider"></span>
                    </label>
                    <span>Sí</span>
                  </div>
                </td>
                <td>
                  <textarea 
                      value={analysis[step.id]?.justification || ''}
                      onChange={e => handleAnalysisChange(step.id, 'justification', e.target.value)}
                      placeholder="Razones para determinar si es o no un PCC (ej: la pasteurización es la única etapa que elimina el peligro biológico)."
                  />
                </td>
                <td>
                    <textarea 
                        className={validationErrors[step.id]?.includes('criticalLimits') ? 'input-error' : ''}
                        value={analysis[step.id]?.criticalLimits || ''}
                        onChange={e => handleAnalysisChange(step.id, 'criticalLimits', e.target.value)}
                        placeholder="Límites medibles (ej: temp > 75°C)"
                        disabled={!analysis[step.id]?.isCcp}
                    />
                    {renderError(step.id, 'criticalLimits')}
                </td>
                <td>
                    <textarea 
                        className={validationErrors[step.id]?.includes('monitoring') ? 'input-error' : ''}
                        value={analysis[step.id]?.monitoring || ''}
                        onChange={e => handleAnalysisChange(step.id, 'monitoring', e.target.value)}
                        placeholder="Qué, cómo, cuándo, quién (ej: Medir temp. de cada lote)"
                        disabled={!analysis[step.id]?.isCcp}
                    />
                    {renderError(step.id, 'monitoring')}
                </td>
                <td>
                    <textarea 
                        className={validationErrors[step.id]?.includes('correctiveActions') ? 'input-error' : ''}
                        value={analysis[step.id]?.correctiveActions || ''}
                        onChange={e => handleAnalysisChange(step.id, 'correctiveActions', e.target.value)}
                        placeholder="Acciones si se desvía (ej: Recalentar producto)"
                        disabled={!analysis[step.id]?.isCcp}
                    />
                    {renderError(step.id, 'correctiveActions')}
                </td>
                <td>
                    <textarea 
                        value={analysis[step.id]?.verification || ''}
                        onChange={e => handleAnalysisChange(step.id, 'verification', e.target.value)}
                        placeholder="Procedimientos (ej: Calibración de termómetro)"
                        disabled={!analysis[step.id]?.isCcp}
                    />
                </td>
                <td>
                    <textarea 
                        value={analysis[step.id]?.records || ''}
                        onChange={e => handleAnalysisChange(step.id, 'records', e.target.value)}
                        placeholder="Formatos (ej: Registro de cocción)"
                        disabled={!analysis[step.id]?.isCcp}
                    />
                </td>
                <td>
                    <textarea 
                        className={validationErrors[step.id]?.includes('prerequisitePrograms') ? 'input-error' : ''}
                        value={analysis[step.id]?.prerequisitePrograms || ''}
                        onChange={e => handleAnalysisChange(step.id, 'prerequisitePrograms', e.target.value)}
                        placeholder="Ej: POES, Control de Plagas, Capacitación de Personal..."
                    />
                    {renderError(step.id, 'prerequisitePrograms')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---
const App = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState('');
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false); // Flag to prevent overwriting on load

  // State for all modules
  const [companyName, setCompanyName] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [companyLogo, setCompanyLogo] = useState<string | null>(null);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [description, setDescription] = useState({
    productName: '', ingredients: '', processing: '', packaging: '', shelfLife: '', vulnerablePopulations: ''
  });
  const [flowSteps, setFlowSteps] = useState<FlowStep[]>([]);
  const [analysis, setAnalysis] = useState<HazardAnalysis>({});
  
  // --- LOCALSTORAGE PERSISTENCE ---

  // Load progress from localStorage on initial render
  React.useEffect(() => {
    try {
      const savedProgress = localStorage.getItem('haccpPlanProgress');
      if (savedProgress) {
        const parsedData = JSON.parse(savedProgress);
        setCurrentStep(parsedData.currentStep || 1);
        setCompanyName(parsedData.companyName || '');
        setCompanyEmail(parsedData.companyEmail || '');
        setCompanyPhone(parsedData.companyPhone || '');
        setCompanyLogo(parsedData.companyLogo || null);
        setTeam(parsedData.team || []);
        setDescription(parsedData.description || { productName: '', ingredients: '', processing: '', packaging: '', shelfLife: '', vulnerablePopulations: '' });
        setFlowSteps(parsedData.flowSteps || []);
        setAnalysis(parsedData.analysis || {});
      }
    } catch (error) {
      console.error("Failed to load progress from localStorage", error);
      // Clear corrupted data
      localStorage.removeItem('haccpPlanProgress');
    } finally {
        setIsLoaded(true); // Signal that loading is complete, regardless of success
    }
  }, []); // Empty dependency array means this runs only once on mount

  // Save progress to localStorage whenever state changes, but only after initial load
  React.useEffect(() => {
    if (isLoaded) {
      const progress = {
        currentStep,
        companyName,
        companyEmail,
        companyPhone,
        companyLogo,
        team,
        description,
        flowSteps,
        analysis,
      };
      localStorage.setItem('haccpPlanProgress', JSON.stringify(progress));
    }
  }, [isLoaded, currentStep, companyName, companyEmail, companyPhone, companyLogo, team, description, flowSteps, analysis]);


  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 5));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));
  
  const generatePdf = () => {
    setIsGeneratingPdf(true);
    try {
        const doc = new jsPDF();
        const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
        let y = 20;

        // Header
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.text(`Plan HACCP - ${companyName || 'Empresa sin Nombre'}`, 105, y, { align: 'center' });
        y += 10;
        
        // Logo
        if (companyLogo) {
            try {
                const imgProps = doc.getImageProperties(companyLogo);
                const aspectRatio = imgProps.width / imgProps.height;
                let logoWidth = 35;
                let logoHeight = logoWidth / aspectRatio;
                if (logoHeight > 20) {
                    logoHeight = 20;
                    logoWidth = logoHeight * aspectRatio;
                }
                doc.addImage(companyLogo, 'PNG', 15, y, logoWidth, logoHeight);
            } catch (e) {
                console.error("Error al añadir el logo:", e);
                // Draw placeholder if logo fails
                doc.setDrawColor(180, 180, 180);
                doc.rect(15, y, 35, 20);
                doc.text('Logo', 22, y + 12);
            }
        } else {
            doc.setDrawColor(180, 180, 180);
            doc.setLineWidth(0.5);
            doc.rect(15, y, 35, 20);
            doc.setTextColor(150, 150, 150);
            doc.setFontSize(10);
            doc.text('Logo Empresa', 22, y + 12);
        }
        y += 30;
        
        const checkPageBreak = () => {
            if (y > pageHeight - 30) {
                doc.addPage();
                y = 20;
            }
        };

        checkPageBreak();

        // Contact Info
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(80, 80, 80);
        let hasContactInfo = false;
        if (companyEmail) {
            doc.text(`Email: ${companyEmail}`, 15, y);
            hasContactInfo = true;
        }
        if (companyPhone) {
            doc.text(`Teléfono: ${companyPhone}`, 105, y);
            hasContactInfo = true;
        }
        if (hasContactInfo) {
            y += 10;
        }

        // Section 1: Team
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text('1. Equipo HACCP', 15, y);
        autoTable(doc, {
            startY: y + 5,
            head: [['Nombre', 'Cargo', 'Experiencia y Formación']],
            body: team.map(m => [m.name, m.position, m.experience]),
            theme: 'striped',
            headStyles: { fillColor: [0, 90, 156] },
        });
        y = (doc as any).lastAutoTable.finalY + 15;
        

        checkPageBreak();
        // Section 2: Product Description
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('2. Descripción del Producto', 15, y);
        y += 8;
        
        const addDescriptionField = (label, value) => {
            checkPageBreak();
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            doc.text(`${label}:`, 20, y);
            doc.setFont('helvetica', 'normal');
            const textLines = doc.splitTextToSize(value || '-', 150);
            doc.text(textLines, 65, y);
            y += (textLines.length * 5) + 4;
        };

        addDescriptionField('Nombre del producto', description.productName);
        addDescriptionField('Ingredientes y materias primas', description.ingredients);
        addDescriptionField('Métodos de procesamiento', description.processing);
        addDescriptionField('Envasado y almacenamiento', description.packaging);
        addDescriptionField('Vida útil, distribución y uso', description.shelfLife);
        addDescriptionField('Poblaciones vulnerables', description.vulnerablePopulations);
        y += 5;
        
        checkPageBreak();
        // Section 3: Flow Diagram
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('3. Diagrama de Flujo del Proceso', 15, y);
        autoTable(doc, {
            startY: y + 5,
            head: [['#', 'Etapa del Proceso']],
            body: flowSteps.map((s, i) => [i + 1, s.name]),
            theme: 'striped',
            headStyles: { fillColor: [0, 90, 156] },
        });
        y = (doc as any).lastAutoTable.finalY + 15;

        checkPageBreak();
        // Section 4: Hazard Analysis
        doc.addPage(); // Start analysis on a new page for better layout
        y = 20;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('4. Plan HACCP: Análisis de Peligros y Medidas de Control', 15, y);
        
        const analysisBody = flowSteps.map(step => {
            const stepAnalysis = analysis[step.id] || { hazards: '', isCcp: false, justification: '', criticalLimits: '', monitoring: '', correctiveActions: '', verification: '', records: '', prerequisitePrograms: '' };
            return [
                step.name,
                stepAnalysis.hazards || '',
                stepAnalysis.isCcp ? 'Sí' : 'No',
                stepAnalysis.justification || '',
                stepAnalysis.criticalLimits || '',
                stepAnalysis.monitoring || '',
                stepAnalysis.correctiveActions || '',
                stepAnalysis.verification || '',
                stepAnalysis.records || '',
                stepAnalysis.prerequisitePrograms || ''
            ];
        });

        autoTable(doc, {
            startY: y + 5,
            head: [['Etapa', 'Peligros', '¿PCC?', 'Justificación', 'Límites Críticos', 'Monitoreo', 'Acciones Correctivas', 'Verificación', 'Registros', 'Programas de prerrequisitos']],
            body: analysisBody,
            theme: 'grid',
            headStyles: { fillColor: [0, 90, 156], fontSize: 8 },
            styles: { fontSize: 8, cellPadding: 2, overflow: 'linebreak' },
            columnStyles: {
                0: { cellWidth: 20 },
                1: { cellWidth: 'auto' },
                2: { cellWidth: 10, halign: 'center' },
                3: { cellWidth: 25 },
                4: { cellWidth: 20 },
                5: { cellWidth: 20 },
                6: { cellWidth: 20 },
                7: { cellWidth: 20 },
                8: { cellWidth: 20 },
                9: { cellWidth: 20 },
            }
        });

        doc.save('Plan_HACCP.pdf');
    } catch (error) {
        console.error("Error al generar el PDF:", error);
        alert("Hubo un error al generar el PDF. Por favor, revisa la consola para más detalles.");
    } finally {
        setIsGeneratingPdf(false);
    }
  };

  const handleValidation = async () => {
    setIsValidating(true);
    setValidationResult('');
    try {
        const planData = {
            productDescription: description,
            flowSteps: flowSteps.map(s => s.name),
            analysis: flowSteps.map(step => ({
                step: step.name,
                ...analysis[step.id]
            }))
        };

        const prompt = `Actúa como un auditor experto en seguridad alimentaria y HACCP. Revisa el siguiente plan HACCP y proporciona un análisis crítico y constructivo. Tu objetivo es identificar inconsistencias, omisiones y debilidades.

        **Datos del Plan HACCP:**
        1.  **Descripción del Producto:** ${JSON.stringify(planData.productDescription, null, 2)}
        2.  **Diagrama de Flujo:** ${planData.flowSteps.join(' -> ')}
        3.  **Análisis de Peligros:** ${JSON.stringify(planData.analysis, null, 2)}

        **Instrucciones para tu análisis:**
        - **Coherencia:** ¿Son los peligros identificados coherentes con la etapa del proceso y la descripción del producto?
        - **Omisiones:** ¿Faltan peligros obvios (ej. Salmonella en recepción de pollo crudo, fragmentos de metal en una etapa de molienda)?
        - **PCCs:** ¿Hay etapas marcadas como "No PCC" que deberían ser consideradas críticamente? ¿La justificación (implícita en los peligros) es débil?
        - **Medidas de Control:** Para los PCCs identificados, ¿son los Límites Críticos, Monitoreo y Acciones Correctivas específicos, medibles y adecuados?
        - **Claridad:** ¿Hay ambigüedades en el plan?

        Proporciona tu feedback en una lista de puntos claros y accionables. Sé directo y específico. Comienza tu respuesta con "Análisis de Validación del Plan HACCP:".`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        setValidationResult(response.text);
        setShowValidationModal(true);

    } catch (error) {
        console.error("Error durante la validación IA:", error);
        setValidationResult('Ocurrió un error al contactar al servicio de IA. Por favor, inténtalo de nuevo.');
        setShowValidationModal(true);
    } finally {
        setIsValidating(false);
    }
  };


  // Sync analysis table with flow steps
  React.useEffect(() => {
    const newAnalysis = { ...analysis };
    let hasChanged = false;
    // Add new steps
    flowSteps.forEach(step => {
      if (!newAnalysis[step.id]) {
        newAnalysis[step.id] = {
            hazards: '', isCcp: false, justification: '', criticalLimits: '',
            monitoring: '', correctiveActions: '', verification: '', records: '', prerequisitePrograms: ''
        };
        hasChanged = true;
      }
    });
    // Remove old steps
    Object.keys(newAnalysis).forEach(stepId => {
      if (!flowSteps.find(s => s.id === stepId)) {
        delete newAnalysis[stepId];
        hasChanged = true;
      }
    });
    if (hasChanged) {
        setAnalysis(newAnalysis);
    }
  }, [flowSteps, analysis]);

  return (
    <div className="haccp-app-container">
      <header>
        <h1>Generador de Plan HACCP</h1>
      </header>
      <main>
        <Stepper currentStep={currentStep} />
        
        {currentStep === 1 && <Module1_CompanyInfo companyName={companyName} setCompanyName={setCompanyName} companyLogo={companyLogo} setCompanyLogo={setCompanyLogo} companyEmail={companyEmail} setCompanyEmail={setCompanyEmail} companyPhone={companyPhone} setCompanyPhone={setCompanyPhone} />}
        {currentStep === 2 && <Module2_Team team={team} setTeam={setTeam} description={description} setDescription={setDescription} />}
        {currentStep === 3 && <Module3_Description description={description} setDescription={setDescription} />}
        {currentStep === 4 && <Module4_Flow flowSteps={flowSteps} setFlowSteps={setFlowSteps} productDescription={description} />}
        {currentStep === 5 && <Module5_Analysis flowSteps={flowSteps} analysis={analysis} setAnalysis={setAnalysis} productDescription={description} />}
        
        {showValidationModal && <ValidationModal content={validationResult} onClose={() => setShowValidationModal(false)} />}

        <div className="button-group">
          <button onClick={prevStep} disabled={currentStep === 1} className="button button-secondary">Anterior</button>
          {currentStep < 5 ? (
            <button onClick={nextStep} className="button">Siguiente</button>
          ) : (
            <div className="final-actions">
              <button onClick={handleValidation} className="button button-warning" disabled={isValidating}>
                {isValidating ? 'Validando...' : 'Validar Plan (IA)'}
              </button>
              <button onClick={generatePdf} className="button button-ai" disabled={isGeneratingPdf}>
                {isGeneratingPdf ? 'Generando PDF...' : 'Generar Plan HACCP'}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);