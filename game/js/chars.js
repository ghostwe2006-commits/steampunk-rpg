// Aparência de cada personagem. Os modelos 3D em models.js leem estes dados.
const SKINS = ['#f3c9a0', '#dba274', '#b07848', '#7d4e30', '#55341f'];
const HAIRS = ['#2b1d28', '#6b3a24', '#b5622b', '#e0b45c', '#8d93a8', '#7c2f4a', '#3d2838'];
const COATS = ['#2f5d73', '#7a2f3d', '#4c4a7c', '#3f6148', '#8a5a2b', '#3a3442', '#2c5a50'];
const STYLES = ['curto', 'longo', 'coque', 'cacheado', 'espetado'];

const CAST = {
  hero: { name: 'Você', heroi: 1, brava: 1, sorriso: 1, cavanhaque: 1, goggles: 1, arma: 'sabre', skin: '#e9a873', hair: HAIRS[6], style: 'espetado', coat: COATS[6], shirt: '#efe3cb', pants: '#5c3e56', boots: '#6e3f2b' },
  mae: { name: 'Mãe', skin: '#dba274', hair: '#6b3a24', style: 'coque', coat: '#a8483f', shirt: '#f0dcb8', skirt: '#71323d', boots: '#3c2520', apron: '#eadfc6' },
  pai: { name: 'Pai', skin: '#cf9566', hair: '#5a4038', style: 'curto', coat: '#5e4a3a', shirt: '#b9a27c', pants: '#3a3442', boots: '#2c2028', beard: 1, hat: 'boina', hatc: '#4a5560', old: 1 },
  teo: { name: 'Téo', skin: '#dba274', hair: '#8a4a26', style: 'cacheado', coat: '#d08a35', shirt: '#f0dcb8', pants: '#46506a', boots: '#4a2d22', goggles: 1, kid: 1 },
  darian: { name: 'Darian', skin: '#7d4e30', hair: '#231820', style: 'cacheado', coat: '#9c5a2c', shirt: '#e2c99b', pants: '#35404f', boots: '#2c2028', apron: '#6b4630', goggles: 1 },
  elyra: { name: 'Elyra', skin: '#f3c9a0', hair: '#b5432b', style: 'longo', coat: '#3b4d8f', shirt: '#e9e2f2', skirt: '#2c3568', boots: '#2b2238', gem: '#7ef0ff' },
  chefe: { name: 'Chefe da estação', skin: '#e8b98c', hair: '#c9c6cc', style: 'curto', coat: '#2c4a4f', shirt: '#f0e8d8', pants: '#22303a', boots: '#1f1a26', hat: 'quepe', hatc: '#233a40', beard: 1, old: 1 },
  padeira: { name: 'Padeira', skin: '#b07848', hair: '#3a2430', style: 'coque', coat: '#c06a7a', shirt: '#fff0dc', skirt: '#8a3f55', boots: '#3c2520', apron: '#fff4e0' },
  velho: { name: 'Relojoeiro', skin: '#e8b98c', hair: '#d9d6da', style: 'curto', coat: '#5a3a5e', shirt: '#d9c7a3', pants: '#2f2a3a', boots: '#241c28', hat: 'cartola', hatc: '#33243c', beard: 1, glasses: 1, old: 1 },
  menina: { name: 'Lina', skin: '#55341f', hair: '#1f1720', style: 'coque', coat: '#5b9a8b', shirt: '#f0dcb8', skirt: '#3f7a72', boots: '#4a2d22', kid: 1 },
  guarda: { name: 'Guarda', guarda: 1, skin: '#b07848', hair: '#2b1d28', style: 'curto', coat: '#7a2f3d', shirt: '#d8b45a', pants: '#2b2736', boots: '#17131c', hat: 'quepe', hatc: '#5a2030' },
  dama: { name: 'Moradora', skin: '#f3c9a0', hair: '#2b1d28', style: 'coque', coat: '#6b4a8a', shirt: '#f0dcb8', skirt: '#4a3268', boots: '#2b2238', hat: 'cartola', hatc: '#3b2850' },
  operario: { name: 'Operário', skin: '#dba274', hair: '#4a3028', style: 'curto', coat: '#6d6a5c', shirt: '#b9a27c', pants: '#454038', boots: '#241c20', hat: 'boina', hatc: '#5a4a38', beard: 1 },
  operaria: { name: 'Operária', skin: '#7d4e30', hair: '#2b1d28', style: 'coque', coat: '#4f6472', shirt: '#d9c7a3', pants: '#3a3442', boots: '#241c20', goggles: 1 },
  // Campanha (nomes provisórios)
  iris: { name: 'Íris', skin: '#b07848', hair: '#1f1a2c', style: 'coque', coat: '#d8d2dc', shirt: '#8a2f3c', skirt: '#5c2438', boots: '#2b2238', gem: '#ff5a6a', arma: 'cajado', eye: '#8a2f3c' },
  bento: { name: 'Bento', skin: '#7d4e30', hair: '#c9c6cc', style: 'curto', coat: '#7a5a34', shirt: '#c98f3c', pants: '#3a3442', boots: '#2c2028', beard: 1, goggles: 1, apron: '#4a3a34', arma: 'chave', old: 1 },
  nara: { name: 'Nara', skin: '#dba274', hair: '#e6e0ea', style: 'longo', coat: '#2f2a44', shirt: '#6a5aa0', skirt: '#231d36', boots: '#1f1a26', gem: '#b48aff', arma: 'cajado', eye: '#6a4ac0' },
  otavia: { name: 'Comandante Otávia', guarda: 1, skin: '#55341f', hair: '#2b1d28', style: 'coque', coat: '#2c4a6a', shirt: '#e2c99b', pants: '#22303a', boots: '#17131c', hat: 'quepe', hatc: '#1f3650' },
  soldado: { name: 'Marinheira do ar', skin: '#e8b98c', hair: '#8a4a26', style: 'coque', coat: '#3f6148', shirt: '#f0dcb8', pants: '#35404f', boots: '#241c20', goggles: 1 },
  dalva: { name: 'Administradora Dalva', skin: '#f3c9a0', hair: '#8d93a8', style: 'coque', coat: '#6b2f4a', shirt: '#f0e8d8', skirt: '#3b2438', boots: '#2b2238', glasses: 1, old: 1 },
  tomas: { name: 'Tomás', skin: '#7d4e30', hair: '#231820', style: 'cacheado', coat: '#5b9a8b', shirt: '#f0dcb8', pants: '#46506a', boots: '#4a2d22', kid: 1 },
  mineiro: { name: 'Mineiro', skin: '#b07848', hair: '#2b1d28', style: 'curto', coat: '#5a5048', shirt: '#b9a27c', pants: '#3a3438', boots: '#241c20', hat: 'boina', hatc: '#6d5a34', beard: 1 },
  mineira: { name: 'Mineira', skin: '#e8b98c', hair: '#5a3a24', style: 'coque', coat: '#6a4a3a', shirt: '#d9c7a3', pants: '#3a3442', boots: '#241c20', goggles: 1 },
  enlutado: { name: 'Enlutado', skin: '#cfa88a', hair: '#1a141f', style: 'curto', coat: '#241c30', shirt: '#3a2f4a', skirt: '#1c1628', boots: '#130f18', hat: 'capuz', hatc: '#241c30', mascara: 1, arma: 'cajado' },
  morto: { name: 'Morto', skin: '#8a8a92', hair: '#3a3440', style: 'curto', coat: '#5a4a50', shirt: '#7a7066', pants: '#2e2a34', boots: '#1f1a20', tint: '#d8b8e0', eye: '#ff5ac8' },
  cora: { name: 'Irmã Cora', skin: '#cfa88a', hair: '#7c2f4a', style: 'longo', coat: '#3a1c34', shirt: '#6a2f4a', skirt: '#26142a', boots: '#130f18', arma: 'cajado', gem: '#ff8ae0', eye: '#7c2f4a' },
  amaro: { name: 'Amaro', skin: '#dba274', hair: '#d9d6da', style: 'curto', coat: '#2a2034', shirt: '#cbb28a', pants: '#1f1a28', boots: '#130f18', beard: 1, glasses: 1, arma: 'cajado', old: 1, hat: 'cartola', hatc: '#1f1828' },
  ecoTeo: { name: 'Téo', skin: '#dba274', hair: '#8a4a26', style: 'cacheado', coat: '#d08a35', shirt: '#f0dcb8', pants: '#46506a', boots: '#4a2d22', goggles: 1, kid: 1, tint: '#8ae8ff' },
  ecoMae: { name: 'Mãe', skin: '#dba274', hair: '#6b3a24', style: 'coque', coat: '#a8483f', shirt: '#f0dcb8', skirt: '#71323d', boots: '#3c2520', apron: '#eadfc6', tint: '#8ae8ff' },
  ecoPai: { name: 'Pai', skin: '#cf9566', hair: '#5a4038', style: 'curto', coat: '#5e4a3a', shirt: '#b9a27c', pants: '#3a3442', boots: '#2c2028', beard: 1, hat: 'boina', hatc: '#4a5560', old: 1, tint: '#8ae8ff' },
  ecoDarian: { name: 'Darian', skin: '#7d4e30', hair: '#231820', style: 'cacheado', coat: '#9c5a2c', shirt: '#e2c99b', pants: '#35404f', boots: '#2c2028', apron: '#6b4630', goggles: 1, tint: '#8ae8ff', arma: 'chave' },
  ecoElyra: { name: 'Elyra', skin: '#f3c9a0', hair: '#b5432b', style: 'longo', coat: '#3b4d8f', shirt: '#e9e2f2', skirt: '#2c3568', boots: '#2b2238', gem: '#7ef0ff', tint: '#8ae8ff', arma: 'cajado' },
};
