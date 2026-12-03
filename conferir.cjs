// Conferência da LP 50 Projetos de Jardim de Inverno (adaptada do conferir do Pergolados):
// arquivos que faltam, ids duplicados, ids que os scripts usam, ícones sem desenho, carrossel, fotos da galeria, TROCAR e preço à mão.
//   node conferir.cjs
const fs = require('fs');
process.chdir(__dirname);
const ARQ = process.argv[2] || 'index.html';
const h = fs.readFileSync(ARQ, 'utf8');
const semComentarios = h.replace(/<!--[\s\S]*?-->/g, '');

const refs = new Set();
for (const m of semComentarios.matchAll(/(?:src|srcset|href|data-zoom|content)="([^"]+)"/g))
  m[1].split(',').forEach(p => { const u = p.trim().split(' ')[0]; if ((u.startsWith('img/') || u.startsWith('fonts/')) && !u.includes("'")) refs.add(u); });
for (const m of semComentarios.matchAll(/url\(((?:fonts|img)\/[^)]+)\)/g)) refs.add(m[1]);
// imagens montadas pelo script: carrossel (PROJ_CARROSSEL)
const car = (semComentarios.match(/PROJ_CARROSSEL\s*=\s*\[([^\]]+)\]/) || [])[1] || '';
const nCar = [...car.matchAll(/'(\d\d)'/g)].map(m => m[1]);
nCar.forEach(n => [1, 2].forEach(p => refs.add(`img/carrossel/P${n}-${p}.webp`)));
const falta = [...refs].filter(r => !fs.existsSync(r));
console.log('arquivos referenciados (img/fonts):', refs.size, '| faltando:', falta.length ? falta : 'nenhum');
console.log('carrossel:', nCar.length, 'projetos x 2 páginas');

const ids = {};
for (const m of semComentarios.matchAll(/\sid="([^"]+)"/g)) ids[m[1]] = (ids[m[1]] || 0) + 1;
const dup = Object.entries(ids).filter(([k, v]) => v > 1 && !k.startsWith('i-'));
console.log('ids duplicados:', dup.length ? dup : 'nenhum');
const precisa = ['planos', 'receber', 'bonus', 'lb', 'lb-img', 'lb-leg', 'lb-area', 'lb-fechar'];
const sem = precisa.filter(i => !ids[i]);
console.log('ids que os scripts usam e sumiram:', sem.length ? sem : 'nenhum');

const usos = [...new Set([...semComentarios.matchAll(/href="#(i-[a-z]+)"/g)].map(m => m[1]))];
const sym = [...semComentarios.matchAll(/symbol id="(i-[a-z]+)"/g)].map(m => m[1]);
const semIco = usos.filter(u => !sym.includes(u));
console.log('ícones sem symbol:', semIco.length ? semIco : 'nenhum');

console.log('antes/depois (sliders):', (semComentarios.match(/class="ad"/g) || []).length, '| marquees:', (semComentarios.match(/class="marq"/g) || []).length);

console.log('\nAinda com TROCAR (não vender assim):');
semComentarios.split(/\r?\n/).forEach((l, i) => { if (/TROCAR/.test(l) && !/indexOf\('TROCAR'\)/.test(l)) console.log('  linha ' + (i + 1) + ': ' + l.trim().slice(0, 110)); });
for (const k of ['CHECKOUT_URL', 'CHECKOUT_COMPLETO']) {
  const ck = (h.match(new RegExp('window[.]' + k + "[ ]*=[ ]*'([^']*)'")) || [])[1];
  console.log(k + ':', ck, /^https?:/.test(ck) ? 'ok' : '(AINDA SEM LINK: o botão avisa em vez de ir)');
}

const preco = (h.match(/window\.PRECO\s*=\s*'([^']+)'/) || [])[1];
const fixos = semComentarios.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<span data-preco>[^<]*<\/span>/g, '').match(new RegExp(String(preco).replace(',', '\,'), 'g')) || [];
console.log('\npreço no topo:', preco, '| marcações data-preco:', (h.match(/data-preco\b/g) || []).length, '| preço da oferta escrito à mão:', fixos.length || 'nenhum');
console.log('seletor do back redirect (pay.wiapy.com):', /a\[href\*="pay\.wiapy\.com"\]/.test(h) ? 'ok' : 'FALTA');
