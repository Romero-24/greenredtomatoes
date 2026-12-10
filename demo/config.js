// Conexión a Supabase. La clave "publishable" es pública por diseño: lo que protege los datos
// son las reglas por rol (Row Level Security) definidas en la base de datos.
export const SUPABASE_URL = 'https://uvckvxbtzdzyuciinums.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_O4hiCasNsObXd-_OTuo83g_sjCnfagC';
export const ZONA = 'America/El_Salvador';

// Solo en la demo pública: muestra la etiqueta "Demo" y la ayuda de usuarios de prueba
export const DEMO = true;
