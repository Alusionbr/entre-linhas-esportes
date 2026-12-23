import { BASE } from './config.mjs';
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const href = (p) => BASE + p;
export const semAcento = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const slugar = (s) => semAcento(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const partes = (iso) => iso.split('-').map(Number);
export const dataLonga = (iso) => { const [a, m, d] = partes(iso); return `${d === 1 ? '1º' : d} de ${MESES[m - 1]} de ${a}`; };
export const dataCurta = (iso) => { const [, m, d] = partes(iso); return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`; };
export const diaSemana = (iso) => { const [a, m, d] = partes(iso); return DIAS[new Date(Date.UTC(a, m - 1, d)).getUTCDay()]; };
export const dataDia = (iso) => { const [, m, d] = partes(iso); return `${diaSemana(iso)}, ${d === 1 ? '1º' : d} de ${MESES[m - 1]}`; };
// Data de hoje em Brasília, para esconder eventos que já passaram.
export const hoje = () => process.env.HOJE || new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
export const diasAte = (iso) => Math.round((Date.parse(iso) - Date.parse(hoje())) / 864e5);
export const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
