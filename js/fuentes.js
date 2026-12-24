export const TIPOS = ['beber', 'beber_singular', 'ornamental', 'juegos_agua', 'mascotas'];
export const COLORES = {
  beber: '#1976d2',
  beber_singular: '#7b1fa2',
  mascotas: '#6d4c41',
  ornamental: '#ef6c00',
  juegos_agua: '#2e7d32',
};
export const COLOR_SIN_SERVICIO = '#757575';
export const COLOR_PROPIA = '#00796b';
export const ICONO_TIPO = {
  beber: 'gota',
  beber_singular: 'gota_estrella',
  mascotas: 'pata',
  ornamental: 'fuente',
  juegos_agua: 'piscina',
};
export const funciona = (fuente) => fuente.propia || !fuente.estado || fuente.estado === 'operativa';
export const constaQueFunciona = (fuente) => fuente.propia || fuente.estado === 'operativa';
export const TIPOS_SIN_ESTADO = ['ornamental', 'juegos_agua'];
export const colorDe = (fuente) => (fuente.propia ? COLOR_PROPIA : funciona(fuente) ? COLORES[fuente.tipo] : COLOR_SIN_SERVICIO);
export const iconoDe = (fuente) => (fuente.propia ? 'chincheta' : ICONO_TIPO[fuente.tipo]);
export const aguaNoPotable = (fuente) => !fuente.propia && (fuente.tipo === 'ornamental' || fuente.tipo === 'juegos_agua');
export const soloMascotas = (fuente) => !fuente.propia && fuente.uso === 'mascotas';
export const aguaPotable = (fuente) => !fuente.propia && !aguaNoPotable(fuente) && !soloMascotas(fuente);
export function leerFuentes(json) {
  const fuentes = [];
  for (const f of json.fuentes || []) {
    if (!TIPOS.includes(f.tipo)) continue;
    fuentes.push({
      id: f.id,
      tipo: f.tipo,
      nombre: f.nombre || '',
      nombreEs: '',
      oficial: '',
      direccion: f.direccion || '',
      lugar: f.lugar || '',
      barrio: f.barrio || '',
      distrito: f.distrito || '',
      lat: f.lat,
      lon: f.lon,
      modelo: null,
      fotos: (f.fotos || []).map((foto) => (typeof foto === 'string' ? { archivo: foto } : foto)),
      codigo: f.codigo || '',
      estado: f.estado || '',
      uso: f.uso || 'personas',
      accesible: !!f.accesible,
      chorros: f.chorros || 0,
      luces: f.luces || 0,
      volumen: f.volumen || 0,
      superficie: f.superficie || 0,
      horarioVerano: f.horario_verano || '',
      notas: '',
      propia: false,
    });
  }
  return fuentes;
}
const sePresentaPorDireccion = (fuente) => !fuente.propia && !fuente.nombre;
export function titulo(fuente, idioma) {
  return sePresentaPorDireccion(fuente)
    ? fuente.direccion || fuente.lugar || fuente.barrio
    : fuente.nombre || fuente.direccion;
}
export function detalle(fuente, idioma) {
  const texto = sePresentaPorDireccion(fuente) ? (fuente.direccion ? fuente.lugar : '') : fuente.lugar || fuente.direccion;
  return texto !== titulo(fuente, idioma) ? texto : '';
}
export function segundaLinea(fuente, idioma, categoria) {
  const principal = titulo(fuente, idioma);
  return [detalle(fuente, idioma), fuente.barrio].filter((texto) => texto && texto.trim() && texto !== principal).join(' · ') || categoria;
}
const RADIO_TIERRA_METROS = 6371000;
const METROS_POR_MINUTO_A_PIE = 80;
export function distanciaMetros(lat1, lon1, lat2, lon2) {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * RADIO_TIERRA_METROS * Math.asin(Math.sqrt(a));
}
export const metrosHasta = (posicion, fuente) => distanciaMetros(posicion.lat, posicion.lon, fuente.lat, fuente.lon);
export const lejos = (metros) => Math.round(metros / 100) >= 200;
const formatosKm = new Map();
function formatoKm(idioma, decimales) {
  const clave = `${idioma}/${decimales}`;
  if (!formatosKm.has(clave)) {
    formatosKm.set(clave, new Intl.NumberFormat(idioma, { minimumFractionDigits: decimales, maximumFractionDigits: decimales }));
  }
  return formatosKm.get(clave);
}
export function formatearDistancia(metros, idioma) {
  const redondeados = Math.round(metros);
  if (redondeados < 1000) return `${redondeados} m`;
  if (lejos(metros)) return `${formatoKm(idioma, 0).format(Math.round(metros / 1000))} km`;
  return `${formatoKm(idioma, 1).format(metros / 1000)} km`;
}
export const minutosAPie = (metros) => Math.max(1, Math.round(metros / METROS_POR_MINUTO_A_PIE));
