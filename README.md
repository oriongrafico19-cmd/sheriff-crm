# SHERIFF CRM · V0.1.4
Proyecto independiente. Prototipo funcional con interfaz privada, D1, recepción de eventos, simulador Gemini y agenda manual. No es un despliegue probado con cuentas reales.

## 1. Publicar desde el navegador
1. En GitHub crea un repositorio privado `sheriff-crm`. Descomprime el ZIP y sube el contenido (no el ZIP). Conserva las carpetas `src` y `public`.
2. En Cloudflare > Storage & databases > D1 crea `sheriff-crm`. Copia su ID. En la consola de D1 ejecuta el contenido de `schema.sql`.
3. `wrangler.toml` ya incluye el ID de tu base D1: `1725ede9-31da-4dfb-950f-0e9aa1f50302`. No pongas claves en el repositorio.
4. Workers & Pages > Create > importar repositorio GitHub. Nombre `sheriff-crm`, raíz `/`, comando de build vacío, deploy `npx wrangler deploy`. Cloudflare ejecuta el comando; no necesitas instalar nada. Si el panel exige build, usa `npm run check`.
5. En Settings > Variables and Secrets agrega ADMIN_TOKEN (secreto largo y aleatorio). Entra al dominio workers.dev y usa ese token. No compartas el token. Agrega GEMINI_API_KEY como secreto y prueba el simulador con datos ficticios. Comprueba que el modelo configurado esté disponible en tu cuenta gratuita.

## 2. Meta Lead Ads (antes de activar envíos)
Configura la app y permisos de Lead Ads, acceso a la página y leads, suscripción `leadgen`, revisión de permisos si corresponde. Webhook: `https://TU-WORKER/webhooks/meta`. Usa secretos META_VERIFY_TOKEN, META_APP_SECRET, META_PAGE_TOKEN; variable META_GRAPH_VERSION con la versión vigente autorizada (incluye v). El webhook verifica firma y guarda el evento; el cron procesa cada minuto.
- META_FORM_MAP: JSON con IDs reales, ejemplo {"123":"Kunkú","456":"Kiran"}.
- META_FIELD_MAP: JSON con nombres EXACTOS devueltos por Meta, ejemplo {"zone":"zona","payment":"esquema","timing":"plazo","consent":"acepta_whatsapp","consent_value":"sí"}.
- El código presupone campos estándar full_name y phone_number; valida con un lead de prueba. Los teléfonos deben incluir el país. Si no existe evidencia explícita del consentimiento, el envío se bloquea. Incluye aviso de privacidad y autorización de WhatsApp en el formulario.
- Los eventos en estado review requieren inspección; no hay reintento automático para prevenir duplicación de envíos. No activar producción sin verificar formatos reales.

## 3. Kapso
Conecta el número comercial a Kapso. Configura KAPSO_API_KEY y KAPSO_WEBHOOK_SECRET como secretos; KAPSO_PHONE_ID y KAPSO_API_VERSION como variables. El adaptador de envío usa la ruta proxy compatible con Meta. Confirma la versión y formato en la documentación vigente de Kapso. Webhook `https://TU-WORKER/webhooks/kapso`: esta versión acepta el sobre Meta `entry[].changes[].value.messages[]` con firma HMAC SHA256 hexadecimal. KAPSO_SIGNATURE_HEADER permite cambiar el nombre del encabezado (por defecto x-hub-signature-256). Si Kapso entrega un sobre nativo diferente o firma con timestamp, adapta el receptor antes de usarlo: no se ha verificado con tu cuenta. Solo admite mensajes entrantes de texto de leads existentes.
Crea dos plantillas aprobadas por Meta sin variables para esta versión: TEMPLATE_KUNKU y TEMPLATE_KIRAN, TEMPLATE_LANGUAGE (ej. es_MX, debe coincidir con aprobación). Ejemplo: «¡Hola! Te saluda el Sheriff de las Ventas. Recibimos tu solicitud de información sobre Kunkú. ¿Te gustaría que revisemos opciones de inversión?» Añade mecanismo de baja y consentimiento según normativa.
LIVE_SEND y ALLOW_PAID_TEMPLATES permanecen false. Para activar, después de comprobar la integración y tarifas, edita wrangler.toml y despliega. LIVE_SEND habilita respuestas; ALLOW_PAID_TEMPLATES habilita primer contacto facturable. No existe un límite monetario duro en esta versión: configura límites del proveedor y no actives plantillas si requieres costo cero. No se reenvían automáticamente leads antiguos.

## 4. Operación
Carga información comercial real en Desarrollos (se inicia vacía). Entrenamiento IA permite ajustar reglas. Simulador no usa WhatsApp, sí consume cuota Gemini. Consulta términos de tratamiento de datos del nivel gratuito de Gemini: no envíes datos personales o confidenciales sin base legítima y configuración adecuada. El código omite nombre y teléfono del formulario al generar respuestas, pero mensajes libres pueden contener información personal; por eso el envío y la IA con leads reales deben mantenerse desactivados hasta revisar privacidad.
Las citas se solicitan por IA y se confirman manualmente en Agenda con un enlace Meet real. La base impide dos citas con exactamente la misma hora de inicio; no sincroniza Google Calendar ni controla solapamientos por duración. Comparte el enlace manualmente. Pausar IA permite atención humana desde Kapso, no desde esta interfaz. No hay envíos manuales, recordatorios automáticos, multimedia, importación de brochures, exportación ni agenda automática en esta primera entrega.

## Pruebas
`npm run check` verifica sintaxis del Worker. Se verificó también sintaxis de app.js y creación del esquema SQLite. No se realizaron envíos ni pruebas contra cuentas reales. Mantén repositorio privado, configura secretos fuertes y revisa permisos antes de poner en producción.

## V0.1.2 — selección automática de Gemini
Se consulta models.list con paginación y se filtra por generateContent y una lista de modelos con nivel gratuito verificado al publicar. Se prueban alternativas ante 404, 403, 429 y errores temporales. El simulador muestra el modelo que respondió. GEMINI_MODEL ya no fija el modelo. Mantén el proyecto de AI Studio sin facturación; el catálogo no indica precios ni garantiza cuota. Si todos fallan, se muestra el diagnóstico. No se requiere migrar D1.

## V0.1.3
Gemini usa responseSchema explícito, normaliza resúmenes estructurados y booleanos textuales, y prueba otro modelo autorizado si la salida no es válida. No requiere cambios en D1 ni secretos.

## 5. Google Sheets

La integración directa con Google Sheets API ya está implementada en el Worker. No se usa CSV público, Apps Script ni Make. Para activarla, agrega `GOOGLE_SERVICE_ACCOUNT_JSON` como secreto en Cloudflare (contenido completo del JSON de la cuenta de servicio) y `GOOGLE_SHEET_ID` como variable de texto. Comparte la hoja con el correo `client_email` de esa cuenta con permiso de lector. El Worker lee `Hoja1`, importa únicamente KIRAN y KUNKÚ, conserva consentimiento en falso y sincroniza por cron cada minuto; también admite ejecución manual desde `/api/sheets-sync` con autorización de administrador. No publiques la clave ni la agregues al repositorio. Si la clave fue expuesta, revócala y genera otra antes de activarlo.


## Respuestas completas de formularios Meta / Sheets
La versión actual conserva las respuestas originales en `leads.form_answers`, junto con `source` y `form_id`. El webhook Meta descarga `field_data` completo y el sincronizador de Google Sheets conserva todas las columnas no técnicas de la hoja como respuestas del formulario. Gemini recibe ese objeto como contexto y tiene instrucciones para no repetir preguntas ya respondidas ni obedecer instrucciones contenidas en las respuestas.

Antes de desplegar esta versión, ejecuta una sola vez `migration_lead_form_context.sql` en D1. La sincronización sigue siendo cada minuto, filtra KIRAN/KUNKÚ, mantiene CRM_ID cuando está disponible y no habilita envíos reales. Para la hoja se puede fijar `GOOGLE_SHEET_RANGE` si el nombre de la pestaña no es `Hoja 1` (valor por defecto: `'Hoja 1'!A:ZZ`).
