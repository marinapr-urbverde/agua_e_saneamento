/**** ============================================================
 *  MUNICIPIOS E SANEAMENTO — Mapas coropleticos por estado (Brasil)
 *  Instituto Agua e Saneamento
 *
 *  IMPORTANTE: cole este arquivo no Code Editor do Google Earth Engine
 *  (https://code.earthengine.google.com). Nao roda localmente.
 *
 *  Indicadores por UF, na otica do DEFICIT (% da populacao SEM o servico),
 *  media ponderada pela populacao residente, casos completos por indicador,
 *  a partir do CSV Municipios e Saneamento (extracao 08/08/2026; base
 *  deduplicada por codigo IBGE: 5.570 municipios):
 *   1) Populacao sem agua (%)
 *   2) Populacao sem coleta de esgoto (%)            = solucao individual + sem atendimento
 *   3) Populacao sem coleta e tratamento de esgoto (%)
 *   4) Populacao sem coleta de lixo (%)
 *   5) Domicilios sujeitos a inundacao (%)
 *   6) ETEs por 100 mil habitantes                   (densidade, nao e %)
 *  Nos 5 primeiros, maior = pior (mais gente sem o servico).
 *
 *  Geometria das UF: asset do usuario (malha IBGE). ETEs (asset ANA/Atlas
 *  Esgotos 2019) usadas apenas para CONTAGEM no console.
 * ============================================================ ****/

// =====================================================================
// 1) DADOS AGREGADOS POR ESTADO  (chave = estado sem acento, maiusculo)
//    Percentuais de deficit derivados dos indicadores de cobertura
//    (ex.: sem_agua = 100 - atendimento de agua), validados contra o CSV.
// =====================================================================
var DADOS = {
  'ACRE': {uf:'AC', estado:"Acre", pop:880631, nmun:22, sem_agua:55.73, sem_col_esg:72.01, sem_col_trat_esg:74.40, sem_lixo:18.41, dom_inund:26.23, n_ete:4, ete_100k:0.45},
  'ALAGOAS': {uf:'AL', estado:"Alagoas", pop:3220104, nmun:102, sem_agua:27.21, sem_col_esg:76.47, sem_col_trat_esg:86.16, sem_lixo:11.61, dom_inund:3.91, n_ete:44, ete_100k:1.37},
  'AMAPA': {uf:'AP', estado:"Amapá", pop:802837, nmun:16, sem_agua:28.71, sem_col_esg:92.63, sem_col_trat_esg:93.51, sem_lixo:4.63, dom_inund:4.16, n_ete:2, ete_100k:0.25},
  'AMAZONAS': {uf:'AM', estado:"Amazonas", pop:4281209, nmun:62, sem_agua:18.72, sem_col_esg:80.16, sem_col_trat_esg:84.66, sem_lixo:13.94, dom_inund:3.38, n_ete:76, ete_100k:1.78},
  'BAHIA': {uf:'BA', estado:"Bahia", pop:14850513, nmun:417, sem_agua:16.96, sem_col_esg:45.31, sem_col_trat_esg:58.71, sem_lixo:12.53, dom_inund:1.97, n_ete:326, ete_100k:2.2},
  'CEARA': {uf:'CE', estado:"Ceará", pop:9233656, nmun:184, sem_agua:28.37, sem_col_esg:60.07, sem_col_trat_esg:65.11, sem_lixo:10.65, dom_inund:1.29, n_ete:210, ete_100k:2.27},
  'DISTRITO FEDERAL': {uf:'DF', estado:"Distrito Federal", pop:2982818, nmun:1, sem_agua:2.55, sem_col_esg:16.92, sem_col_trat_esg:16.92, sem_lixo:1.98, dom_inund:0.05, n_ete:16, ete_100k:0.54},
  'ESPIRITO SANTO': {uf:'ES', estado:"Espírito Santo", pop:4102129, nmun:78, sem_agua:21.88, sem_col_esg:38.07, sem_col_trat_esg:60.79, sem_lixo:6.02, dom_inund:9.27, n_ete:196, ete_100k:4.78},
  'GOIAS': {uf:'GO', estado:"Goiás", pop:7350483, nmun:246, sem_agua:11.17, sem_col_esg:51.77, sem_col_trat_esg:54.33, sem_lixo:5.67, dom_inund:0.22, n_ete:94, ete_100k:1.28},
  'MARANHAO': {uf:'MA', estado:"Maranhão", pop:7010960, nmun:217, sem_agua:46.48, sem_col_esg:87.22, sem_col_trat_esg:96.95, sem_lixo:21.18, dom_inund:6.82, n_ete:15, ete_100k:0.21},
  'MATO GROSSO': {uf:'MT', estado:"Mato Grosso", pop:3836399, nmun:141, sem_agua:13.33, sem_col_esg:77.48, sem_col_trat_esg:79.45, sem_lixo:9.53, dom_inund:0.91, n_ete:124, ete_100k:3.23},
  'MATO GROSSO DO SUL': {uf:'MS', estado:"Mato Grosso do Sul", pop:2901895, nmun:79, sem_agua:12.16, sem_col_esg:58.91, sem_col_trat_esg:59.81, sem_lixo:9.37, dom_inund:11.32, n_ete:102, ete_100k:3.51},
  'MINAS GERAIS': {uf:'MG', estado:"Minas Gerais", pop:21322691, nmun:853, sem_agua:16.71, sem_col_esg:15.72, sem_col_trat_esg:59.35, sem_lixo:8.50, dom_inund:3.01, n_ete:437, ete_100k:2.05},
  'PARA': {uf:'PA', estado:"Pará", pop:8664306, nmun:144, sem_agua:49.11, sem_col_esg:93.13, sem_col_trat_esg:97.17, sem_lixo:21.77, dom_inund:3.95, n_ete:30, ete_100k:0.35},
  'PARAIBA': {uf:'PB', estado:"Paraíba", pop:4145040, nmun:223, sem_agua:40.55, sem_col_esg:44.71, sem_col_trat_esg:63.28, sem_lixo:11.32, dom_inund:1.20, n_ete:44, ete_100k:1.06},
  'PARANA': {uf:'PR', estado:"Paraná", pop:11824665, nmun:399, sem_agua:10.51, sem_col_esg:38.71, sem_col_trat_esg:39.87, sem_lixo:6.07, dom_inund:1.17, n_ete:292, ete_100k:2.47},
  'PERNAMBUCO': {uf:'PE', estado:"Pernambuco", pop:9539029, nmun:185, sem_agua:28.57, sem_col_esg:54.18, sem_col_trat_esg:75.52, sem_lixo:8.84, dom_inund:4.41, n_ete:108, ete_100k:1.13},
  'PIAUI': {uf:'PI', estado:"Piauí", pop:3375646, nmun:224, sem_agua:7.67, sem_col_esg:89.72, sem_col_trat_esg:92.40, sem_lixo:18.07, dom_inund:0.97, n_ete:21, ete_100k:0.62},
  'RIO DE JANEIRO': {uf:'RJ', estado:"Rio de Janeiro", pop:17219679, nmun:92, sem_agua:9.41, sem_col_esg:26.98, sem_col_trat_esg:57.38, sem_lixo:1.60, dom_inund:7.75, n_ete:174, ete_100k:1.01},
  'RIO GRANDE DO NORTE': {uf:'RN', estado:"Rio Grande do Norte", pop:3446071, nmun:167, sem_agua:24.95, sem_col_esg:71.41, sem_col_trat_esg:77.30, sem_lixo:9.30, dom_inund:2.12, n_ete:113, ete_100k:3.28},
  'RIO GRANDE DO SUL': {uf:'RS', estado:"Rio Grande do Sul", pop:11229915, nmun:497, sem_agua:13.83, sem_col_esg:49.57, sem_col_trat_esg:76.37, sem_lixo:5.37, dom_inund:5.57, n_ete:189, ete_100k:1.68},
  'RONDONIA': {uf:'RO', estado:"Rondônia", pop:1746227, nmun:52, sem_agua:48.61, sem_col_esg:91.58, sem_col_trat_esg:96.16, sem_lixo:25.33, dom_inund:0.74, n_ete:8, ete_100k:0.46},
  'RORAIMA': {uf:'RR', estado:"Roraima", pop:716793, nmun:15, sem_agua:23.07, sem_col_esg:83.28, sem_col_trat_esg:88.05, sem_lixo:14.98, dom_inund:2.84, n_ete:2, ete_100k:0.28},
  'SANTA CATARINA': {uf:'SC', estado:"Santa Catarina", pop:8058441, nmun:295, sem_agua:13.22, sem_col_esg:68.79, sem_col_trat_esg:77.81, sem_lixo:6.04, dom_inund:9.32, n_ete:117, ete_100k:1.45},
  'SAO PAULO': {uf:'SP', estado:"São Paulo", pop:45973194, nmun:645, sem_agua:3.44, sem_col_esg:13.25, sem_col_trat_esg:35.25, sem_lixo:1.00, dom_inund:1.29, n_ete:910, ete_100k:1.98},
  'SERGIPE': {uf:'SE', estado:"Sergipe", pop:2291077, nmun:75, sem_agua:6.26, sem_col_esg:67.91, sem_col_trat_esg:81.87, sem_lixo:7.69, dom_inund:0.84, n_ete:17, ete_100k:0.74},
  'TOCANTINS': {uf:'TO', estado:"Tocantins", pop:1577342, nmun:139, sem_agua:15.77, sem_col_esg:70.74, sem_col_trat_esg:72.22, sem_lixo:13.10, dom_inund:0.35, n_ete:27, ete_100k:1.71},
};

var CRITERIOS = [
  {key:'sem_agua',         rotulo:'Populacao sem agua (%)',                          min:0, max:60,  higherIsBetter:false},
  {key:'sem_col_esg',      rotulo:'Populacao sem coleta de esgoto (%)',              min:0, max:100, higherIsBetter:false},
  {key:'sem_col_trat_esg', rotulo:'Populacao sem coleta e tratamento de esgoto (%)', min:0, max:100, higherIsBetter:false},
  {key:'sem_lixo',         rotulo:'Populacao sem coleta de lixo (%)',                min:0, max:30,  higherIsBetter:false},
  {key:'dom_inund',        rotulo:'Domicilios sujeitos a inundacao (%)',             min:0, max:30,  higherIsBetter:false},
  {key:'ete_100k',         rotulo:'ETEs por 100 mil habitantes',                     min:0, max:6,   higherIsBetter:true}
];

var PAL_BOM_ALTO  = ['a50026','d73027','f46d43','fdae61','fee08b','d9ef8b','a6d96a','66bd63','1a9850','006837'];
var PAL_RUIM_ALTO = ['1a9850','66bd63','a6d96a','d9ef8b','fee08b','fdae61','f46d43','d73027','a50026'];
function paletaDoCriterio(c){ return c.higherIsBetter ? PAL_BOM_ALTO : PAL_RUIM_ALTO; }

// =====================================================================
// 2) GEOMETRIA DOS ESTADOS (asset IBGE) + JUNCAO DOS INDICADORES
// =====================================================================
// Malha oficial das UF (IBGE). A juncao com os indicadores e feita pela
// SIGLA da UF (SP, RJ, ...), o que dispensa normalizacao de nomes/acentos.
var UF_ASSET    = 'projects/ee-profmarinapr/assets/BR_UF_2025';
var CAMPO_SIGLA = 'SIGLA_UF';   // campo com a sigla da UF no asset
var CAMPO_NOME  = 'NM_UF';      // campo com o nome da UF no asset (rotulos)
var brasil = ee.FeatureCollection(UF_ASSET);
// Confira os nomes de campo do asset; se a sigla nao for 'SIGLA_UF',
// ajuste CAMPO_SIGLA acima com o nome mostrado no print abaixo:
print('Confira os campos da malha de UF (1a feicao do asset):', brasil.first());

function dicDoCriterio(key){   // dicionario  SIGLA -> valor do indicador
  var siglas=[], vals=[];
  Object.keys(DADOS).forEach(function(k){
    var v=DADOS[k][key]; if(v!==null){ siglas.push(DADOS[k].uf); vals.push(v); }
  });
  return ee.Dictionary.fromLists(siglas, vals);
}
function estadosComValor(key){
  var dic=dicDoCriterio(key), chaves=dic.keys();
  return brasil.map(function(f){
    var sigla=ee.String(f.get(CAMPO_SIGLA)).toUpperCase().trim();
    var tem=chaves.contains(sigla);
    return f.set('valor', ee.Algorithms.If(tem, dic.get(sigla), null));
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
// 4) ETEs — SO CONTAGEM (asset ANA/Atlas Esgotos 2019). Sem camada de pontos.
// =====================================================================
// >>> ID do asset de ETEs (Assets > clique no asset > Image/Table ID):
var ETE_ASSET = 'projects/ee-profmarinapr/assets/ETEs_2019';
var ETES = ee.FeatureCollection(ETE_ASSET);
print('Total de ETEs no asset:', ETES.size());

// =====================================================================
// 5) LEGENDA (indicador coropletico visivel)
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

// =====================================================================
// 6) "RODAR POR ESTADO": foco/zoom, tabela e contagem de ETEs
// =====================================================================
var UF_FOCO = 'BR';   // ex.: 'SP', 'PA', 'AM' ... ou 'BR' p/ Brasil inteiro
function focarEstado(uf){
  if(uf==='BR'){ Map.setCenter(-52,-13,4); return; }
  var alvo=null; Object.keys(DADOS).forEach(function(k){ if(DADOS[k].uf===uf) alvo=k; });
  if(!alvo){ print('UF nao encontrada:', uf); return; }
  var f=brasil.filter(ee.Filter.eq(CAMPO_SIGLA, uf));
  Map.centerObject(f, 6);
  Map.addLayer(ee.Image().byte().paint(f,1,2), {palette:['000000']}, 'Destaque: '+uf, true);
  print('ETEs em '+uf+':', ETES.filterBounds(f.geometry()).size());
  print('Indicadores '+DADOS[alvo].estado+' ('+uf+'):', DADOS[alvo]);
}
focarEstado(UF_FOCO);

var tabela=ee.FeatureCollection(Object.keys(DADOS).map(function(k){
  var r=DADOS[k];
  return ee.Feature(null, {UF:r.uf, Estado:r.estado, Pop:r.pop, N_mun:r.nmun,
    sem_agua:r.sem_agua, sem_col_esg:r.sem_col_esg, sem_col_trat_esg:r.sem_col_trat_esg,
    sem_lixo:r.sem_lixo, dom_inund:r.dom_inund, n_ete:r.n_ete, ete_100k:r.ete_100k});
}));
print('Indicadores agregados por estado (27 UF):', tabela);

// =====================================================================
// 7) EXPORT DOS MAPAS EM WGS84 / EPSG:4326 (Drive)
//    Gera 6 tarefas na aba Tasks (uma por mapa); clique Run em cada uma.
//    Os GeoTIFFs vao para a pasta 'saneamento_gee' do Google Drive.
// =====================================================================
var EXPORTAR_BRASIL = true;   // ligue/desligue aqui
var ESCALA_M        = 1000;   // tamanho do pixel, em metros
if(EXPORTAR_BRASIL){
  CRITERIOS.forEach(function(c){
    var img=estadosComValor(c.key).reduceToImage(['valor'], ee.Reducer.first())
              .visualize({min:c.min,max:c.max,palette:paletaDoCriterio(c)}).clip(brasil);
    Export.image.toDrive({image:img,
      description:'BR_'+c.key, folder:'saneamento_gee',
      region:brasil.geometry().bounds(), crs:'EPSG:4326', scale:ESCALA_M, maxPixels:1e13});
  });
  print('Export WGS84: 6 tarefas geradas na aba Tasks (clique Run em cada uma).');
}

print('Estados na malha (asset IBGE):', brasil.aggregate_array(CAMPO_SIGLA));
