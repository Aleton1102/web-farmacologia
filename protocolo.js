(function(){
"use strict";
var S="Sugerido",T="Tuyo",TH="Tuyo (hora sugerida)";
var morningInj="Lunes: testosterona 750 mg IM. Lunes y jueves: semaglutida 1 mg SC. Domingo: CJC-1295 DAC 5 mg SC.";
var DAYS=[
 {id:"lj",label:"Lun–Jue",rows:[
  ["04:30","T4 100 mcg + T3 25 mcg","Solo con un vaso de agua, estómago vacío. Nada más durante 30–60 min (ni café).",TH],
  ["05:00","Inyecciones de la mañana (según día)",morningInj,S],
  ["05:30","Desayuno con algo de grasa + café","D3 5000 UI + K2 180 mcg, telmisartán 40 mg, nebivolol 5 mg, rosuvastatina 20 mg, dutasterida 0.5 mg, NAC 600 mg, Dihexa 2 mg.","Mixto: horas de telmisartán, rosuvastatina y Dihexa sugeridas"],
  ["12:00","Almuerzo pre-entreno (asumido)","Comida con proteína y carbohidrato. Hidrátate bien: tres fármacos bajan la presión.",S],
  ["13:00–15:00","Entrenamiento","Levántate despacio tras ejercicios en el suelo o el banco; si te mareas, para y siéntate.",T],
  ["15:30","Comida post-entreno (asumida)","Proteína + carbohidrato. Sin medicación.",S],
  ["18:00","Cena (asumida)","Metformina XR 500 mg, minoxidil oral 2.5 mg, NAC 600 mg (2.ª toma).","Mixto: minoxidil y NAC a hora sugerida"],
  ["20:00","Medicación de la noche","Nebivolol 2.5 mg, aspirina 81 mg, magnesio glicinato 240 mg.",T],
  ["20:30","Inyecciones de la noche","HGH 5 UI SC (unas 2 h después de cenar). Días de HCG: HCG 500 UI SC en otro sitio.",TH],
  ["20:30","Melatonina 10 mg","30–60 min antes de dormir.",T],
  ["21:00","Dormir (asumido)","Para dormir 7–8 h si te levantas a las 4:30.",S]]},
 {id:"vi",label:"Viernes",rows:[
  ["04:30","T4 100 mcg + T3 25 mcg","Igual que entre semana: agua sola, estómago vacío.",TH],
  ["05:30","Desayuno con grasa + café","Mismas tomas de la mañana que de lunes a jueves.",S],
  ["12:00","Almuerzo (asumido)","Sin medicación.",S],
  ["16:30","Comida pre-entreno (asumida)","Proteína + carbohidrato, 1.5 h antes de entrenar.",S],
  ["18:00–21:00","Entrenamiento","Bloque largo: hidrátate durante la sesión.",T],
  ["21:15","Cena post-entreno","Metformina XR 500 mg, minoxidil oral 2.5 mg, NAC 600 mg. Se mueven aquí porque la metformina XR va con la cena.",S],
  ["22:00","Medicación de la noche","Nebivolol 2.5 mg, aspirina 81 mg, magnesio 240 mg, melatonina 10 mg.",TH],
  ["22:45","Inyecciones de la noche","HGH 5 UI SC (+ HCG si toca).",S],
  ["23:00","Dormir","Si puedes, levántate más tarde el sábado: entrenas a las 9:00.",S]]},
 {id:"sa",label:"Sábado",rows:[
  ["06:00","T4 100 mcg + T3 25 mcg","Al despertar (puede ser más tarde que entre semana). Agua sola.",TH],
  ["07:00","Desayuno con grasa + café","Mismas tomas de la mañana. Deja al menos 2 h antes de entrenar.",S],
  ["09:00–11:00","Entrenamiento","Hidratación y cuidado al levantarte rápido.",T],
  ["11:30","Comida post-entreno (asumida)","Proteína + carbohidrato.",S],
  ["15:00","Comida (asumida)","Sin medicación.",S],
  ["18:00","Cena","Metformina XR, minoxidil oral, NAC 600 mg.",S],
  ["20:00","Medicación de la noche","Nebivolol 2.5 mg, aspirina 81 mg, magnesio 240 mg.",T],
  ["20:30","Inyecciones + melatonina","HGH 5 UI SC (+ HCG si toca). Melatonina 10 mg.",TH]]},
 {id:"do",label:"Domingo",rows:[
  ["04:30–06:00","T4 100 mcg + T3 25 mcg","Al despertar, agua sola.",TH],
  ["Desayuno","Desayuno con grasa + café","Mismas tomas de la mañana, 30–60 min después de la tiroides.",S],
  ["Mañana","CJC-1295 DAC 5 mg SC","Una vez por semana. Es de acción larga: la hora exacta importa poco, lo importante es mantener el día.",TH],
  ["Comidas","Día de descanso","Mantén la proteína alta aunque no entrenes; la semaglutida quita el apetito.",S],
  ["18:00","Cena","Metformina XR, minoxidil oral, NAC 600 mg.",S],
  ["20:00","Medicación de la noche","Nebivolol 2.5 mg, aspirina 81 mg, magnesio 240 mg.",T],
  ["20:30","Inyecciones + melatonina","HGH 5 UI SC (+ HCG si toca). Melatonina 10 mg.",TH]]}
];
var CATS=[
 {id:"farm",label:"Fármacos orales",rows:[
  ["Telmisartán","40 mg, 1 vez al día","Con o sin comida. Mañana sugerida.","Evita sustitutos de sal con potasio y suplementos de potasio salvo indicación médica."],
  ["Nebivolol","5 mg mañana + 2.5 mg noche","Con o sin comida.","No lo suspendas de golpe. Puede ocultar palpitaciones por exceso de T3 o por glucosa baja."],
  ["Rosuvastatina","20 mg, 1 vez al día","Cualquier hora, con o sin comida (ficha técnica). Mañana sugerida.","Si usas un antiácido de aluminio + magnesio, toma la rosuvastatina al menos 2 h antes."],
  ["Aspirina","81 mg noche","Con un poco de comida o agua.","Más moretones o sangrado en sitios de inyección."],
  ["Metformina XR","500 mg noche","Con la cena (ficha técnica), entera, sin partir.","Pide vitamina B12 periódica. Suspende si vomitas o te deshidratas, y avisa antes de un contraste yodado."],
  ["Dutasterida","0.5 mg, 1 cápsula al día","Con o sin comida, entera.","Reduce el PSA a la mitad. No dones sangre hasta 6 meses después de la última dosis."],
  ["Minoxidil oral","2.5 mg, 1 tableta al día","Con la cena sugerido, lejos del pico del telmisartán.","Suma a la bajada de presión y retiene líquido. Vigila hinchazón y peso brusco."],
  ["T4 (levotiroxina)","100 mcg, 1 vez al día","Al despertar, solo con agua, 30–60 min antes de comer o tomar café.","4 h de separación de magnesio, calcio, hierro y antiácidos."],
  ["T3 (liotironina)","25 mcg, 1 vez al día","Junto con la T4, en ayunas.","Igual que la T4. Si notas palpitaciones, el nebivolol puede estar ocultándolas: revisa análisis."]]},
 {id:"horm",label:"Hormonas y péptidos",rows:[
  ["Testosterona","750 mg/sem, IM profunda, lunes","Mañana del lunes sugerida. Aguja de 1.5 pulgadas.","Éster no indicado. Una sola dosis semanal da picos altos; repartirla en 2 suele estabilizar niveles."],
  ["HCG","500 UI días alternos","SC por la noche junto a la HGH, en otro sitio.","Sube el estradiol junto con la testosterona."],
  ["Semaglutida","1 mg lunes y jueves (2 mg/sem)","SC, con o sin comida, a cualquier hora.","La ficha de Ozempic indica una vez por semana con máximo de 2 mg. Quita apetito y retrasa el vaciado gástrico."],
  ["HGH","5 UI diarias noche","SC unas 2 h después de cenar (sugerido).","Sube la glucosa y cambia la conversión de T4 a T3. Retiene líquido."],
  ["CJC-1295 DAC","5 mg domingos","SC, mismo día cada semana.","No aprobado por la FDA. Mantiene la GH elevada varios días: se suma a la HGH."],
  ["Dihexa","2 mg diarios","Mañana sugerida, con el desayuno.","Sin estudios publicados en humanos sobre seguridad, dosis ni interacciones."]]},
 {id:"supl",label:"Suplementos",rows:[
  ["D3 + K2 (MK-7)","5000 UI + 180 mcg, 1 cápsula","Con el desayuno con grasa, no en ayunas.","Un estudio mostró 32% más absorción de D3 con una comida con grasa."],
  ["NAC","600 mg × 2","Desayuno y cena.","Sin interacciones relevantes con tu lista."],
  ["Magnesio glicinato","240 mg noche","Por la noche.","Ya queda a más de 4 h de la T4/T3. Mantenlo lejos de la tiroides."],
  ["Melatonina","10 mg noche","30–60 min antes de dormir.","Dosis alta para dormir; suma ligeramente a la bajada nocturna de presión."]]}
];
var INTS=[
 ["alta","Telmisartán + nebivolol + minoxidil oral","Tres fármacos que bajan la presión por vías distintas. El minoxidil oral (ficha FDA) retiene sal y agua, puede dar taquicardia refleja y en su uso a dosis altas lleva un recuadro de advertencia por derrame pericárdico. Deshidratación, sauna o la semaglutida (vómitos) empeoran los mareos.","Registro de presión en casa sentado y de pie. Si hay mareo al levantarte, cuéntaselo al médico antes de cambiar nada."],
 ["alta","Testosterona 750 mg/sem: hematocrito, presión, lípidos, estradiol","La testosterona sube el hematocrito; la ficha y las guías indican suspender si llega a 54% o más. Desde 2025 la FDA exige advertir en todos los productos que sube la presión. Baja el HDL, lo que trabaja contra la rosuvastatina. La HCG también sube el estradiol.","Hemograma, lípidos, estradiol y presión con regularidad. Comenta con el médico repartir la dosis en 2 inyecciones."],
 ["alta","HGH + CJC-1295 DAC frente a metformina y semaglutida","La somatropina reduce la sensibilidad a la insulina y puede causar hiperglucemia (ficha). Una sola inyección de CJC-1295 elevó la GH de 2 a 10 veces durante 6 días o más y el IGF-1 de 1.5 a 3 veces durante 9–11 días (Teichman 2006). Las dos se suman sobre el mismo eje.","Glucosa en ayunas, insulina, HbA1c e IGF-1. La metformina amortigua, no anula el efecto."],
 ["alta","Hipotensión + retención de líquido: minoxidil + HGH","Ambos retienen líquido (la HGH causa edema según su ficha). Más líquido y más presión sobre el corazón.","Vigila tobillos, peso que sube de golpe y falta de aire; si aparece, consulta pronto."],
 ["moderada","Semaglutida + T4/T3","La semaglutida retrasa el vaciado gástrico. Con semaglutida oral la exposición a levotiroxina subió 33% (ficha FDA); la ficha recomienda vigilar la tiroides.","TSH, T4 libre y T3 libre 6–8 semanas tras cualquier cambio de semaglutida."],
 ["moderada","HGH y testosterona alteran los análisis de tiroides","La HGH aumenta la conversión de T4 a T3: baja la T4 y sube la T3, y en quien toma tiroxina puede dar hipertiroidismo leve (ficha de somatropina). La testosterona baja la proteína que transporta la T4, así que la T4 total sale baja sin que cambie la libre.","Mide T4 libre y T3 libre, no solo T4 total."],
 ["moderada","Nebivolol oculta señales de alarma","Los betabloqueantes pueden ocultar la taquicardia del exceso de hormona tiroidea y de la glucosa baja.","No te fíes solo de cómo te sientes con la T3: guíate por análisis."],
 ["moderada","Semaglutida 2 mg/sem frente al objetivo de ganar masa","Quita el apetito. En el estudio STEP 1 (2.4 mg/sem), la masa magra fue cerca del 40% de la masa perdida (6.9 kg de magra frente a 10.4 kg de grasa).","Si el objetivo es volumen, revisa con el médico si la mantienes y a qué dosis. Prioriza proteína."],
 ["moderada","T4/T3 frente a magnesio, calcio, hierro, proteína y café","Los minerales y antiácidos reducen la absorción de levotiroxina; el café también. La ficha pide 4 h de separación de calcio, hierro y antiácidos.","Tiroides al despertar solo con agua; café y desayuno 30–60 min después; magnesio por la noche."],
 ["moderada","Telmisartán y potasio","Los antagonistas de la angiotensina pueden subir el potasio, sobre todo con deshidratación o problemas renales.","Potasio y creatinina en cada análisis. Sin sustitutos de sal con potasio."],
 ["moderada","Aspirina + hematocrito alto + inyecciones diarias","La aspirina aumenta moretones y sangrado en los sitios de inyección, y no compensa el riesgo de un hematocrito alto.","Presiona 1–2 min tras cada inyección. Controla el hematocrito igualmente."],
 ["moderada","Rosuvastatina + entrenamiento intenso","Las estatinas pueden dar dolor muscular y subir la CK; el entreno fuerte también la sube, lo que complica leer el análisis.","Haz la CK tras 48–72 h sin entrenar duro. Dolor muscular raro u orina oscura: consulta."],
 ["baja","Metformina a largo plazo","La ficha indica que puede bajar la vitamina B12.","B12 una vez al año."],
 ["baja","Melatonina + fármacos de presión","Puede sumar a la bajada nocturna de presión. Los betabloqueantes reducen la melatonina propia, así que tomarla tiene sentido.","10 mg es más de lo necesario para dormir en muchas personas; consulta si bajar la dosis."],
 ["baja","HGH + melatonina por la noche","Pueden ir juntas; no hay una interacción relevante. La HGH nocturna imita el pico natural.","HGH unas 2 h después de cenar para no coincidir con el pico de glucosa."],
 ["baja","D3 + K2 en ayunas","La D3 es liposoluble: con una comida con grasa se absorbió 32% más (Dawson-Hughes 2015).","Pásala al desayuno."],
 ["baja","Dutasterida y PSA","Reduce el PSA cerca de 50% en 3–6 meses; hay que multiplicar el valor por 2 para interpretarlo.","Que el médico sepa que la tomas al leer el PSA."],
 ["baja","Dihexa","No hay estudios publicados en humanos: se desconocen sus interacciones.","Coméntalo con el médico."]
];
var LABS=[
 ["Hemograma completo y hematocrito","Testosterona alta; aspirina. Se suspende la testosterona si el hematocrito llega a 54%.","Cada 3 meses"],
 ["Perfil lipídico (LDL, HDL, triglicéridos, ApoB)","Testosterona baja el HDL; control de la rosuvastatina.","Cada 3 meses"],
 ["Enzimas hepáticas (ALT, AST)","Estatina y carga hormonal.","Cada 3 meses"],
 ["CK","Estatina + entrenamiento. Tras 48–72 h sin entreno duro.","Cada 3 meses o si hay dolor muscular"],
 ["Glucosa en ayunas, insulina y HbA1c","HGH + CJC-1295 suben la glucosa.","Cada 3 meses"],
 ["IGF-1","Medir el efecto real de HGH + CJC-1295.","Cada 3 meses"],
 ["TSH, T4 libre y T3 libre","T4 + T3 con semaglutida, HGH y testosterona alterando los valores.","Cada 3 meses y 6–8 semanas tras cambios"],
 ["Estradiol (sensible)","Testosterona alta + HCG.","Cada 3 meses"],
 ["Testosterona total y libre","Saber dónde estás con 750 mg en una dosis semanal; anotar el día de la toma.","Cada 3 meses"],
 ["PSA","La dutasterida lo reduce a la mitad: multiplica por 2.","Cada 6–12 meses"],
 ["Creatinina, eGFR y potasio","Telmisartán; riesgo de deshidratación con semaglutida.","Cada 3 meses"],
 ["Vitamina B12","Metformina a largo plazo.","Anual"],
 ["25-OH vitamina D","Tomas 5000 UI diarias.","Cada 6–12 meses"],
 ["Presión arterial en casa","Tres fármacos para la presión + testosterona + HGH.","Diaria al principio: mañana y noche, sentado y de pie"]
];
var SRC=[
 ["Ficha FDA de Rybelsus / Ozempic oral: semaglutida y levotiroxina (+33%)","https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/213051s030lbl.pdf"],
 ["Ficha de Ozempic inyectable","https://www.novo-pi.com/ozempic.pdf"],
 ["Ficha de somatropina (Genotropin): glucosa y tiroides","https://labeling.pfizer.com/ShowLabeling.aspx?id=12267"],
 ["Teichman 2006: CJC-1295 en adultos sanos (JCEM)","https://doi.org/10.1210/jc.2005-1536"],
 ["FDA: cambios de etiqueta de testosterona por presión arterial (2025)","https://www.fda.gov/drugs/drug-alerts-and-statements/fda-issues-class-wide-labeling-changes-testosterone-products"],
 ["Ficha de Depo-Testosterone","https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/085635s028lbl.pdf"],
 ["Ficha de Crestor (rosuvastatina)","https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/021366s048lbl.pdf"],
 ["Levotiroxina: cómo tomarla (MedlinePlus)","https://medlineplus.gov/druginfo/meds/a682461.html"],
 ["Ficha de Avodart (dutasterida): PSA","https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=960797b3-09b1-4d6a-8ece-8b5d918e93e4"],
 ["Ficha de minoxidil oral","https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=ab30461c-f8c8-409d-9e24-d58ed8a34873"],
 ["Telmisartán (MedlinePlus)","https://medlineplus.gov/druginfo/meds/a601249.html"],
 ["Metformina (MedlinePlus)","https://medlineplus.gov/druginfo/meds/a696005.html"],
 ["Nebivolol (MedlinePlus)","https://medlineplus.gov/druginfo/meds/a608029.html"],
 ["STEP 1: composición corporal con semaglutida (apéndice NEJM)","https://cci-cic.org/wp-content/uploads/2021/04/STEP-Appendix.pdf"],
 ["Dawson-Hughes 2015: la grasa aumenta la absorción de vitamina D3","https://pubmed.ncbi.nlm.nih.gov/25441954/"],
 ["Melatonina: lo que hay que saber (NCCIH)","https://www.nccih.nih.gov/health/melatonin-what-you-need-to-know"]
];

function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function origin(o){var cls=o===T?"t":"s";return '<span class="pill '+cls+'">'+esc(o)+'</span>';}
function table(head,rows,fmt){
 var h='<div class="tbl"><table><thead><tr>'+head.map(function(x){return "<th>"+esc(x)+"</th>";}).join("")+"</tr></thead><tbody>";
 rows.forEach(function(r){h+="<tr>"+r.map(function(c,i){return fmt?fmt(c,i):"<td>"+esc(c)+"</td>";}).join("")+"</tr>";});
 return h+"</tbody></table></div>";
}
function makeTabs(group,items,onSelect){
 var bar=document.querySelector('.tabs[data-group="'+group+'"]');
 items.forEach(function(it,i){
  var b=document.createElement("button");b.type="button";b.setAttribute("role","tab");b.textContent=it.label;
  b.setAttribute("aria-selected",i===0?"true":"false");
  b.addEventListener("click",function(){
   bar.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-selected","false");});
   b.setAttribute("aria-selected","true");onSelect(it.id);
  });
  bar.appendChild(b);
 });
}
function panels(containerId,items,head,fmt){
 var c=document.getElementById(containerId),h="";
 items.forEach(function(it,i){
  h+='<div class="panel" data-id="'+it.id+'"'+(i===0?"":" hidden")+'><h3 class="print-only">'+esc(it.label)+"</h3>"+table(head,it.rows,fmt)+"</div>";
 });
 c.innerHTML=h;
 return function(id){c.querySelectorAll(".panel").forEach(function(p){p.hidden=p.getAttribute("data-id")!==id;});};
}
var showDay=panels("day-tables",DAYS,["Hora","Qué","Cómo","Origen"],function(c,i){
 if(i===0)return '<td class="time">'+esc(c)+"</td>";
 if(i===1)return "<td><b>"+esc(c)+"</b></td>";
 if(i===3)return "<td>"+origin(c)+"</td>";
 return "<td>"+esc(c)+"</td>";});
makeTabs("day",DAYS,showDay);
var showCat=panels("cat-tables",CATS,["Qué","Dosis","Cuándo y con qué","Separar de / ojo con"],function(c,i){return i===0?"<td><b>"+esc(c)+"</b></td>":"<td>"+esc(c)+"</td>";});
makeTabs("cat",CATS,showCat);
var SEVL={alta:"Alta",moderada:"Moderada",baja:"Baja"};
function renderInts(f){
 document.getElementById("int-body").innerHTML=INTS.filter(function(r){return f==="todas"||r[0]===f;}).map(function(r){
  return '<tr><td><span class="pill '+r[0]+'">'+SEVL[r[0]]+"</span></td><td><b>"+esc(r[1])+"</b></td><td>"+esc(r[2])+"</td><td>"+esc(r[3])+"</td></tr>";}).join("");
}
function count(s){return INTS.filter(function(r){return r[0]===s;}).length;}
makeTabs("sev",[{id:"todas",label:"Todas ("+INTS.length+")"},{id:"alta",label:"Alta ("+count("alta")+")"},{id:"moderada",label:"Moderada ("+count("moderada")+")"},{id:"baja",label:"Baja ("+count("baja")+")"}],renderInts);
renderInts("todas");
document.getElementById("lab-body").innerHTML=LABS.map(function(r){return "<tr><td><b>"+esc(r[0])+"</b></td><td>"+esc(r[1])+"</td><td>"+esc(r[2])+"</td></tr>";}).join("");
document.getElementById("src-list").innerHTML=SRC.map(function(s){return '<li><a href="'+esc(s[1])+'" target="_blank" rel="noopener noreferrer">'+esc(s[0])+"</a></li>";}).join("");
// Print: show every tab panel and all interactions
var prevSev="todas";
window.addEventListener("beforeprint",function(){
 document.querySelectorAll(".panel").forEach(function(p){p.dataset.wasHidden=p.hidden?"1":"0";p.hidden=false;});
 var sel=document.querySelector('.tabs[data-group="sev"] button[aria-selected="true"]');
 prevSev=sel?sel.textContent:"";renderInts("todas");
});
window.addEventListener("afterprint",function(){
 document.querySelectorAll(".panel").forEach(function(p){p.hidden=p.dataset.wasHidden==="1";});
 var b=Array.prototype.find.call(document.querySelectorAll('.tabs[data-group="sev"] button'),function(x){return x.getAttribute("aria-selected")==="true";});
 if(b)b.click();
});
})();
