'use client';

import { useEffect, useMemo, useState } from 'react';
import { loadClients, saveClients } from '@/lib/storage';

const initialClient = {
  name: '',
  phone: '',
  email: '',
  address: '',
  type: 'Particular',
  notes: ''
};

function fileToPreview(file) {
  return {
    id: crypto.randomUUID(),
    name: file.name,
    type: file.type,
    size: file.size,
    preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
    file
  };
}

export default function HomePage() {
  const [client, setClient] = useState(initialClient);
  const [files, setFiles] = useState([]);
  const [clients, setClients] = useState([]);
  const [analysis, setAnalysis] = useState('Aquí aparecerá el análisis inicial de IA para ayudarte a cerrar la venta.');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setClients(loadClients());
  }, []);

  const totalFiles = files.length;
  const totalClients = clients.length;
  const today = useMemo(() => new Date().toLocaleDateString('es-ES'), []);

  function updateField(key, value) {
    setClient((prev) => ({ ...prev, [key]: value }));
  }

  function onFilesPicked(event) {
    const selected = Array.from(event.target.files || []).map(fileToPreview);
    setFiles((prev) => [...prev, ...selected]);
    event.target.value = '';
  }

  async function analyzeClient() {
    setLoading(true);
    try {
      const payload = {
        client,
        files: files.map((f) => ({ name: f.name, type: f.type, size: f.size }))
      };
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo analizar');
      setAnalysis(data.analysis);
    } catch (error) {
      setAnalysis(`Error al analizar: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  function saveCurrentClient() {
    const record = {
      id: crypto.randomUUID(),
      ...client,
      createdAt: new Date().toISOString(),
      files: files.map((f) => ({ name: f.name, type: f.type, size: f.size })),
      analysis
    };
    const updated = [record, ...clients];
    setClients(updated);
    saveClients(updated);
    alert('Cliente guardado en este dispositivo.');
  }

  function resetForm() {
    files.forEach((f) => f.preview && URL.revokeObjectURL(f.preview));
    setClient(initialClient);
    setFiles([]);
    setAnalysis('Aquí aparecerá el análisis inicial de IA para ayudarte a cerrar la venta.');
  }

  function exportClients() {
    const blob = new Blob([JSON.stringify(clients, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rv-clientes.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="page">
      <header className="header">
        <div className="brand">
          <div className="logo">RV</div>
          <div className="title">
            <h1>RV Asesor IA</h1>
            <p>CRM comercial para Safari con cámara, archivos y análisis inicial con IA</p>
          </div>
        </div>
        <div className="badge">Hoy: {today}</div>
      </header>

      <section className="grid">
        <div className="card">
          <h2>Alta rápida del cliente</h2>
          <p className="lead">Guarda datos del cliente, sube fotos, PDF y archivos, y genera un análisis para ayudarte a firmarlo.</p>

          <div className="row">
            <div className="field">
              <label>Nombre del cliente</label>
              <input className="input" value={client.name} onChange={(e) => updateField('name', e.target.value)} placeholder="Ej. Comunidad Edificio Sol" />
            </div>
            <div className="field">
              <label>Tipo de cliente</label>
              <select className="select" value={client.type} onChange={(e) => updateField('type', e.target.value)}>
                <option>Particular</option>
                <option>Autónomo</option>
                <option>PYME</option>
                <option>Empresa</option>
                <option>Comunidad</option>
              </select>
            </div>
          </div>

          <div className="row">
            <div className="field">
              <label>Teléfono</label>
              <input className="input" value={client.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="680 000 000" />
            </div>
            <div className="field">
              <label>Email</label>
              <input className="input" value={client.email} onChange={(e) => updateField('email', e.target.value)} placeholder="cliente@email.com" />
            </div>
          </div>

          <div className="field">
            <label>Dirección</label>
            <input className="input" value={client.address} onChange={(e) => updateField('address', e.target.value)} placeholder="Oviedo, Asturias" />
          </div>

          <div className="field">
            <label>Notas comerciales</label>
            <textarea className="textarea" value={client.notes} onChange={(e) => updateField('notes', e.target.value)} placeholder="Ej. Quiere ahorrar en luz y revisar potencia contratada." />
          </div>

          <div className="uploadBox">
            <h2 style={{ marginTop: 0 }}>Facturas, fotos y PDF</h2>
            <p className="lead">Desde Safari en iPad o iPhone, al pulsar en seleccionar puedes usar la cámara para hacer la foto de la factura.</p>
            <div className="actions">
              <label className="btn btnSecondary" style={{ display: 'inline-block' }}>
                Seleccionar foto o archivo
                <input hidden type="file" accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv" multiple onChange={onFilesPicked} capture="environment" />
              </label>
            </div>
            <div className="previewList">
              {files.map((f) => (
                <div className="previewItem" key={f.id}>
                  {f.preview ? <img className="thumb" src={f.preview} alt={f.name} /> : <div className="thumb" style={{ display: 'grid', placeItems: 'center' }}>PDF</div>}
                  <div>
                    <div><strong>{f.name}</strong></div>
                    <div className="small">{f.type || 'archivo'} · {Math.round(f.size / 1024)} KB</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="actions">
            <button className="btn btnPrimary" onClick={analyzeClient} disabled={loading}>{loading ? 'Analizando...' : 'Analizar con IA'}</button>
            <button className="btn btnSuccess" onClick={saveCurrentClient}>Guardar cliente</button>
            <button className="btn btnSecondary" onClick={resetForm}>Limpiar</button>
          </div>
        </div>

        <div>
          <div className="card">
            <h2>Resumen rápido</h2>
            <div className="kpis">
              <div className="kpi">
                Archivos cargados
                <strong>{totalFiles}</strong>
              </div>
              <div className="kpi">
                Clientes guardados
                <strong>{totalClients}</strong>
              </div>
            </div>
            <div className="tag">Safari compatible</div>
            <div className="tag">Fotos y PDF</div>
            <div className="tag">Guardado local</div>
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <h2>Análisis comercial</h2>
            <p className="lead">Resultado generado para ayudarte a argumentar el cierre.</p>
            <div className="resultBox">{analysis}</div>
          </div>
        </div>
      </section>

      <section className="card" style={{ marginTop: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <h2>Base de datos local de clientes</h2>
            <p className="lead">Se guarda en el navegador de ese dispositivo. También puedes exportarla.</p>
          </div>
          <button className="btn btnSecondary" onClick={exportClients}>Exportar clientes</button>
        </div>
        <div className="clientList">
          {clients.length === 0 && <div className="small">Todavía no has guardado clientes.</div>}
          {clients.map((c) => (
            <div className="clientItem" key={c.id}>
              <h3>{c.name || 'Cliente sin nombre'} · {c.type}</h3>
              <p>{c.phone || 'Sin teléfono'} · {c.email || 'Sin email'}</p>
              <p>{c.address || 'Sin dirección'}</p>
              <p>Archivos: {c.files?.length || 0}</p>
            </div>
          ))}
        </div>
        <div className="footerNote">
          Esta primera versión funciona sin base de datos externa. Si quieres una versión Pro real con OCR de factura y nube, luego se le puede conectar Supabase y una API de análisis documental.
        </div>
      </section>
    </main>
  );
}
