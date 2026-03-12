import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { client, files } = body;

    const fileSummary = (files || [])
      .map((f) => `- ${f.name} (${f.type || 'archivo'}, ${Math.round((f.size || 0) / 1024)} KB)`)
      .join('\n');

    const prompt = `Eres un asesor energético comercial en España. Analiza la información recibida de un posible cliente y devuelve un resultado corto, práctico y orientado al cierre comercial.

DATOS DEL CLIENTE:
- Nombre: ${client?.name || 'No indicado'}
- Teléfono: ${client?.phone || 'No indicado'}
- Email: ${client?.email || 'No indicado'}
- Dirección: ${client?.address || 'No indicada'}
- Tipo de cliente: ${client?.type || 'No indicado'}
- Notas: ${client?.notes || 'Sin notas'}

ARCHIVOS A REVISAR:
${fileSummary || '- No hay archivos'}

Devuélveme SOLO en español y con estos apartados:
1. Resumen del cliente
2. Datos que faltan para cerrar
3. Posibles puntos de ahorro
4. Argumento comercial para firmarlo hoy
5. Siguiente paso recomendado

Si no hay lectura OCR real del contenido, aclara que el análisis inicial se basa en los datos del cliente y en los nombres de los archivos, y recomienda revisar factura completa.`;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      const fallback = `1. Resumen del cliente\nCliente ${client?.name || 'sin nombre'} (${client?.type || 'sin tipo'}). Se han cargado ${files?.length || 0} archivos.\n\n2. Datos que faltan para cerrar\n- Última factura completa\n- Potencia contratada\n- Consumo anual\n- Precio actual de energía\n- Permanencia o penalizaciones\n\n3. Posibles puntos de ahorro\n- Revisar exceso de potencia\n- Comparar término de energía y potencia\n- Valorar indexado o fijo según perfil\n- Ofrecer gas, solar o cargador si aplica\n\n4. Argumento comercial para firmarlo hoy\nPuedo revisar tu factura actual, detectar dónde estás pagando de más y proponerte una opción más rentable y clara, dejando toda la gestión hecha contigo de forma sencilla.\n\n5. Siguiente paso recomendado\nSube una factura legible en foto o PDF y completa los datos de contacto para un análisis con IA más preciso.`;
      return NextResponse.json({ analysis: fallback, mode: 'fallback' });
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'Responde en español de España, de forma comercial, clara y muy útil para un asesor energético.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`OpenAI error: ${response.status} ${text}`);
    }

    const data = await response.json();
    const analysis = data.choices?.[0]?.message?.content || 'No se pudo generar el análisis.';
    return NextResponse.json({ analysis, mode: 'openai' });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Error desconocido' }, { status: 500 });
  }
}
