/**** ============================================================
 *  MUNICIPIOS E SANEAMENTO — Mapas por estado + ETEs (Brasil)
 *  Instituto Agua e Saneamento
 * 
 *  IMPORTANTE: o Google Earth Engine roda JavaScript (Code Editor),
 *  nao Java. Cole este arquivo em https://code.earthengine.google.com
 *
 *  Conteudo:
 *   1) 27 estados (FAO GAUL nivel 1) + indicadores agregados por UF
 *      (media ponderada pela populacao, a partir do CSV Mun. e Saneamento).
 *   2) Coropleticos do Brasil para cada criterio.
 *   3) ESPACIALIZACAO das ETEs a partir do ASSET enviado pelo usuario,
 *      simbolizadas pela categoria de tratamento.
 *   4) "Rodar por estado": foco/zoom e export opcional.
 *
 *  OBS.: o indicador "Esgoto - atendimento com rede coletora" foi
 *  REMOVIDO por baixa completude (dado presente em ~49% dos municipios).
 * ============================================================ ****/

// =====================================================================
// 1) DADOS AGREGADOS POR ESTADO  (chave = estado sem acento, maiusculo)
// =====================================================================
var DADOS = {
  'ACRE': {uf:'AC', estado:"Acre", pop:880631, nmun:22, agua:44.27, esgoto_ct:25.6, lixo:81.59, perdas:56.13, risco:13.6, n_ete:4, ete_100k:0.45, efic_ete:82.0},
  'ALAGOAS': {uf:'AL', estado:"Alagoas", pop:3220104, nmun:102, agua:72.79, esgoto_ct:13.84, lixo:88.39, perdas:63.1, risco:1.04, n_ete:44, ete_100k:1.37, efic_ete:74.8},
  'AMAPA': {uf:'AP', estado:"Amapá", pop:802837, nmun:16, agua:71.29, esgoto_ct:6.49, lixo:95.37, perdas:38.74, risco:0.45, n_ete:2, ete_100k:0.25, efic_ete:74.0},
  'AMAZONAS': {uf:'AM', estado:"Amazonas", pop:4281209, nmun:62, agua:81.28, esgoto_ct:15.34, lixo:86.06, perdas:43.98, risco:4.24, n_ete:76, ete_100k:1.78, efic_ete:63.4},
  'BAHIA': {uf:'BA', estado:"Bahia", pop:14850513, nmun:417, agua:83.04, esgoto_ct:41.29, lixo:87.47, perdas:34.48, risco:0.43, n_ete:326, ete_100k:2.2, efic_ete:74.8},
  'CEARA': {uf:'CE', estado:"Ceará", pop:9233656, nmun:184, agua:71.63, esgoto_ct:34.89, lixo:89.35, perdas:40.49, risco:0.74, n_ete:210, ete_100k:2.27, efic_ete:72.0},
  'DISTRITO FEDERAL': {uf:'DF', estado:"Distrito Federal", pop:2982818, nmun:1, agua:97.45, esgoto_ct:83.08, lixo:98.02, perdas:31.55, risco:0.0, n_ete:16, ete_100k:0.54, efic_ete:95.0},
  'ESPIRITO SANTO': {uf:'ES', estado:"Espírito Santo", pop:4102129, nmun:78, agua:78.12, esgoto_ct:39.21, lixo:93.98, perdas:31.66, risco:0.34, n_ete:196, ete_100k:4.78, efic_ete:72.7},
  'GOIAS': {uf:'GO', estado:"Goiás", pop:7350483, nmun:246, agua:88.83, esgoto_ct:45.67, lixo:94.33, perdas:25.34, risco:0.0, n_ete:94, ete_100k:1.28, efic_ete:83.0},
  'MARANHAO': {uf:'MA', estado:"Maranhão", pop:7010960, nmun:217, agua:53.52, esgoto_ct:3.05, lixo:78.82, perdas:57.33, risco:1.19, n_ete:15, ete_100k:0.21, efic_ete:78.8},
  'MATO GROSSO': {uf:'MT', estado:"Mato Grosso", pop:3836399, nmun:141, agua:86.67, esgoto_ct:20.55, lixo:90.47, perdas:37.46, risco:0.31, n_ete:124, ete_100k:3.23, efic_ete:73.8},
  'MATO GROSSO DO SUL': {uf:'MS', estado:"Mato Grosso do Sul", pop:2901895, nmun:79, agua:87.84, esgoto_ct:40.19, lixo:90.63, perdas:29.4, risco:0.02, n_ete:102, ete_100k:3.51, efic_ete:74.8},
  'MINAS GERAIS': {uf:'MG', estado:"Minas Gerais", pop:21322691, nmun:853, agua:83.29, esgoto_ct:40.65, lixo:91.5, perdas:35.79, risco:0.47, n_ete:437, ete_100k:2.05, efic_ete:75.8},
  'PARA': {uf:'PA', estado:"Pará", pop:8664306, nmun:144, agua:50.89, esgoto_ct:2.83, lixo:78.23, perdas:51.8, risco:1.88, n_ete:30, ete_100k:0.35, efic_ete:75.4},
  'PARAIBA': {uf:'PB', estado:"Paraíba", pop:4145040, nmun:223, agua:59.45, esgoto_ct:36.72, lixo:88.68, perdas:41.73, risco:0.1, n_ete:44, ete_100k:1.06, efic_ete:74.0},
  'PARANA': {uf:'PR', estado:"Paraná", pop:11824665, nmun:399, agua:89.49, esgoto_ct:60.13, lixo:93.93, perdas:29.03, risco:0.25, n_ete:292, ete_100k:2.47, efic_ete:74.6},
  'PERNAMBUCO': {uf:'PE', estado:"Pernambuco", pop:9539029, nmun:185, agua:71.43, esgoto_ct:24.48, lixo:91.16, perdas:39.34, risco:0.13, n_ete:108, ete_100k:1.13, efic_ete:74.2},
  'PIAUI': {uf:'PI', estado:"Piauí", pop:3375646, nmun:224, agua:92.33, esgoto_ct:7.6, lixo:81.93, perdas:23.6, risco:0.42, n_ete:21, ete_100k:0.62, efic_ete:82.7},
  'RIO DE JANEIRO': {uf:'RJ', estado:"Rio de Janeiro", pop:17219679, nmun:92, agua:90.59, esgoto_ct:42.62, lixo:98.4, perdas:39.83, risco:0.18, n_ete:174, ete_100k:1.01, efic_ete:80.7},
  'RIO GRANDE DO NORTE': {uf:'RN', estado:"Rio Grande do Norte", pop:3446071, nmun:167, agua:75.05, esgoto_ct:22.7, lixo:90.7, perdas:40.67, risco:0.07, n_ete:113, ete_100k:3.28, efic_ete:78.9},
  'RIO GRANDE DO SUL': {uf:'RS', estado:"Rio Grande do Sul", pop:11229915, nmun:497, agua:86.17, esgoto_ct:23.63, lixo:94.63, perdas:39.41, risco:3.71, n_ete:189, ete_100k:1.68, efic_ete:73.6},
  'RONDONIA': {uf:'RO', estado:"Rondônia", pop:1746227, nmun:52, agua:51.39, esgoto_ct:3.84, lixo:74.67, perdas:39.87, risco:0.24, n_ete:8, ete_100k:0.46, efic_ete:74.4},
  'RORAIMA': {uf:'RR', estado:"Roraima", pop:716793, nmun:15, agua:76.93, esgoto_ct:11.95, lixo:85.02, perdas:65.66, risco:0.1, n_ete:2, ete_100k:0.28, efic_ete:80.0},
  'SANTA CATARINA': {uf:'SC', estado:"Santa Catarina", pop:8058441, nmun:295, agua:86.78, esgoto_ct:22.19, lixo:93.96, perdas:32.33, risco:0.34, n_ete:117, ete_100k:1.45, efic_ete:78.4},
  'SAO PAULO': {uf:'SP', estado:"São Paulo", pop:45973194, nmun:645, agua:96.56, esgoto_ct:64.75, lixo:99.0, perdas:28.18, risco:0.03, n_ete:910, ete_100k:1.98, efic_ete:81.0},
  'SERGIPE': {uf:'SE', estado:"Sergipe", pop:2291077, nmun:75, agua:93.74, esgoto_ct:18.13, lixo:92.31, perdas:54.91, risco:0.99, n_ete:17, ete_100k:0.74, efic_ete:80.8},
  'TOCANTINS': {uf:'TO', estado:"Tocantins", pop:1577342, nmun:139, agua:84.23, esgoto_ct:27.78, lixo:86.9, perdas:30.82, risco:1.0, n_ete:27, ete_100k:1.71, efic_ete:81.5},
};

var CRITERIOS = [
  {key:'agua',     rotulo:'Agua - atendimento total (%)',                    min:0,  max:100, higherIsBetter:true},
  {key:'esgoto_ct',rotulo:'Esgoto - coleta e tratamento (%)',                min:0,  max:100, higherIsBetter:true},
  {key:'lixo',     rotulo:'Residuos - cobertura coleta domiciliar (%)',      min:0,  max:100, higherIsBetter:true},
  {key:'perdas',   rotulo:'Agua - perdas na distribuicao (%)',               min:0,  max:70,  higherIsBetter:false},
  {key:'risco',    rotulo:'Populacao com risco de eventos hidrologicos (%)', min:0,  max:14,  higherIsBetter:false},
  {key:'ete_100k', rotulo:'ETEs por 100 mil habitantes',                     min:0,  max:6,   higherIsBetter:true},
  {key:'efic_ete', rotulo:'ETEs - eficiencia media de remocao (%)',          min:40, max:100, higherIsBetter:true}
];

var PAL_BOM_ALTO  = ['a50026','d73027','f46d43','fdae61','fee08b','d9ef8b','a6d96a','66bd63','1a9850','006837'];
var PAL_RUIM_ALTO = ['1a9850','66bd63','a6d96a','d9ef8b','fee08b','fdae61','f46d43','d73027','a50026'];
function paletaDoCriterio(c){ return c.higherIsBetter ? PAL_BOM_ALTO : PAL_RUIM_ALTO; }

// =====================================================================
// 2) GEOMETRIA DOS ESTADOS + JUNCAO DOS INDICADORES
// =====================================================================
var brasil = ee.FeatureCollection('FAO/GAUL_SIMPLIFIED_500m/2015/level1')
               .filter(ee.Filter.eq('ADM0_NAME', 'Brazil'));

function norm(str){   // maiusculas + remove acentos + trim (server-side)
  str = ee.String(str).toUpperCase().trim();
  var de=['A','A','A','A','A','E','E','E','E','I','I','I','I','O','O','O','O','O','U','U','U','U','C'];
  var ac=['\u00C1','\u00C0','\u00C2','\u00C3','\u00C4','\u00C9','\u00C8','\u00CA','\u00CB',
          '\u00CD','\u00CC','\u00CE','\u00CF','\u00D3','\u00D2','\u00D4','\u00D5','\u00D6',
          '\u00DA','\u00D9','\u00DB','\u00DC','\u00C7'];
  for (var i=0;i<ac.length;i++){ str = str.replace(ac[i], de[i]); }
  return str;
}
function dicDoCriterio(key){
  var nomes=[], vals=[];
  Object.keys(DADOS).forEach(function(k){
    var v=DADOS[k][key]; if(v!==null){ nomes.push(k); vals.push(v); }
  });
  return ee.Dictionary.fromLists(nomes, vals);
}
function estadosComValor(key){
  var dic=dicDoCriterio(key), chaves=dic.keys();
  return brasil.map(function(f){
    var nome=norm(f.get('ADM1_NAME'));
    var tem=chaves.contains(nome);
    return f.set('valor', ee.Algorithms.If(tem, dic.get(nome), null));
  }).filter(ee.Filter.notNull(['valor']));
}

// =====================================================================
// 3) MAPA COROPLETICO DO BRASIL PARA CADA CRITERIO
// =====================================================================
Map.setCenter(-52, -13, 4);
Map.setOptions('SATELLITE');
Map.addLayer(ee.Image().byte().paint(brasil,1,1), {palette:['888888']}, 'Contorno dos estados', true, 0.6);

function adicionarMapa(c, visivel){
  var img=estadosComValor(c.key).reduceToImage(['valor'], ee.Reducer.first());
  var vis={min:c.min, max:c.max, palette:paletaDoCriterio(c)};
  Map.addLayer(img.clip(brasil), vis, c.rotulo, visivel);
  return {c:c, vis:vis};
}
var camadas = CRITERIOS.map(function(c,i){ return adicionarMapa(c, i===0); });

// =====================================================================
// 4) ESPACIALIZACAO DAS ETEs — a partir do ASSET (ANA/Atlas Esgotos 2019)
// =====================================================================
// >>> COLE AQUI o ID do asset que voce subiu (Assets > clique no asset > Image/Table ID):
var ETE_ASSET = 'projects/ee-profmarinapr/assets/ETEs_2019';
var ETES = ee.FeatureCollection(ETE_ASSET);

// Nomes de campo originais preservados na ingestao do shapefile:
var CAMPO_TIPO   = 'ETE_DS_TI';    // categoria de tratamento (6 classes)
var CAMPO_STATUS = 'ETE_DS_STA';   // status operacional (ex.: "Ativa")
var CAMPO_EFIC   = 'ETE_PC_REM';   // eficiencia de remocao (fracao 0-1)

var TIPOS_ETE = ["Reatores Anaeróbios", "Sistemas de Lagoas", "Processos Simplificados", "Lodos Ativados", "Tratamento Químico e Biológico", "Miscelânea de Processos"];
var CORES_ETE = ['1f78b4','33a02c','ff7f00','e31a1c','6a3d9a','b15928'];

var MOSTRAR_SO_ATIVAS = false;  // true = so ETEs com status iniciado por "Ativa"
var baseETE = MOSTRAR_SO_ATIVAS
    ? ETES.filter(ee.Filter.stringStartsWith(CAMPO_STATUS, 'Ativa'))
    : ETES;

// uma camada por categoria de tratamento
TIPOS_ETE.forEach(function(t, i){
  var sub = baseETE.filter(ee.Filter.eq(CAMPO_TIPO, t));
  Map.addLayer(sub.style({color:'000000', fillColor:CORES_ETE[i], pointSize:4, width:0.4}),
               {}, 'ETE - '+t, i<2);
});
print('Total de ETEs no asset:', ETES.size());
print('Confira os nomes de campo (1a feicao do asset):', ETES.first());

// =====================================================================
// 5) LEGENDAS (indicador coropletico + tipos de ETE)
// =====================================================================
function legendaCriterio(info){
  var c=info.c, vis=info.vis;
  var p=ui.Panel({style:{position:'bottom-left', padding:'8px', width:'250px'}});
  p.add(ui.Label(c.rotulo, {fontWeight:'bold', fontSize:'13px', margin:'0 0 6px 0'}));
  var faixa=ee.Image.pixelLonLat().select(0).multiply((c.max-c.min)/100).add(c.min)
              .visualize({min:c.min, max:c.max, palette:vis.palette});
  p.add(ui.Thumbnail({image:faixa, params:{bbox:[0,0,100,8], dimensions:'250x14', format:'png'},
        style:{stretch:'horizontal', margin:'0', maxHeight:'16px'}}));
  p.add(ui.Panel({widgets:[ui.Label(String(c.min),{fontSize:'11px'}),
        ui.Label(String((c.min+c.max)/2),{fontSize:'11px', margin:'2px auto'}),
        ui.Label(String(c.max),{fontSize:'11px'})], layout:ui.Panel.Layout.flow('horizontal')}));
  p.add(ui.Label(c.higherIsBetter?'Maior = melhor':'Maior = pior', {fontSize:'11px', color:'#555'}));
  return p;
}
Map.add(legendaCriterio(camadas[0]));

var legETE=ui.Panel({style:{position:'bottom-right', padding:'8px'}});
legETE.add(ui.Label('ETEs - tipo de tratamento', {fontWeight:'bold', fontSize:'12px'}));
TIPOS_ETE.forEach(function(t,i){
  legETE.add(ui.Panel({widgets:[
    ui.Label('', {backgroundColor:'#'+CORES_ETE[i], padding:'6px', margin:'2px 6px 2px 0'}),
    ui.Label(t, {fontSize:'11px', margin:'2px 0'})], layout:ui.Panel.Layout.flow('horizontal')}));
});
Map.add(legETE);

// =====================================================================
// 6) "RODAR POR ESTADO": foco/zoom, tabela e recorte das ETEs
// =====================================================================
var UF_FOCO = 'BR';   // ex.: 'SP', 'PA', 'AM' ... ou 'BR' p/ Brasil inteiro
function focarEstado(uf){
  if(uf==='BR'){ Map.setCenter(-52,-13,4); return; }
  var alvo=null; Object.keys(DADOS).forEach(function(k){ if(DADOS[k].uf===uf) alvo=k; });
  if(!alvo){ print('UF nao encontrada:', uf); return; }
  var f=brasil.filter(ee.Filter.eq('ADM1_NAME', DADOS[alvo].estado));
  Map.centerObject(f, 6);
  Map.addLayer(ee.Image().byte().paint(f,1,2), {palette:['000000']}, 'Destaque: '+uf, true);
  print('ETEs em '+uf+':', ETES.filterBounds(f.geometry()).size());
  print('Indicadores '+DADOS[alvo].estado+' ('+uf+'):', DADOS[alvo]);
}
focarEstado(UF_FOCO);

var tabela=ee.FeatureCollection(Object.keys(DADOS).map(function(k){
  var r=DADOS[k];
  return ee.Feature(null, {UF:r.uf, Estado:r.estado, Pop:r.pop, N_mun:r.nmun,
    agua:r.agua, esgoto_ct:r.esgoto_ct, lixo:r.lixo,
    perdas:r.perdas, risco:r.risco, n_ete:r.n_ete, ete_100k:r.ete_100k, efic_ete:r.efic_ete});
}));
print('Indicadores agregados por estado (27 UF):', tabela);

// =====================================================================
// 7) EXPORT OPCIONAL (Drive) — ligue quando precisar
// =====================================================================
var EXPORTAR_BRASIL=false;
if(EXPORTAR_BRASIL){
  CRITERIOS.forEach(function(c){
    var img=estadosComValor(c.key).reduceToImage(['valor'], ee.Reducer.first()).clip(brasil);
    Export.image.toDrive({image:img.visualize({min:c.min,max:c.max,palette:paletaDoCriterio(c)}),
      description:'BR_'+c.key, folder:'saneamento_gee',
      region:brasil.geometry().bounds(), scale:2000, maxPixels:1e13});
  });
}

print('Estados na geometria (FAO GAUL):', brasil.aggregate_array('ADM1_NAME'));