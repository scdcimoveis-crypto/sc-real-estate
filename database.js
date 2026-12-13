// Sónia Carvalho Imobiliário: base de dados segura (Supabase) com site alojado no GitHub Pages
// 1) Preencha as duas linhas abaixo com os dados do seu projeto Supabase (Settings > API).
//    A chave "anon" é pública por natureza; quem protege os dados são as regras (RLS) do ficheiro supabase-setup.sql.
const SUPABASE_URL = 'https://qfnsakcqztxnxdhfavjn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFmbnNha2NxenR4bnhkaGZhdmpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4OTc1NTgsImV4cCI6MjExMjQ3MzU1OH0.tjhAJa_-yVNYN_tOEJUsL2R8Ba4tTXRiU2OSRxba130';

const DB_KEYS = { USERS: 'perfis', IMOVEIS: 'imoveis', CLIENTES: 'clientes', SESSION: 'sc_session_v2' };
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const _cache = { perfis: [], imoveis: [], clientes: [] };

const INITIAL_IMOVEIS = [
  {
    id: 'IMV-101',
    titulo: 'Apartamento T3 Renovado com Varanda',
    finalidade: 'Compra',
    concelho: 'Odivelas',
    tipologia: 'T3',
    preco: 315000,
    area: 112,
    ce: 'B-',
    foto: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
    videoUrl: '',
    consultorId: 'master-1',
    consultorNome: 'Sónia (Direção Geral)',
    status: 'amarelo',
    motivoVermelho: '',
    publicadoSite: true,
    docs: {
      cmiAssinado: true,
      cadernetaPredial: true,
      certificadoEnergetico: true,
      contratoFinalAssinado: false
    },
    historico: [
      { data: '2026-12-01', texto: 'Angariação iniciada e avaliação concluída (Azul).' },
      { data: '2026-12-04', texto: 'CMI assinado, fotos HD carregadas e publicado no portal (Amarelo).' }
    ]
  },
  {
    id: 'IMV-102',
    titulo: 'Empreendimento Exclusivo Vale de Loures (Lote A)',
    finalidade: 'Empreendimentos Exclusivos',
    concelho: 'Loures',
    tipologia: 'T2 / T3',
    preco: 265000,
    area: 95,
    ce: 'A',
    foto: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
    videoUrl: '',
    consultorId: 'master-1',
    consultorNome: 'Sónia (Direção Geral)',
    status: 'amarelo',
    motivoVermelho: '',
    publicadoSite: true,
    docs: {
      cmiAssinado: true,
      cadernetaPredial: true,
      certificadoEnergetico: true,
      contratoFinalAssinado: false
    },
    historico: [
      { data: '2026-12-02', texto: 'Parceria fechada com construtora.' }
    ]
  },
  {
    id: 'IMV-103',
    titulo: 'Apartamento T2 Moderno no Parque das Nações',
    finalidade: 'Arrendamento',
    concelho: 'Lisboa',
    tipologia: 'T2',
    preco: 1650,
    area: 88,
    ce: 'B',
    foto: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    videoUrl: '',
    consultorId: 'cons-1',
    consultorNome: 'João Silva (Consultor)',
    status: 'vermelho',
    motivoVermelho: 'Falta anexar Certificado Energético atualizado antes de avançar para contrato.',
    publicadoSite: false,
    docs: {
      cmiAssinado: true,
      cadernetaPredial: true,
      certificadoEnergetico: false,
      contratoFinalAssinado: false
    },
    historico: [
      { data: '2026-12-05', texto: 'Alerta Vermelho ativado: Certificado Energético pendente.' }
    ]
  }
];


function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

// Leitura imediata a partir da cache carregada no arranque
function getDB(key) { return JSON.parse(JSON.stringify(_cache[key] || [])); }

// Gravação: compara com a cache e envia só o que mudou
async function saveDB(key, lista) {
  const antes = new Map(_cache[key].map(r => [r.id, JSON.stringify(r)]));
  const limpa = lista.map(r => { const c = { ...r }; delete c.senha; return c; });
  const novos = [], alterados = [];
  limpa.forEach(r => {
    if (!antes.has(r.id)) novos.push(r);
    else if (antes.get(r.id) !== JSON.stringify(r)) alterados.push(r);
  });
  const ids = new Set(limpa.map(r => r.id));
  const removidos = [...antes.keys()].filter(id => !ids.has(id));
  _cache[key] = limpa;
  try {
    if (novos.length) await sb.from('registos').insert(novos.map(r => ({ colecao: key, id: r.id, data: r }))).throwOnError();
    for (const r of alterados) await sb.from('registos').update({ data: r }).eq('colecao', key).eq('id', r.id).throwOnError();
    if (removidos.length) await sb.from('registos').delete().eq('colecao', key).in('id', removidos).throwOnError();
  } catch (e) {
    console.error(e);
    alert('Não foi possível guardar. Verifique a ligação e volte a tentar.');
  }
}

async function carregarDados() {
  const { data } = await sb.from('registos').select('colecao,data');
  (data || []).forEach(r => _cache[r.colecao] && _cache[r.colecao].push(r.data));
}

async function logout() {
  await sb.auth.signOut();
  localStorage.removeItem(DB_KEYS.SESSION);
  location.href = 'login.html';
}

// Arranque: carrega dados, protege o CRM e só depois corre o código da página
const dbReady = (async () => {
  const { data: { session } } = await sb.auth.getSession();
  const areaRestrita = /dashboard\.html$/.test(location.pathname);
  if (areaRestrita && !session) { location.href = 'login.html'; return; }
  await carregarDados();
  if (session) {
    let perfil = _cache.perfis.find(p => p.email === session.user.email);
    if (!perfil) {
      perfil = { id: session.user.id, nome: session.user.email, email: session.user.email, role: 'master', acessoBaseGlobal: true, avatar: '' };
      await saveDB('perfis', [..._cache.perfis, perfil]);
      if (!_cache.imoveis.length) await saveDB('imoveis', INITIAL_IMOVEIS);
    }
    localStorage.setItem(DB_KEYS.SESSION, JSON.stringify(perfil));
  } else {
    localStorage.removeItem(DB_KEYS.SESSION);
  }
  const app = document.getElementById('app');
  if (app) { const s = document.createElement('script'); s.textContent = app.textContent; document.body.appendChild(s); }
})();
