const V=document.getElementById("vista"),Q=document.getElementById("q");let D,C,ET;
const esc=s=>String(s??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const norm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const base=n=>norm(n.split(" - ")[0].replace(/\(.*?\)/g,""));
const pesos=n=>"$"+n.toLocaleString("es-CL"),pc=n=>String(n).replace(".",",")+"%";
const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"],fe=f=>+f.slice(8)+" "+MES[+f.slice(5,7)-1];
const img=(s,n)=>`https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/tpci/${s}/${s}_${String(n).padStart(3,"0")}_R_EN_SM.png`;
// deck del ranking -> publicación de la tienda; solo aparece si sigue con stock
const VENTA={"Lucario Hariyama":"6b1e1b9346aefaaeaf28a201","Alakazam Dudunsparce":"6b066379cdba02d80c918b30"};
const venta=d=>C.accesorios.find(a=>a.id===VENTA[d.nombre]&&a.stock>0);
const url=d=>"#deck/"+encodeURIComponent(d.nombre);
// cartas de la mejor lista que salen con la marca H (dato c[5]===false de armar.py): se recalcula solo al actualizar datos_decks.json
const rotan=d=>d.mejor.cartas.reduce((s,c)=>s+(c[5]===false?c[0]:0),0);
const cuantas=d=>{const p={};let t=0;d.mejor.cartas.forEach(c=>p[c[1]]=(p[c[1]]||0)+c[0]);for(const n in p)t+=Math.min(p[n],C.cartas.reduce((s,c)=>s+(c.stock>0&&base(c.nombre)===norm(n)?c.stock:0),0));return t};
function fila(d,extra){const [s,n]=(d.carta||d.mejor.cartas[0][2]+"/"+d.mejor.cartas[0][3]).split("/"),r=d.rivales,bi=r[0]&&r[0][1]>50?r[0]:0,ma=r.length&&r[r.length-1][1]<50?r[r.length-1]:0,st=cuantas(d);
 return `<a class="d-ficha" href="${url(d)}"><span class="d-img"><img loading="lazy" src="${img(s,n)}" alt=""><b>${d.puesto}</b></span><span class="d-info"><b class="d-nom">${esc(d.nombre)}</b>${extra?`<span class="d-ext">${extra}</span>`:d.explica?`<span class="d-res">${esc(d.explica.resumen)}</span>`:""}
 <span class="d-nums"><span><strong>${pc(d.uso)}</strong> de las listas</span><span><strong>${pc(d.gana)}</strong> gana</span><span>Top 8: <strong>${d.top8}</strong> ${d.top8===1?"vez":"veces"}</span></span>
 ${bi||ma?`<span class="d-riv">${bi?`<span>Le va bien contra <b>${esc(bi[0])}</b> (${bi[1]}%)</span>`:""}${ma?`<span>Le cuesta <b>${esc(ma[0])}</b> (${ma[1]}%)</span>`:""}</span>`:""}
 <span class="d-tags"><em class="d-tag h">Rotan ${rotan(d)} de 60</em>${venta(d)?'<em class="d-tag">Deck a la venta</em>':""}${st?`<em class="d-tag suave">${st} ${st===1?"carta":"cartas"} en stock</em>`:""}</span></span></a>`}
function inicio(){const q=norm(Q.value);
 if(!q){V.innerHTML=`<h2>Los más jugados</h2>`+D.decks.map(d=>fila(d)).join("");return}
 const ds=D.decks.filter(d=>norm(d.nombre).includes(q)),cs={};
 D.decks.forEach(d=>d.cartas.forEach(c=>{if(norm(c[0]).includes(q))(cs[c[0]]??=[]).push([d,c])}));
 const st=C.cartas.filter(c=>c.stock>0&&base(c.nombre).includes(q)).sort((a,b)=>a.precio-b.precio);
 let h=ds.length?`<h2>Decks</h2>`+ds.map(d=>fila(d)).join(""):"";
 h+=Object.entries(cs).sort((a,b)=>b[1].length-a[1].length).slice(0,4).map(([n,l])=>`<h2>${esc(n)}: ${l.length===1?"un deck la usa":l.length+" decks la usan"}</h2>`+l.sort((a,b)=>b[1][2]-a[1][2]).slice(0,8).map(([d,c])=>fila(d,`La llevan ${c[2]}% de las listas, casi siempre ${c[3]}`)).join("")).join("");
 h+=st.length?`<div class="d-caja"><h2>En la tienda</h2>${st.slice(0,8).map(c=>`<p><b>${esc(c.nombre)}</b> · ${esc(c.set)} · ${esc(c.idioma)} · ${pesos(c.precio)} <a class="enlace" target="_blank" rel="noopener" href="https://tcgmatch.cl/producto/${esc(c.id)}">Ver en TCGMatch</a></p>`).join("")}</div>`:`<div class="d-caja"><p>No tenemos esa carta en stock por ahora.</p></div>`;
 V.innerHTML=(ds.length||Object.keys(cs).length)?h:`<div class="d-caja"><p>Ningún deck del ranking coincide con «${esc(Q.value)}».</p></div>`+(st.length?h:"")}
function enTienda(d){let ten=0,plata=0;const si=[],pide={},v=venta(d);d.mejor.cartas.forEach(c=>pide[c[1]]=(pide[c[1]]||0)+c[0]);
 Object.entries(pide).forEach(([nom,n])=>{const k=C.cartas.filter(c=>c.stock>0&&base(c.nombre)===norm(nom)).sort((a,b)=>a.precio-b.precio);
  for(const c of k){if(!n)break;const t=Math.min(n,c.stock);n-=t;ten+=t;plata+=t*c.precio;si.push([t,c])}});
 const lk=c=>`https://tcgmatch.cl/producto/${esc(c.id)}`;
 return `<h2>${esc(d.nombre)} en la tienda</h2>${v?`<div class="d-venta"><img src="${esc(v.fotos[0])}" alt=""><div><h3>Deck armado</h3><p><b>${esc(v.nombre)}</b> · ${pesos(v.precio)}</p><p class="d-mini">Su lista puede variar de la que se muestra en esta página.</p><a class="btn btn--principal" target="_blank" rel="noopener" href="${lk(v)}">Ver deck a la venta</a></div></div>`:`<p>Hoy no tenemos este deck armado.</p>`}
 ${si.length?`<h3>Cartas sueltas en stock: ${ten} · ${pesos(plata)}</h3>${si.map(([t,c])=>`<a class="lista-fila ok" target="_blank" rel="noopener" href="${lk(c)}"><span class="icono">✓</span><div><div class="pedida">${t}× ${esc(c.nombre)}</div><div class="detalle">${esc([c.set,c.idioma,c.version].filter(Boolean).join(" · "))}</div></div><span class="subtotal">${pesos(t*c.precio)}</span></a>`).join("")}<p class="d-mini">Se buscan por nombre: revisa set y número antes de comprar.</p>`:`<p>Hoy no tenemos cartas sueltas de esta lista.</p>`}`}
// probabilidad de ver al menos 1 de k copias al sacar n cartas de un mazo de 60
const prob=(k,n)=>{let q=1;for(let i=0;i<n;i++)q*=Math.max(0,60-k-i)/(60-i);return Math.round(100*(1-q))};
function mano(d){const cop={},tipo={};let bas=0,ok=true;d.mejor.cartas.forEach(c=>{cop[c[1]]=(cop[c[1]]||0)+c[0];tipo[c[1]]=c[4];if(c[4]==="pokemon"){const e=ET[c[2]+"/"+c[3]];if(!e)ok=false;if(e==="Basic")bas+=c[0]}});
 const orden={pokemon:0,trainer:1,energy:2},l=Object.entries(cop).sort((a,b)=>b[1]-a[1]||orden[tipo[a[0]]]-orden[tipo[b[0]]]);
 const f=([n,k])=>`<tr><td>${esc(n)}</td><td>${k}</td><td>${prob(k,7)}%</td><td>${prob(k,9)}%</td></tr>`,cab=`<tr><th>Carta</th><th>Copias</th><th>Mano inicial</th><th>Turno 2</th></tr>`;
 return `<div class="d-caja"><h2>Qué tan seguido te salen las cartas</h2>${ok?`<p>Partes con al menos un Pokémon básico en <b>${prob(bas,7)}%</b> de las manos (${bas} básicos).</p>`:""}<table class="d-tabla">${cab}${l.slice(0,8).map(f).join("")}</table>${l.length>8?`<details><summary>Ver todas las cartas</summary><table class="d-tabla">${cab}${l.slice(8).map(f).join("")}</table></details>`:""}<p class="d-mini" style="margin-top:10px">Probabilidad de tener al menos una copia. Mano inicial: 7 cartas. Turno 2: 9 cartas, solo con el robo de cada turno. No cuenta cartas que buscan o roban, ni volver a repartir la mano.</p></div>`}
// la mejor lista completa, con lo que hay en stock marcado (mismo criterio que enTienda: por nombre, la más barata)
function listaStock(d){const m=d.mejor,q={};let ten=0;const f=m.cartas.map(c=>{const k=C.cartas.filter(x=>x.stock>0&&base(x.nombre)===norm(c[1])).sort((a,b)=>a.precio-b.precio);
  let libre=(q[c[1]]??=k.reduce((s,x)=>s+x.stock,0)),t=Math.min(libre,c[0]);q[c[1]]-=t;ten+=t;
  return `<figure class="${t?"hay":""}"><img src="${img(c[2],c[3])}" alt=""><span class="cant">${c[0]}</span>${esc(c[1])}<small>${c[2]} ${c[3]}</small>${t?`<a class="d-stock" target="_blank" rel="noopener" href="https://tcgmatch.cl/producto/${esc(k[0].id)}">${t} en stock · ${k.length>1?"desde ":""}${pesos(k[0].precio)}</a>`:""}${c[5]===false?'<small class="rota">Rotaría en abril</small>':""}</figure>`}).join("");
 return `<h2>La lista con mejor resultado</h2><p>${m.lugar}.º de ${m.de} · ${esc(m.torneo)} · ${fe(m.fecha)}</p>${ten?`<p><b>${ten} cartas en stock</b>, marcadas en verde.</p>`:""}<div class="d-cartas">${f}</div><p class="d-mini" style="margin-top:12px">El stock se busca por nombre: revisa set y número antes de comprar.</p>`}
// la misma lista, con las que rotan primero y marcadas
function listaRota(d){const f=(l,r)=>`<div class="d-cartas">${l.map(c=>`<figure><img src="${img(c[2],c[3])}" alt=""><span class="cant">${c[0]}</span>${esc(c[1])}<small>${c[2]} ${c[3]}</small>${r?'<span class="d-sello">Rota</span>':""}</figure>`).join("")}</div>`;
 const si=d.mejor.cartas.filter(c=>c[5]===false),no=d.mejor.cartas.filter(c=>c[5]!==false),n=rotan(d);
 return `<h2>Rotan ${n} de 60</h2><p>Se espera que la marca H salga en abril. Todavía no es oficial.</p>${f(si,1)}<h3>Se quedan ${60-n}</h3>${f(no,0)}<p class="d-mini" style="margin-top:12px">Si una carta tiene reimpresión más nueva, se queda.</p>`}
function deck(d){const v=venta(d),e=d.explica,m=d.mejor,rota=m.cartas.filter(c=>c[5]===false),sin=m.cartas.filter(c=>c[5]===null).length,nr=rota.reduce((s,c)=>s+c[0],0);
 const li=a=>`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`,bien=d.rivales.filter(r=>r[1]>50).slice(0,5),mal=d.rivales.filter(r=>r[1]<50).slice(-5).reverse();
 const bar=(r,c)=>`<div class="d-barra ${c}"><span>${esc(r[0])}<small class="d-mini">${r[2]} partidas</small></span><i><span style="width:${r[1]}%"></span></i><em>${r[1]}%</em></div>`;
 const fijas=d.cartas.filter(c=>c[2]>=85),var_=d.cartas.filter(c=>c[2]<85&&c[2]>=20);
 const dif=Math.round((d.ahora-d.antes)*10)/10;
 V.innerHTML=`<p><a class="enlace" href="#">← Todos los decks</a></p><h1 style="margin:.2em 0;font:800 clamp(1.8rem,5vw,2.7rem)/1.1 var(--display)">${esc(d.nombre)}</h1>${e?`<p style="font-size:1.1rem">${esc(e.resumen)}</p>`:""}
 <div class="d-cifras"><div><strong>${d.puesto}.º</strong><span class="d-mini">más jugado (${pc(d.uso)} de las listas)</span></div><div><strong>${pc(d.gana)}</strong><span class="d-mini">partidas ganadas, de ${d.partidas.toLocaleString("es-CL")}</span></div><div><strong>${d.top8}</strong><span class="d-mini">veces en el top 8</span></div><div><strong>${dif>0?"Sube":dif<0?"Baja":"Igual"}</strong><span class="d-mini">${pc(d.antes)} → ${pc(d.ahora)} en la última semana</span></div></div>
 ${nr?`<div class="d-rota"><div><strong>Rotan ${nr} de 60 cartas</strong><span class="d-mini">Al salir la marca H, esperada para abril. Todavía no es oficial.</span></div><button class="btn btn--suave" id="verrota" type="button">Ver cuáles</button></div>`:""}
 ${d.rivales.length?`<div class="d-caja"><h2>Contra otros decks</h2><div class="d-dos"><div><h3>Le va bien</h3>${bien.map(r=>bar(r,"")).join("")||"<p>Sin datos suficientes.</p>"}</div><div><h3>Le cuesta</h3>${mal.map(r=>bar(r,"mal")).join("")||"<p>Sin datos suficientes.</p>"}</div></div><p class="d-mini" style="margin-top:12px">Partidas ganadas contra cada rival, con 30 o más partidas. Con pocas partidas el número puede cambiar bastante.</p></div>`:""}
 ${e?`<div class="d-caja d-dos"><div><h2>A favor</h2>${li(e.fuerte)}</div><div><h2>En contra</h2>${li(e.debil)}</div></div>`:""}
 ${mano(d)}
 ${e?`<div class="d-caja"><h2>Cómo funciona</h2>${li(e.como)}<h3>Turno a turno</h3>${li(e.turnos)}</div>`:""}
 <div class="d-caja"><h2>La lista con mejor resultado</h2><p>${m.lugar}.º de ${m.de} · ${esc(m.torneo)} · ${fe(m.fecha)}</p><button class="btn btn--suave" id="verlista" type="button">Ver la lista y qué hay en stock</button></div>
 <div class="d-caja d-dos"><div><h2>Casi siempre lleva</h2><ul>${fijas.map(c=>`<li>${c[3]} ${esc(c[0])}</li>`).join("")}</ul></div><div><h2>Lo que cambia</h2><ul>${var_.map(c=>`<li>${c[3]} ${esc(c[0])} <span class="d-mini" style="display:inline">en ${c[2]}% de las listas</span></li>`).join("")}</ul></div></div>
 <div class="d-caja"><h2>Rotación de abril</h2><p>Si sale la marca H, como se espera, esta lista perdería <b>${nr} de 60 cartas</b>${rota.length?": "+rota.map(c=>c[0]+" "+esc(c[1])).join(", "):""}.</p><p class="d-mini">La rotación de 2027 todavía no es oficial.${sin?` Faltan datos de ${sin} carta${sin>1?"s":""}.`:""}</p></div>
 ${d.ultimos.length?`<div class="d-caja"><h2>Últimos top 8</h2><ul>${d.ultimos.map(u=>`<li>${u[1]}.º de ${u[2]} · ${esc(u[3])} · ${fe(u[0])}</li>`).join("")}</ul></div>`:""}`;
 V.insertAdjacentHTML("beforeend",`<div class="d-fijo"><button class="btn btn--principal" id="ver" type="button">${v?"Ver deck y cartas en stock":"Ver cartas en stock"}</button></div><dialog id="hoja" class="d-hoja"><button class="d-cerrar" type="button" aria-label="Cerrar">✕</button><div></div></dialog>`);
 const hj=document.getElementById("hoja");const abrir=h=>{hj.lastElementChild.innerHTML=h;hj.showModal();hj.scrollTop=0};
 document.getElementById("ver").onclick=()=>abrir(enTienda(d));document.getElementById("verlista").onclick=()=>abrir(listaStock(d));const br=document.getElementById("verrota");if(br)br.onclick=()=>abrir(listaRota(d));
 hj.onclick=x=>{if(x.target===hj||x.target.closest(".d-cerrar"))hj.close()}}
function ruta(){const h=decodeURIComponent(location.hash.slice(1));const d=h.startsWith("deck/")&&D.decks.find(x=>x.nombre===h.slice(5));if(d){deck(d);scrollTo(0,0)}else inicio()}
Q.oninput=()=>{if(location.hash.length>1)history.replaceState(null,"",location.pathname);inicio()};addEventListener("hashchange",ruta);
Promise.all(["datos_decks.json","../data/catalogo.json","etapas.json"].map(u=>fetch(u,{cache:"no-cache"}).then(r=>r.json()))).then(([a,b,c])=>{D=a;C=b;ET=c;document.getElementById("bajada").textContent=`Resultados de ${D.torneos} torneos online de 50 o más jugadores, del ${fe(D.desde)} al ${fe(D.hasta)}. Datos: Limitless.`;ruta()});
