/* <twin-imaging-core> */
const MEDKOS_IMAGING = (() => {
  "use strict";
  const distance = (a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  function nearest(points,target) {
    return points.reduce((p,q)=>distance(q,target)<distance(p,target) ? q : p);
  }
  function loadGeometry(c) {
    const g = c.anatomical_geometry, m = g?.quantitative_metrics;
    if (!["synthetic_educational","public_benchmark"].includes(c.privacy_tier) ||
        !["CT","MRI"].includes(g?.modality) || g.mesh_asset_ref!=="atlas:heart" ||
        !Number.isFinite(m?.lesion_volume_ml) || m.lesion_volume_ml<=0 ||
        (m.scar_burden_pct!=null && !(Number.isFinite(m.scar_burden_pct) && m.scar_burden_pct>=0 && m.scar_burden_pct<=100)) ||
        !Number.isFinite(m.min_margin_mm) || m.min_margin_mm<0 || m.min_margin_mm>20) return null;
    return { ...m, modality:g.modality, radius:Math.cbrt(3*m.lesion_volume_ml*1000/(4*Math.PI)) };
  }

  // Decode only the two public atlas ranges (little-endian, millimetres).
  function reference(data,anchor) {
    if (data?.unit!=="mm" || !anchor || data.id!==anchor.scene) throw RangeError("심장 참조 모형 필요");
    const bytes = Uint8Array.from(atob(data.pos),c=>c.charCodeAt(0));
    const coords = new DataView(bytes.buffer);
    function vertices(key) {
      const [start,count] = data.parts.find(p=>p.id===key).r;
      return Array.from({length:count},(_,i)=>data.scale.map((s,j)=>coords.getInt16(6*(start+i)+2*j,true)*s));
    }
    const wall = vertices(anchor.part), vessel = vertices(anchor.vessel);
    const bounds = [0,1,2].map(i=>{
      const values = wall.map(p=>p[i]);
      return [Math.min(...values),Math.max(...values)];
    });
    const target = bounds.map(([low,high],i)=>low+(high-low)*(anchor.rel[i]+(i===1 ? 0 : .5)));
    const center = nearest(wall,target);
    const artery = nearest(vessel,center);
    // Fictional teaching line in the local frame. The atlas has no conduction mesh.
    const conduction = [center[0]-15,center[1],center[2]-6];
    return {wall,vessel,center,artery,conduction,origin:bounds.map(([a,b])=>(a+b)/2)};
  }

  function clearance(ref,geometry,margin) {
    if (!geometry || !Number.isFinite(margin) || margin<0 || margin>20) throw RangeError("마진 범위 오류");
    return ["artery","conduction"].map(key=>{
      const mean = distance(ref.center,ref[key])-geometry.radius-margin;
      return { sim_id:"clearance-"+key,model_type:"surgical_margin",intervention:"합성 마진 "+margin+" mm",
        predicted_mean:mean, pi_95_low:mean-1.96, pi_95_high:mean+1.96,unit:"mm" };
    });
  }

  function project(p,origin,angle) {
    const [x,y,z] = p.map((v,i)=>v-origin[i]);
    const c = Math.cos(angle), s = Math.sin(angle);
    return [c*x-s*z,-y,s*x+c*z];
  }
  // Reproject only the public mesh. Overlay the synthetic margin in its mm frame.
  function draw(canvas,ref,geometry,margin,degrees) {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(2,window.devicePixelRatio || 1);
    canvas.width = width*dpr; canvas.height = height*dpr;
    const ctx = canvas.getContext("2d"), css = getComputedStyle(canvas);
    const token = k=>css.getPropertyValue("--"+k).trim();
    ctx.scale(dpr,dpr);
    const scale = Math.min(width,height)/146;
    const xy = p=>{
      const [x,y,z] = project(p,ref.origin,degrees*Math.PI/180);
      return [width/2+x*scale,height/2+y*scale,z];
    };
    function dot(p,r,style,alpha) {
      ctx.beginPath(); ctx.arc(p[0],p[1],r,0,2*Math.PI);
      ctx.fillStyle=token(style); ctx.globalAlpha=alpha; ctx.fill(); ctx.globalAlpha=1;
    }
    function line(a,b,style,dash) {
      ctx.strokeStyle=token(style); ctx.lineWidth=2; ctx.setLineDash(dash);
      ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke();
    }
    ctx.fillStyle=token("drape");
    for (const p of ref.wall) {
      const [x,y,z] = xy(p);
      ctx.globalAlpha=Math.max(.04,Math.min(.55,.25+z/220));
      ctx.fillRect(x,y,scale,scale);
    }
    ctx.globalAlpha=1;
    ctx.fillStyle=token("ink");
    for (const p of ref.vessel) {
      const [x,y] = xy(p);
      ctx.fillRect(x,y,scale,scale);
    }
    const a = xy(ref.center), b = xy(ref.artery), c = xy(ref.conduction);
    const color = clearance(ref,geometry,margin).some(r=>r.pi_95_low<=0) ? "bad" : "tag";
    line([c[0],c[1]-scale*20],[c[0],c[1]+scale*20],"tag",[4,3]);
    line(a,b,"ink",[]); line(a,c,"tag",[]);
    dot(a,(geometry.radius+margin)*scale,color,.23);
    ctx.setLineDash([4,2]); ctx.strokeStyle=token(color); ctx.stroke();
    dot(a,geometry.radius*scale,"bad",.82); dot(b,4,"ink",1); dot(c,4,"tag",1);
    ctx.fillStyle=token("ink"); ctx.font="12px sans-serif";
    ctx.fillText("실선  관상동맥     점선  가상 전도로",10,19);
    ctx.fillText("안쪽  합성 병변     바깥쪽  마진",10,height-10);
  }

  function mount(panel,anchor,cases,loadHeart,focus,describe) {
    if (!anchor || !panel) return;
    const items = cases.filter(c=>loadGeometry(c));
    if (!items.length) return;
    const get = key=>panel.querySelector("#imaging"+key);
    const picker=get("Case"), margin=get("Margin"), output=get("Distance"), angle=get("Angle");
    let ref, geometry;
    panel.hidden=false;
    items.forEach(c=>picker.add(new Option(c.title || c.case_id,c.case_id)));
    function paint() {
      get("Mm").textContent=margin.value+" mm";
      if (!ref || !geometry || !panel.open) return;
      output.replaceChildren();
      clearance(ref,geometry,+margin.value).forEach((r,i)=>{
        const p = document.createElement("p");
        const state = r.predicted_mean<=0 ? "겹침" : r.pi_95_low<=0 ? "겹칠 가능성" : "분리";
        p.textContent = (i ? "가상 전도로" : "관상동맥")+" · "+state+" · "+r.predicted_mean.toFixed(1)+
          " mm (95% PI "+r.pi_95_low.toFixed(1)+"–"+r.pi_95_high.toFixed(1)+")";
        p.classList.toggle("it-risk",r.pi_95_low<=0);
        output.appendChild(p);
      });
      draw(get("Canvas"),ref,geometry,+margin.value,+angle.value);
    }
    function selectCase() {
      const c=items.find(item=>item.case_id===picker.value);
      geometry=loadGeometry(c);
      margin.value=geometry.min_margin_mm;
      const m=geometry;
      get("Metrics").textContent=[m.modality+" · 합성 참조 모형", "병변 "+m.lesion_volume_ml+" mL",
        "흉터 비율 "+(m.scar_burden_pct==null ? "미기록" : m.scar_burden_pct+"%"),
        "기준 마진 "+m.min_margin_mm+" mm", m.vessel_variant_notes].filter(Boolean).join(" · ");
      if (describe) describe(c,get("CaseInfo"));
      paint();
    }
    panel.ontoggle=async()=>{
      if (!panel.open) { focus(null); return; }
      if (!ref) {
        output.textContent="심장 참조 모형을 여는 중…";
        try {
          const data=await loadHeart();
          ref=reference(data,anchor);
          get("Credit").textContent=data.attr;
        } catch (_) {
          output.textContent="거리 계산 대기 · 연결 후 다시 열어 심장 모형을 저장하세요.";
          return;
        }
      }
      paint();
    };
    picker.onchange=selectCase;
    margin.oninput=angle.oninput=paint;
    get("Focus").onclick=()=>focus(anchor);
    new ResizeObserver(paint).observe(get("Canvas"));
    new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    const id=new URLSearchParams(location.search).get("twin");
    if (items.some(c=>c.case_id===id)) { picker.value=id; panel.open=true; }
    selectCase();
  }

  return Object.freeze({loadGeometry,reference,clearance,project,mount});
})();
/* </twin-imaging-core> */
if (typeof module !== "undefined") module.exports = MEDKOS_IMAGING;
if (typeof window !== "undefined") window.MEDKOS_IMAGING = MEDKOS_IMAGING;
