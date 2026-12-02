/* Videos de TikTok por ejercicio (comunidad science based lifting).
   Solo se guarda el enlace: el video se reproduce desde TikTok con su reproductor oficial (tiktok.com/player/v1) y el crédito del creador.
   No carga nada de TikTok hasta que tocas «Ver video», así la app sigue rápida, privada y funciona sin internet
   (sin conexión se queda la foto o la figura de respaldo).
   Formato: "Nombre del ejercicio en la biblioteca": ["usuario", "id del video", "qué muestra"]. */
(function(root){ 'use strict';
const MAP = {
"Press de banca": ["jeffnippardfitness","7333982188389682438","checklist de 5 puntos"],
"Press en máquina (pecho)": ["yo_talks","7621768233275739405",""],
"Press inclinado con mancuernas": ["yo_talks","7569052910865157431",""],
"Aperturas en máquina (pec deck)": ["gavmobrien","7604572058915212562","el error más común"],
"Aperturas con cable bajas a altas": ["malikjuro_","7712129198307118375",""],
"Aperturas con mancuernas": ["keenanrmalloy","7493329761435913477",""],
"Fondos en paralelas": ["keenanrmalloy","7493253904965111046",""],
"Lagartijas con déficit": ["orange.dude61","7675773495749430535","cómo hacerlas bien"],
"Jalón al pecho": ["yo_talks","7618115127337831693","cuánto bajar"],
"Dominadas": ["yo_talks","7624054805979319565",""],
"Jalón a una mano arrodillado": ["tylerpath","7650884259774844174",""],
"Pullover en polea": ["manila.mass","7506624408081943830","pullover en polea / lat prayer"],
"Keenan flap (cuff, a un brazo)": ["yo_talks","7522677470890413325","rotación externa en el flap"],
"Pullover con mancuerna": ["keenanrmalloy","7474004817686433029",""],
"Remo con pecho apoyado": ["malikjuro_","7696900705050807585",""],
"Remo con mancuerna a una mano": ["tylerpath","7570439665015098679",""],
"Remo en máquina codos abiertos": ["tylerpath","7522163601990241549",""],
"Kelso shrug": ["gridley.ul","7691603908208200978","el error: redondear la espalda alta"],
"Encogimientos con mancuerna": ["tylerpath","7355503186204986654",""],
"Elevación lateral con cable": ["yo_talks","7679729060695592205",""],
"Elevación lateral con mancuerna": ["yo_talks","7597294605461179703",""],
"Elevación lateral en máquina": ["keenanrmalloy","7571671062971288853",""],
"Press militar en máquina": ["malikjuro_","7664251817781447968",""],
"Press militar con barra": ["t_nutrition_fitness","7216428428684299563",""],
"Pájaros con mancuerna": ["bergenlifts","7663558463867456788",""],
"Curl inclinado con mancuernas": ["yo_talks","7667426960443739406",""],
"Bayesian curl (polea detrás)": ["yo_talks","7699255079567625485",""],
"Curl predicador": ["bigprotalks","7661074644568395038",""],
"Curl martillo": ["bigprotalks","7651867459212905759",""],
"Extensión de tríceps sobre la cabeza (cable)": ["malikjuro_","7711389251086208289",""],
"Extensión sobre la cabeza con mancuerna": ["yo_talks","7606973045097516302",""],
"Katana extension": ["malikjuro_","7691338651782892833",""],
"JM press": ["yo_talks","7582497593008180494","cómo se hace bien"],
"Pushdown con cuerda": ["hazzytrainer","7342928504360652037",""],
"Curl de muñeca": ["bigprotalks","7698180223526915359",""],
"Curl invertido": ["t_nutrition_fitness","7657900846218349838",""],
"Sentadilla con barra": ["ryanpricelifts","7589715901163801878",""],
"Prensa de pierna": ["bigprotalks","7699697668938927391",""],
"Extensión de rodilla reclinado": ["keenanrmalloy","7467610694695783685",""],
"Sentadilla búlgara": ["bigprotalks","7658166823426264351",""],
"Sentadilla goblet profunda": ["quanbfit","7493680612423847210",""],
"Sissy squat": ["bykeatonn","7606444156759608606",""],
"Curl femoral sentado": ["keenanrmalloy","7470030559993924869",""],
"Peso muerto rumano": ["malikjuro_","7656086763026353440",""],
"Curl femoral acostado": ["yo_talks","7584712350356245773",""],
"Peso muerto convencional": ["jeffnippardfitness","7351423642946850053",""],
"Hip thrust": ["keenanrmalloy","7584984194946764052","empujar con los pies"],
"Abducción de cadera en máquina": ["yo_talks","7518609664032984375",""],
"Hiperextensión 45° (glúteo)": ["snookstrength","7699995900231339277",""],
"Aducción en máquina": ["keenanrmalloy","7454365334569487621","aductores"],
"Copenhagen plank": ["devhiroshi","7708998014802693407",""],
"Elevación de talones de pie": ["bigprotalks","7711576870046731550","de pie vs sentado"],
"Elevación de talones sentado": ["yo_talks","7569443887098498359",""],
"Crunch en polea": ["keenanrmalloy","7495208372313034039",""],
"Rotación con cable": ["theiconicjoyce__","7697667908863872277",""],
"Press inclinado en máquina": ["quanbfit","7507049272634805546","técnica en máquina"],
"Jalón agarre cerrado": ["coachcolebalazsi","7683246283670195476",""],
"Pullover sagital en máquina": ["bigprotalks","7704883074873429278","¿vale la pena el pullover?"],
"Remo T con pecho apoyado (agarre abierto)": ["physiquelab.co","7667893593436081440",""],
"JM press en máquina": ["yo_talks","7582497593008180494",""],
"Curl predicador en máquina": ["physiquelab.co","7673082867034967329",""],
"Curl reclinado con mancuerna": ["nidivi","7651001302553496846","estiramiento máximo"],
"Extensión de tríceps cruzada en polea": ["malikjuro_","7701368875782327584",""],
"Elevación lateral tumbado de lado": ["keenanrmalloy","7466301043710758150",""],
"Sentadilla péndulo": ["bigprotalks","7697453514246671646",""],
"Hip thrust en máquina": ["keenanrmalloy","7584984194946764052",""],
"Remo sentado en polea": ["tylerpath","7505457548389141806",""],
"Press Larsen / banca con pausa": ["watchdogstrength","7277678403103378731",""],
"Face pull": ["tylerpath","7590934687497882893",""],
"Elevación de tibial": ["toosa_got_it","7609497880742726925",""],
"Keenan flap frontal (cuff)": ["yo_talks","7522677470890413325","rotación externa en el flap"],
"Keenan flap sagital (cuff)": ["yo_talks","7522677470890413325","rotación externa en el flap"],
"Lat prayer (pullover de rodillas en polea)": ["willbickleyfitness","7485670980635987222","cable bajo y cuerpo inclinado"],
"Jalón unilateral con cuff": ["t_nutrition_fitness","7460259676135951659",""],
"Remo unilateral en polea (codo a la cadera)": ["leobiernath","7685058899572968736",""],
"Remo Meadows": ["jeff_nippard_clips","7481789437014183190",""],
"Remo Kroc": ["coachricardobarreto","7563186608527248658",""],
"Remo Helms (pecho apoyado con mancuernas)": ["charles_moresi","7022715293185117445",""],
"Remo Pendlay": ["bullishmentality","7421532071451053342",""],
"Y-raise boca abajo (trapecio inferior)": ["t_nutrition_fitness","7710309530470599950",""],
"Aperturas con cable en banco inclinado": ["keenanrmalloy","7439113026369785143",""],
"Cruce de cable a una mano": ["d0nfit","7363057458669047082",""],
"Pec deck a una mano": ["tma.fit","7503140252949794066",""],
"Elevación lateral con cuff (polea detrás)": ["yo_talks","7637104039997492494",""],
"Elevación lateral egipcia": ["sharpsteticz","7690601093297999126",""],
"Lu raise": ["keenanrmalloy","7494842592719359287",""],
"Pájaros en polea cruzados": ["malikjuro_","7697632666149080352",""],
"Press Z": ["martinsilvafitness","7197301837630934274",""],
"Powell raise": ["harry.harris_","7651724389741808918",""],
"Curl araña (spider curl)": ["yo_talks","7621795659468852493",""],
"Curl waiter": ["junkiesfit","7358266217389477125","en español"],
"Curl de arrastre (drag curl)": ["bergenlifts","7701788296631880980",""],
"Curl predicador en polea a una mano": ["malikjuro_","7679467502732201248",""],
"Curl Zottman": ["yo_talks","7480763957960084779",""],
"Curl inclinado en polea": ["yo_talks","7647609086581738766",""],
"Rompecráneos inclinado con barra Z": ["orionperformancecoaching","7632974409447247122",""],
"Press Tate": ["ryanturner_ifbbpro","7073145511255018758",""],
"Kickback en polea": ["t_nutrition_fitness","7591576755832376631",""],
"Reverse nordic": ["striqfit","7304004258381303086",""],
"Sentadilla sissy en máquina": ["the.dutchoak","7680636454808161568",""],
"Sentadilla con talones elevados (ciclista)": ["p_pierreph","7585262181193698591",""],
"Belt squat": ["coachandrepelser","7355479641043291393",""],
"Prensa unilateral": ["scientificallyjacked","7575346830003703070",""],
"Spanish squat": ["ashthecanman","7582334264373464342",""],
"Extensión de rodilla a una pierna": ["yo_talks","7579883842215988510",""],
"Zancada inversa en déficit": ["leanspampatty","7645922020672277774",""],
"Peso muerto rumano a una pierna": ["tylerpath","7235317837378637098",""],
"Peso muerto piernas rígidas": ["vishstud","7624336581343726878",""],
"Buenos días con barra": ["yo_talks","7697457402517458189",""],
"Curl femoral sentado a una pierna": ["rawbertello","7594505224329415958",""],
"Curl femoral con deslizadores": ["bigprotalks","7647368078833061151",""],
"Pull-through en polea": ["tweilerfitness","7523008049745874181",""],
"Patada de glúteo en polea": ["yo_talks","7467781252922412334",""],
"Abducción en polea de pie": ["fityes_fitness","7470270107999030571",""],
"Step-up alto": ["leanspampatty","7645108797874179358",""],
"Aducción en polea de pie": ["keenanrmalloy","7482638263543418118",""],
"Sentadilla cosaca": ["squatuniversity","7232495008769690922",""],
"Elevación de talones a una pierna con mancuerna": ["elastaboy","7558605179038354704",""],
"Elevación de talones en Smith": ["kevthetrainer","7516730331840384287",""],
"Crunch con estiramiento en balón": ["falkefit","7379384643138669866",""],
"Crunch inverso en banco inclinado": ["theiconicjoyce__","7676166097141288212",""],
"Pallof press": ["stevepxt","7468376951376416031",""],
"Dragon flag": ["amine.deenn","7467643531130047766",""],
"Curl de muñeca detrás de la espalda": ["garylaucks","7557380269607619895",""],
"Farmer walk": ["leehaywardfitness","7491004600179264823",""],
"Pronación y supinación con martillo": ["axial_loading_aficionado","7612881220396993806",""],
"Press sagital en máquina (pecho alto)": ["yo_talks","7695939156844842253",""],
"Pullover con mancuerna para pecho (esternal)": ["keenanrmalloy","7474004817686433029",""],
"Rotación interna con el brazo abducido (pecho)": ["yo_talks","7709794426289245453","rotación interna para pecho"],
"Cruce de cable de alto a bajo (aducción de hombro)": ["yo_talks","7698654871368502541","pecho bajo"],
"Elevación frontal en banco predicador": ["t_nutrition_fitness","7672852829446458638","variante de elevación frontal"],
"Scaption (elevación en plano escapular)": ["keenanrmalloy","7505619011577695493",""],
"Rotación externa en polea (brazo pegado)": ["tylerpath","7581286083489549623",""],
"Rotación externa con el brazo abducido": ["tylerpath","7581286083489549623",""],
"Rotación interna en polea (brazo pegado)": ["bigprotalks","7684859567364246815","manguito rotador"],
"Serratus punch en polea": ["codeatine","7694096344641703220",""],
"Lagartija plus": ["yo_talks","7553395108222078221",""],
"Deslizamiento en pared protraído": ["precision.performance.pt","7128411677141470510",""],
"Extensión de tríceps en polea con cuff": ["bigprotalks","7698965504530140447","dónde poner el cuff"],
"Curl predicador agarre neutro (braquial)": ["bigprotalks","7706388851144625439","entrenar el braquial"],
"Supinación en polea": ["yo_talks","7653253571265285390",""],
"Curl de dedos en polea": ["morasaquin","7586339403040099596",""],
"Extensión de dedos con banda": ["chadg_ortho_ot","7623510826074361101",""],
"Desviación cubital": ["crawford.lifts","7663619411961466143",""],
"Desviación radial": ["oliver.fht","7518050804700548357",""],
"Pronación con mancuerna": ["keenanrmalloy","7508596859666107654",""],
"Crunch inverso con inclinación pélvica": ["theiconicjoyce__","7640210220068637972",""],
"Crunch en máquina": ["theiconicjoyce__","7619025518599441684",""],
"Flexión lateral con mancuerna": ["theiconicjoyce__","7706647801085594900",""],
"Encogimiento con barra": ["yo_talks","7602166015627250999",""],
"Fondos escapulares sentado (rotación descendente)": ["keenanrmalloy","7513280845013077253",""],
"Flexión de cuello con disco": ["braden_whitworth","7662474293569146143",""],
"Extensión de cuello con arnés": ["domsanderson","7476441938481188118",""],
"Flexión lateral de cuello": ["intisaar.lifts","7597990350203997448",""]
};
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const IDX = {}; for(const k in MAP) IDX[norm(k)] = MAP[k];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
function videoOf(name){ const v = IDX[norm(name)]; return v ? {user: v[0], id: v[1], note: v[2] || '', url: `https://www.tiktok.com/@${v[0]}/video/${v[1]}`} : null; }
function videoHTML(name, cls){
  const v = videoOf(name); if(!v) return '';
  return `<div class="ttk ${cls || ''}" data-ttk="${esc(v.id)}"><button type="button" class="ttk-play" data-ttk-play="${esc(v.id)}" aria-label="Ver video de ${esc(name)} en TikTok"><span class="ttk-ico" aria-hidden="true">▶</span><span><b>Ver video</b><small>@${esc(v.user)}${v.note ? ' · ' + esc(v.note) : ''}</small></span></button><a class="ttk-link" href="${v.url}" target="_blank" rel="noopener">Abrir en TikTok</a></div>`;
}
function play(btn){
  const box = btn.closest('.ttk'); if(!box) return;
  if(!navigator.onLine){ btn.querySelector('small').textContent = 'Sin conexión: usa la foto o la figura'; return; }
  const id = btn.dataset.ttkPlay;
  box.classList.add('on');
  btn.outerHTML = `<iframe class="ttk-frame" src="https://www.tiktok.com/player/v1/${encodeURIComponent(id)}?description=1&music_info=1&rel=0" title="Video de TikTok" allow="fullscreen; encrypted-media" allowfullscreen loading="lazy"></iframe>`;
}
if(typeof document !== 'undefined'){
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ttk-play]'); if(b){ e.preventDefault(); e.stopPropagation(); play(b); } }, true);
  const css = `.ttk{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;max-width:420px;margin:0 auto}
.ttk-play{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border:1px solid var(--line,#8884);border-radius:12px;background:var(--card,transparent);color:inherit;font:inherit;text-align:left;cursor:pointer}
.ttk-play:hover{border-color:var(--accent,#f60)}
.ttk-play b{display:block;font-size:14px}.ttk-play small{display:block;opacity:.7;font-size:12px;overflow:hidden;text-overflow:ellipsis}
.ttk-ico{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--accent,#f60);color:#fff;font-size:13px}
.ttk-frame{width:100%;max-width:325px;aspect-ratio:9/16;border:0;border-radius:12px;background:#000}
.ttk-link{font-size:12px;opacity:.75}
@media print{.ttk{display:none}}`;
  const st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
}
root.SBLTikTok = {videoOf, videoHTML, count: Object.keys(MAP).length, credit: 'Videos: creadores de TikTok (se reproducen desde TikTok)'};
})(typeof window !== 'undefined' ? window : globalThis);
