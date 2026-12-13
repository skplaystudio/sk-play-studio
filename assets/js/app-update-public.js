import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg=window.SK_SUPABASE_CONFIG||{},host=document.getElementById("latestAppUpdate"),notes=document.getElementById("appReleaseNotes");
if(host&&/^https:\/\//.test(cfg.url||"")&&cfg.anonKey){
 const client=createClient(cfg.url,cfg.anonKey);
 const {data,error}=await client.from("app_updates").select("version,apk_url,file_size,release_notes,published_at").eq("status","published").order("published_at",{ascending:false}).limit(1);
 if(!error&&data&&data.length){
  const release=data[0];
  // Never let an older Supabase record overwrite the APK version hardcoded in this page.
  const currentLabel=host.querySelector(".download-version span");
  const currentVersion=(currentLabel?.textContent||"").replace(/^VERSION\\s+/i,"").trim();
  const versionParts=v=>String(v||"0").split(".").map(x=>parseInt(x,10)||0);
  const compareVersions=(a,b)=>{
   const aa=versionParts(a),bb=versionParts(b);
   for(let i=0;i<Math.max(aa.length,bb.length);i++){
    const diff=(aa[i]||0)-(bb[i]||0);
    if(diff!==0)return diff;
   }
   return 0;
  };
  if(currentVersion&&compareVersions(release.version,currentVersion)<0){
   console.info("Ignoring older Supabase app update:",release.version,"<",currentVersion);
  }else{
  host.replaceChildren();
  const meta=document.createElement("div");meta.className="download-version";
  [("VERSION "+release.version), "ANDROID APK", release.file_size||"LATEST RELEASE"].forEach((v,i)=>{if(i){const dot=document.createElement("i");meta.append(dot);}const span=document.createElement("span");span.textContent=v;meta.append(span);});
  const link=document.createElement("a");link.className="btn primary download-main-btn";link.href=release.apk_url;link.textContent="⬇  DOWNLOAD LATEST APK";link.rel="noopener";link.target="_blank";
  const safe=document.createElement("p");safe.className="download-safe";safe.textContent="Official release"+(release.published_at?" • "+new Date(release.published_at).toLocaleDateString():"");
  host.append(meta,link,safe);
  if(release.release_notes){notes.style.display="block";const h=document.createElement("h3");h.textContent="WHAT'S NEW IN "+release.version;const p=document.createElement("p");p.textContent=release.release_notes;notes.append(h,p);}
  }
 }
}
