#!/usr/bin/env node
import{spawn as Wi}from"node:child_process";import Re from"node:fs";import rr from"node:os";import Le from"node:path";import{fileURLToPath as Gi}from"node:url";import Li from"node:crypto";import Ze from"node:fs";import Ko from"node:os";import Ne from"node:path";import{fileURLToPath as Wo,pathToFileURL as ji}from"node:url";import Zo from"node:crypto";import dt from"node:fs";import St from"node:path";import Zr from"node:crypto";import $e from"node:fs";import Xo from"node:os";import Ke from"node:path";function ct(e,t,r=process.platform){let n=r==="win32"?Ke.win32.resolve(e).toLowerCase():Ke.posix.resolve(e),o=r==="win32"?Ke.win32.resolve(t).toLowerCase():Ke.posix.resolve(t),a=r==="win32"?"\\":"/";return o===n||o.startsWith(`${n}${a}`)}function jt(e){if(typeof e!="string"||!e.trim())return"";let t=e.trim();try{let r=new URL(t),n=r.hostname.replace(/^\[|\]$/g,"").toLowerCase();if(n==="127.0.0.1"||n==="::1"){let o=r.port?`:${r.port}`:"";return`${r.protocol.toLowerCase()}//localhost${o}`}return r.origin.toLowerCase()}catch{return t.toLowerCase()}}function Yo(e,t=process.platform,r={}){let n=r.errorMessage||"A valid workspace path or target origin is required for storage.";if(typeof e!="string"||!e.trim()||e.includes("\0"))throw new Error(n);let o=e.trim();if(/^https?:\/\//i.test(o)){let i=jt(o);if(!i)throw new Error(n);return{isUrl:!0,resolved:"",normalized:i}}let s=(t==="win32"?Ke.win32:Ke.posix).resolve(o);return{isUrl:!1,resolved:s,normalized:t==="win32"||t==="darwin"?s.toLowerCase():s}}function or(e={}){let t=e.platform??process.platform,r=e.env??process.env,n=e.homeDir??Xo.homedir(),o=t==="win32"?Ke.win32:Ke.posix;if(t==="win32"){let s=typeof r.LOCALAPPDATA=="string"&&r.LOCALAPPDATA.trim()||o.join(n,"AppData","Local");return o.resolve(o.join(s,"RepoCanvas"))}if(t==="darwin")return o.resolve(o.join(n,"Library","Application Support","RepoCanvas"));let a=typeof r.XDG_STATE_HOME=="string"&&r.XDG_STATE_HOME.trim()||o.join(n,".local","state");return o.resolve(o.join(a,"repocanvas"))}function lt(e,t,r={}){if(typeof t!="string"||!/^[a-z0-9._-]+$/i.test(t))throw new Error("Invalid state file name.");let n=r.platform??process.platform,o=n==="win32"?Ke.win32:Ke.posix,a=typeof r.subDir=="string"&&/^[a-z0-9_-]+$/i.test(r.subDir)?r.subDir:"sessions",{isUrl:s,resolved:i,normalized:c}=Yo(e,n,r),l=Zr.createHash("sha256").update(c).digest("hex"),h=or(r),d=o.resolve(o.join(h,a,l,t));if(!s&&i&&ct(i,d,n))throw new Error("Security violation: state store must reside outside repoRoot.");if(typeof r.repoRoot=="string"&&r.repoRoot.trim()){let u=o.resolve(r.repoRoot.trim());if(ct(u,d,n))throw new Error("Security violation: state store must reside outside repoRoot.")}return d}function Yr(e,t,r=384){let n=Ke.dirname(e);if($e.mkdirSync(n,{recursive:!0,mode:448}),process.platform!=="win32")try{$e.chmodSync(n,448)}catch{}let o=`${e}.${process.pid}.${Zr.randomBytes(4).toString("hex")}.tmp`;try{$e.writeFileSync(o,t,{encoding:"utf8",mode:r}),$e.renameSync(o,e)}catch(a){try{$e.existsSync(o)&&$e.unlinkSync(o)}catch{}let s=a&&typeof a=="object"?a.code:"";if(s==="EPERM"||s==="EBUSY"||s==="EACCES")$e.writeFileSync(e,t,{encoding:"utf8",mode:r});else throw a}if(process.platform!=="win32")try{$e.chmodSync(e,r)}catch{}}function nt(e,t,{mode:r=384}={}){let n=Ke.dirname(e);if($e.mkdirSync(n,{recursive:!0,mode:448}),$e.existsSync(e))try{let a=$e.readFileSync(e,"utf8");a.trim()&&(JSON.parse(a),Yr(`${e}.bak`,a,r))}catch{}let o=`${JSON.stringify(t,null,2)}
`;Yr(e,o,r)}function ot(e,t=r=>!!(r&&typeof r=="object")){let r=a=>{try{if(!$e.existsSync(a))return null;let s=$e.readFileSync(a,"utf8");if(!s.trim())return null;let i=JSON.parse(s);return t(i)?i:null}catch{return null}},n=r(e);if(n!==null)return{data:n,recoveredFromBackup:!1};let o=r(`${e}.bak`);return o!==null?{data:o,recoveredFromBackup:!0}:{data:null,recoveredFromBackup:!1}}function ar(e,t={}){return lt(e,"annotations.json",{...t,errorMessage:"A valid workspace path or target origin is required for annotation storage."})}function Qr(e){if(!(typeof e!="string"||!e.trim()||/^https?:\/\//i.test(e.trim())))try{let t=St.join(St.resolve(e),".git"),r=St.join(t,"HEAD");if(!dt.existsSync(r))return;let n=dt.readFileSync(r,"utf8").trim();if(!n)return;if(n.startsWith("ref:")){let o=n.slice(4).trim(),a=St.join(t,o);if(dt.existsSync(a))return dt.readFileSync(a,"utf8").trim().slice(0,12)||void 0;let s=St.join(t,"packed-refs");if(dt.existsSync(s)){let i=dt.readFileSync(s,"utf8").split(/\r?\n/);for(let c of i){if(!c||c.startsWith("#")||c.startsWith("^"))continue;let[l,h]=c.split(/\s+/);if(h===o&&l)return l.slice(0,12)}}return}return n.slice(0,12)}catch{return}}function Pt(e,t){nt(e,t,{mode:384})}function He(e,t={}){let r=ar(e,t),{data:n}=ot(r,o=>!!(o&&typeof o=="object"&&Array.isArray(o.annotations)));return n?{version:1,scopeKey:e,updatedAt:typeof n.updatedAt=="string"?n.updatedAt:null,storePath:r,annotations:n.annotations}:{version:1,scopeKey:e,updatedAt:null,storePath:r,annotations:[]}}function en(e,t,r={}){if(!t||typeof t!="object"||typeof t.id!="string")throw new Error("Annotation object with a valid string id is required.");let n=He(e,r),o=new Date().toISOString(),a=t.gitHead??Qr(e),s={...t,status:t.status==="resolved"?"resolved":"open",createdAt:t.createdAt||o,updatedAt:o,...a?{gitHead:a}:{}},i=[...n.annotations],c=i.findIndex(h=>h&&h.id===s.id);c>=0?i[c]=s:i.push(s);let l={version:1,scopeKey:e,updatedAt:o,annotations:i};return Pt(n.storePath,l),{annotation:s,annotations:i,storePath:n.storePath}}function xt(e,t,r={},n={}){if(typeof t!="string"||!t.trim())throw new Error("Annotation id is required.");let o=He(e,n),a=o.annotations.findIndex(h=>h&&h.id===t);if(a===-1)return null;let s=new Date().toISOString(),c={...o.annotations[a],...typeof r.comment=="string"?{comment:r.comment}:{},...r.status==="open"||r.status==="resolved"?{status:r.status}:{},...typeof r.needsReply=="boolean"?{needsReply:r.needsReply}:{},...r.status==="resolved"?{needsReply:!1}:{},...typeof r.resolvedBy=="string"?{resolvedBy:r.resolvedBy}:{},...typeof r.resolutionNote=="string"?{resolutionNote:r.resolutionNote}:{},...r.anchor&&typeof r.anchor=="object"?{anchor:r.anchor}:{},...r.resolvedCode&&typeof r.resolvedCode=="object"?{resolvedCode:r.resolvedCode}:{},...Array.isArray(r.additionalTargets)?{additionalTargets:r.additionalTargets}:{},updatedAt:s};Array.isArray(r.additionalTargets)&&r.additionalTargets.length===0&&delete c.additionalTargets;let l=[...o.annotations];return l[a]=c,Pt(o.storePath,{version:1,scopeKey:e,updatedAt:s,annotations:l}),{annotation:c,annotations:l,storePath:o.storePath}}function Nt(e,t,{author:r="user",authorLabel:n,text:o,needsReply:a,dispatchId:s,conversationId:i}={},c={}){if(typeof t!="string"||!t.trim())throw new Error("Annotation id is required.");let l=typeof o=="string"?o.trim():"";if(!l)throw new Error("Reply text is required.");let h=He(e,c),d=h.annotations.findIndex(W=>W&&W.id===t);if(d===-1)return null;let u=new Date().toISOString(),P=h.annotations[d],v=r==="llm"?"llm":"user",y=typeof n=="string"&&n.trim()?n.trim():void 0,E=typeof s=="string"&&s.trim()?s.trim():void 0,m=typeof i=="string"&&i.trim()?i.trim():void 0,S={id:`msg-${Date.now()}-${Zo.randomBytes(3).toString("hex")}`,author:v,...y?{authorLabel:y}:{},text:l,createdAt:u,...E?{dispatchId:E}:{},...m?{conversationId:m}:{}},x=Array.isArray(P.thread)?P.thread:[],H=v==="llm"?a!==!1:!1,j=v==="user"&&P.status==="resolved"?"open":P.status,A={...P,status:j,needsReply:H,thread:[...x,S],updatedAt:u},J=[...h.annotations];return J[d]=A,Pt(h.storePath,{version:1,scopeKey:e,updatedAt:u,annotations:J}),{annotation:A,message:S,annotations:J,storePath:h.storePath}}function tn(e,t,{resolvedBy:r="llm",resolutionNote:n}={},o={}){return xt(e,t,{status:"resolved",needsReply:!1,resolvedBy:r,...typeof n=="string"&&n.trim()?{resolutionNote:n.trim()}:{}},o)}function rn(e,t,r={}){if(typeof t!="string"||!t.trim())throw new Error("Annotation id is required.");let n=He(e,r),o=n.annotations.filter(s=>s&&s.id!==t);if(o.length===n.annotations.length)return{deleted:!1,annotations:n.annotations,storePath:n.storePath};let a=new Date().toISOString();return Pt(n.storePath,{version:1,scopeKey:e,updatedAt:a,annotations:o}),{deleted:!0,annotations:o,storePath:n.storePath}}function Dt(e){if(typeof e!="string"||!e.trim())return 0;let t=Date.parse(e);return Number.isFinite(t)?t:0}function nn(e,{upsert:t=[],deleteIds:r=[]}={},n={}){let o=He(e,n),a=new Date().toISOString(),s=Qr(e),i=new Map;for(let d of o.annotations)d&&typeof d=="object"&&typeof d.id=="string"&&d.id.trim()&&i.set(d.id,d);let c=Array.isArray(t)?t.slice(0,500):[];for(let d of c){if(!d||typeof d!="object"||typeof d.id!="string"||!d.id.trim())continue;let u=i.get(d.id),P=Dt(d.updatedAt||d.createdAt),v=u?Dt(u.updatedAt||u.createdAt):-1;if(!u||P>=v){let y={...d,status:d.status==="resolved"?"resolved":"open",createdAt:d.createdAt||u?.createdAt||a,updatedAt:d.updatedAt||a,...d.gitHead||u?.gitHead||s?{gitHead:d.gitHead||u?.gitHead||s}:{}};i.set(d.id,y)}}let l=Array.isArray(r)?r.slice(0,500):[];for(let d of l){let u=typeof d=="string"?d.trim():d&&typeof d=="object"&&typeof d.id=="string"?d.id.trim():"";if(!u)continue;let P=d&&typeof d=="object"?Dt(d.deletedAt):0,v=i.get(u);if(!v)continue;let y=Dt(v.updatedAt||v.createdAt);(!P||P>=y)&&i.delete(u)}let h=Array.from(i.values());return Pt(o.storePath,{version:1,scopeKey:e,updatedAt:a,annotations:h}),{version:1,scopeKey:e,updatedAt:a,storePath:o.storePath,annotations:h}}import sr from"node:crypto";import xe from"node:fs";import Mt from"node:os";import he from"node:path";var an=45e3,Qo=50,Oe={antigravity:"Antigravity",cursor:"Cursor","claude-code":"Claude Code",vscode:"VS Code",windsurf:"Windsurf",codex:"Codex","gemini-cli":"Gemini CLI",unknown:"IDE MCP"};function ea(e,t,r=process.platform){let n=r==="win32"?he.win32.resolve(e).toLowerCase():he.posix.resolve(e),o=r==="win32"?he.win32.resolve(t).toLowerCase():he.posix.resolve(t),a=r==="win32"?"\\":"/";return o===n||o.startsWith(`${n}${a}`)}function ta(e,t=process.platform){if(typeof e!="string"||!e.trim())throw new Error("A valid workspace path or target origin is required for MCP dispatch storage.");let r=e.trim();if(/^https?:\/\//i.test(r))try{return{isUrl:!0,resolved:"",normalized:new URL(r).origin.toLowerCase()}}catch{return{isUrl:!0,resolved:"",normalized:r.toLowerCase()}}let o=(t==="win32"?he.win32:he.posix).resolve(r);return{isUrl:!1,resolved:o,normalized:t==="win32"||t==="darwin"?o.toLowerCase():o}}function ir(e={}){let t=e.platform??process.platform,r=e.env??process.env,n=e.homeDir??Mt.homedir(),o=t==="win32"?he.win32:he.posix;if(t==="win32"){let s=typeof r.LOCALAPPDATA=="string"&&r.LOCALAPPDATA.trim()||o.join(n,"AppData","Local");return o.resolve(o.join(s,"RepoCanvas"))}if(t==="darwin")return o.resolve(o.join(n,"Library","Application Support","RepoCanvas"));let a=typeof r.XDG_STATE_HOME=="string"&&r.XDG_STATE_HOME.trim()||o.join(n,".local","state");return o.resolve(o.join(a,"repocanvas"))}function ut(e={}){let r=(e.platform??process.platform)==="win32"?he.win32:he.posix;return r.resolve(r.join(ir(e),"mcp-clients.json"))}function At(e,t={}){let r=t.platform??process.platform,n=r==="win32"?he.win32:he.posix,o=ir(t),{isUrl:a,resolved:s,normalized:i}=ta(e,r),c=sr.createHash("sha256").update(i).digest("hex"),l=n.resolve(n.join(o,"sessions",c,"mcp-dispatch.json"));if(!a&&s&&ea(s,l,r))throw new Error("Security violation: MCP dispatch store must reside outside repoRoot.");return l}function $t(e,t){try{if(!xe.existsSync(e))return t;let r=xe.readFileSync(e,"utf8");return r.trim()?JSON.parse(r)??t:t}catch{return t}}function cr(e,t){let r=he.dirname(e);xe.mkdirSync(r,{recursive:!0,mode:448});let n=`${e}.${process.pid}.${sr.randomBytes(4).toString("hex")}.tmp`;try{xe.writeFileSync(n,t,"utf8"),xe.renameSync(n,e)}catch(o){try{xe.existsSync(n)&&xe.unlinkSync(n)}catch{}let a=o&&typeof o=="object"?o.code:"";if(a==="EPERM"||a==="EBUSY"||a==="EACCES"){xe.writeFileSync(e,t,"utf8");return}throw o}}function Xe(e,t){cr(e,`${JSON.stringify(t,null,2)}
`)}function sn(e,t=process.kill){if(!Number.isInteger(e)||e<=0)return!1;try{return t(e,0),!0}catch(r){return(r&&typeof r=="object"?r.code:"")==="EPERM"}}function lr(e){let t=String(e||"").trim().toLowerCase();return t?t.includes("antigravity")||t==="agy"?"antigravity":t.includes("codex")||t.includes("openai")?"codex":t.includes("cursor")?"cursor":t.includes("claude")?"claude-code":t.includes("windsurf")||t.includes("codeium")||t.includes("cascade")||t.includes("devin")?"windsurf":t.includes("gemini-cli")||t.includes("gemini")?"gemini-cli":t.includes("vscode")||t.includes("visual studio code")||t.includes("copilot")?"vscode":"unknown":"unknown"}function pt(e,t){return e&&e!=="unknown"&&Oe[e]?Oe[e]:(typeof t=="string"?t.trim():"")||Oe.unknown}function dr(e){let t=$t(e,null),r=Array.isArray(t?.clients)?t.clients:[];return{version:1,updatedAt:typeof t?.updatedAt=="string"?t.updatedAt:null,clients:r.filter(n=>n&&typeof n.clientId=="string")}}function Ht(e={}){let t=ut(e),r=dr(t),n=typeof e.nowMs=="number"?e.nowMs:Date.now(),o=typeof e.ttlMs=="number"?e.ttlMs:an,a=e.killImpl??process.kill,s=[],i=!1;for(let c of r.clients){let l=Date.parse(c.lastSeenAt||c.startedAt||""),h=Number.isFinite(l)&&n-l<=o,d=sn(c.pid,a);h&&d?s.push(c):i=!0}return i&&Xe(t,{version:1,updatedAt:new Date(n).toISOString(),clients:s}),s}function ur(e,t={}){if(!e||typeof e.clientId!="string"||!e.clientId.trim())throw new Error("MCP client registration requires a valid clientId.");let r=typeof t.nowMs=="number"?t.nowMs:Date.now(),n=new Date(r).toISOString(),o=ut(t),a=Ht({...t,nowMs:r}),s=typeof e.clientName=="string"?e.clientName.trim():"",i=e.clientKind||lr(s),c=Array.isArray(e.awaitingAnnotationIds)?Array.from(new Set(e.awaitingAnnotationIds.filter(d=>typeof d=="string"&&d.trim()).map(d=>d.trim()))):[],l={clientId:e.clientId.trim(),pid:Number.isInteger(e.pid)?e.pid:process.pid,clientName:s||pt(i),clientKind:i,clientVersion:typeof e.clientVersion=="string"?e.clientVersion:void 0,workspacePath:typeof e.workspacePath=="string"&&e.workspacePath.trim()?he.resolve(e.workspacePath.trim()):void 0,capabilities:{supportsClaudeChannel:!!e.capabilities?.supportsClaudeChannel,supportsResourcesSubscribe:!!e.capabilities?.supportsResourcesSubscribe,supportsSampling:!!e.capabilities?.supportsSampling},awaitingNotes:!!e.awaitingNotes,...e.awaitingNotes&&c.length>0?{awaitingAnnotationIds:c}:{},startedAt:e.startedAt||n,lastSeenAt:n},h=a.filter(d=>d.clientId!==l.clientId);return h.push(l),Xe(o,{version:1,updatedAt:n,clients:h}),l}function cn(e,t={},r={}){if(typeof e!="string"||!e.trim())return null;let n=e.trim(),o=typeof r.nowMs=="number"?r.nowMs:Date.now(),a=typeof r.ttlMs=="number"?r.ttlMs:an,s=r.killImpl??process.kill,i=new Date(o).toISOString(),c=ut(r),l=dr(c),h=l.clients.find(y=>y.clientId===n);if(!h)return null;let d=[];for(let y of l.clients){if(y.clientId===n)continue;let E=Date.parse(y.lastSeenAt||y.startedAt||"");Number.isFinite(E)&&o-E<=a&&sn(y.pid,s)&&d.push(y)}let u=typeof t.awaitingNotes=="boolean"?t.awaitingNotes:!!h.awaitingNotes,P=Array.isArray(t.awaitingAnnotationIds)?Array.from(new Set(t.awaitingAnnotationIds.filter(y=>typeof y=="string"&&y.trim()).map(y=>y.trim()))):Array.isArray(h.awaitingAnnotationIds)?h.awaitingAnnotationIds:[],v={...h,awaitingNotes:u,...typeof t.workspacePath=="string"&&t.workspacePath.trim()?{workspacePath:he.resolve(t.workspacePath.trim())}:{},lastSeenAt:i};return u&&P.length>0?v.awaitingAnnotationIds=P:delete v.awaitingAnnotationIds,Xe(c,{version:1,updatedAt:i,clients:[...d,v]}),v}function ln(e,t={}){if(typeof e!="string"||!e.trim())return!1;let r=ut(t),n=dr(r),o=n.clients.filter(a=>a.clientId!==e);return o.length===n.clients.length?!1:(Xe(r,{version:1,updatedAt:new Date().toISOString(),clients:o}),!0)}function ra(e,t){return["[mcp_servers.repocanvas]",'command = "node"',`args = [${(Array.isArray(t)&&t.length>0?t:[e]).map(n=>JSON.stringify(n)).join(", ")}]`].join(`
`)}function na(e,t,r){let n=e.includes(`\r
`)?`\r
`:`
`,o=ra(t,r).replace(/\n/g,n),s=/^[ \t]*\[mcp_servers\.repocanvas\][ \t]*(?:#.*)?$/m.exec(e);if(s){let c=s.index,l=c+s[0].length,h=e.slice(l),d=/(?:^|\r?\n)[ \t]*\[[^\]]+\]/.exec(h),u=d?l+d.index+(d[0].startsWith(`
`)?1:d[0].startsWith(`\r
`)?2:0):e.length,P=e.slice(0,c).replace(/[\r\n]+$/,""),v=e.slice(u).replace(/^[\r\n]+/,""),y=[];return P&&y.push(P),y.push(o),v&&y.push(v),`${y.join(`${n}${n}`)}${n}`}let i=e.trimEnd();return i?`${i}${n}${n}${o}${n}`:`${o}${n}`}function oa(e){if(typeof e!="string"||!e.trim())return{nextText:e,removed:!1};let t=e.includes(`\r
`)?`\r
`:`
`,n=/^[ \t]*\[mcp_servers\.repocanvas\][ \t]*(?:#.*)?$/m.exec(e);if(!n)return{nextText:e,removed:!1};let o=n.index,a=o+n[0].length,s=e.slice(a),i=/(?:^|\r?\n)[ \t]*\[[^\]]+\]/.exec(s),c=i?a+i.index+(i[0].startsWith(`
`)?1:i[0].startsWith(`\r
`)?2:0):e.length,l=e.slice(0,o).replace(/[\r\n]+$/,""),h=e.slice(c).replace(/^[\r\n]+/,""),d=[];return l&&d.push(l),h&&d.push(h),{nextText:d.length>0?`${d.join(`${t}${t}`)}${t}`:"",removed:!0}}function aa(e,t={}){let r=t.platform??process.platform,n=t.env??process.env,o=t.homeDir??Mt.homedir(),a=r==="win32"?he.win32:he.posix,s=i=>{try{return!!i&&xe.existsSync(i)}catch{return!1}};return{antigravity:!!(typeof n.ANTIGRAVITY_LS_ADDRESS=="string"&&n.ANTIGRAVITY_LS_ADDRESS.trim())||s(a.join(o,".gemini","config"))||s(a.join(o,".gemini","antigravity")),cursor:s(a.join(o,".cursor")),vscode:s(a.join(o,".vscode"))||!!e&&s(a.join(e,".vscode")),"claude-code":s(a.join(o,".claude.json"))||s(a.join(o,".claude")),windsurf:s(a.join(o,".codeium","windsurf")),codex:s(a.join(o,".codex")),"gemini-cli":s(a.join(o,".gemini","settings.json"))}}function sa(e,t={}){let r=t.platform??process.platform,n=t.env??process.env,o=t.homeDir??Mt.homedir(),a=r==="win32"?he.win32:he.posix,s=typeof e=="string"&&e.trim()&&!/^https?:\/\//i.test(e.trim())?a.resolve(e.trim()):"",i=r==="win32"?a.join(typeof n.APPDATA=="string"&&n.APPDATA.trim()||a.join(o,"AppData","Roaming"),"devin"):a.join(o,".config","devin");return[{ide:"antigravity",label:Oe.antigravity,scope:"global",format:"json",rootKey:"mcpServers",configPath:a.join(o,".gemini","config","mcp_config.json")},...s?[{ide:"antigravity",label:Oe.antigravity,scope:"project",format:"json",rootKey:"mcpServers",configPath:a.join(s,".agents","mcp_config.json")}]:[],{ide:"cursor",label:Oe.cursor,scope:"global",format:"json",rootKey:"mcpServers",configPath:a.join(o,".cursor","mcp.json")},...s?[{ide:"cursor",label:Oe.cursor,scope:"project",format:"json",rootKey:"mcpServers",configPath:a.join(s,".cursor","mcp.json")},{ide:"vscode",label:Oe.vscode,scope:"project",format:"json",rootKey:"servers",configPath:a.join(s,".vscode","mcp.json")}]:[],{ide:"claude-code",label:Oe["claude-code"],scope:"global",format:"json",rootKey:"mcpServers",configPath:a.join(o,".claude.json")},...s?[{ide:"claude-code",label:Oe["claude-code"],scope:"project",format:"json",rootKey:"mcpServers",configPath:a.join(s,".mcp.json")}]:[],{ide:"windsurf",label:Oe.windsurf,scope:"global",format:"json",rootKey:"mcpServers",configPath:a.join(o,".codeium","windsurf","mcp_config.json")},{ide:"windsurf",label:Oe.windsurf,scope:"global",format:"json",rootKey:"mcpServers",configPath:a.join(i,"mcp_config.json")},{ide:"codex",label:Oe.codex,scope:"global",format:"toml",configPath:a.join(o,".codex","config.toml")},...s?[{ide:"codex",label:Oe.codex,scope:"project",format:"toml",configPath:a.join(s,".codex","config.toml")}]:[],{ide:"gemini-cli",label:Oe["gemini-cli"],scope:"global",format:"json",rootKey:"mcpServers",configPath:a.join(o,".gemini","settings.json")},...s?[{ide:"gemini-cli",label:Oe["gemini-cli"],scope:"project",format:"json",rootKey:"mcpServers",configPath:a.join(s,".gemini","settings.json")}]:[]]}function dn(e){if(!Array.isArray(e))return null;for(let t of e){if(typeof t!="string")continue;let r=t.trim();if(!(!r||r.startsWith("-"))&&(/\.(?:mjs|cjs|js)$/i.test(r)||/^[a-zA-Z]:[\\/]/.test(r)||r.startsWith("/")))return r}return null}function ia(e){if(typeof e!="string"||!e.trim())return{matched:!1,targetMissing:!1};let r=e.split(/^[ \t]*(?=\[[^\]]+\])/m).find(s=>/^[ \t]*\[mcp_servers\.repocanvas\][ \t]*(?:#.*)?$/m.test(s)||/^[ \t]*\[mcp_servers\.[^\]]+\]/m.test(s)&&s.includes("mcpServer.mjs"));if(!r)return{matched:!1,targetMissing:!1};let n=/^[ \t]*args[ \t]*=[ \t]*(\[[^\r\n]*\])/m.exec(r),o=null;if(n)try{let s=JSON.parse(n[1]);o=dn(s)}catch{o=null}let a=!1;if(o)try{a=!xe.existsSync(o)}catch{a=!1}return{matched:!0,targetMissing:a}}function ca(e,t){if(!e||typeof e!="object"||Array.isArray(e))return{matched:!1,targetMissing:!1};let r=e[t];if(!r||typeof r!="object"||Array.isArray(r))return{matched:!1,targetMissing:!1};let n=null;if(Object.prototype.hasOwnProperty.call(r,"repocanvas"))n=r.repocanvas;else for(let[s,i]of Object.entries(r)){if(s.toLowerCase()==="repocanvas"){n=i;break}if(i&&typeof i=="object"&&Array.isArray(i.args)&&i.args.some(c=>typeof c=="string"&&c.includes("mcpServer.mjs"))){n=i;break}}if(!n)return{matched:!1,targetMissing:!1};let o=n&&typeof n=="object"?dn(n.args):null,a=!1;if(o)try{a=!xe.existsSync(o)}catch{a=!1}return{matched:!0,targetMissing:a}}function la(e,t={}){let n=(t.platform??process.platform)==="win32"?he.win32:he.posix,o=typeof e=="string"&&e.trim()&&!/^https?:\/\//i.test(e.trim())?n.resolve(e.trim()):"",a=aa(o,t),s=sa(e,t),i=new Map;for(let c of["antigravity","cursor","vscode","claude-code","windsurf","codex","gemini-cli"])i.set(c,{id:c,label:Oe[c],detected:!!a[c],configured:!1,configuredTargetMissing:!1,scopes:[],configPaths:[]});for(let c of s){let l=!1,h=!1;if(c.format==="toml")try{if(xe.existsSync(c.configPath)){let d=ia(xe.readFileSync(c.configPath,"utf8"));l=d.matched,h=d.targetMissing}}catch{l=!1}else{let d=$t(c.configPath,null);if(d){let u=ca(d,c.rootKey);l=u.matched,h=u.targetMissing}}if(l){let d=i.get(c.ide);if(d){let u=d.configured&&!d.configuredTargetMissing;d.configured=!0,d.detected=!0,d.configuredTargetMissing=u?!1:!!h,d.scopes.includes(c.scope)||d.scopes.push(c.scope),d.configPaths.push(c.configPath)}}}return Array.from(i.values())}var un={antigravity:"Start a new chat in Antigravity (or open \u2026 > MCP Servers > Refresh) to connect live.",cursor:"Reload or restart Cursor, then verify RepoCanvas is enabled in Cursor Settings > Tools & MCP.",vscode:'Open Copilot Chat in Agent mode (or run "MCP: List Servers") and trust .vscode/mcp.json to connect live.',"claude-code":"Start a new Claude Code session (and approve RepoCanvas if prompted) to connect live.",windsurf:"Open Cascade > MCPs > Refresh in Windsurf (or restart Windsurf) to connect live.",codex:"Restart Codex (exit and relaunch) so it reloads config.toml and connects live.","gemini-cli":'Run "/mcp reload" inside Gemini CLI (or restart Gemini CLI) to connect live.'};function pn({ide:e,scope:t="global",repoRoot:r,serverScriptPath:n,serverArgs:o},a={}){let s=a.platform??process.platform,i=a.homeDir??Mt.homedir(),c=s==="win32"?he.win32:he.posix,l=String(e||"").trim().toLowerCase();if(!["antigravity","cursor","vscode","claude-code","windsurf","codex","gemini-cli"].includes(l))throw new Error(`Unsupported IDE target: ${String(e)}`);let h=t==="project"?"project":"global";if(l==="vscode"&&h==="global")throw new Error("VS Code MCP config uses project scope (.vscode/mcp.json). Open a local folder first.");if(l==="windsurf"&&h==="project")throw new Error("Windsurf MCP config uses global scope (~/.codeium/windsurf/mcp_config.json).");let d=typeof r=="string"&&r.trim()&&!/^https?:\/\//i.test(r.trim())?c.resolve(r.trim()):"";if(h==="project"&&!d)throw new Error("Open a local project folder first before installing project-scoped MCP config.");let u=n?c.resolve(n):c.resolve("server/mcpServer.mjs"),P=Array.isArray(o)&&o.length>0?o:[u],v,y="mcpServers",E="json";l==="antigravity"?v=h==="project"?c.join(d,".agents","mcp_config.json"):c.join(i,".gemini","config","mcp_config.json"):l==="cursor"?v=h==="project"?c.join(d,".cursor","mcp.json"):c.join(i,".cursor","mcp.json"):l==="vscode"?(y="servers",v=c.join(d,".vscode","mcp.json")):l==="claude-code"?v=h==="project"?c.join(d,".mcp.json"):c.join(i,".claude.json"):l==="codex"?(E="toml",v=h==="project"?c.join(d,".codex","config.toml"):c.join(i,".codex","config.toml")):l==="gemini-cli"?v=h==="project"?c.join(d,".gemini","settings.json"):c.join(i,".gemini","settings.json"):v=c.join(i,".codeium","windsurf","mcp_config.json");let m=y==="servers"?{type:"stdio",command:"node",args:P}:{command:"node",args:P};return{ide:l,label:Oe[l],scope:h,format:E,configPath:v,rootKey:y,resolvedScript:u,resolvedArgs:P,serverEntry:m,restartHint:un[l]}}function fn(e,t={}){let r=pn(e,t);if(r.format==="toml"){let s=xe.existsSync(r.configPath)?xe.readFileSync(r.configPath,"utf8"):"";return cr(r.configPath,na(s,r.resolvedScript,r.resolvedArgs)),{ok:!0,ide:r.ide,label:r.label,scope:r.scope,configPath:r.configPath,restartHint:r.restartHint}}let n={};if(xe.existsSync(r.configPath)){let s=xe.readFileSync(r.configPath,"utf8");if(s.trim()){let i;try{i=JSON.parse(s)}catch{throw new Error(`Existing MCP config at ${r.configPath} contains invalid JSON. Fix the syntax or copy the snippet manually.`)}if(!i||typeof i!="object"||Array.isArray(i))throw new Error(`Existing MCP config at ${r.configPath} must be a JSON object.`);n=i}}let o=n[r.rootKey];if(o!==void 0&&(o===null||typeof o!="object"||Array.isArray(o)))throw new Error(`Existing "${r.rootKey}" field in ${r.configPath} must be a JSON object.`);let a={...n,[r.rootKey]:{...o??{},repocanvas:r.serverEntry}};return Xe(r.configPath,a),{ok:!0,ide:r.ide,label:r.label,scope:r.scope,configPath:r.configPath,restartHint:r.restartHint}}function hn({ide:e,scope:t="all",repoRoot:r},n={}){let o=String(e||"").trim().toLowerCase();if(!["antigravity","cursor","vscode","claude-code","windsurf","codex","gemini-cli"].includes(o))throw new Error(`Unsupported IDE target: ${String(e)}`);let s=(n.platform??process.platform)==="win32"?he.win32:he.posix,i=typeof r=="string"&&r.trim()&&!/^https?:\/\//i.test(r.trim())?s.resolve(r.trim()):"",c=t==="global"?["global"]:t==="project"?["project"]:[...o!=="vscode"?["global"]:[],...o!=="windsurf"&&i?["project"]:[]],l=[];for(let d of c)try{l.push(pn({ide:o,scope:d,repoRoot:i},n))}catch(u){if(t!=="all")throw u}let h=[];for(let d of l){if(!xe.existsSync(d.configPath))continue;if(d.format==="toml"){let m=xe.readFileSync(d.configPath,"utf8"),{nextText:S,removed:x}=oa(m);x&&(cr(d.configPath,S),h.push(d.configPath));continue}let u=xe.readFileSync(d.configPath,"utf8");if(!u.trim())continue;let P;try{P=JSON.parse(u)}catch{throw new Error(`Existing MCP config at ${d.configPath} contains invalid JSON. Remove "repocanvas" manually.`)}if(!P||typeof P!="object"||Array.isArray(P))throw new Error(`Existing MCP config at ${d.configPath} must be a JSON object.`);let v=P[d.rootKey];if(!v||typeof v!="object"||Array.isArray(v))continue;let y=!1,E={...v};for(let[m,S]of Object.entries(v)){let x=m.toLowerCase()==="repocanvas",H=S&&typeof S=="object"&&Array.isArray(S.args)&&S.args.some(j=>typeof j=="string"&&j.includes("mcpServer.mjs"));(x||H)&&(delete E[m],y=!0)}y&&(Xe(d.configPath,{...P,[d.rootKey]:E}),h.push(d.configPath))}return{ok:!0,ide:o,label:Oe[o],removedPaths:h,restartHint:un[o]}}function qe(e,t={}){let r=At(e,t),n=$t(r,null),o=Array.isArray(n?.dispatches)?n.dispatches:[];return{version:1,scopeKey:e,updatedAt:typeof n?.updatedAt=="string"?n.updatedAt:null,storePath:r,dispatches:o.filter(a=>a&&typeof a.id=="string")}}function pr(e,t={},r={}){let n=qe(e,r),o=new Date().toISOString(),a=`dsp_${sr.randomBytes(4).toString("hex")}`,s=Array.isArray(t.annotationIds)?t.annotationIds.filter(u=>typeof u=="string"&&u.trim()):[],i=t.mode==="batch"?"batch":t.mode==="reply"?"reply":t.mode==="rollback"?"rollback":"single",c=typeof t.noteSummary=="string"&&t.noteSummary.trim()?t.noteSummary.trim():void 0,l=Array.isArray(t.noteSummaries)?t.noteSummaries.filter(u=>typeof u=="string"&&u.trim()).map(u=>u.trim()).slice(0,20):[],h={id:a,scopeKey:e,mode:i,annotationIds:s,...typeof t.routePath=="string"&&t.routePath.trim()?{routePath:t.routePath.trim()}:{},...c?{noteSummary:c}:{},...l.length>0?{noteSummaries:l}:{},promptText:typeof t.promptText=="string"?t.promptText:"",status:"queued",...typeof t.deliveryMethod=="string"?{deliveryMethod:t.deliveryMethod}:{},...typeof t.targetClient=="string"?{targetClient:t.targetClient}:{},...typeof t.conversationId=="string"&&t.conversationId.trim()?{conversationId:t.conversationId.trim()}:{},createdAt:o,updatedAt:o},d=[...n.dispatches,h].slice(-Qo);return Xe(n.storePath,{version:1,scopeKey:e,updatedAt:o,dispatches:d}),{dispatch:h,dispatches:d,storePath:n.storePath}}function mn(e,t,r={}){return typeof t!="string"||!t.trim()?null:qe(e,r).dispatches.find(o=>o.id===t.trim())??null}function gn(e,t={}){if(typeof e!="string"||!e.trim())return null;let r=e.trim(),n=he.join(ir(t),"sessions"),o;try{if(!xe.existsSync(n))return null;o=xe.readdirSync(n,{withFileTypes:!0})}catch{return null}for(let a of o){if(!a.isDirectory())continue;let s=he.join(n,a.name,"mcp-dispatch.json"),i=$t(s,null),l=(Array.isArray(i?.dispatches)?i.dispatches:[]).find(h=>h&&h.id===r);if(l){let h=typeof l.scopeKey=="string"&&l.scopeKey.trim()||typeof i?.scopeKey=="string"&&i.scopeKey.trim()||"";if(h)return{scopeKey:h,dispatch:l}}}return null}function at(e,t,r={},n={}){if(typeof t!="string"||!t.trim())return null;let o=qe(e,n),a=o.dispatches.findIndex(d=>d.id===t.trim());if(a===-1)return null;let s=new Date().toISOString(),i=o.dispatches[a],c=r.status==="queued"||r.status==="picked_up"||r.status==="resolved"||r.status==="expired"?r.status:i.status,l={...i,status:c,...typeof r.deliveryMethod=="string"?{deliveryMethod:r.deliveryMethod}:{},...typeof r.targetClient=="string"?{targetClient:r.targetClient}:{},...typeof r.conversationId=="string"&&r.conversationId.trim()?{conversationId:r.conversationId.trim()}:{},...typeof r.note=="string"&&r.note.trim()?{note:r.note.trim()}:{},...c==="picked_up"&&!i.pickedUpAt?{pickedUpAt:s}:{},...c==="resolved"?{resolvedAt:s}:{},updatedAt:s},h=[...o.dispatches];return h[a]=l,Xe(o.storePath,{version:1,scopeKey:e,updatedAt:s,dispatches:h}),{dispatch:l,dispatches:h,storePath:o.storePath}}function Ft(e,t,r=null,n={}){if(typeof t!="string"||!t.trim())return[];let o=qe(e,n),a=Array.isArray(r)?new Set(r.filter(h=>typeof h=="string")):null,s=new Date().toISOString(),i=[],c=!1,l=o.dispatches.map(h=>{if(!h||h.status!=="queued"&&h.status!=="picked_up")return h;let d=Array.isArray(h.annotationIds)?h.annotationIds:[];return!d.includes(t)||!(a?d.every(P=>P===t||!a.has(P)):d.length<=1)?h:(c=!0,i.push(h.id),{...h,status:"resolved",resolvedAt:s,updatedAt:s})});return c&&Xe(o.storePath,{version:1,scopeKey:e,updatedAt:s,dispatches:l}),i}function on(e,t){let r=0;t&&e.workspacePath&&he.resolve(e.workspacePath).toLowerCase()===t&&(r+=100),e.awaitingNotes&&(r+=40),e.capabilities?.supportsClaudeChannel&&(r+=20);let n=Date.parse(e.lastSeenAt||"");return Number.isFinite(n)&&(r+=Math.floor(n/1e9)),r}function yn({repoRoot:e,scopeKey:t,serverScriptPath:r,options:n={}}={}){let o=typeof e=="string"&&e.trim()&&!/^https?:\/\//i.test(e.trim())?he.resolve(e.trim()):void 0,a=typeof t=="string"&&t.trim()?t.trim():o,s=Ht(n),i=la(o,n),c=o?o.toLowerCase():"",h=[...s].sort((y,E)=>on(E,c)-on(y,c))[0]??null,d=s.some(y=>!!y.awaitingNotes||!!y.capabilities?.supportsClaudeChannel),u=i.some(y=>y.configured),P="not-configured";d?P="live-push":s.length>0?P="connected":u&&(P="configured-offline");let v=a?qe(a,n).dispatches:[];return{connectionState:P,isConnected:P==="connected"||P==="live-push",isLivePushReady:P==="live-push",serverScriptPath:r?he.resolve(r):void 0,activeClient:h,liveClients:s,configuredIdes:i,dispatches:v,checkedAt:new Date().toISOString()}}import{spawn as Et}from"node:child_process";import kr from"node:crypto";import Aa from"node:dns/promises";import ae from"node:fs";import Cr from"node:net";import Wt from"node:os";import q from"node:path";import Ut from"node:crypto";import ft from"node:fs";import st from"node:path";var da=["guest","customer","admin"],vr=1440*60*1e3,wr=10080*60*1e3,ua=10080*60*1e3;var fr=new Map,hr={guest:"Guest",customer:"Customer",admin:"Admin"},pa=32,fa=32*1024,ha=/^[a-zA-Z0-9-]+$/,ma=new Set(["host","connection","keep-alive","transfer-encoding","content-length","accept-encoding","upgrade","te","trailer","proxy-authorization","proxy-authenticate","cookie","cookie2","x-rc-replay-once"]),mr=/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,gr=/^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/;function ga(e,t={}){return lt(e,"personas.json",{...t,subDir:"personas",errorMessage:"A valid target origin or workspace path is required for persona storage."})}function ya(e,t={}){let r=t.platform??process.platform,n=r==="win32"?st.win32:st.posix,o=n.dirname(n.dirname(e)),a=n.resolve(n.join(o,".vault.key"));if(typeof t.repoRoot=="string"&&t.repoRoot.trim()){let s=n.resolve(t.repoRoot.trim());if(ct(s,a,r))throw new Error("Security violation: persona vault key must reside outside repoRoot.")}return a}function vn(e,t={}){let r=ya(e,t),n=fr.get(r);if(n&&Buffer.isBuffer(n)&&n.byteLength===32)return n;if(ft.existsSync(r))try{let s=Buffer.from(ft.readFileSync(r,"utf8").trim(),"base64");if(s.byteLength===32)return fr.set(r,s),s}catch{}let o=st.dirname(r);if(ft.mkdirSync(o,{recursive:!0,mode:448}),process.platform!=="win32")try{ft.chmodSync(o,448)}catch{}let a=Ut.randomBytes(32);if(ft.writeFileSync(r,`${a.toString("base64")}
`,{encoding:"utf8",mode:384}),process.platform!=="win32")try{ft.chmodSync(r,384)}catch{}return fr.set(r,a),a}function va(e,t,r){let n=Ut.randomBytes(12),o=Ut.createCipheriv("aes-256-gcm",t,n);o.setAAD(Buffer.from(r,"utf8"));let a=Buffer.concat([o.update(JSON.stringify(e),"utf8"),o.final()]),s=o.getAuthTag();return`v1:${n.toString("hex")}:${s.toString("hex")}:${a.toString("base64")}`}function wa(e,t,r){if(typeof e!="string"||!e.startsWith("v1:"))return null;let n=e.split(":");if(n.length!==4)return null;try{let o=Buffer.from(n[1],"hex"),a=Buffer.from(n[2],"hex"),s=Buffer.from(n[3],"base64");if(o.byteLength!==12||a.byteLength!==16)return null;let i=Ut.createDecipheriv("aes-256-gcm",t,o);i.setAAD(Buffer.from(r,"utf8")),i.setAuthTag(a);let c=Buffer.concat([i.update(s),i.final()]).toString("utf8"),l=JSON.parse(c);return l&&typeof l=="object"?l:null}catch{return null}}function Qe(){return{cookies:{},storage:{},customHeaders:{}}}function ba(e,{now:t=Date.now(),secretPayload:r=null}={}){if(!e||typeof e!="object")return Qe();if(typeof e.updatedAt=="string"&&e.updatedAt){let i=Date.parse(e.updatedAt);if(Number.isFinite(i)&&t-i>ua)return Qe()}let n=r??(typeof e.sealed=="string"?null:e);if(!n||typeof n!="object")return Qe();let o=n.cookies&&typeof n.cookies=="object"&&!Array.isArray(n.cookies)?{...n.cookies}:{},a=n.storage&&typeof n.storage=="object"&&!Array.isArray(n.storage)?{...n.storage}:{},s=n.customHeaders&&typeof n.customHeaders=="object"&&!Array.isArray(n.customHeaders)?{...n.customHeaders}:{};return{cookies:o,storage:a,customHeaders:s,...typeof e.accountHint=="string"&&e.accountHint.trim()?{accountHint:e.accountHint.trim().slice(0,64)}:{},...typeof e.updatedAt=="string"&&e.updatedAt?{updatedAt:e.updatedAt}:{}}}function We(e,t={}){let r=ga(e,t),n=t.now??Date.now(),o={version:2,scopeKey:e,storePath:r,slots:{customer:Qe(),admin:Qe()}},{data:a}=ot(r,s=>!!(s&&typeof s=="object"&&s.slots&&typeof s.slots=="object"));if(!a)return o;try{let s=st.basename(st.dirname(r)),c=typeof a?.slots?.customer?.sealed=="string"||typeof a?.slots?.admin?.sealed=="string"?vn(r,t):null,l=h=>{let d=a?.slots?.[h];if(!d||typeof d!="object")return Qe();let u=typeof d.sealed=="string"&&c?wa(d.sealed,c,`${s}:${h}`):null;return ba(d,{now:n,secretPayload:u})};return{version:2,scopeKey:e,storePath:r,slots:{customer:l("customer"),admin:l("admin")}}}catch{return o}}function ht(e,t,r={}){let n=st.dirname(e),o=vn(e,r),a=st.basename(n),s={};for(let c of["customer","admin"]){let l=t.slots?.[c]??Qe(),h=va({cookies:l.cookies??{},storage:l.storage??{},customHeaders:l.customHeaders??{}},o,`${a}:${c}`);s[c]={sealed:h,...l.accountHint?{accountHint:l.accountHint}:{},...l.updatedAt?{updatedAt:l.updatedAt}:{}}}let i=r.now??Date.now();nt(e,{version:2,scopeKey:t.scopeKey,updatedAt:new Date(i).toISOString(),slots:s},{mode:384})}function Ce(e,{allowGuest:t=!0}={}){let r=typeof e=="string"?e.trim().toLowerCase():"";return r==="customer"||r==="admin"?r:t&&r==="guest"||t?"guest":null}function Sa(e){if(typeof e!="string")return;let t=e.replace(/[\r\n\t]+/g," ").trim();if(!(!t||t.length>64)&&!(gr.test(t)||/^(?:bearer|basic|sk_|pk_|ghp_|sbp_)/i.test(t)))return t}function yr(e){if(typeof e!="string")return null;let t=e.split(".");if(t.length!==3||!t[0].startsWith("eyJ"))return null;try{let r=t[1].replace(/-/g,"+").replace(/_/g,"/"),n=r+"=".repeat((4-r.length%4)%4),o=Buffer.from(n,"base64").toString("utf8"),a=JSON.parse(o);return a&&typeof a=="object"?a:null}catch{return null}}function kt(e,t=0){if(!(!e||typeof e!="object"||t>3)){for(let r of["email","preferred_username","username","handle"]){let n=e[r];if(typeof n=="string"){let o=n.trim();if(r==="email"&&mr.test(o)&&o.length<=64||r!=="email"&&(mr.test(o)||/^[a-zA-Z0-9._-]{2,32}$/.test(o)))return o}}for(let r of["user","currentSession","session","account"])if(e[r]&&typeof e[r]=="object"){let n=kt(e[r],t+1);if(n)return n}for(let r of["access_token","id_token","token","jwt"])if(typeof e[r]=="string"){let n=yr(e[r]);if(n){let o=kt(n,t+1);if(o)return o}}}}function Bt({cookies:e={},storage:t={}}={}){for(let r of Object.values(t)){if(typeof r!="string"||!r)continue;let n=r.trim();if(mr.test(n)&&n.length<=64)return n;if(gr.test(n)){let o=yr(n),a=kt(o);if(a)return a}if(n.startsWith("{"))try{let o=JSON.parse(n),a=kt(o);if(a)return a}catch{}}for(let r of Object.values(e)){let n=typeof r?.value=="string"?r.value.trim():"";if(n&&gr.test(n)){let o=yr(n),a=kt(o);if(a)return a}}}function Pa(e,t=Date.now()){if(typeof e!="string"||!e.trim())return null;let r=e.split(";"),n=r.shift()||"",o=n.indexOf("=");if(o<=0)return null;let a=n.slice(0,o).trim(),s=n.slice(o+1).trim();if(!a)return null;let i="/",c=!1,l=null,h=null;for(let v of r){let y=v.trim();if(!y)continue;let E=y.indexOf("="),m=(E>=0?y.slice(0,E):y).trim().toLowerCase(),S=E>=0?y.slice(E+1).trim():"";if(m==="path"&&S)i=S.startsWith("/")?S:`/${S}`;else if(m==="httponly")c=!0;else if(m==="max-age"){let x=Number(S);Number.isFinite(x)&&(h=x<=0?0:t+x*1e3)}else if(m==="expires"&&S){let x=Date.parse(S);Number.isFinite(x)&&(l=x)}}let d=h!==null?h:l,u=d!==null&&d<=t||s===""&&h===0,P=u?d:d===null?t+vr:Math.min(d,t+wr);return{key:`${a}::${i}`,name:a,value:s,path:i,httpOnly:c,expiresAt:P,isDelete:u}}function et(e,t=Date.now()){let r={},n=!1;for(let[o,a]of Object.entries(e||{})){if(!a||typeof a.name!="string"){n=!0;continue}if(typeof a.expiresAt=="number"&&a.expiresAt<=t){n=!0;continue}r[o]=a}return{cleaned:r,changed:n}}function br(e,t,r=Date.now()){let n=Array.isArray(t)?t:typeof t=="string"?[t]:[],{cleaned:o}=et(e,r),a={...o},s=!1,i=!1;for(let c of n){let l=Pa(String(c),r);if(l){if(l.isDelete){a[l.key]&&(delete a[l.key],s=!0);continue}a[l.key]={name:l.name,value:l.value,path:l.path,httpOnly:l.httpOnly,...l.expiresAt!==null?{expiresAt:l.expiresAt}:{}},l.value!==""&&(i=!0),s=!0}}return{cookies:a,mutated:s,sawNonEmptyValue:i}}function wn(e,t){let r=typeof e=="string"&&e.startsWith("/")?e:"/",n=typeof t=="string"&&t.startsWith("/")?t:"/";if(n==="/"||r===n)return!0;let o=n.endsWith("/")?n:`${n}/`;return r.startsWith(o)}function Sr(e,t="/",r=Date.now()){let{cleaned:n}=et(e,r);return Object.values(n).filter(a=>wn(t,a.path)).sort((a,s)=>s.path.length-a.path.length||a.name.localeCompare(s.name)).map(a=>`${a.name}=${a.value}`).join("; ")}function bn(e,t,r,n={}){let o=Ce(t,{allowGuest:!1});if(!o)return{updated:!1};let a=n.now??Date.now(),s=We(e,{...n,now:a}),i=s.slots[o],c=br(i.cookies,r,a);if(!c.mutated)return{updated:!1,statuses:_e(e,{...n,now:a})};if(i.cookies=c.cookies,!i.accountHint){let l=Bt({cookies:i.cookies,storage:i.storage});l&&(i.accountHint=l)}return i.updatedAt=new Date(a).toISOString(),ht(s.storePath,s,{...n,now:a}),{updated:!0,statuses:_e(e,{...n,now:a})}}function Sn(e,t,r="/",n={}){let o=Ce(t,{allowGuest:!1});if(!o)return"";let s=We(e,n).slots[o];return Sr(s.cookies,r,n.now??Date.now())}function Pn(e,t,r={}){let n=Ce(t,{allowGuest:!1});if(!n)return[];let o=We(e,r),{cleaned:a}=et(o.slots[n].cookies,r.now??Date.now()),s=typeof r.pathname=="string"&&r.pathname.startsWith("/")?r.pathname:"/";return Object.values(a).filter(i=>!i.httpOnly&&wn(s,i.path)).map(i=>({name:i.name,value:i.value,path:i.path||"/"}))}function Pr(e){if(!e||typeof e!="object"||Array.isArray(e))return{};let t={},r=0,n=0;for(let[o,a]of Object.entries(e)){if(n>=pa)break;if(typeof o!="string"||!o.trim()||typeof a!="string")continue;let s=Buffer.byteLength(o,"utf8")+Buffer.byteLength(a,"utf8");r+s>fa||(t[o]=a,r+=s,n+=1)}return t}function xn(e,t,r={}){let n=Ce(t,{allowGuest:!1});return n?{...We(e,r).slots[n].storage}:{}}function An(e,t,r,n={}){let o=Ce(t,{allowGuest:!1});if(!o)return{updated:!1};let a=n.now??Date.now(),s=We(e,{...n,now:a}),i=s.slots[o];if(i.storage=Pr(r),!i.accountHint){let c=Bt({cookies:i.cookies,storage:i.storage});c&&(i.accountHint=c)}return i.updatedAt=new Date(a).toISOString(),ht(s.storePath,s,{...n,now:a}),{updated:!0,statuses:_e(e,{...n,now:a})}}function xa(e){if(!e||typeof e!="object"||Array.isArray(e))return{};let t={};for(let[r,n]of Object.entries(e)){let o=String(r||"").trim();if(!o||!ha.test(o))continue;let a=o.toLowerCase();if(ma.has(a)||typeof n!="string")continue;let s=n.replace(/[\r\n]+/g," ").trim();s&&(t[o]=s)}return t}function kn(e,t,r={}){let n=Ce(t,{allowGuest:!1});return n?{...We(e,r).slots[n].customHeaders}:{}}function Cn(e,t,r={}){let n=Ce(t,{allowGuest:!1});if(!n)return{cookies:[],storage:{},customHeaders:{}};let a=We(e,r).slots[n],{cleaned:s}=et(a.cookies,r.now??Date.now());return{cookies:Object.values(s).map(i=>({name:i.name,value:i.value,path:i.path||"/",httpOnly:!!i.httpOnly,...typeof i.expiresAt=="number"?{expires:Math.floor(i.expiresAt/1e3)}:{}})),storage:{...a.storage},customHeaders:{...a.customHeaders}}}function En(e,t,r,n=void 0,o={}){let a=Ce(t,{allowGuest:!1});if(!a)throw new Error("Custom headers can only be attached to Customer or Admin personas.");let s=o.now??Date.now(),i=We(e,{...o,now:s}),c=i.slots[a];if(c.customHeaders=xa(r),n!==void 0){let l=Sa(n);l?c.accountHint=l:delete c.accountHint}return c.updatedAt=new Date(s).toISOString(),ht(i.storePath,i,{...o,now:s}),{updated:!0,statuses:_e(e,{...o,now:s})}}function Tn(e,t,{cookies:r=[],localStorageEntries:n={}}={},o={}){let a=Ce(t,{allowGuest:!1});if(!a)return{updated:!1};let s=o.now??Date.now(),i=We(e,{...o,now:s}),c=i.slots[a],{cleaned:l}=et(c.cookies,s),h={...l};if(Array.isArray(r))for(let u of r){if(!u||typeof u.name!="string"||!u.name.trim())continue;let P=typeof u.path=="string"&&u.path.startsWith("/")?u.path:"/",v=typeof u.expires=="number"&&u.expires>0?Math.round(u.expires*1e3):null;if(v!==null&&v<=s)continue;let y=v===null?s+vr:Math.min(v,s+wr),E=`${u.name.trim()}::${P}`;h[E]={name:u.name.trim(),value:typeof u.value=="string"?u.value:"",path:P,httpOnly:!!u.httpOnly,expiresAt:y}}if(c.cookies=h,n&&typeof n=="object"){let u=Pr({...c.storage,...n});c.storage=u}let d=Bt({cookies:c.cookies,storage:c.storage});return d&&(c.accountHint=d),c.updatedAt=new Date(s).toISOString(),ht(i.storePath,i,{...o,now:s}),{updated:!0,statuses:_e(e,{...o,now:s})}}function On(e,t,{cookiesMap:r={},storageMap:n={}}={},o={}){let a=Ce(t,{allowGuest:!1});if(!a)throw new Error("Target persona must be customer or admin.");let s=o.now??Date.now(),i=We(e,{...o,now:s}),c=i.slots[a],{cleaned:l}=et(c.cookies,s),{cleaned:h}=et(r,s),d={};for(let[P,v]of Object.entries({...l,...h})){let y=typeof v.expiresAt=="number"?Math.min(v.expiresAt,s+wr):s+vr;d[P]={...v,expiresAt:y}}c.cookies=d,c.storage=Pr({...c.storage,...n});let u=Bt({cookies:c.cookies,storage:c.storage});return u&&(c.accountHint=u),c.updatedAt=new Date(s).toISOString(),ht(i.storePath,i,{...o,now:s}),{updated:!0,statuses:_e(e,{...o,now:s})}}function In(e,t,r={}){let n=Ce(t,{allowGuest:!1});if(!n)return{cleared:!1,statuses:_e(e,r)};let o=r.now??Date.now(),a=We(e,{...r,now:o});return a.slots[n]=Qe(),ht(a.storePath,a,{...r,now:o}),{cleared:!0,statuses:_e(e,{...r,now:o})}}function _e(e,t={}){if(typeof e!="string"||!e.trim())return da.map(a=>({id:a,label:hr[a],hasSession:!1,cookieCount:0,storageKeyCount:0,hasCustomHeaders:!1}));let r=t.now??Date.now(),n=We(e,t),o=[{id:"guest",label:hr.guest,hasSession:!1,cookieCount:0,storageKeyCount:0,hasCustomHeaders:!1}];for(let a of["customer","admin"]){let s=n.slots[a],{cleaned:i}=et(s.cookies,r),c=Object.keys(i).length,l=Object.keys(s.storage||{}).length,h=Object.keys(s.customHeaders||{}),d=h.length>0,u=c>0||l>0||d;o.push({id:a,label:hr[a],hasSession:u,cookieCount:c,storageKeyCount:l,hasCustomHeaders:d,...h.length>0?{customHeaderNames:h}:{},...s.accountHint?{accountHint:s.accountHint}:{},...s.updatedAt?{updatedAt:s.updatedAt}:{}})}return o}var ka=[3e3,5173,4321,8e3,8080],Ca=/^(?:token|access_token|refresh_token|id_token|auth|code|key|api_key|apikey|secret|password|passwd|session|session_id|sid|sig|signature|jwt|bearer|nonce|state|oobcode|magic_link)$/i,Kt=/(?:^|\/)(?:login|log-in|signin|sign-in|signup|sign-up|auth|authenticate|sso|oauth)(?:\/|$)/i,Ea=/(?:accounts\.google\.com|github\.com\/login|auth0\.com|clerk\.|okta\.com|cognito|supabase\.co\/auth|microsoftonline\.com)/i;function Ta(e,t,r=process.platform){let n=r==="win32"?q.win32.resolve(e).toLowerCase():q.posix.resolve(e),o=r==="win32"?q.win32.resolve(t).toLowerCase():q.posix.resolve(t),a=r==="win32"?"\\":"/";return o===n||o.startsWith(`${n}${a}`)}function Ln(e,t,r,n={}){if(typeof e!="string"||!e.trim())throw new Error(`A valid repository root path is required to resolve ${r}.`);let o=n.platform??process.platform,a=n.env??process.env,s=n.homeDir??Wt.homedir(),i=o==="win32"?q.win32:q.posix,c=i.resolve(e.trim()),l=o==="win32"||o==="darwin"?c.toLowerCase():c,h=kr.createHash("sha256").update(l).digest("hex"),d;if(o==="win32"){let P=typeof a.LOCALAPPDATA=="string"&&a.LOCALAPPDATA.trim()||i.join(s,"AppData","Local");d=i.join(P,"RepoCanvas",t,h)}else if(o==="darwin")d=i.join(s,"Library","Application Support","RepoCanvas",t,h);else{let P=typeof a.XDG_STATE_HOME=="string"&&a.XDG_STATE_HOME.trim()||i.join(s,".local","state");d=i.join(P,"repocanvas",t,h)}let u=i.resolve(d);if(Ta(c,u,o))throw new Error(`Security violation: ${r} must never reside inside repoRoot.`);if(n.ensureCreated&&o===process.platform&&(ae.mkdirSync(u,{recursive:!0,mode:448}),o!=="win32"))try{ae.chmodSync(u,448)}catch{}return u}function Er(e,t={}){return Ln(e,"auth-profiles","browser auth profile directory",t)}function jn(e,t={}){return Ln(e,"persona-renders","authenticated persona renders directory",t)}function Ct(e){for(let t of e)if(t)try{if(ae.existsSync(t)&&ae.statSync(t).isFile())return t}catch{}return null}function Oa(e,t=process.env){let r=t.PATH??"";if(!r)return null;let n=r.split(q.delimiter).map(o=>o.trim().replace(/^"+|"+$/g,"")).filter(Boolean);for(let o of n)for(let a of e){let s=q.join(o,a);try{if(ae.existsSync(s)&&ae.statSync(s).isFile())return s}catch{}}return null}function Tr(e={}){let t=e.platform??process.platform,r=e.env??process.env,n=e.homeDir??Wt.homedir(),o=(r.REPOCANVAS_BROWSER_BIN||r.CHROME_BIN||"").trim();if(o){let a=Ct([o]);if(a)return{id:"chrome",label:"System Browser",binPath:a}}if(t==="win32"){let a=r.ProgramFiles||"C:\\Program Files",s=r["ProgramFiles(x86)"]||"C:\\Program Files (x86)",i=r.LOCALAPPDATA||q.join(n,"AppData","Local"),c=Ct([q.join(a,"Google","Chrome","Application","chrome.exe"),q.join(s,"Google","Chrome","Application","chrome.exe"),q.join(i,"Google","Chrome","Application","chrome.exe")]);if(c)return{id:"chrome",label:"Google Chrome",binPath:c};let l=Ct([q.join(s,"Microsoft","Edge","Application","msedge.exe"),q.join(a,"Microsoft","Edge","Application","msedge.exe"),q.join(i,"Microsoft","Edge","Application","msedge.exe")]);if(l)return{id:"edge",label:"Microsoft Edge",binPath:l};let h=Ct([q.join(a,"BraveSoftware","Brave-Browser","Application","brave.exe"),q.join(s,"BraveSoftware","Brave-Browser","Application","brave.exe"),q.join(i,"BraveSoftware","Brave-Browser","Application","brave.exe")]);return h?{id:"brave",label:"Brave",binPath:h}:null}if(t==="darwin"){let a=[["chrome","Google Chrome","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"],["chrome","Google Chrome",q.join(n,"Applications/Google Chrome.app/Contents/MacOS/Google Chrome")],["edge","Microsoft Edge","/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"],["edge","Microsoft Edge",q.join(n,"Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge")],["brave","Brave","/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"],["brave","Brave",q.join(n,"Applications/Brave Browser.app/Contents/MacOS/Brave Browser")],["chromium","Chromium","/Applications/Chromium.app/Contents/MacOS/Chromium"]];for(let[s,i,c]of a)if(Ct([c]))return{id:s,label:i,binPath:c};return null}for(let[a,s,i]of[["chrome","Google Chrome",["google-chrome","google-chrome-stable"]],["edge","Microsoft Edge",["microsoft-edge","microsoft-edge-stable"]],["brave","Brave",["brave-browser","brave"]],["chromium","Chromium",["chromium","chromium-browser"]]]){let c=Oa(i,r);if(c)return{id:a,label:s,binPath:c}}return null}function Ia(e){let t=[q.join(e,"package.json"),q.join(e,"apps","web","package.json"),q.join(e,"web","package.json"),q.join(e,"frontend","package.json")];for(let r of t)try{if(!ae.existsSync(r))continue;let o=JSON.parse(ae.readFileSync(r,"utf8"))?.scripts??{};for(let a of[o.dev,o.start,o.preview]){if(typeof a!="string")continue;let s=a.match(/(?:--port|-p)(?:=|\s+)(\d{2,5})\b/)||a.match(/\bPORT=(\d{2,5})\b/)||a.match(/localhost:(\d{2,5})\b/);if(s){let i=Number(s[1]);if(Number.isInteger(i)&&i>=80&&i<=65535)return i}}}catch{}return null}function Ra(e){try{return JSON.parse(ae.readFileSync(q.join(e,"package.json"),"utf8"))?.name==="repocanvas"}catch{return!1}}async function Or(e,t={}){let r=t.fetchImpl??fetch,n=new Set(t.excludePorts??[]),o=e?Ra(e):!1,a=e?Ia(e):null,s=[];for(let i of[a,...t.ports??ka])typeof i=="number"&&i>0&&!n.has(i)&&!s.includes(i)&&s.push(i);for(let i of s)for(let c of["localhost","127.0.0.1"]){let l=`http://${c}:${i}`;try{if(!o)try{let d=await r(`${l}/api/live/status`,{signal:AbortSignal.timeout(350)});if(d.ok){let u=await d.json();if(u&&u.available===!0&&typeof u.bridgeVersion=="string")continue}}catch{}let h=await r(`${l}/`,{method:"GET",redirect:"manual",signal:AbortSignal.timeout(700),headers:{Accept:"text/html,*/*;q=0.8"}});if(await h.body?.cancel?.().catch(()=>{}),h.status>=200&&h.status<500)return l}catch{}}return null}function _a(){return new Promise((e,t)=>{let r=Cr.createServer();r.unref(),r.on("error",t),r.listen(0,"127.0.0.1",()=>{let n=r.address(),o=typeof n=="object"&&n?n.port:0;r.close(a=>{a||!o?t(a||new Error("Could not allocate free localhost port.")):e(o)})})})}function La(e){let t=[e,q.join(e,"apps","web"),q.join(e,"web"),q.join(e,"frontend")],r=ae.existsSync(q.join(e,"node_modules"));for(let n of t)try{let o=q.join(n,"package.json");if(!ae.existsSync(o)||!r&&!ae.existsSync(q.join(n,"node_modules")))continue;let a=JSON.parse(ae.readFileSync(o,"utf8"));if(a?.name==="repocanvas")continue;let s=a?.scripts??{};for(let i of["dev","preview"]){let c=s[i];if(typeof c=="string"&&c.trim())return{appDir:n,scriptName:i,cmdText:c.trim()}}}catch{}return null}async function ja(e,t={}){let r=q.resolve(e),n=La(r);if(!n)return null;let o=t.portOverride??await _a();if(!Number.isInteger(o)||o<1024||o>65535)return null;let s=/\bnext\b/i.test(n.cmdText)?["-p",String(o)]:["--port",String(o)],i=t.spawnImpl??Et,c=t.fetchImpl??fetch,l=t.platform??process.platform,h=t.bootTimeoutMs??9500,d={...t.env??process.env,PORT:String(o),HOST:"127.0.0.1",BROWSER:"none",CI:"1"},u=l==="win32"?i("cmd.exe",["/d","/s","/c",`npm.cmd run ${n.scriptName} -- ${s.join(" ")}`],{cwd:n.appDir,env:d,stdio:"ignore",windowsHide:!0}):i("npm",["run",n.scriptName,"--",...s],{cwd:n.appDir,env:d,detached:!0,stdio:"ignore"}),P=async()=>{try{if(u?.pid)if(l==="win32"){let y=i("taskkill",["/pid",String(u.pid),"/T","/F"],{stdio:"ignore",windowsHide:!0});await new Promise(E=>{y.once?.("exit",E),y.once?.("error",E),setTimeout(E,600).unref?.()})}else try{process.kill(-u.pid,"SIGTERM")}catch{u.kill?.("SIGTERM")}else u?.kill?.()}catch{}},v=Date.now()+h;for(;Date.now()<v;){for(let y of["127.0.0.1","localhost"]){let E=`http://${y}:${o}`;try{let m=await c(`${E}/`,{method:"GET",redirect:"manual",signal:AbortSignal.timeout(500),headers:{Accept:"text/html,*/*;q=0.8"}});if(await m.body?.cancel?.().catch(()=>{}),m.status>=200&&m.status<500)return{baseUrl:E,port:o,stop:P}}catch{}}await Ar(220)}return await P(),null}function Da(e,t){if(typeof e!="string")return;let r=e.trim();if(!(!r||/^(?:javascript|data|vbscript|mailto|tel):/i.test(r)))try{let n=t?new URL(r,t):new URL(r,"http://localhost");n.username="",n.password="",n.hash&&/(?:token|code|secret|key|session)=/i.test(n.hash)&&(n.hash="");for(let[o,a]of Array.from(n.searchParams.entries()))(Ca.test(o)||a.length>=20||/^(?:sk_|pk_|ghp_|eyJ)/i.test(a))&&n.searchParams.set(o,"[redacted]");if(t){let o=new URL(t);if(n.origin===o.origin)return`${n.pathname}${n.search}${n.hash}`}return/^[a-z]+:\/\//i.test(r)?n.toString():`${n.pathname}${n.search}${n.hash}`}catch{return r.split("?")[0]}}function Na(e,t){let r=String(e||"").split("?")[0].replace(/\/+$/,"")||"/",n=String(t||"").split("?")[0].replace(/\/+$/,"")||"/";if(r===n||!/\[[^\]]+\]|:[a-zA-Z0-9_]+/.test(r))return!1;let o=r.split("/").filter(Boolean),a=n.split("/").filter(Boolean);for(let s=0;s<o.length;s+=1){let i=o[s];if(/^\[\[\.\.\.[^\]]+\]\]$/.test(i))return!0;if(/^\[\.\.\.[^\]]+\]$/.test(i))return a.length>=s+1;if(s>=a.length)return!1;if(/^\[[^\]]+\]$/.test(i)||/^:[a-zA-Z0-9_]+$/.test(i)){if(!a[s])return!1;continue}if(i.toLowerCase()!==a[s].toLowerCase())return!1}return o.length===a.length}function Dn(e,t,r){let n=String(e||"/").split("?")[0]||"/";if(!Kt.test(n))try{let o=new URL(t,r),a=new URL(r);if(o.origin!==a.origin)return Ea.test(o.href)||Kt.test(o.pathname)?`${o.origin}${o.pathname}`:void 0;if(o.pathname!==n&&Kt.test(o.pathname))return o.pathname}catch{}}function Rn(e){let t=String(e||"/").trim()||"/",r=t==="/"?"home":t.replace(/^\/+|\/+$/g,"").replace(/\[([^\]]+)\]/g,"$1").replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase().slice(0,42)||"screen",n=kr.createHash("sha256").update(t).digest("hex").slice(0,8);return`${r}-${n}`}function Nn(e,t,r=8e3){return new Promise((n,o)=>{let a=t?t(e):new WebSocket(e),s=1,i=new Map,c=new Map,l=!1,h=S=>{for(let[,x]of i)clearTimeout(x.timer),x.reject(S);i.clear()},d=setTimeout(()=>{if(l)return;l=!0;let S=new Error("CDP WebSocket connection timed out");h(S);try{a.close()}catch{}o(S)},r);d.unref?.();let u=S=>{try{let x=typeof S?.data=="string"?S.data:Buffer.isBuffer(S)?S.toString("utf8"):String(S?.data??S),H=JSON.parse(x);if(typeof H.id=="number"){let j=i.get(H.id);j&&(i.delete(H.id),clearTimeout(j.timer),H.error?j.reject(new Error(H.error.message||"CDP command error")):j.resolve(H.result??{}));return}if(typeof H.method=="string"){let j=c.get(H.method);if(j)for(let A of Array.from(j))A(H.params??{},H.sessionId)}}catch{}},P=(S,x={},H=void 0,j=1e4)=>new Promise((A,J)=>{let W=s++,te=setTimeout(()=>{i.delete(W),J(new Error(`CDP timeout waiting for ${S}`))},j);te.unref?.(),i.set(W,{resolve:A,reject:J,timer:te});let X=JSON.stringify({id:W,method:S,params:x,...H?{sessionId:H}:{}});try{a.send(X)}catch(Q){clearTimeout(te),i.delete(W),J(Q)}}),v=(S,x=void 0,H=8e3)=>new Promise(j=>{let A=!1,J=X=>{A||(A=!0,clearTimeout(te),E(S,W),j(X))},W=(X,Q)=>{x&&Q&&Q!==x||J(X)},te=setTimeout(()=>J(null),H);te.unref?.(),y(S,W)}),y=(S,x)=>{c.has(S)||c.set(S,new Set),c.get(S).add(x)},E=(S,x)=>{c.get(S)?.delete(x)},m=()=>{clearTimeout(d),h(new Error("CDP connection closed"));try{a.close()}catch{}};typeof a.addEventListener=="function"?(a.addEventListener("open",()=>{l||(l=!0,clearTimeout(d),n({send:P,waitForEvent:v,on:y,off:E,close:m}))}),a.addEventListener("message",u),a.addEventListener("error",()=>{clearTimeout(d);let S=new Error("CDP WebSocket error");l||(l=!0,o(S)),h(S)}),a.addEventListener("close",()=>{clearTimeout(d);let S=new Error("CDP WebSocket closed");l||(l=!0,o(S)),h(S)})):typeof a.on=="function"&&(a.on("open",()=>{l||(l=!0,clearTimeout(d),n({send:P,waitForEvent:v,on:y,off:E,close:m}))}),a.on("message",S=>u({data:S})),a.on("error",S=>{clearTimeout(d),l||(l=!0,o(S)),h(S)}),a.on("close",()=>{clearTimeout(d);let S=new Error("CDP WebSocket closed");l||(l=!0,o(S)),h(S)}))})}var Ma=`(() => {
  const vw = Math.max(1, window.innerWidth || 1280);
  const vh = Math.max(1, window.innerHeight || 800);
  const round2 = (n) => Math.round(Math.max(0, Math.min(100, n)) * 100) / 100;
  const links = [];
  const seenHref = new Set();
  for (const a of Array.from(document.querySelectorAll('a[href]'))) {
    const raw = a.getAttribute('href') || '';
    if (!raw || raw.startsWith('#') || raw.startsWith('javascript:')) continue;
    try {
      const u = new URL(raw, window.location.href);
      if (u.origin === window.location.origin && !seenHref.has(u.pathname)) {
        seenHref.add(u.pathname);
        links.push(u.pathname);
      }
    } catch {}
  }

  const candidates = Array.from(
    document.querySelectorAll('a[href], button, form, input, [role="button"], h1, h2')
  );
  const hotspots = [];
  for (const el of candidates) {
    if (hotspots.length >= 16) break;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
      continue;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) continue;
    if (rect.bottom <= 0 || rect.right <= 0 || rect.top >= vh || rect.left >= vw) continue;

    const tag = el.tagName.toLowerCase();
    if (tag === 'input' && el.closest('form')) continue;

    const rawText = (
      el.getAttribute('aria-label') ||
      el.innerText ||
      el.textContent ||
      el.getAttribute('placeholder') ||
      el.getAttribute('value') ||
      el.getAttribute('name') ||
      tag
    )
      .replace(/\\s+/g, ' ')
      .trim()
      .slice(0, 80);
    if (!rawText) continue;

    const item = {
      index: hotspots.length + 1,
      tag,
      label: rawText,
      rectPct: {
        x: round2((rect.left / vw) * 100),
        y: round2((rect.top / vh) * 100),
        w: round2((rect.width / vw) * 100),
        h: round2((rect.height / vh) * 100),
      },
    };

    if (tag === 'a') {
      const href = el.getAttribute('href');
      if (href) item.href = href;
    }
    if (tag === 'form') {
      const names = Array.from(el.querySelectorAll('input[name], select[name], textarea[name]'))
        .map((inp) => inp.getAttribute('name') || '')
        .filter(Boolean)
        .slice(0, 8);
      if (names.length > 0) item.inputNames = names;
    } else if (tag === 'input') {
      const name = el.getAttribute('name') || el.getAttribute('type') || '';
      if (name) item.inputNames = [name];
    }

    hotspots.push(item);
  }

  return {
    finalHref: window.location.href,
    links,
    hotspots,
  };
})()`;function Ar(e){return new Promise(t=>setTimeout(t,e))}function $a(e){for(let t of["SingletonLock","lockfile"])try{if(ae.existsSync(q.join(e,t)))return!0}catch{}return!1}async function Mn(e,t,r=fetch,n=1e4){return new Promise((o,a)=>{let s=!1,i="",c=(u,P)=>{s||(s=!0,clearTimeout(d),clearInterval(h),u?a(u):o(P))},l=u=>{i+=u;let P=i.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:(\d+)\/[^\r\n\s]+)/i);if(P){let v=Number(P[2]);r(`http://127.0.0.1:${v}/json/version`,{signal:AbortSignal.timeout(1500)}).then(y=>y.ok?y.json():null).then(y=>{c(null,y?.webSocketDebuggerUrl||P[1])}).catch(()=>c(null,P[1]))}};e.stderr?.on("data",u=>l(String(u))),e.stdout?.on("data",u=>l(String(u))),e.once("error",u=>c(u)),e.once("exit",u=>{c(new Error(`Headless browser exited early (code ${u??"unknown"}).`))});let h=setInterval(()=>{let u=q.join(t,"DevToolsActivePort");try{if(ae.existsSync(u)){let P=ae.readFileSync(u,"utf8").trim().split(/\r?\n/),v=Number(P[0]),y=P[1]||"/devtools/browser";v>0&&c(null,`ws://127.0.0.1:${v}${y}`)}}catch{}},120);h.unref?.();let d=setTimeout(()=>{c(new Error("Timed out waiting for headless browser DevTools WebSocket."))},n);d.unref?.()})}function Ha(e){if(!Array.isArray(e)||e.length===0)return[{routePath:"/"}];let t=new Set,r=[];for(let n of e){let o=typeof n=="string"?n.trim():typeof n?.routePath=="string"?n.routePath.trim():"";!o||!o.startsWith("/")||t.has(o)||(t.add(o),r.push({routePath:o,...typeof n=="object"&&typeof n?.blockId=="string"&&n.blockId?{blockId:n.blockId}:{}}))}return r.length>0?r:[{routePath:"/"}]}async function Gt(e={}){let{repoRoot:t}=e;if(typeof t!="string"||!t.trim())throw new Error("Missing repoRoot for auth sign-in session.");let r=q.resolve(t);if(!ae.existsSync(r)||!ae.statSync(r).isDirectory())throw new Error(`Project directory does not exist: ${r}`);let n=Er(r,{platform:e.platform,env:e.env,homeDir:e.homeDir,ensureCreated:!0}),o=e.browserOverride??Tr({platform:e.platform,env:e.env,homeDir:e.homeDir});if(!o)throw new Error("No installed Chrome, Edge, or Brave browser was found to launch an isolated sign-in session.");let a=typeof e.url=="string"&&e.url.trim()||await Or(r,{fetchImpl:e.fetchImpl,excludePorts:e.excludePorts});if(!a)throw new Error("No running local dev server or live URL found. Start your dev server or pass a URL first.");let s=new URL(e.loginPath||"/",a);if(s.protocol!=="http:"&&s.protocol!=="https:")throw new Error("Only http:// and https:// sign-in URLs are allowed.");let i=e.spawnImpl??Et,c=[`--user-data-dir=${n}`,"--no-first-run","--no-default-browser-check","--new-window",s.toString()];return i(o.binPath,c,{detached:!0,stdio:"ignore",windowsHide:!1}).unref?.(),{opened:!0,browserName:o.label,profileDir:n,targetUrl:s.toString()}}var xr=new Map;function Fa(e,t,r={}){let n=String(e||"").trim(),o;if(/^https?:\/\//i.test(n)){let s=r.platform??process.platform,i=r.env??process.env,c=r.homeDir??Wt.homedir(),l=s==="win32"?q.win32:q.posix,h=kr.createHash("sha256").update(new URL(n).origin.toLowerCase()).digest("hex");if(s==="win32"){let d=typeof i.LOCALAPPDATA=="string"&&i.LOCALAPPDATA.trim()||l.join(c,"AppData","Local");o=l.join(d,"RepoCanvas","auth-profiles",`url-${h}`)}else if(s==="darwin")o=l.join(c,"Library","Application Support","RepoCanvas","auth-profiles",`url-${h}`);else{let d=typeof i.XDG_STATE_HOME=="string"&&i.XDG_STATE_HOME.trim()||l.join(c,".local","state");o=l.join(d,"repocanvas","auth-profiles",`url-${h}`)}}else o=Er(n,{platform:r.platform,env:r.env,homeDir:r.homeDir,ensureCreated:!0});let a=q.join(o,`persona-${t}`);return ae.mkdirSync(a,{recursive:!0,mode:448}),a}var Ua=/^(?:sb-[a-z0-9_-]+-auth-token|clerk[-_.:]|@@auth0spajs@@|firebase:authUser:)|(?:^|[_.:-])(?:auth|session|jwt|bearer|supabase|clerk|auth0|token)(?:$|[_.:-])|(?:access|id|refresh|auth|session|csrf)Token$/i;function Ba(){return`(() => {
    const out = {};
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (!k || !${Ua.toString()}.test(k)) continue;
        const v = window.localStorage.getItem(k);
        if (typeof v === 'string') out[k] = v;
      }
    } catch {}
    return out;
  })()`}async function $n(e={}){let t=Ce(e.personaId,{allowGuest:!1})??"customer",r=typeof e.repoRoot=="string"&&e.repoRoot.trim()?q.resolve(e.repoRoot.trim()):"",n=typeof e.targetOrigin=="string"&&e.targetOrigin.trim()||typeof e.url=="string"&&e.url.trim()||(r?await Or(r,{fetchImpl:e.fetchImpl,excludePorts:e.excludePorts}):"");if(!n)throw new Error("No running local dev server or live URL found. Start your app or pass a URL first.");let o=new URL(e.loginPath||"/login",n);if(o.protocol!=="http:"&&o.protocol!=="https:")throw new Error("Only http:// and https:// sign-in URLs are allowed.");let a=o.origin,s=typeof e.personaScopeKey=="string"&&e.personaScopeKey.trim()||r||a,i=e.stateOptions&&typeof e.stateOptions=="object"?e.stateOptions:{},c=e.browserOverride??Tr({platform:e.platform,env:e.env,homeDir:e.homeDir});if(!c)throw new Error("No installed Chrome, Edge, or Brave browser was found to launch an isolated sign-in session.");let l=`${a}::${t}`,h=xr.get(l);h&&h.stop();let d=Fa(r||a,t,e);try{ae.rmSync(q.join(d,"DevToolsActivePort"),{force:!0})}catch{}let u=e.spawnImpl??Et,P=["--remote-debugging-port=0","--remote-debugging-address=127.0.0.1",`--user-data-dir=${d}`,"--no-first-run","--no-default-browser-check","--new-window",o.toString()],v=u(c.binPath,P,{detached:!1,stdio:["ignore","pipe","pipe"],windowsHide:!1}),y=e.fetchImpl??fetch,E=!1,m=null,S=null,x=null,H=(W=!1)=>{E||(E=!0,xr.delete(l),S&&clearInterval(S),x&&clearTimeout(x),W&&m&&m.send("Browser.close").catch(()=>{}),setTimeout(()=>{try{m?.close()}catch{}if(W)try{v.kill()}catch{}},200).unref?.())};v.once("exit",()=>H(!1));let j=null,A=null,J=async(W=!1)=>{if(!m||E)return!1;try{let te=await m.send("Target.getTargets"),X=Array.isArray(te?.targetInfos)?te.targetInfos.filter(me=>me.type==="page"&&typeof me.url=="string"&&me.url.startsWith(a)):[];if(X.length===0)return!1;let Q=X[0],{sessionId:G}=await m.send("Target.attachToTarget",{targetId:Q.targetId,flatten:!0});await m.send("Network.enable",{},G).catch(()=>{}),await m.send("Runtime.enable",{},G).catch(()=>{});let ge=await m.send("Network.getCookies",{urls:[a]},G),pe=Array.isArray(ge?.cookies)?ge.cookies:[],fe=await m.send("Runtime.evaluate",{expression:Ba(),returnByValue:!0},G),Z=fe?.result?.value&&typeof fe.result.value=="object"?fe.result.value:{},ye=JSON.stringify(pe.map(me=>`${me.name}=${me.value}`)),ce=JSON.stringify(Z);if(j===null&&(j=ye,A=ce,!W))return!1;let V=new URL(Q.url),ee=!Kt.test(V.pathname),F=ye!==j||ce!==A,Me=pe.length>0||Object.keys(Z).length>0;if(W||Me&&(F||ee)){let me=Tn(s,t,{cookies:pe,localStorageEntries:Z},i);return e.onSynced?.({targetOrigin:a,personaScopeKey:s,personaId:t,personas:me.statuses??_e(s,i)}),H(e.autoCloseWindow!==!1),!0}}catch{}return!1};return xr.set(l,{stop:()=>H(!1),syncNow:()=>J(!0)}),(async()=>{try{let W=e.wsUrlOverride??await Mn(v,d,y,e.launchTimeoutMs??12e3);if(E)return;m=await Nn(W,e.wsFactory),await J(!1),S=setInterval(()=>{J(!1)},1200),S.unref?.(),x=setTimeout(()=>{H(!1)},e.syncTimeoutMs??18e4),x.unref?.()}catch{H(!1)}})(),{opened:!0,browserName:c.label,personaId:t,profileDir:d,targetOrigin:a,targetUrl:o.toString()}}async function qt(e={}){let{repoRoot:t}=e;if(typeof t!="string"||!t.trim())throw new Error("Missing repoRoot for screen capture.");let r=q.resolve(t);if(!ae.existsSync(r)||!ae.statSync(r).isDirectory())throw new Error(`Project directory does not exist: ${r}`);let n=e.fetchImpl??fetch,o=typeof e.baseUrl=="string"?e.baseUrl.trim():"",a=null,s=o||await Or(r,{fetchImpl:n,excludePorts:e.excludePorts});if(!s&&e.autoStartDevServer===!0&&(a=await ja(r,{fetchImpl:n,spawnImpl:e.devSpawnImpl??e.spawnImpl??Et,platform:e.platform,env:e.env,bootTimeoutMs:e.devBootTimeoutMs,portOverride:e.devPortOverride}),a&&(s=a.baseUrl)),!s)throw new Error("Could not detect a running localhost dev server (checked ports 3000, 5173, 4321, 8000, 8080). Start your app or enter its live URL.");try{let i=new URL(s);if(i.protocol!=="http:"&&i.protocol!=="https:")throw new Error("Only http:// and https:// base URLs are supported for screen capture.");let c=i.origin,l=i.toString().replace(/\/+$/,""),h=e.browserOverride??Tr({platform:e.platform,env:e.env,homeDir:e.homeDir});if(!h)throw new Error("No installed Chrome, Edge, or Brave browser was found on this machine.");let d=Er(r,{platform:e.platform,env:e.env,homeDir:e.homeDir,ensureCreated:!0}),u=null,P=e.useAuthProfile===!1||$a(d)?u=ae.mkdtempSync(q.join(Wt.tmpdir(),"repocanvas-cdp-")):d,v=Ce(e.personaId,{allowGuest:!1}),y=v?jn(r,{platform:e.platform,env:e.env,homeDir:e.homeDir,ensureCreated:!0}):q.join(r,"repocanvas-renders");v||ae.mkdirSync(y,{recursive:!0});let E=q.join(y,"manifest.json"),m={};try{if(ae.existsSync(E)){let V=JSON.parse(ae.readFileSync(E,"utf8"));V&&typeof V.entries=="object"&&V.entries&&(m={...V.entries})}}catch{m={}}let S=Ha(e.routes),x=S.filter(V=>!/\[[^\]]+\]|:[a-zA-Z0-9_]+/.test(V.routePath)),H=S.filter(V=>/\[[^\]]+\]|:[a-zA-Z0-9_]+/.test(V.routePath));x.length===0&&x.unshift({routePath:"/"});let j=e.platform??process.platform,A=e.env??process.env,J=j==="linux",W=J&&(A.REPOCANVAS_CONTAINER==="1"||!!A.RAILWAY_ENVIRONMENT||typeof process.getuid=="function"&&process.getuid()===0||ae.existsSync("/.dockerenv")),te=e.spawnImpl??Et,X=["--headless=new","--remote-debugging-port=0","--remote-debugging-address=127.0.0.1",`--user-data-dir=${P}`,...J?["--disable-dev-shm-usage","--disable-gpu"]:[],...W?["--no-sandbox","--disable-setuid-sandbox"]:[],"--hide-scrollbars","--window-size=1280,800","--no-first-run","--no-default-browser-check","--disable-background-networking","--disable-sync","--mute-audio","about:blank"];try{ae.rmSync(q.join(P,"DevToolsActivePort"),{force:!0})}catch{}let Q=te(h.binPath,X,{stdio:["ignore","pipe","pipe"],windowsHide:!0}),G=null,ge=new Set,pe={...m},fe=0,Z=0;try{let V=e.wsUrlOverride??await Mn(Q,P,n,e.launchTimeoutMs??12e3);G=await Nn(V,e.wsFactory);let{targetId:ee}=await G.send("Target.createTarget",{url:"about:blank"}),{sessionId:F}=await G.send("Target.attachToTarget",{targetId:ee,flatten:!0});if(await G.send("Page.enable",{},F),await G.send("Runtime.enable",{},F),await G.send("Network.enable",{},F).catch(()=>{}),v){let re=Cn(c,v);if(re.customHeaders&&Object.keys(re.customHeaders).length>0&&await G.send("Network.setExtraHTTPHeaders",{headers:re.customHeaders},F).catch(()=>{}),Array.isArray(re.cookies)&&re.cookies.length>0&&await G.send("Network.setCookies",{cookies:re.cookies.map(le=>({name:le.name,value:le.value,url:c,path:le.path||"/",httpOnly:!!le.httpOnly,...typeof le.expires=="number"?{expires:le.expires}:{}}))},F).catch(()=>{}),re.storage&&Object.keys(re.storage).length>0){let le=JSON.stringify(re.storage);await G.send("Page.addScriptToEvaluateOnNewDocument",{source:`(() => { try { const entries = ${le}; for (const [k, v] of Object.entries(entries)) { window.localStorage.setItem(k, v); } } catch {} })()`},F).catch(()=>{})}}let Me=async(re,le=void 0)=>{let Ae=le||re.routePath,De=new URL(Ae,`${l}/`).toString();await G.send("Emulation.setDeviceMetricsOverride",{width:1280,height:800,deviceScaleFactor:1,mobile:!1},F);let Je=G.waitForEvent("Page.loadEventFired",F,7500);await G.send("Page.navigate",{url:De},F),await Je.catch(()=>null),(e.settleMs??300)>0&&await Ar(e.settleMs??300);let Se=(await G.send("Runtime.evaluate",{expression:Ma,returnByValue:!0},F))?.result?.value??{},Ue=typeof Se.finalHref=="string"?Se.finalHref:De,R=Array.isArray(Se.links)?Se.links:[];for(let T of R)typeof T=="string"&&T.startsWith("/")&&ge.add(T);let w=Dn(Ae,Ue,c);w&&(Z+=1);let I=(Array.isArray(Se.hotspots)?Se.hotspots:[]).map((T,Y)=>{let B=T.href?Da(T.href,c):void 0,se=B&&B.startsWith("/")?B.split("?")[0]:void 0;return{index:Y+1,tag:String(T.tag||"div"),label:String(T.label||"").slice(0,80),...B?{href:B}:{},...Array.isArray(T.inputNames)&&T.inputNames.length>0?{inputNames:T.inputNames}:{},...se?{targetRoute:se}:{},...T.rectPct?{rectPct:T.rectPct}:{}}}),b=v?`persona-${v}-${Rn(re.routePath)}`:Rn(re.routePath),f=`${b}.webp`,g=await G.send("Page.captureScreenshot",{format:"webp",quality:82},F);typeof g?.data=="string"&&g.data&&ae.writeFileSync(q.join(y,f),Buffer.from(g.data,"base64"),v?{mode:384}:void 0);let k;if(e.includeMobile){await G.send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:2,mobile:!0},F),(e.settleMs??150)>0&&await Ar(Math.min(200,e.settleMs??150));let T=await G.send("Page.captureScreenshot",{format:"webp",quality:80},F);typeof T?.data=="string"&&T.data&&(k=`${b}-mobile.webp`,ae.writeFileSync(q.join(y,k),Buffer.from(T.data,"base64"),v?{mode:384}:void 0))}pe[re.routePath]={routePath:re.routePath,...re.blockId?{blockId:re.blockId}:{},desktopFile:f,...k?{mobileFile:k}:{},capturedAt:new Date().toISOString(),source:"bridge-cdp",...w?{authRedirectedTo:w}:{},...le?{resolvedConcretePath:le}:{},viewport:{width:1280,height:800},hotspots:I},fe+=1},me=Math.min(e.maxScreens??40,80),Ge=Date.now()+(e.batchTimeoutMs??5e4),je=async(re,le=void 0)=>{try{await Me(re,le)}catch(Ae){let De=Ae instanceof Error?Ae.message:String(Ae);if(/CDP (?:connection|WebSocket) closed/i.test(De))throw Ae}};for(let re of x){if(fe>=me||Date.now()>=Ge)break;await je(re)}if(!e.routes||e.routes.length===0)for(let re of ge){if(fe>=Math.min(10,me)||Date.now()>=Ge)break;pe[re]||await je({routePath:re})}for(let re of H){if(fe>=me||Date.now()>=Ge)break;let le=null;for(let Ae of ge)if(Na(re.routePath,Ae)){le=Ae;break}le&&await je(re,le)}}finally{G?.close();try{Q.kill()}catch{}if(u)try{ae.rmSync(u,{recursive:!0,force:!0})}catch{}}let ye=a?"":l,ce={version:1,...ye?{baseUrl:ye}:{},updatedAt:new Date().toISOString(),entries:pe};return ae.writeFileSync(E,`${JSON.stringify(ce,null,2)}
`,v?{encoding:"utf8",mode:384}:"utf8"),{ok:!0,baseUrl:ye,ephemeralDevServer:!!a,browserName:h.label,capturedCount:fe,authRedirectCount:Z,manifestPath:E,manifest:ce}}finally{a&&await a.stop()}}function Hn(e,t,r={}){if(typeof e!="string"||!e.trim())return null;let n=String(t||"").trim();if(!/^[a-zA-Z0-9._-]+$/.test(n)||n.startsWith("."))return null;let o=q.extname(n).toLowerCase();if(!new Set([".webp",".png",".svg",".json"]).has(o)||o===".json"&&n!=="manifest.json")return null;let s=/^persona-(?:customer|admin)-[a-zA-Z0-9._-]+\.(?:webp|png)$/i.test(n),i;if(s)try{i=jn(e,r)}catch{return null}else i=q.resolve(e,"repocanvas-renders");let c=q.resolve(i,n);if(c!==q.join(i,n)||!c.startsWith(`${i}${q.sep}`))return null;try{return!ae.existsSync(c)||!ae.statSync(c).isFile()?null:{content:ae.readFileSync(c),contentType:o===".webp"?"image/webp":o===".png"?"image/png":o===".svg"?"image/svg+xml":"application/json; charset=utf-8",filePath:c}}catch{return null}}function _n(e,t=!0){let r=Cr.isIP(e);if(r===4){let[n,o]=e.split(".").map(Number);return n===127?!t:n===0||n===10||n>=224||n===169&&o===254||n===172&&o>=16&&o<=31||n===192&&o===168||n===100&&o>=64&&o<=127}if(r===6){let n=e.toLowerCase();if(n==="::1")return!t;if(n==="::"||n.startsWith("fc")||n.startsWith("fd")||/^fe[89ab]/.test(n))return!0}return!1}async function Fn(e,t={}){let r=t.fetchImpl??fetch,n=t.allowLoopback!==!1;if(typeof e!="string"||!e.trim()||e.length>512)throw new Error("Please provide a valid http(s) URL.");let o=new URL(e.trim());if(t.requireHttps&&o.protocol!=="https:")throw new Error("Only https:// URLs can be checked.");if(o.protocol!=="http:"&&o.protocol!=="https:")throw new Error("Only http:// and https:// URLs can be checked.");if(o.username||o.password)throw new Error("URLs containing credentials are not allowed.");let a=o.hostname.toLowerCase(),s=a==="localhost"||a==="127.0.0.1"||a==="::1"||a==="[::1]";if(s&&!n)throw new Error("Loopback addresses cannot be probed in public mode.");if(!s){if(Cr.isIP(a)!==0){if(_n(a,n))throw new Error("Private network IP addresses cannot be probed.")}else if(!t.skipDnsLookup){let v=await Aa.lookup(a,{all:!0,verbatim:!0});if(!v.length||v.some(y=>_n(y.address,n)))throw new Error("Target domain resolves to a private network address.")}}let i=await r(o.toString(),{method:"HEAD",redirect:"manual",signal:AbortSignal.timeout(4500)});(i.status===405||i.status===501)&&(i=await r(o.toString(),{method:"GET",redirect:"manual",signal:AbortSignal.timeout(4500)}),await i.body?.cancel?.().catch(()=>{}));let c=(i.headers.get("x-frame-options")||"").trim(),h=(i.headers.get("content-security-policy")||"").match(/(?:^|;)\s*frame-ancestors\s+([^;]+)/i),d=h?h[1].trim():"";if(c&&/^(?:deny|sameorigin)\b/i.test(c))return{frameBlocked:!0,reason:`Target sends X-Frame-Options: ${c}`,status:i.status};if(d&&!/(?:^|\s)(?:\*|https?:)(?:\s|$)/i.test(d))return{frameBlocked:!0,reason:`Target sends CSP frame-ancestors ${d}`,status:i.status};let u=i.headers.get("location")||"",P=i.status>=300&&i.status<400&&u?Dn(o.pathname,u,o.origin)||u:void 0;return{frameBlocked:!1,status:i.status,...P?{redirectedTo:P}:{}}}import{spawn as ii}from"node:child_process";import Io from"node:crypto";import ue from"node:fs";import Co from"node:http";import Qt from"node:os";import M from"node:path";import{fileURLToPath as ci}from"node:url";var Un=Object.freeze([]),Ka="img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com";var Wa="connect-src 'self' https: http://localhost:* http://127.0.0.1:* ws://localhost:* ws://127.0.0.1:* https://api.github.com https://raw.githubusercontent.com https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com";var Ga="frame-src 'self' blob: https: http://localhost:* http://127.0.0.1:*",mt="frame-ancestors 'self' http://localhost:* http://127.0.0.1:* https://localhost:* https://127.0.0.1:* vscode-webview: vscode-file: https://*.vscode-cdn.net https://*.github.dev https://*.app.github.dev app: file:";function qa({nonce:e=null,useStaticHashes:t=!1}={}){return e?`script-src 'nonce-${e}' 'strict-dynamic' https: 'unsafe-inline' 'report-sample'`:t?`script-src 'self'${Un.length>0?` ${Un.join(" ")}`:""} https://www.googletagmanager.com 'report-sample'`:"script-src 'self' 'report-sample'"}function Bn({nonce:e=null}={}){return["default-src 'self'",qa({nonce:e,useStaticHashes:!1}),"style-src 'self' 'unsafe-inline'",Ka,"font-src 'self' data:",Wa,Ga,"worker-src 'self' blob:","object-src 'none'","base-uri 'none'",mt,"form-action 'self'"].join("; ")}import{spawn as Ir}from"node:child_process";import Kn from"node:fs";import Wn from"node:path";var Va=/^dsp_[a-zA-Z0-9_-]{4,32}$/,Gn=/^[a-zA-Z0-9/_.-]{1,120}$/,za=new Set(["cursor:","claude-cli:","windsurf:","codex:"]),Ja=new Set(["127.0.0.1","localhost","[::1]","::1"]);function Xa(e){if(typeof e!="string")return!1;let t=e.trim();if(!t||/[\s/?#@]/.test(t))return!1;try{let r=new URL(`http://${t}`);if(r.username||r.password||r.pathname!=="/"||r.search||r.hash)return!1;let n=Number(r.port);return!r.port||!Number.isInteger(n)||n<1||n>65535?!1:Ja.has(r.hostname.toLowerCase())}catch{return!1}}function tt(e,t=140){if(typeof e!="string")return"";let r=e.replace(/\$\([^)]*\)/g," ").replace(/`[^`]*`/g," ").replace(/[\u0000-\u001F\u007F]/g," ").replace(/[$`&|;<>\\^%!~"'{}]/g," ").replace(/\s+/g," ").trim();if(!r)return"";if(r.length<=t)return r;let n=r.slice(0,Math.max(20,t-3)),o=n.lastIndexOf(" ");return`${(o>n.length*.6?n.slice(0,o):n).trimEnd()}...`}function Ya({dispatchId:e,count:t=1,routePath:r,noteSummary:n,noteSummaries:o,mode:a="single"}={}){let s=typeof e=="string"?e.trim():"";if(!Va.test(s))throw new Error(`Invalid dispatchId for IDE launch: "${String(e)}"`);let i=Number.isInteger(t)&&t>0?t:1,c=typeof r=="string"?r.trim():"",l=Gn.test(c)?c:"",h=l?` on ${l}`:"",d=i===1?"note":"notes",u=tt(n,140),P=Array.isArray(o)?o.map(v=>tt(v,110)).filter(Boolean):[];if(a==="rollback")return[u?`Rollback${h}: ${u}`:`Rollback requested${h}`,"",`RepoCanvas rollback dispatch ${s}. Call repocanvas_get_dispatch({ dispatchId: "${s}" }) for the original note, resolution summary, and blast-radius guardrails. Surgically undo ONLY the changes made for this note without affecting connected dependencies, data flows, or unrelated edits, then call repocanvas_resolve_annotation with a concise resolutionNote summarizing what was rolled back.`].join(`
`);if(a==="reply"&&u)return[`Reply${h}: ${u}`,"",`RepoCanvas dispatch ${s}. Call repocanvas_get_dispatch({ dispatchId: "${s}" }) for the full note thread and DOM/source context, continue the fix, then call repocanvas_resolve_annotation with a concise resolutionNote (or repocanvas_reply_annotation if you need clarification; if the user answers in IDE chat instead of RepoCanvas, call repocanvas_reply_annotation with author: "user" and needsReply: false to close the RepoCanvas reply box).`].join(`
`);if(i>1){let E=(P.length>0?P:u?[u]:[]).slice(0,5).map((H,j)=>`${j+1}. ${H}`),m=Math.max(0,i-E.length);m>0&&E.length>0&&E.push(`... (+${m} more ${m===1?"note":"notes"})`);let S=`RepoCanvas dispatch ${s} (${i} ${d}${h}):`,x=E.length>0?[S,...E,""]:[S,""];return x.push(`Call repocanvas_get_dispatch({ dispatchId: "${s}" }) for full DOM and source context, apply all ${i} fixes, then call repocanvas_resolve_annotation for each with a concise resolutionNote (or repocanvas_reply_annotation to ask a question on a note).`),x.join(`
`)}return u?[`Note${h}: ${u}`,"",`RepoCanvas dispatch ${s} (${i} ${d}${h}). Call repocanvas_get_dispatch({ dispatchId: "${s}" }) for full DOM and source context, apply the fix, then call repocanvas_resolve_annotation with a concise resolutionNote (or repocanvas_reply_annotation to ask a question on the note).`].join(`
`):`Apply RepoCanvas visual fix dispatch ${s} (${i} ${d}${h}). Call repocanvas_get_dispatch({ dispatchId: "${s}" }) for full DOM and source context, apply the fix, then call repocanvas_resolve_annotation with a concise resolutionNote (or repocanvas_reply_annotation to ask a question on the note).`}function gt(e,t,r,n){return new Promise(o=>{let a=!1,s=null,i=c=>{a||(a=!0,s&&clearTimeout(s),o(c))};try{let c=e(t,r,n);if(!c||typeof c.once!="function"){i({ok:!0});return}c.once("error",l=>{i({ok:!1,error:l instanceof Error?l.message:String(l)})}),c.once("spawn",()=>{c.unref?.(),i({ok:!0})}),s=setTimeout(()=>{c.unref?.(),i({ok:!0})},120),s.unref?.()}catch(c){i({ok:!1,error:c instanceof Error?c.message:String(c)})}})}function Za(e,t=process.env){let r=t.PATH??"";if(!r)return null;let n=r.split(Wn.delimiter).map(o=>o.trim().replace(/^"+|"+$/g,"")).filter(Boolean);for(let o of n)for(let a of e){let s=Wn.join(o,a);try{if(Kn.existsSync(s)&&Kn.statSync(s).isFile())return s}catch{}}return null}async function Qa(e,t={}){let r;try{r=new URL(e)}catch{throw new Error(`Invalid IDE URI: ${String(e)}`)}if(!za.has(r.protocol))throw new Error(`Refusing disallowed IDE URI protocol: ${r.protocol}`);let n=r.toString(),o=t.platform??process.platform,a=t.env??process.env,s=t.spawnImpl??Ir,i={detached:!0,stdio:"ignore"};if(o==="win32"){let l=`'${n.replace(/'/g,"''")}'`,h=await gt(s,"powershell.exe",["-NoProfile","-NonInteractive","-WindowStyle","Hidden","-Command",`Start-Process -FilePath ${l}`],{...i,windowsHide:!0});return h.ok?{opened:!0,method:"win32-start-process",uri:n}:{opened:!1,method:"win32-start-process",reason:h.error||"Could not launch Windows IDE URI.",uri:n}}if(o==="linux"&&(a.WSL_DISTRO_NAME||a.WSL_INTEROP)){let l=`'${n.replace(/'/g,"''")}'`;if((await gt(s,"powershell.exe",["-NoProfile","-NonInteractive","-Command",`Start-Process -FilePath ${l}`],i)).ok)return{opened:!0,method:"wsl-host-uri",uri:n}}if(o==="darwin"){let l=await gt(s,"open",[n],i);return{opened:l.ok,method:"macos-open",...l.error?{reason:l.error}:{},uri:n}}if(!a.DISPLAY&&!a.WAYLAND_DISPLAY)return{opened:!1,method:"headless-fallback",reason:"No GUI display detected for IDE deep-link launch.",uri:n};let c=await gt(s,"xdg-open",[n],i);return{opened:c.ok,method:"linux-xdg-open",...c.error?{reason:c.error}:{},uri:n}}function es(e,t=process.platform,r=process.env){return typeof e=="string"&&e.trim()?e.trim():Za(t==="win32"?["code.exe","code.cmd"]:["code","code-insiders"],r)}async function ts({vscodeBinPath:e,triggerPrompt:t,repoRoot:r,platform:n=process.platform,env:o=process.env,spawnImpl:a=Ir}){let s=es(e,n,o);if(!s)return{opened:!1,reason:"VS Code CLI binary not found."};let i=["chat","-m","agent",t];if(r&&i.push("-a",r),n==="win32"&&/\.(cmd|bat)$/i.test(s)){let d=["chat","-m","agent",t.replace(/"/g,"'")].map(P=>`"${P}"`).join(" "),u=await gt(a,o.ComSpec||"cmd.exe",["/d","/s","/c",`"${s}" ${d}`],{detached:!0,stdio:"ignore",windowsHide:!0});return{opened:u.ok,...u.error?{reason:u.error}:{}}}let l=await gt(a,s,i,{detached:!0,stdio:"ignore",windowsHide:!0});return{opened:l.ok,...l.error?{reason:l.error}:{}}}async function rs({triggerPrompt:e,dispatchId:t,count:r=1,routePath:n,noteSummary:o,mode:a="single",env:s=process.env,fetchImpl:i=fetch}={}){let c=typeof s.ANTIGRAVITY_LS_ADDRESS=="string"?s.ANTIGRAVITY_LS_ADDRESS.trim():"",l=typeof s.ANTIGRAVITY_CSRF_TOKEN=="string"?s.ANTIGRAVITY_CSRF_TOKEN.trim():"",h=typeof s.ANTIGRAVITY_PROJECT_ID=="string"?s.ANTIGRAVITY_PROJECT_ID.trim():"";if(!c||!l||!Xa(c))return{opened:!1,reason:"Antigravity ConversationService env not available."};let d=typeof n=="string"&&Gn.test(n.trim())?n.trim():t||"note",u=tt(o,56),P=u?a==="rollback"?`RepoCanvas rollback: ${u}`:a==="reply"?`RepoCanvas reply: ${u}`:r>1?`RepoCanvas (${r} notes): ${u}`:`RepoCanvas: ${u}`:a==="rollback"?`RepoCanvas rollback (${d})`:r>1?`RepoCanvas (${r} notes on ${d})`:`RepoCanvas fix (${d})`,v={...h?{projectId:h}:{},title:P,tags:["repocanvas"],prompt:[{text:e}]};try{let y=await i(`http://${c}/product.v1.ConversationService/CreateConversation`,{method:"POST",headers:{"Content-Type":"application/json","Connect-Protocol-Version":"1","x-antigravity-csrf-token":l},body:JSON.stringify(v),signal:AbortSignal.timeout(5e3)});if(!y.ok)return{opened:!1,reason:`HTTP ${y.status}`};let E=await y.json().catch(()=>null),m=typeof E?.conversation?.id=="string"&&E.conversation.id.trim()?E.conversation.id.trim():void 0;return{opened:!0,...m?{conversationId:m}:{}}}catch(y){return{opened:!1,reason:y instanceof Error?y.message:String(y)}}}async function Rr({dispatch:e,statusSnapshot:t,repoRoot:r,preferredDeliveryMode:n,vscodeBinPath:o,spawnImpl:a=Ir,openUriImpl:s=Qa,fetchImpl:i=fetch,platform:c=process.platform,env:l=process.env}={}){if(!t?.isConnected)return{ok:!1,error:"MCP server is not actively connected in your IDE."};if(!e||!e.id)return{ok:!1,error:"Dispatch record with valid id is required."};let h=Array.isArray(e.annotationIds)&&e.annotationIds.length>0?e.annotationIds.length:1,d=Ya({dispatchId:e.id,count:h,routePath:e.routePath,noteSummary:e.noteSummary,noteSummaries:e.noteSummaries,mode:e.mode}),u=Array.isArray(t.liveClients)?t.liveClients:[],P=Array.isArray(e.annotationIds)?e.annotationIds.filter(S=>typeof S=="string"&&S.trim()):[],v=u.find(S=>{if(!S?.awaitingNotes)return!1;let x=Array.isArray(S.awaitingAnnotationIds)?S.awaitingAnnotationIds:[];return x.length===0?!1:P.some(H=>x.includes(H))})??u.find(S=>S?.awaitingNotes?(Array.isArray(S.awaitingAnnotationIds)?S.awaitingAnnotationIds:[]).length===0:!1);if(v)return{ok:!0,deliveryMethod:"live-listener",targetClient:v.clientKind||"unknown",triggerPrompt:d,copyTrigger:!1,message:e.mode==="reply"?"Pushed reply directly to your open AI chat":"Pushed directly to your active AI listener"};let y=u.find(S=>!!S?.capabilities?.supportsClaudeChannel);if(y)return{ok:!0,deliveryMethod:"claude-channel",targetClient:y.clientKind||"claude-code",triggerPrompt:d,copyTrigger:!1,message:"Pushed directly into Claude Code channel"};let m=(t.activeClient??u[0]??null)?.clientKind||"unknown";if(m==="antigravity"){let S=await rs({triggerPrompt:d,dispatchId:e.id,count:h,routePath:e.routePath,noteSummary:e.noteSummary,mode:e.mode,env:l,fetchImpl:i});if(S.opened)return{ok:!0,deliveryMethod:"antigravity-conversation",targetClient:"antigravity",...S.conversationId?{conversationId:S.conversationId}:{},triggerPrompt:d,copyTrigger:!1,message:"Created new Antigravity chat with note dispatch"}}if(m==="cursor"){let S=`cursor://anysphere.cursor-deeplink/prompt?text=${encodeURIComponent(d)}`;if((await s(S,{platform:c,env:l,spawnImpl:a})).opened)return{ok:!0,deliveryMethod:"cursor-deeplink",targetClient:"cursor",deepLinkUrl:S,triggerPrompt:d,copyTrigger:!1,message:"Opened Cursor chat with note dispatch"}}if(m==="vscode"&&(await ts({vscodeBinPath:o,triggerPrompt:d,repoRoot:r,platform:c,env:l,spawnImpl:a})).opened)return{ok:!0,deliveryMethod:"vscode-chat-cli",targetClient:"vscode",triggerPrompt:d,copyTrigger:!1,message:"Opened VS Code Copilot Chat with note dispatch"};if(m==="claude-code"){let S=new URLSearchParams;r&&S.set("cwd",r),S.set("q",d);let x=`claude-cli://open?${S.toString()}`;if((await s(x,{platform:c,env:l,spawnImpl:a})).opened)return{ok:!0,deliveryMethod:"claude-cli-deeplink",targetClient:"claude-code",deepLinkUrl:x,triggerPrompt:d,copyTrigger:!1,message:"Opened Claude Code with note dispatch"}}if(m==="windsurf"){let S=new URLSearchParams;r&&S.set("folder",r),S.set("prompt",d);let x=`windsurf://cascade/newChat?${S.toString()}`;if((await s(x,{platform:c,env:l,spawnImpl:a})).opened)return{ok:!0,deliveryMethod:"windsurf-deeplink",targetClient:"windsurf",deepLinkUrl:x,triggerPrompt:d,copyTrigger:!1,message:"Opened Windsurf Cascade chat with note dispatch"}}if(m==="codex"){let S=new URLSearchParams;r&&S.set("path",r),S.set("prompt",d);let x=r?`codex://open?${S.toString()}`:`codex://chat/new?${S.toString()}`;if((await s(x,{platform:c,env:l,spawnImpl:a})).opened)return{ok:!0,deliveryMethod:"codex-deeplink",targetClient:"codex",deepLinkUrl:x,triggerPrompt:d,copyTrigger:!1,message:"Opened Codex chat with note dispatch"}}return{ok:!0,deliveryMethod:"mcp-inbox-queue",targetClient:m,triggerPrompt:d,copyTrigger:!0,message:"Queued in MCP Inbox \u2014 1-line trigger copied (enable Live Push Listener for 0-click push)"}}import{execFile as ns,spawn as Lr}from"node:child_process";import Ee from"node:fs";import os from"node:http";import jr from"node:net";import de from"node:path";var as=/\x1B\[[0-9;]*[A-Za-z]/g,qn=/https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):(\d+)/gi,ss=40,is=8192,cs={".html":"text/html; charset=utf-8",".htm":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".mjs":"application/javascript; charset=utf-8",".cjs":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp",".gif":"image/gif",".ico":"image/x-icon",".woff":"font/woff",".woff2":"font/woff2",".ttf":"font/ttf",".otf":"font/otf",".map":"application/json; charset=utf-8",".txt":"text/plain; charset=utf-8",".xml":"application/xml; charset=utf-8"},ls=4,Ie=new Map,Tt=new Map;function ds(){let e=null;for(let t of Ie.values())(!e||(t.lastAccessedAt??0)>=(e.lastAccessedAt??0))&&(e=t);return e}function Jn(e){Ie.set(e.key,{...e,lastAccessedAt:Date.now()})}function us(e,t=""){for(let r of Ie.values())if(r.port===e&&r.key!==t)return r;return null}async function ps(e){for(;Ie.size>=ls;){let t=null;for(let r of Ie.values())r.key!==e&&(!t||(r.lastAccessedAt??0)<(t.lastAccessedAt??0))&&(t=r);if(!t)break;Ie.delete(t.key);try{await t.stop()}catch{}}}function Vt(e,t,r=800){return new Promise(n=>{try{ns(e,t,{timeout:r,windowsHide:!0},(o,a)=>{if(o){n("");return}n(typeof a=="string"?a:String(a??""))})}catch{n("")}})}function Vn(e){return de.resolve(e).replace(/\\/g,"/").toLowerCase()}async function fs(e,t,r,n=process.platform){let o=Vn(t),a=r?Vn(r):o;if(n==="win32"){let h=await Vt("netstat",["-ano","-p","tcp"],900);if(!h)return{status:"unknown"};let d=`:${e}`,u=null;for(let m of h.split(/\r?\n/)){let S=m.trim();if(!S.toUpperCase().startsWith("TCP"))continue;let x=S.split(/\s+/);if(x.length<5)continue;let H=x[1];if(x[3].toUpperCase()==="LISTENING"&&H.endsWith(d)){let A=Number.parseInt(x[4],10);if(Number.isInteger(A)&&A>0){u=A;break}}}if(!u)return{status:"unknown"};let P=(await Vt("powershell",["-NoProfile","-NonInteractive","-Command",`(Get-CimInstance Win32_Process -Filter 'ProcessId=${u}').CommandLine`],1200)).trim();if(!P)return{status:"unknown"};let v=P.replace(/\\/g,"/").toLowerCase();return v.includes(o)||v.includes(a)?{status:"same-project",pid:u}:(v.match(/[a-z]:\/[^\s"']+/g)||[]).some(m=>!m.includes("/program files")&&!m.includes("/windows/")&&!m.startsWith(o)&&!m.startsWith(a))?{status:"other-project",pid:u}:{status:"unknown",pid:u}}let i=(await Vt("lsof",["-nP",`-iTCP:${e}`,"-sTCP:LISTEN","-Fp"],800)).match(/^p(\d+)/m);if(!i)return{status:"unknown"};let c=Number.parseInt(i[1],10);if(!Number.isInteger(c)||c<=0)return{status:"unknown"};let l="";if(n==="linux")try{l=Ee.readlinkSync(`/proc/${c}/cwd`)}catch{l=""}if(!l){let d=(await Vt("lsof",["-a","-p",String(c),"-d","cwd","-Fn"],800)).match(/^n(.+)$/m);d&&(l=d[1].trim())}return l?Ot(t,l)||Ot(l,t)||r&&(Ot(r,l)||Ot(l,r))?{status:"same-project",pid:c,ownerPath:l}:{status:"other-project",pid:c,ownerPath:l}:{status:"unknown",pid:c}}async function hs(e,t,r={}){let n=yt(t),o=us(e,n);if(o)return{status:"other-project",ownerPath:o.repoRoot};if(typeof r.checkPortOwnerImpl=="function")try{let a=await r.checkPortOwnerImpl({port:e,repoRoot:t,appDir:r.appDir??t});if(a&&(a.status==="same-project"||a.status==="other-project"||a.status==="unknown"))return a}catch{return{status:"unknown"}}return fs(e,t,r.appDir??t,r.platform??process.platform)}function yt(e){let t=de.resolve(e);return process.platform==="win32"||process.platform==="darwin"?t.toLowerCase():t}function zn(e){return new Promise(t=>setTimeout(t,e))}function Ot(e,t){let r=process.platform==="win32"?de.relative(e.toLowerCase(),t.toLowerCase()):de.relative(e,t);return!(r===".."||r.startsWith(`..${de.sep}`)||r.startsWith("../")||de.isAbsolute(r))}function ms(){return new Promise((e,t)=>{let r=jr.createServer();r.unref(),r.on("error",t),r.listen(0,"127.0.0.1",()=>{let n=r.address(),o=typeof n=="object"&&n?n.port:0;r.close(a=>{a||!o?t(a||new Error("Could not allocate free localhost port.")):e(o)})})})}function gs(e){return!Number.isInteger(e)||e<1024||e>65535?Promise.resolve(!1):new Promise(t=>{let r=jr.createServer();r.unref(),r.once("error",()=>t(!1)),r.listen(e,"127.0.0.1",()=>{r.close(()=>t(!0))})})}function ys(e){if(typeof e!="string"||!e.trim())return null;let t=[/--port(?:=|\s+)(\d{2,5})\b/i,/(?:^|\s)-p(?:=|\s+)(\d{2,5})\b/,/\bPORT\s*=\s*(\d{2,5})\b/];for(let r of t){let n=e.match(r);if(n){let o=Number.parseInt(n[1],10);if(Number.isInteger(o)&&o>=1024&&o<=65535)return o}}return null}function vs(e,t){let r=e===t?[e]:[e,t];for(let n of r){if(Ee.existsSync(de.join(n,"pnpm-lock.yaml")))return"pnpm";if(Ee.existsSync(de.join(n,"yarn.lock")))return"yarn";if(Ee.existsSync(de.join(n,"bun.lockb"))||Ee.existsSync(de.join(n,"bun.lock")))return"bun"}return"npm"}function ws(e,t,r){let n=e===t?[e]:[e,t];for(let a of n)if(Ee.existsSync(de.join(a,"node_modules"))||Ee.existsSync(de.join(a,".pnp.cjs"))||Ee.existsSync(de.join(a,".pnp.mjs")))return!0;return Object.keys(r?.dependencies??{}).length+Object.keys(r?.devDependencies??{}).length===0}function bs(e){let t=de.resolve(e),r=[t,de.join(t,"apps","web"),de.join(t,"web"),de.join(t,"frontend"),de.join(t,"client"),de.join(t,"site")];for(let o of r){let a=de.join(o,"package.json");if(Ee.existsSync(a))try{let s=JSON.parse(Ee.readFileSync(a,"utf8")),i=s?.scripts&&typeof s.scripts=="object"?s.scripts:{};for(let c of["dev","preview","start","serve"]){let l=i[c];if(typeof l=="string"&&l.trim()){let h=l.trim(),d=vs(o,t),u=ws(o,t,s),P=ys(h);return{kind:"dev-server",repoRoot:t,appDir:o,scriptName:c,cmdText:h,packageManager:d,hasDependenciesInstalled:u,explicitPort:P,isRepoCanvasSelf:s?.name==="repocanvas"}}}}catch{}}let n=[t,de.join(t,"public"),de.join(t,"dist"),de.join(t,"build"),de.join(t,"out"),de.join(t,"docs")];for(let o of n){let a=de.join(o,"index.html");try{if(Ee.existsSync(a)&&Ee.statSync(a).isFile())return{kind:"static-server",repoRoot:t,appDir:o}}catch{}}return{kind:"no-runnable-app",repoRoot:t,appDir:t}}function Ss(e,t){return/\bnext\b/i.test(e)?["-p",String(t)]:/\b(vite|astro|nuxt|svelte-kit|webpack|parcel|ng|storybook|docusaurus)\b/i.test(e)?["--port",String(t)]:[]}function Xn(e,t){let r=[],n=0;return{pushChunk:a=>{let s=String(a??"").replace(as,"");qn.lastIndex=0;let i;for(;(i=qn.exec(s))!==null;){let c=Number.parseInt(i[1],10);Number.isInteger(c)&&c>=1024&&c<=65535&&!t.has(c)&&e?.(c)}for(let c of s.split(/\r?\n/)){let l=c.trim();if(l)for(r.push(l),n+=Buffer.byteLength(l,"utf8");r.length>ss||n>is&&r.length>1;){let h=r.shift();h&&(n-=Buffer.byteLength(h,"utf8"))}}},getLines:()=>[...r]}}async function Ps(e,t){try{let r=await t(`${e}/api/live/status`,{signal:AbortSignal.timeout(350)});if(!r.ok)return!1;let n=await r.json();return!!(n&&n.available===!0&&typeof n.bridgeVersion=="string")}catch{return!1}}function xs(e,t,r=350){return new Promise(n=>{let o=jr.createConnection({host:e,port:t}),a=!1,s=i=>{if(!a){a=!0;try{o.destroy()}catch{}n(i)}};o.setTimeout(r),o.once("connect",()=>s(!0)),o.once("timeout",()=>s(!1)),o.once("error",()=>s(!1))})}async function _r(e,t,r={}){try{if(!r.allowSelfBridge&&!r.skipSelfBridgeCheck&&await Ps(e,t))return!1;let n=await t(`${e}/`,{method:"GET",redirect:"manual",signal:AbortSignal.timeout(r.timeoutMs??550),headers:{Accept:"text/html,*/*;q=0.8"}});return await n.body?.cancel?.().catch(()=>{}),n.status>=200&&n.status<500}catch{return!1}}async function Yn(e,t=process.platform,r=Lr){if(e)try{if(e.pid)if(t==="win32"){let n=r("taskkill",["/pid",String(e.pid),"/T","/F"],{stdio:"ignore",windowsHide:!0});await new Promise(o=>{n.once?.("exit",o),n.once?.("error",o),setTimeout(o,800).unref?.()})}else try{process.kill(-e.pid,"SIGTERM")}catch{e.kill?.("SIGTERM")}else e.kill?.("SIGTERM")}catch{}}function As(e,t,r,n=process.platform){let o;e==="yarn"?o=[t,...r]:e==="bun"||e==="pnpm"?o=["run",t,...r]:o=["run",t,...r.length>0?["--",...r]:[]];let a=`${e} ${o.join(" ")}`;return n==="win32"?{bin:"cmd.exe",spawnArgs:["/d","/s","/c",`${e==="bun"?"bun":`${e}.cmd`} ${o.join(" ")}`],displayCommand:a}:{bin:e,spawnArgs:o,displayCommand:a}}async function ks(e,t,r={}){let n=r.platform??process.platform,o=r.spawnImpl??Lr,a=r.installTimeoutMs??12e4,s=Xn(null,new Set),i=n==="win32"?t==="bun"?"bun":`${t}.cmd`:t,c=n==="win32"?o("cmd.exe",["/d","/s","/c",`${i} install`],{cwd:e,env:{...r.env??process.env,CI:"1",FORCE_COLOR:"0"},stdio:["ignore","pipe","pipe"],windowsHide:!0}):o(t,["install"],{cwd:e,env:{...r.env??process.env,CI:"1",FORCE_COLOR:"0"},detached:!0,stdio:["ignore","pipe","pipe"]});return c.stdout?.on("data",l=>s.pushChunk(l)),c.stderr?.on("data",l=>s.pushChunk(l)),new Promise(l=>{let h=!1,d=setTimeout(()=>{h||(h=!0,Yn(c,n,o).finally(()=>{l({ok:!1,reason:`Timed out running "${t} install".`,logs:s.getLines()})}))},a);d.unref?.(),c.once("error",u=>{h||(h=!0,clearTimeout(d),l({ok:!1,reason:u?.message||`Could not run "${t} install".`,logs:s.getLines()}))}),c.once("exit",u=>{h||(h=!0,clearTimeout(d),l(u===0?{ok:!0,logs:s.getLines()}:{ok:!1,reason:`"${t} install" exited with code ${u??"unknown"}.`,logs:s.getLines()}))})})}async function Cs(e,t={}){let r=de.resolve(e.appDir),n=de.join(r,"index.html"),o=os.createServer((d,u)=>{if(d.method!=="GET"&&d.method!=="HEAD"){u.statusCode=405,u.end("Method not allowed");return}let P="/";try{let x=new URL(d.url||"/","http://127.0.0.1");P=decodeURIComponent(x.pathname)}catch{u.statusCode=400,u.end("Bad request");return}let v=P.replace(/^\/+/,""),y=v?de.resolve(r,v):n;if(!Ot(r,y)){u.statusCode=403,u.end("Forbidden");return}try{Ee.existsSync(y)&&Ee.statSync(y).isDirectory()&&(y=de.join(y,"index.html"))}catch{}let E=null;if(Ee.existsSync(y))try{Ee.statSync(y).isFile()&&(E=y)}catch{}if(!E){let x=de.extname(P)!=="",H=String(d.headers.accept||"").includes("text/html");(!x||H)&&Ee.existsSync(n)&&(E=n)}if(!E){u.statusCode=404,u.setHeader("Content-Type","text/plain; charset=utf-8"),u.end("Not found");return}let m=de.extname(E).toLowerCase(),S=cs[m]||"application/octet-stream";if(u.statusCode=200,u.setHeader("Content-Type",S),d.method==="HEAD"){u.end();return}Ee.readFile(E,(x,H)=>{if(x){u.statusCode=500,u.end("Internal server error");return}u.end(H)})}),a=t.portOverride??0;await new Promise((d,u)=>{o.once("error",u),o.listen(a,"127.0.0.1",()=>{o.removeListener("error",u),d()})});let s=o.address(),i=typeof s=="object"&&s?s.port:0,c=`http://127.0.0.1:${i}`,l=yt(e.repoRoot),h=async()=>{Ie.get(l)?.httpServer===o&&Ie.delete(l),await new Promise(u=>{try{o.close(()=>u())}catch{u()}})};return Jn({key:l,repoRoot:e.repoRoot,appDir:r,url:c,port:i,mode:"static-server",command:"Built-in static server",child:null,httpServer:o,stop:h}),{ok:!0,status:"ready",url:c,port:i,mode:"static-server",command:"Built-in static server",appDir:r,reused:!1}}async function Es(e,t={}){let r=t.fetchImpl??fetch,n=t.spawnImpl??Lr,o=t.platform??process.platform,a=new Set(t.excludePorts??[]),s=t.bootTimeoutMs??25e3;if(!e.hasDependenciesInstalled){if(t.installIfMissing!==!0)return{ok:!1,status:"missing-dependencies",reason:"Dependencies are not installed yet (node_modules is missing).",appDir:e.appDir,packageManager:e.packageManager,suggestedCommand:`${e.packageManager} install`};let A=await ks(e.appDir,e.packageManager,t);if(!A.ok)return{ok:!1,status:"error",reason:A.reason,logs:A.logs,command:`${e.packageManager} install`,appDir:e.appDir}}let i=typeof t.preferredPort=="number"&&Number.isInteger(t.preferredPort)&&t.preferredPort>=1024&&t.preferredPort<=65535&&!a.has(t.preferredPort)&&await gs(t.preferredPort)?t.preferredPort:null,c=t.portOverride??i??await ms(),l=Ss(e.cmdText,c),{bin:h,spawnArgs:d,displayCommand:u}=As(e.packageManager,e.scriptName,l,o),P=new Set([c]);e.explicitPort&&!a.has(e.explicitPort)&&e.explicitPort>0&&P.add(e.explicitPort);let v=Xn(A=>{P.add(A)},a),y={...t.env??process.env,PORT:String(c),HOST:"127.0.0.1",BROWSER:"none",FORCE_COLOR:"0"},E=o==="win32"?{cwd:e.appDir,env:y,stdio:["ignore","pipe","pipe"],windowsHide:!0}:{cwd:e.appDir,env:y,detached:!0,stdio:["ignore","pipe","pipe"]},m;try{m=n(h,d,E)}catch(A){return{ok:!1,status:"error",reason:A?.message||`Failed to spawn "${u}".`,logs:v.getLines(),command:u,appDir:e.appDir}}let S=null;m.stdout?.on("data",A=>v.pushChunk(A)),m.stderr?.on("data",A=>v.pushChunk(A)),m.once?.("exit",(A,J)=>{S={code:A,signal:J}}),m.once?.("error",A=>{S={error:A}});let x=yt(e.repoRoot),H=async()=>{Ie.get(x)?.child===m&&Ie.delete(x),await Yn(m,o,n)},j=Date.now()+s;for(;Date.now()<j;){if(S)return await zn(40),{ok:!1,status:"error",reason:S.error?.message||"Dev server exited before starting.",logs:v.getLines(),command:u,appDir:e.appDir};for(let A of Array.from(P))if(!a.has(A))for(let J of["127.0.0.1","localhost"]){let W=`http://${J}:${A}`;if((typeof t.fetchImpl=="function"?await _r(W,r,{allowSelfBridge:e.isRepoCanvasSelf,skipSelfBridgeCheck:!0,timeoutMs:500}):await xs(J,A,350))&&!S){Jn({key:x,repoRoot:e.repoRoot,appDir:e.appDir,url:W,port:A,mode:"dev-server",command:u,child:m,httpServer:null,stop:H}),m.once?.("exit",()=>{Ie.get(x)?.child===m&&Ie.delete(x)});let X=typeof t.occupiedExplicitPort=="number"&&t.occupiedExplicitPort!==A?t.occupiedExplicitPort:null;return{ok:!0,status:"ready",url:W,port:A,mode:"dev-server",command:u,appDir:e.appDir,reused:!1,...X?{portFallbackNotice:`Port ${X} is already in use by another project, so RepoCanvas started this app on port ${A}.`}:{}}}}await zn(250)}return await H(),{ok:!1,status:"error",reason:`Timed out waiting for dev server (${u}).`,logs:v.getLines(),command:u,appDir:e.appDir}}async function Ts(e,t={}){let r=t.fetchImpl??fetch,n=new Set(t.excludePorts??[]),o=yt(e);for(let l of Ie.values())l.key!==o&&typeof l.port=="number"&&n.add(l.port);let a=Ie.get(o);if(a){if(!t.forceRestart&&await _r(a.url,r,{allowSelfBridge:!0,timeoutMs:600}))return a.lastAccessedAt=Date.now(),{ok:!0,status:"ready",url:a.url,port:a.port,mode:a.mode,command:a.command,appDir:a.appDir,reused:!0};await Os(a.repoRoot)}await ps(o);let s=bs(e),i=null;if(s.kind==="dev-server"&&s.explicitPort)if(n.has(s.explicitPort))i=s.explicitPort;else for(let l of["127.0.0.1","localhost"]){let h=`http://${l}:${s.explicitPort}`;if(await _r(h,r,{allowSelfBridge:s.isRepoCanvasSelf,timeoutMs:500})){if((await hs(s.explicitPort,e,{...t,appDir:s.appDir})).status!=="same-project"){n.add(s.explicitPort),i=s.explicitPort;break}return{ok:!0,status:"ready",url:h,port:s.explicitPort,mode:"existing-server",command:"Connected to running dev server",appDir:s.appDir,reused:!0}}}let c={...t,excludePorts:Array.from(n),...i?{occupiedExplicitPort:i}:{}};return s.kind==="dev-server"?Es(s,c):s.kind==="static-server"?Cs(s,c):{ok:!1,status:"no-runnable-app",reason:"No web dev script (dev, start, preview) or index.html was found in this folder.",appDir:e}}async function Zn(e,t={}){if(typeof e!="string"||!e.trim())return{ok:!1,status:"error",reason:"Missing project folder path."};let r=de.resolve(e.trim());try{if(!Ee.existsSync(r)||!Ee.statSync(r).isDirectory())return{ok:!1,status:"error",reason:`Project folder does not exist: ${r}`}}catch{return{ok:!1,status:"error",reason:`Could not access project folder: ${r}`}}let n=yt(r);if(Tt.has(n)&&!t.forceRestart)return Tt.get(n);let o=Ts(r,t).finally(()=>{Tt.get(n)===o&&Tt.delete(n)});return Tt.set(n,o),o}async function Os(e){let t=null;if(typeof e=="string"&&e.trim()){let r=yt(e.trim());t=Ie.get(r)??null}else t=ds();return t?(Ie.delete(t.key),await t.stop(),!0):!1}async function Dr(){let e=Array.from(Ie.values());Ie.clear(),await Promise.all(e.map(async t=>{try{await t.stop()}catch{}}))}function Qn(){return Array.from(Ie.values()).map(e=>({repoRoot:e.repoRoot,appDir:e.appDir,url:e.url,port:e.port,mode:e.mode,command:e.command}))}import ao from"node:crypto";import to from"node:http";import Is from"node:https";import Rs from"node:net";import _s from"node:tls";function eo(){return`(function () {
  if (typeof window === 'undefined' || window.__REPOCANVAS_BRIDGE_ACTIVE__) return;
  window.__REPOCANVAS_BRIDGE_ACTIVE__ = true;

  // Strip internal RepoCanvas hard-reload cache-buster param so client routers see a clean URL
  try {
    if (
      window.location &&
      typeof window.location.search === 'string' &&
      window.location.search.indexOf('__rc_reload=') !== -1 &&
      window.history &&
      typeof window.history.replaceState === 'function'
    ) {
      var cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('__rc_reload');
      window.history.replaceState(
        window.history.state,
        '',
        cleanUrl.pathname + cleanUrl.search + cleanUrl.hash
      );
    }
  } catch (e) {}

  var SOURCE = 'repocanvas-bridge';
  var SENSITIVE_KEY_RE = /token|pass|secret|auth|key|cookie|session|jwt|bearer|ssn|card|cvv|code|state|nonce/i;
  var AUTO_ID_RE = /^(:r[0-9a-z]+:|radix-|headlessui-|react-aria-)/i;
  var DECORATIVE_TAGS = {
    SVG: 1, PATH: 1, USE: 1, CIRCLE: 1, RECT: 1, LINE: 1, POLYGON: 1, POLYLINE: 1,
    G: 1, SPAN: 1, I: 1, B: 1, STRONG: 1, EM: 1, SMALL: 1, IMG: 1, PICTURE: 1
  };
  var INTERACTIVE_OR_LANDMARK_RE = /^(BUTTON|A|INPUT|SELECT|TEXTAREA|FORM|LABEL|H1|H2|H3|H4|H5|H6)$/;
  var CONTAINER_RE = /^(SECTION|MAIN|FORM|HEADER|NAV|FOOTER|ARTICLE|ASIDE)$/;
  var WRAPPER_NAME_RE = /^(ForwardRef|Memo|Slot|Context|Provider|Consumer|Anonymous|Suspense|Fragment)/i;

  var TOP_LEVEL_AUTH_HANDSHAKE_RE = /^\\/(?:login|log-in|signin|sign-in|oauth|sso|__clerk|auth\\/callback|auth\\/v1\\/(?:token|callback|authorize|otp|magiclink|verify))(?:\\/|$)/i;
  var API_AUTH_HANDSHAKE_RE = /^\\/api\\/auth(?:\\/(?:signin|sign-in|login|log-in|callback|session|csrf|providers|token|refresh|verify|magic-link|otp|passkey|webauthn|two-factor|error)(?:\\/|$)|\\/?$)/i;
  var EXTERNAL_OAUTH_HOST_RE = /(?:accounts\\.google\\.com|github\\.com\\/login|appleid\\.apple\\.com|login\\.microsoftonline\\.com|auth0\\.com|clerk\\.|okta\\.com|supabase\\.co\\/auth)/i;
  var AUTH_STORAGE_KEY_RE = /^(?:sb-[a-z0-9_-]+-auth-token|clerk[-_.:]|@@auth0spajs@@|firebase:authUser:)|(?:^|[_.:-])(?:auth|session|jwt|bearer|supabase|clerk|auth0|token)(?:$|[_.:-])|(?:access|id|refresh|auth|session|csrf)Token$/i;

  var annotateArmed = false;
  var annotateScrollLocked = false;
  var activeAnnotateDrag = false;
  var activeAltDrag = false;
  var rafHoverMovePending = false;
  var rafHoverScrollPending = false;
  var latestHoverMovePayload = null;
  var suppressContextUntil = 0;
  var lastTrigger = null;
  var policyMeta = typeof document !== 'undefined' && document.querySelector
    ? document.querySelector('meta[name="rc-backend-policy"]')
    : null;
  var backendPolicy = policyMeta && policyMeta.getAttribute('content') === 'navigate-only'
    ? 'navigate-only'
    : 'run-backend';
  var personaMeta = typeof document !== 'undefined' && document.querySelector
    ? document.querySelector('meta[name="rc-persona"]')
    : null;
  var activePersona = personaMeta ? (personaMeta.getAttribute('content') || 'guest') : 'guest';
  var appliedPersonaCookieKeys = [];
  var personaSyncTimer = null;
  var personaStateTimer = null;
  var rawOrigFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;
  var rawOrigSetItem = typeof Storage !== 'undefined' && Storage.prototype && Storage.prototype.setItem
    ? Storage.prototype.setItem
    : null;
  var rawOrigRemoveItem = typeof Storage !== 'undefined' && Storage.prototype && Storage.prototype.removeItem
    ? Storage.prototype.removeItem
    : null;
  var pendingPausedCalls = {};
  var pendingPausedOrder = [];
  var pausedSeq = 0;
  var bypassingPause = false;
  var watchedAnchors = [];
  var rafScrollPending = false;
  var linksTimer = null;
  var highlightEl = null;
  var activeHighlightSpec = null;

  function isAllowedLocalParentOrigin(origin) {
    if (!origin || typeof origin !== 'string') return false;
    var trimmed = origin.trim();
    if (!trimmed || trimmed.toLowerCase() === 'null') return false;
    if (/^(?:vscode-webview|vscode-file|app|file):/i.test(trimmed)) return true;
    return /^https?:\\/\\/(?:localhost|127\\.0\\.0\\.1|\\[::1\\])(?::\\d+)?$/i.test(trimmed);
  }

  var trustedParentOrigin = (function resolveInitialParentOrigin() {
    try {
      if (typeof document !== 'undefined' && document.querySelector) {
        var pMeta = document.querySelector('meta[name="rc-parent-origin"]');
        var metaVal = pMeta && pMeta.getAttribute('content');
        if (metaVal && isAllowedLocalParentOrigin(metaVal)) {
          return metaVal.trim();
        }
      }
      if (typeof document !== 'undefined' && document.referrer) {
        var refOrigin = new URL(document.referrer).origin;
        if (refOrigin && refOrigin !== window.location.origin && isAllowedLocalParentOrigin(refOrigin)) {
          return refOrigin;
        }
      }
    } catch (_e) {}
    return '';
  })();

  function post(type, payload) {
    try {
      if (window.parent && window.parent !== window) {
        var isSrcDoc = window.location.origin === 'null' || window.location.protocol === 'about:';
        var targetOrigin = trustedParentOrigin;
        if (!targetOrigin) {
          if (isSrcDoc || type === 'rc:bridge-ready') {
            targetOrigin = '*';
          } else {
            return;
          }
        }
        var msg = { source: SOURCE, type: type };
        if (payload && typeof payload === 'object') {
          var keys = Object.keys(payload);
          for (var i = 0; i < keys.length; i++) {
            msg[keys[i]] = payload[keys[i]];
          }
        }
        window.parent.postMessage(msg, targetOrigin);
      }
    } catch (_err) {
      // Ignore cross-origin posting failures when not embedded
    }
  }

  function cleanText(raw, maxLen) {
    if (!raw || typeof raw !== 'string') return undefined;
    var s = raw.replace(/\\s+/g, ' ').trim();
    if (!s) return undefined;
    return s.length > maxLen ? s.slice(0, maxLen - 1) + '\u2026' : s;
  }

  function isBridgeNode(el) {
    if (!el || el.nodeType !== 1) return false;
    return el.getAttribute('data-rc-bridge-ui') === '1' || Boolean(el.closest && el.closest('[data-rc-bridge-ui="1"]'));
  }

  function escapeCssIdent(str) {
    if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
      return CSS.escape(str);
    }
    return String(str).replace(/([^a-zA-Z0-9_-])/g, '\\\\$1');
  }

  function isUniqueSelector(sel, targetEl) {
    if (!sel) return false;
    try {
      var matches = document.querySelectorAll(sel);
      return matches.length === 1 && matches[0] === targetEl;
    } catch (_e) {
      return false;
    }
  }

  function buildCssSelector(el) {
    if (!el || el.nodeType !== 1) return 'body';
    var testId = el.getAttribute('data-testid') || el.getAttribute('data-test-id');
    if (testId) {
      var testIdSel = '[data-testid="' + testId.replace(/"/g, '\\\\"') + '"]';
      if (isUniqueSelector(testIdSel, el)) return testIdSel;
    }
    if (el.id && !AUTO_ID_RE.test(el.id)) {
      var idSel = '#' + escapeCssIdent(el.id);
      if (isUniqueSelector(idSel, el)) return idSel;
    }
    var nameAttr = el.getAttribute('name');
    if (nameAttr && /^(INPUT|SELECT|TEXTAREA|BUTTON|FORM)$/.test(el.tagName)) {
      var nameSel = el.tagName.toLowerCase() + '[name="' + nameAttr.replace(/"/g, '\\\\"') + '"]';
      if (isUniqueSelector(nameSel, el)) return nameSel;
    }
    var parts = [];
    var cur = el;
    var depth = 0;
    while (cur && cur.nodeType === 1 && depth < 16) {
      var tag = cur.tagName.toLowerCase();
      if (tag === 'html') break;
      if (cur.id && !AUTO_ID_RE.test(cur.id)) {
        parts.unshift('#' + escapeCssIdent(cur.id));
        if (isUniqueSelector(parts.join(' > '), el)) break;
      } else {
        var curTestId = cur.getAttribute ? (cur.getAttribute('data-testid') || cur.getAttribute('data-test-id')) : null;
        if (curTestId && depth > 0) {
          parts.unshift('[data-testid="' + curTestId.replace(/"/g, '\\\\"') + '"]');
          if (isUniqueSelector(parts.join(' > '), el)) break;
        } else {
          var part = tag;
          if (cur.parentElement) {
            var siblings = cur.parentElement.children;
            var sameTagCount = 0;
            var idx = 0;
            for (var i = 0; i < siblings.length; i++) {
              if (siblings[i].tagName === cur.tagName) {
                sameTagCount++;
                if (siblings[i] === cur) idx = sameTagCount;
              }
            }
            if (sameTagCount > 1) {
              part += ':nth-of-type(' + idx + ')';
            }
          }
          parts.unshift(part);
          if (depth >= 1 && isUniqueSelector(parts.join(' > '), el)) break;
        }
      }
      if (tag === 'body') break;
      cur = cur.parentElement;
      depth++;
    }
    return parts.join(' > ') || el.tagName.toLowerCase();
  }

  function buildDomPath(el) {
    var parts = [];
    var cur = el;
    var depth = 0;
    while (cur && cur.nodeType === 1 && depth < 5) {
      var tag = cur.tagName.toLowerCase();
      if (tag === 'html' || tag === 'body') break;
      var label = tag;
      if (cur.id && !AUTO_ID_RE.test(cur.id)) {
        label += '#' + cur.id;
      } else if (cur.getAttribute('data-testid')) {
        label += '[data-testid="' + cur.getAttribute('data-testid') + '"]';
      }
      parts.unshift(label);
      cur = cur.parentElement;
      depth++;
    }
    return parts.join(' > ') || 'body';
  }

  function extractAccessibleName(el) {
    if (!el || el.nodeType !== 1) return undefined;
    var aria = el.getAttribute('aria-label');
    if (aria) return cleanText(aria, 72);
    if (el.tagName === 'INPUT') {
      var inpType = (el.getAttribute('type') || '').toLowerCase();
      if ((inpType === 'submit' || inpType === 'button' || inpType === 'reset') && el.getAttribute('value')) {
        return cleanText(el.getAttribute('value'), 72);
      }
    }
    if (el.id) {
      try {
        var lbl = document.querySelector('label[for="' + escapeCssIdent(el.id) + '"]');
        if (lbl && lbl.textContent) return cleanText(lbl.textContent, 72);
      } catch (_e) {
        // Ignore invalid selector
      }
    }
    var closestLabel = el.closest && el.closest('label');
    if (closestLabel && closestLabel !== el && closestLabel.textContent) {
      return cleanText(closestLabel.textContent, 72);
    }
    var placeholder = el.getAttribute('placeholder');
    if (placeholder) return cleanText(placeholder, 72);
    var title = el.getAttribute('title') || el.getAttribute('alt');
    if (title) return cleanText(title, 72);
    return cleanText(el.innerText || el.textContent, 72);
  }

  function resolveFormSubmitControl(form, submitter) {
    if (submitter && submitter.nodeType === 1 && !isBridgeNode(submitter)) {
      return submitter;
    }
    if (form && form.querySelector) {
      try {
        var btn = form.querySelector('button[type="submit"], input[type="submit"], button:not([type])');
        if (btn && !isBridgeNode(btn)) return btn;
      } catch (_e) {}
    }
    return form;
  }

  function isElementVisibleForHighlight(el) {
    if (!el || el.nodeType !== 1 || isBridgeNode(el)) return false;
    if (el.isConnected === false) return false;
    if (typeof el.getBoundingClientRect === 'function') {
      var r = el.getBoundingClientRect();
      if (!r || r.width <= 0 || r.height <= 0) return false;
    }
    var cur = el;
    while (cur && cur.nodeType === 1 && cur.tagName !== 'HTML') {
      if (typeof cur.getAttribute === 'function') {
        if (
          (cur.hasAttribute && (cur.hasAttribute('hidden') || cur.hasAttribute('inert'))) ||
          cur.getAttribute('aria-hidden') === 'true'
        ) {
          return false;
        }
      }
      if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        try {
          var cs = window.getComputedStyle(cur);
          if (cs) {
            if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') {
              return false;
            }
            if (cs.opacity !== '' && parseFloat(cs.opacity) <= 0.01) {
              return false;
            }
          }
        } catch (_e) {}
      }
      cur = cur.parentElement;
    }
    return true;
  }

  function escapeRegexStr(s) {
    return String(s).replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&');
  }

  function hasWholePhraseOrWordMatch(haystack, needle) {
    if (!haystack || !needle) return false;
    if (haystack === needle) return true;
    if (needle.length < 4) return false;
    try {
      var re = new RegExp('(?:^|[^a-z0-9])' + escapeRegexStr(needle) + '(?:$|[^a-z0-9])');
      return re.test(haystack);
    } catch (_e) {
      return false;
    }
  }

  function detectPositionMode(el) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      try {
        var pos = window.getComputedStyle(cur).position;
        if (pos === 'fixed' || pos === 'sticky') return 'fixed';
      } catch (_e) {
        // Ignore computed style issues
      }
      cur = cur.parentElement;
    }
    return 'document';
  }

  function parseStackSource(stackStr) {
    if (!stackStr || typeof stackStr !== 'string') return undefined;
    var lines = stackStr.split(/\\r?\\n/);
    for (var i = 0; i < lines.length; i++) {
      var rawLine = lines[i];
      if (
        !rawLine ||
        rawLine.indexOf('node_modules') !== -1 ||
        rawLine.indexOf('__rc_bridge') !== -1 ||
        rawLine.indexOf('next/dist') !== -1 ||
        rawLine.indexOf('react-dom') !== -1
      ) {
        continue;
      }
      var line = rawLine;
      try {
        line = decodeURIComponent(rawLine);
      } catch (_e) {}
      var cleanedLine = line
        .replace(/^\\s*at\\s+(?:async\\s+)?(?:[^\\s(]+\\s+\\()?/, '')
        .replace(/^\\s*[^@\\s]+@/, '')
        .replace(/\\)\\s*$/, '')
        .trim();
      var match = cleanedLine.match(
        /^(?:https?:\\/\\/[^\\/\\s)]+|file:\\/\\/\\/?|webpack-internal:\\/\\/\\/)?(?:\\[project\\])?((?:[a-zA-Z]:)?[^():\\n?*"]+\\.(?:tsx|jsx|ts|js))(?:\\?[^:\\s)]*)?:(\\d+):(\\d+)/
      );
      if (match) {
        return {
          fileName: match[1],
          lineNumber: Number(match[2]) || undefined,
          columnNumber: Number(match[3]) || undefined
        };
      }
    }
    return undefined;
  }

  function normalizeSourcePath(rawPath) {
    if (!rawPath || typeof rawPath !== 'string') return '';
    var p = rawPath;
    try { p = decodeURIComponent(p); } catch (_e) {}
    p = p.replace(/\\\\/g, '/');
    var qIdx = p.indexOf('?');
    if (qIdx !== -1) p = p.slice(0, qIdx);
    var hIdx = p.indexOf('#');
    if (hIdx !== -1) p = p.slice(0, hIdx);
    while (p.indexOf('./') === 0 || p.charAt(0) === '/') {
      p = p.indexOf('./') === 0 ? p.slice(2) : p.slice(1);
    }
    return p.toLowerCase();
  }

  function endsWithPathBoundary(longer, shorter) {
    return longer.length > shorter.length && longer.slice(longer.length - shorter.length - 1) === '/' + shorter;
  }

  function sourcePathMatches(candidatePath, targetFile) {
    var cand = normalizeSourcePath(candidatePath);
    var targ = normalizeSourcePath(targetFile);
    if (!cand || !targ) return false;
    if (cand === targ) return true;
    return endsWithPathBoundary(cand, targ) || endsWithPathBoundary(targ, cand);
  }

  function extractElementFiberSources(el) {
    if (!el || el.nodeType !== 1) return [];
    var fiber = null;
    var keys = Object.keys(el);
    for (var k = 0; k < keys.length; k++) {
      if (keys[k].indexOf('__reactFiber$') === 0 || keys[k].indexOf('__reactInternalInstance$') === 0) {
        fiber = el[keys[k]];
        break;
      }
    }
    if (!fiber) return [];

    var sources = [];
    var node = fiber;
    var steps = 0;
    while (node && steps < 12) {
      if (node._debugSource && node._debugSource.fileName) {
        sources.push({
          fileName: node._debugSource.fileName,
          lineNumber: Number(node._debugSource.lineNumber) || undefined,
          depth: steps
        });
      } else if (node._debugStack) {
        var stackText = typeof node._debugStack === 'string' ? node._debugStack : node._debugStack.stack;
        var parsed = parseStackSource(stackText);
        if (parsed && parsed.fileName) {
          sources.push({
            fileName: parsed.fileName,
            lineNumber: parsed.lineNumber,
            depth: steps
          });
        }
      }
      node = node._debugOwner || node.return;
      steps++;
    }
    return sources;
  }

  function matchesTriggerKindTag(el, kind) {
    if (!el || !kind) return false;
    var tag = el.tagName;
    if (kind === 'form') return tag === 'FORM';
    if (kind === 'cta') {
      return (
        tag === 'BUTTON' ||
        tag === 'A' ||
        (tag === 'INPUT' && (el.getAttribute('type') || '').toLowerCase() === 'submit') ||
        el.getAttribute('role') === 'button'
      );
    }
    if (kind === 'input') return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if (kind === 'loader') return tag === 'UL' || tag === 'OL' || tag === 'TABLE' || tag === 'SECTION';
    return false;
  }

  function extractReactMeta(el) {
    var cur = el;
    var fiber = null;
    for (var up = 0; up < 5 && cur; up++) {
      var keys = Object.keys(cur);
      for (var k = 0; k < keys.length; k++) {
        if (keys[k].indexOf('__reactFiber$') === 0 || keys[k].indexOf('__reactInternalInstance$') === 0) {
          fiber = cur[keys[k]];
          break;
        }
      }
      if (fiber) break;
      cur = cur.parentElement;
    }
    if (!fiber) return {};

    var componentName = undefined;
    var reactSource = undefined;
    var node = fiber;
    var steps = 0;
    while (node && steps < 28) {
      var t = node.type;
      var rawName = typeof t === 'function'
        ? (t.displayName || t.name)
        : (t && typeof t === 'object' ? (t.displayName || (t.render && (t.render.displayName || t.render.name))) : undefined);
      if (rawName && !WRAPPER_NAME_RE.test(rawName)) {
        if (!componentName) componentName = rawName;
        if (!reactSource && node._debugSource && node._debugSource.fileName) {
          reactSource = {
            fileName: node._debugSource.fileName,
            lineNumber: node._debugSource.lineNumber,
            columnNumber: node._debugSource.columnNumber
          };
        }
        if (!reactSource && node._debugStack) {
          var stackText = typeof node._debugStack === 'string' ? node._debugStack : node._debugStack.stack;
          reactSource = parseStackSource(stackText);
        }
        if (componentName && reactSource) break;
      } else if (!reactSource && node._debugSource && node._debugSource.fileName) {
        reactSource = {
          fileName: node._debugSource.fileName,
          lineNumber: node._debugSource.lineNumber,
          columnNumber: node._debugSource.columnNumber
        };
      }
      node = node._debugOwner || node.return;
      steps++;
    }
    return {
      reactComponentName: componentName,
      reactSource: reactSource
    };
  }

  function snapshotElement(el, includeLayout) {
    if (!el || el.nodeType !== 1) return null;
    var rect = el.getBoundingClientRect();
    var vw = Math.max(window.innerWidth || 1, 1);
    var vh = Math.max(window.innerHeight || 1, 1);
    var form = el.closest && el.closest('form');
    var reactMeta = extractReactMeta(el);
    var snap = {
      tag: el.tagName.toLowerCase(),
      id: el.id && !AUTO_ID_RE.test(el.id) ? el.id : undefined,
      role: el.getAttribute('role') || undefined,
      accessibleName: extractAccessibleName(el),
      textSnippet: cleanText(el.innerText || el.textContent, 80),
      cssSelector: buildCssSelector(el),
      domPath: buildDomPath(el),
      dataTestId: el.getAttribute('data-testid') || el.getAttribute('data-test-id') || undefined,
      inputName: el.getAttribute('name') || undefined,
      inputType: el.getAttribute('type') || undefined,
      formAction: (form && form.getAttribute('action')) || el.getAttribute('formaction') || undefined,
      href: el.getAttribute('href') || undefined,
      positionMode: detectPositionMode(el),
      rectViewport: {
        x: Math.round(rect.left),
        y: Math.round(rect.top),
        w: Math.round(rect.width),
        h: Math.round(rect.height)
      },
      rectPct: {
        x: Number(((rect.left / vw) * 100).toFixed(2)),
        y: Number(((rect.top / vh) * 100).toFixed(2)),
        w: Number(((rect.width / vw) * 100).toFixed(2)),
        h: Number(((rect.height / vh) * 100).toFixed(2))
      },
      reactComponentName: reactMeta.reactComponentName,
      reactSource: reactMeta.reactSource
    };
    if (includeLayout) {
      try {
        var cs = window.getComputedStyle(el);
        snap.layoutSpacing = {
          gap: cs.gap && cs.gap !== 'normal' && cs.gap !== '0px' ? cs.gap : undefined,
          padding: cs.padding && cs.padding !== '0px' ? cs.padding : undefined,
          margin: cs.margin && cs.margin !== '0px' ? cs.margin : undefined
        };
      } catch (_e) {
        // Ignore
      }
    }
    return snap;
  }

  function promoteSemanticTarget(rawEl) {
    if (!rawEl || rawEl.nodeType !== 1) return rawEl;
    if (INTERACTIVE_OR_LANDMARK_RE.test(rawEl.tagName)) return rawEl;
    var cur = rawEl;
    for (var depth = 0; depth < 4 && cur; depth++) {
      var role = cur.getAttribute ? cur.getAttribute('role') : null;
      if (
        INTERACTIVE_OR_LANDMARK_RE.test(cur.tagName) ||
        role === 'button' || role === 'link' || role === 'tab' || role === 'menuitem' ||
        (cur.getAttribute && (cur.getAttribute('data-testid') || cur.getAttribute('data-test-id')))
      ) {
        return cur;
      }
      if (!DECORATIVE_TAGS[cur.tagName] && depth > 0) {
        break;
      }
      cur = cur.parentElement;
    }
    return rawEl;
  }

  function findEnclosingContainer(rawEl) {
    var cur = rawEl;
    while (cur && cur.nodeType === 1) {
      if (
        CONTAINER_RE.test(cur.tagName) ||
        (cur.getAttribute && (cur.getAttribute('data-testid') || cur.getAttribute('role') === 'region' || cur.getAttribute('role') === 'dialog'))
      ) {
        return cur;
      }
      if (cur.tagName === 'BODY' || cur.tagName === 'HTML') break;
      cur = cur.parentElement;
    }
    return rawEl && rawEl.tagName !== 'HTML' ? rawEl : document.body;
  }

  function edgeDistanceToPoint(rect, px, py) {
    var dx = px < rect.left ? rect.left - px : px > rect.right ? px - rect.right : 0;
    var dy = py < rect.top ? rect.top - py : py > rect.bottom ? py - rect.bottom : 0;
    return Math.round(Math.sqrt(dx * dx + dy * dy));
  }

  function inferRelation(rect, px, py) {
    if (px >= rect.left && px <= rect.right && py >= rect.top && py <= rect.bottom) return 'inside';
    var dyTop = rect.top - py;
    var dyBottom = py - rect.bottom;
    var dxLeft = rect.left - px;
    var dxRight = px - rect.right;
    var bestVal = -Infinity;
    var bestRel = 'below';
    if (dyTop > bestVal) { bestVal = dyTop; bestRel = 'below'; }
    if (dyBottom > bestVal) { bestVal = dyBottom; bestRel = 'above'; }
    if (dxLeft > bestVal) { bestVal = dxLeft; bestRel = 'right'; }
    if (dxRight > bestVal) { bestVal = dxRight; bestRel = 'left'; }
    return bestRel;
  }

  function findNearbyElements(px, py, excludeEl) {
    var candidates = document.querySelectorAll('button, a[href], input, select, textarea, h1, h2, h3, [role="button"], [data-testid], form, section');
    var scored = [];
    for (var i = 0; i < candidates.length && i < 200; i++) {
      var el = candidates[i];
      if (!el || el === excludeEl || isBridgeNode(el)) continue;
      var rect = el.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) continue;
      if (rect.bottom < -40 || rect.top > window.innerHeight + 40) continue;
      var dist = edgeDistanceToPoint(rect, px, py);
      if (dist > 360) continue;
      scored.push({
        relation: inferRelation(rect, px, py),
        distancePx: dist,
        el: el
      });
    }
    scored.sort(function (a, b) { return a.distancePx - b.distancePx; });
    var out = [];
    var seenSelectors = {};
    for (var j = 0; j < scored.length && out.length < 4; j++) {
      var snap = snapshotElement(scored[j].el, false);
      if (!snap || seenSelectors[snap.cssSelector]) continue;
      seenSelectors[snap.cssSelector] = true;
      out.push({
        relation: scored[j].relation,
        distancePx: scored[j].distancePx,
        element: snap
      });
    }
    return out;
  }

  function isPointInPolygon(px, py, polygon) {
    if (!polygon || polygon.length < 3) return false;
    var inside = false;
    for (var i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      var xi = polygon[i].x;
      var yi = polygon[i].y;
      var xj = polygon[j].x;
      var yj = polygon[j].y;
      var intersect =
        (yi > py) !== (yj > py) &&
        px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-9) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function doesRectOverlapRegion(rectPct, region) {
    if (!rectPct || !region || !region.boxPct) return false;
    var b = region.boxPct;
    var rRight = rectPct.x + rectPct.w;
    var rBottom = rectPct.y + rectPct.h;
    var bRight = b.x + b.w;
    var bBottom = b.y + b.h;
    if (rectPct.x > bRight || rRight < b.x || rectPct.y > bBottom || rBottom < b.y) {
      return false;
    }
    var poly = region.freehandPoints;
    if (!poly || poly.length < 3) return true;
    var testPts = [
      { x: rectPct.x + rectPct.w / 2, y: rectPct.y + rectPct.h / 2 },
      { x: rectPct.x, y: rectPct.y },
      { x: rRight, y: rectPct.y },
      { x: rectPct.x, y: rBottom },
      { x: rRight, y: rBottom }
    ];
    for (var t = 0; t < testPts.length; t++) {
      if (isPointInPolygon(testPts[t].x, testPts[t].y, poly)) return true;
    }
    for (var v = 0; v < poly.length; v++) {
      if (poly[v].x >= rectPct.x && poly[v].x <= rRight && poly[v].y >= rectPct.y && poly[v].y <= rBottom) {
        return true;
      }
    }
    return false;
  }

  function findElementsInRegion(region) {
    if (!region || !region.boxPct) return [];
    var candidates = document.querySelectorAll('button, a[href], input, select, textarea, h1, h2, h3, h4, img, form, section, article, [role="button"], [data-testid], p, li');
    var matches = [];
    for (var i = 0; i < candidates.length && i < 300; i++) {
      var el = candidates[i];
      if (!el || isBridgeNode(el)) continue;
      var rect = el.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) continue;
      var snap = snapshotElement(el, false);
      if (!snap || !snap.rectPct) continue;
      if (snap.rectPct.w > 85 && snap.rectPct.h > 85) continue;
      if (doesRectOverlapRegion(snap.rectPct, region)) {
        matches.push({ area: snap.rectPct.w * snap.rectPct.h, snap: snap });
      }
    }
    matches.sort(function (a, b) { return a.area - b.area; });
    var out = [];
    var seenSelectors = {};
    for (var j = 0; j < matches.length && out.length < 8; j++) {
      var s = matches[j].snap;
      if (seenSelectors[s.cssSelector]) continue;
      seenSelectors[s.cssSelector] = true;
      out.push(s);
    }
    return out;
  }

  function handleHitTest(reqId, xPct, yPct, freePlace, region) {
    var vw = Math.max(window.innerWidth || 1, 1);
    var vh = Math.max(window.innerHeight || 1, 1);
    var px = Math.max(0, Math.min(vw - 1, (xPct / 100) * vw));
    var py = Math.max(0, Math.min(vh - 1, (yPct / 100) * vh));
    var contained = region && region.boxPct ? findElementsInRegion(region) : [];
    var stack = document.elementsFromPoint ? document.elementsFromPoint(px, py) : [];
    var rawTarget = null;
    for (var i = 0; i < stack.length; i++) {
      var candidate = stack[i];
      if (!candidate || isBridgeNode(candidate)) continue;
      if (candidate.tagName === 'HTML' || candidate.tagName === 'BODY') continue;
      rawTarget = candidate;
      break;
    }
    if (!rawTarget) rawTarget = document.body;

    if (freePlace) {
      var container = findEnclosingContainer(rawTarget);
      var containerSnap = snapshotElement(container, true);
      var nearby = findNearbyElements(px, py, container);
      post('rc:hit-test-result', {
        reqId: reqId,
        freePlace: true,
        scrollOffset: { x: Math.round(window.scrollX || 0), y: Math.round(window.scrollY || 0) },
        viewportSize: { width: vw, height: vh },
        targetElement: containerSnap,
        nearbyElements: nearby,
        containedElements: contained
      });
      return;
    }

    var promoted = promoteSemanticTarget(rawTarget);
    var snap = snapshotElement(promoted, false);
    post('rc:hit-test-result', {
      reqId: reqId,
      freePlace: false,
      scrollOffset: { x: Math.round(window.scrollX || 0), y: Math.round(window.scrollY || 0) },
      viewportSize: { width: vw, height: vh },
      targetElement: snap,
      nearbyElements: [],
      containedElements: contained
    });
  }

  function emitRouteChanged() {
    post('rc:route-changed', {
      pathname: window.location.pathname || '/',
      search: window.location.search || '',
      hash: window.location.hash || '',
      title: document.title || '',
      href: window.location.href || ''
    });
  }

  function classifyLinkRegion(a) {
    if (!a || typeof a.closest !== 'function') return 'content';
    if (a.closest('footer, [role="contentinfo"]')) return 'footer';
    if (a.closest('header, [role="banner"]')) return 'header';
    if (a.closest('nav, [role="navigation"]') && !a.closest('main, article, [role="main"]')) {
      return 'header';
    }
    return 'content';
  }

  function isLinkVisuallyHidden(a) {
    if (a.hasAttribute('hidden') || a.getAttribute('aria-hidden') === 'true') return true;
    try {
      var st = window.getComputedStyle(a);
      if (st.display === 'none' || st.visibility === 'hidden') return true;
    } catch (_e) {}
    return false;
  }

  function collectPageLinks() {
    var anchors = document.querySelectorAll('a[href]');
    var internalByRoute = {};
    var internalOrder = [];
    var externalByHref = {};
    var externalOrder = [];
    for (var i = 0; i < anchors.length; i++) {
      var a = anchors[i];
      if (isBridgeNode(a) || isLinkVisuallyHidden(a)) continue;
      var rawHref = (a.getAttribute('href') || '').trim();
      if (!rawHref || rawHref.indexOf('#') === 0 || /^(mailto:|tel:|javascript:|data:|blob:)/i.test(rawHref)) continue;
      try {
        var resolved = new URL(rawHref, window.location.href);
        if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') continue;
        var region = classifyLinkRegion(a);
        var selector = buildCssSelector(a);
        if (resolved.origin !== window.location.origin) {
          var extHref = resolved.href;
          var extLabel = cleanText(a.getAttribute('aria-label') || a.innerText || a.textContent, 56) || resolved.host;
          var existingExt = externalByHref[extHref];
          if (!existingExt) {
            if (externalOrder.length >= 40) continue;
            externalByHref[extHref] = {
              href: extHref,
              routePath: extHref,
              label: extLabel,
              selector: selector,
              region: region,
              isExternal: true,
              host: resolved.host,
              occurrenceCount: 1
            };
            externalOrder.push(extHref);
          } else if (region === 'content' && existingExt.region !== 'content') {
            externalByHref[extHref] = {
              href: extHref,
              routePath: extHref,
              label: extLabel,
              selector: selector,
              region: 'content',
              isExternal: true,
              host: resolved.host,
              occurrenceCount: 1
            };
          } else if (region === existingExt.region) {
            existingExt.occurrenceCount = (existingExt.occurrenceCount || 1) + 1;
          }
          continue;
        }
        var routePath = resolved.pathname || '/';
        if (routePath === window.location.pathname && !resolved.search) continue;
        var label = cleanText(a.getAttribute('aria-label') || a.innerText || a.textContent, 56) || routePath;
        var existing = internalByRoute[routePath];
        if (!existing) {
          if (internalOrder.length >= 120) continue;
          internalByRoute[routePath] = {
            href: resolved.pathname + resolved.search,
            routePath: routePath,
            label: label,
            selector: selector,
            region: region,
            isExternal: false,
            occurrenceCount: 1
          };
          internalOrder.push(routePath);
        } else if (region === 'content' && existing.region !== 'content') {
          internalByRoute[routePath] = {
            href: resolved.pathname + resolved.search,
            routePath: routePath,
            label: label,
            selector: selector,
            region: 'content',
            isExternal: false,
            occurrenceCount: 1
          };
        } else if (region === existing.region) {
          existing.occurrenceCount = (existing.occurrenceCount || 1) + 1;
        }
      } catch (_e) {
        // Skip invalid href
      }
    }
    var links = [];
    for (var j = 0; j < internalOrder.length; j++) {
      links.push(internalByRoute[internalOrder[j]]);
    }
    for (var k = 0; k < externalOrder.length; k++) {
      links.push(externalByHref[externalOrder[k]]);
    }
    post('rc:page-links', {
      routePath: window.location.pathname || '/',
      links: links
    });
  }

  function scheduleLinksScan() {
    if (linksTimer) clearTimeout(linksTimer);
    linksTimer = setTimeout(collectPageLinks, 220);
  }

  function actionPathMatches(rawAction, cleanApi) {
    if (!rawAction || !cleanApi) return false;
    var actPath = String(rawAction).trim().toLowerCase().split(/[?#]/)[0] || '';
    if (!actPath) return false;
    if (actPath.indexOf('http://') === 0 || actPath.indexOf('https://') === 0) {
      try { actPath = new URL(actPath).pathname.toLowerCase(); } catch (_e) {}
    }
    var patPath = String(cleanApi).trim().toLowerCase().split(/[?#]/)[0] || '';
    if (!patPath) return false;
    if (actPath === patPath) return true;
    var actSegs = actPath.split('/').filter(Boolean);
    var patSegs = patPath.split('/').filter(Boolean);
    if (actSegs.length === 0 || actSegs.length !== patSegs.length) return false;
    var concrete = 0;
    for (var i = 0; i < patSegs.length; i++) {
      var a = actSegs[i];
      var p = patSegs[i];
      if (a === p) {
        concrete++;
        continue;
      }
      if (p === '*' || p.charAt(0) === ':' || (p.charAt(0) === '[' && p.charAt(p.length - 1) === ']')) {
        continue;
      }
      return false;
    }
    return concrete >= 1;
  }

  function findHighlightTarget(specOrSelector) {
    if (!specOrSelector) return null;
    if (typeof specOrSelector === 'string') {
      try {
        var strEl = document.querySelector(specOrSelector);
        return isElementVisibleForHighlight(strEl) ? strEl : null;
      } catch (_e) {
        return null;
      }
    }
    var spec = specOrSelector;
    var labelQuery = spec.label ? String(spec.label).trim().toLowerCase() : '';
    var labelPrefix = labelQuery ? labelQuery.replace(/\u2026$/, '').trim().slice(0, 40) : '';
    if (spec.selector) {
      try {
        var directMatches = document.querySelectorAll(spec.selector);
        var visibleDirect = [];
        for (var dm = 0; dm < directMatches.length; dm++) {
          if (isElementVisibleForHighlight(directMatches[dm])) {
            visibleDirect.push(directMatches[dm]);
          }
        }
        var chosenDirect = null;
        if (visibleDirect.length === 1) {
          chosenDirect = visibleDirect[0];
        } else if (visibleDirect.length > 1) {
          if (labelPrefix) {
            var bestDirectScore = -1;
            for (var vd = 0; vd < visibleDirect.length; vd++) {
              var cand = visibleDirect[vd];
              var candTxt = (extractAccessibleName(cand) || cand.innerText || cand.textContent || '').replace(/\\s+/g, ' ').trim().toLowerCase();
              var candScore = 0;
              if (candTxt === labelQuery) candScore = 100;
              else if (candTxt.indexOf(labelPrefix) === 0 || labelPrefix.indexOf(candTxt) === 0) candScore = 80;
              else if (labelPrefix.length >= 6 && candTxt.indexOf(labelPrefix) !== -1) candScore = 60;
              if (candScore > bestDirectScore) {
                bestDirectScore = candScore;
                chosenDirect = cand;
              }
            }
            if (bestDirectScore <= 0) {
              chosenDirect = null;
            }
          } else {
            chosenDirect = visibleDirect[0];
          }
        }
        if (chosenDirect) {
          if (spec.triggerKind === 'form' && chosenDirect.tagName !== 'FORM') {
            var pForm = chosenDirect.closest && chosenDirect.closest('form');
            if (pForm && isElementVisibleForHighlight(pForm)) return pForm;
          }
          return chosenDirect;
        }
      } catch (_e) {}
    }

    var cleanApi = spec.apiPath ? String(spec.apiPath).trim().toLowerCase() : '';
    var cleanedLabel = labelQuery
      ? labelQuery.replace(/^(?:calls|submits|loads|reads|writes|posts(?:\\s+to)?|fetches|triggers)\\s+/i, '').trim()
      : '';
    var tokenStopRe = /^(api|the|and|for|with|data|form|button|page|load|screen|handler|action|submit|click|mock|sample|hardcoded|reads|updates|state|memory|this|that|from|into|route|http|https|get|post|put|patch|delete)$/;
    var combinedTokensRaw = ((cleanedLabel || labelQuery) + ' ' + cleanApi).split(/[^a-z0-9]+/);
    var tokens = [];
    var seenTokens = {};
    for (var tk = 0; tk < combinedTokensRaw.length; tk++) {
      var tok = combinedTokensRaw[tk];
      if (tok && tok.length >= 3 && !tokenStopRe.test(tok) && !seenTokens[tok]) {
        seenTokens[tok] = true;
        tokens.push(tok);
      }
    }
    var genericInputRe = /^(?:email|mail|url|website|domain|query|q|search|text|name|input|message)$/i;

    // 2. React Fiber sourceFile (+ sourceLine) DOM matching
    if (spec.sourceFile) {
      var fiberCandidates = document.querySelectorAll(
        spec.triggerKind === 'form'
          ? 'form, button, input, select, textarea'
          : 'form, button, a[href], input, select, textarea, [role="button"], [data-testid], ul, ol, table, section'
      );
      var targetLine = typeof spec.sourceLine === 'number' && spec.sourceLine > 0 ? spec.sourceLine : null;
      var bestEl = null;
      var bestScore = Infinity;

      for (var fc = 0; fc < fiberCandidates.length; fc++) {
        var candEl = fiberCandidates[fc];
        if (!isElementVisibleForHighlight(candEl)) continue;
        if (spec.triggerKind === 'form' && candEl.tagName !== 'FORM') {
          var enclosingCheck = candEl.closest && candEl.closest('form');
          if (!enclosingCheck || !isElementVisibleForHighlight(enclosingCheck)) continue;
        }
        var fiberSources = extractElementFiberSources(candEl);
        if (!fiberSources.length) continue;

        var candAction = candEl.tagName === 'FORM' ? (candEl.getAttribute('action') || '') : '';
        var apiMatches = Boolean(cleanApi && candAction && actionPathMatches(candAction, cleanApi));
        var candName = candEl.tagName === 'FORM'
          ? extractAccessibleName(resolveFormSubmitControl(candEl, null))
          : extractAccessibleName(candEl);
        var candText = (candName || candEl.textContent || '').trim().toLowerCase();
        var labelMatches = Boolean(
          labelQuery && candText && (
            hasWholePhraseOrWordMatch(candText, labelQuery) ||
            (cleanedLabel && hasWholePhraseOrWordMatch(candText, cleanedLabel))
          )
        );
        var candInputName = (candEl.getAttribute('name') || '').trim();
        var inputMatches = Boolean(
          candInputName && spec.inputFields && spec.inputFields.indexOf(candInputName) !== -1
        );

        for (var fs = 0; fs < fiberSources.length; fs++) {
          var src = fiberSources[fs];
          if (!sourcePathMatches(src.fileName, spec.sourceFile)) continue;

          if (targetLine !== null) {
            if (typeof src.lineNumber !== 'number') continue;
            var lineDiff = Math.abs(src.lineNumber - targetLine);
            if (lineDiff > 15) continue;
            var score = lineDiff * 100 + src.depth * 15;
            if (matchesTriggerKindTag(candEl, spec.triggerKind)) score -= 10;
            if (labelMatches) score -= 12;
            if (apiMatches || inputMatches) score -= 8;
            if (score < bestScore) {
              bestScore = score;
              bestEl = candEl;
            }
          } else if (labelMatches || apiMatches || inputMatches) {
            var noLineScore = src.depth * 15 - (apiMatches ? 20 : 0) - (labelMatches ? 12 : 0) - (matchesTriggerKindTag(candEl, spec.triggerKind) ? 10 : 0);
            if (noLineScore < bestScore) {
              bestScore = noLineScore;
              bestEl = candEl;
            }
          }
        }
      }

      if (bestEl) {
        if (spec.triggerKind === 'form' && bestEl.tagName !== 'FORM') {
          var fiberForm = bestEl.closest && bestEl.closest('form');
          if (fiberForm && isElementVisibleForHighlight(fiberForm)) return fiberForm;
        }
        return bestEl;
      }
    }

    if (cleanApi) {
      var forms = document.querySelectorAll('form');
      for (var i = 0; i < forms.length; i++) {
        if (!isElementVisibleForHighlight(forms[i])) continue;
        var action = forms[i].getAttribute('action') || '';
        if (action && actionPathMatches(action, cleanApi)) {
          return forms[i];
        }
      }
    }

    if (spec.inputFields && spec.inputFields.length > 0) {
      var allFormsForInputs = document.querySelectorAll('form');
      var bestInputForm = null;
      var bestInputScore = 0;
      var labelTokensForForm = cleanedLabel
        ? cleanedLabel.split(/[^a-z0-9]+/).filter(function (t) { return t && t.length >= 3 && !tokenStopRe.test(t); })
        : [];
      var hasExplicitFormLabel = Boolean(cleanedLabel && cleanedLabel !== 'submit form' && labelTokensForForm.length > 0);

      for (var fi = 0; fi < allFormsForInputs.length; fi++) {
        var fmCand = allFormsForInputs[fi];
        if (!isElementVisibleForHighlight(fmCand)) continue;
        var matchedSpecific = 0;
        var matchedGeneric = 0;
        for (var k = 0; k < spec.inputFields.length; k++) {
          var fName = escapeCssIdent(spec.inputFields[k]);
          try {
            var inp = fmCand.querySelector('input[name="' + fName + '"], textarea[name="' + fName + '"], select[name="' + fName + '"]');
            if (inp && isElementVisibleForHighlight(inp)) {
              if (genericInputRe.test(spec.inputFields[k])) matchedGeneric++;
              else matchedSpecific++;
            }
          } catch (_e) {}
        }
        var totalMatchedFields = matchedSpecific + matchedGeneric;
        if (totalMatchedFields === 0) continue;

        var submitCtrl = resolveFormSubmitControl(fmCand, null);
        var submitTxt = (extractAccessibleName(submitCtrl) || '').trim().toLowerCase();
        var submitOverlap = 0;
        if (hasExplicitFormLabel && submitTxt) {
          for (var lt = 0; lt < labelTokensForForm.length; lt++) {
            if (hasWholePhraseOrWordMatch(submitTxt, labelTokensForForm[lt])) submitOverlap++;
          }
          // Anti-hallucination: do not snap a closed modal (e.g. "Start my scan" with "email") onto a visible newsletter/login form ("Subscribe" with "email")
          if (matchedSpecific === 0 && submitTxt && submitOverlap === 0 && submitTxt !== cleanedLabel) {
            continue;
          }
        }
        var formScore = matchedSpecific * 25 + matchedGeneric * 10 + submitOverlap * 30;
        if (formScore > bestInputScore) {
          bestInputScore = formScore;
          bestInputForm = fmCand;
        }
      }
      if (bestInputForm) return bestInputForm;

      if (spec.triggerKind !== 'form') {
        for (var kf = 0; kf < spec.inputFields.length; kf++) {
          if (genericInputRe.test(spec.inputFields[kf]) && hasExplicitFormLabel) continue;
          var standaloneName = escapeCssIdent(spec.inputFields[kf]);
          try {
            var sInp = document.querySelector('input[name="' + standaloneName + '"], textarea[name="' + standaloneName + '"], select[name="' + standaloneName + '"]');
            if (sInp && isElementVisibleForHighlight(sInp)) return sInp;
          } catch (_e) {}
        }
      }
    }

    if (labelQuery || tokens.length > 0) {
      var controls = document.querySelectorAll(
        spec.triggerKind === 'form'
          ? 'button, input[type="submit"], form'
          : 'button, a[href], input, textarea, select, [role="button"], form, [data-testid]'
      );
      var partial = null;
      var bestTokenEl = null;
      var bestTokenScore = 0;

      for (var c = 0; c < controls.length; c++) {
        var el = controls[c];
        if (!isElementVisibleForHighlight(el)) continue;
        if (spec.triggerKind === 'form' && el.tagName !== 'FORM') {
          var enclosingFm = el.closest && el.closest('form');
          if (!enclosingFm || !isElementVisibleForHighlight(enclosingFm)) continue;
        }

        var name = el.tagName === 'FORM'
          ? (extractAccessibleName(resolveFormSubmitControl(el, null)) || '').trim().toLowerCase()
          : (extractAccessibleName(el) || el.textContent || '').trim().toLowerCase();
        if (name && (name === labelQuery || (cleanedLabel && name === cleanedLabel))) {
          if (spec.triggerKind === 'form' && el.tagName !== 'FORM') {
            var pf = el.closest && el.closest('form');
            if (pf && isElementVisibleForHighlight(pf)) return pf;
          }
          return el;
        }
        if (
          !partial &&
          name &&
          name.length <= 140 &&
          (hasWholePhraseOrWordMatch(name, labelQuery) ||
            (cleanedLabel && hasWholePhraseOrWordMatch(name, cleanedLabel)) ||
            (name.length >= 4 && (hasWholePhraseOrWordMatch(labelQuery, name) || (cleanedLabel && hasWholePhraseOrWordMatch(cleanedLabel, name)))))
        ) {
          partial = el;
        }

        if (tokens.length > 0 && name.length <= 140) {
          var rawOwnText = el.tagName === 'FORM' ? '' : (el.textContent || '');
          var safeText = rawOwnText.length <= 140 ? rawOwnText : '';
          var candHay = [
            name,
            el.getAttribute('placeholder') || '',
            el.getAttribute('aria-label') || '',
            safeText,
            el.getAttribute('href') || '',
            el.id || '',
            el.getAttribute('data-testid') || '',
          ]
            .join(' ')
            .toLowerCase();
          var overlap = 0;
          for (var ti = 0; ti < tokens.length; ti++) {
            if (hasWholePhraseOrWordMatch(candHay, tokens[ti])) overlap++;
          }
          var minRequiredOverlap = tokens.length >= 2 ? 2 : 1;
          if (overlap >= minRequiredOverlap) {
            if (tokens.length === 1 && !matchesTriggerKindTag(el, spec.triggerKind) && spec.triggerKind !== 'live-call') {
              continue;
            }
            var tokenScore = overlap * 10 + (matchesTriggerKindTag(el, spec.triggerKind) ? 4 : 0);
            if (tokenScore > bestTokenScore) {
              bestTokenScore = tokenScore;
              bestTokenEl = el;
            }
          }
        }
      }
      if (partial) {
        if (spec.triggerKind === 'form' && partial.tagName !== 'FORM') {
          var pf2 = partial.closest && partial.closest('form');
          if (pf2 && isElementVisibleForHighlight(pf2)) return pf2;
        }
        return partial;
      }
      if (bestTokenEl && bestTokenScore >= 10) {
        if (spec.triggerKind === 'form' && bestTokenEl.tagName !== 'FORM') {
          var pf3 = bestTokenEl.closest && bestTokenEl.closest('form');
          if (pf3 && isElementVisibleForHighlight(pf3)) return pf3;
        }
        return bestTokenEl;
      }
    }

    if (spec.triggerKind === 'loader' && tokens.length > 0) {
      var regions = document.querySelectorAll('[data-testid], ul, ol, table, section');
      for (var rg = 0; rg < regions.length; rg++) {
        var region = regions[rg];
        if (!isElementVisibleForHighlight(region)) continue;
        var hay = ((region.getAttribute('data-testid') || '') + ' ' + (region.textContent || '')).toLowerCase();
        for (var kw = 0; kw < tokens.length; kw++) {
          if (hasWholePhraseOrWordMatch(hay, tokens[kw])) return region;
        }
      }
    }
    return null;
  }

  function emitAnchorRects() {
    rafScrollPending = false;
    if (activeHighlightSpec) {
      showHighlightBox(activeHighlightSpec, true);
    }
    if (!watchedAnchors || watchedAnchors.length === 0) return;
    var vw = Math.max(window.innerWidth || 1, 1);
    var vh = Math.max(window.innerHeight || 1, 1);
    var rects = {};
    for (var i = 0; i < watchedAnchors.length; i++) {
      var item = watchedAnchors[i];
      if (!item || !item.id || (!item.cssSelector && !item.spec)) continue;
      var el = item.spec
        ? findHighlightTarget(item.spec)
        : item.cssSelector
          ? findHighlightTarget({ selector: item.cssSelector })
          : null;
      if (!el && item.cssSelector && (!item.spec || !item.spec.selector)) {
        el = findHighlightTarget({ selector: item.cssSelector });
      }
      if (!el) {
        rects[item.id] = { visible: false, offscreenEdge: 'hidden' };
        continue;
      }
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) {
        rects[item.id] = { visible: false, offscreenEdge: 'hidden' };
        continue;
      }
      var offscreenEdge = undefined;
      if (r.bottom < 0) offscreenEdge = 'top';
      else if (r.top > vh) offscreenEdge = 'bottom';
      else if (r.right < 0) offscreenEdge = 'left';
      else if (r.left > vw) offscreenEdge = 'right';
      rects[item.id] = {
        visible: !offscreenEdge,
        offscreenEdge: offscreenEdge,
        rectViewport: {
          x: Math.round(r.left),
          y: Math.round(r.top),
          w: Math.round(r.width),
          h: Math.round(r.height)
        },
        rectPct: {
          x: Number(((r.left / vw) * 100).toFixed(2)),
          y: Number(((r.top / vh) * 100).toFixed(2)),
          w: Number(((r.width / vw) * 100).toFixed(2)),
          h: Number(((r.height / vh) * 100).toFixed(2))
        }
      };
    }
    post('rc:anchor-rects', {
      routePath: window.location.pathname || '/',
      scrollOffset: { x: Math.round(window.scrollX || 0), y: Math.round(window.scrollY || 0) },
      rects: rects
    });
  }

  function scheduleAnchorRects() {
    if (rafScrollPending) return;
    rafScrollPending = true;
    requestAnimationFrame(emitAnchorRects);
  }

  var SAFE_EVENT_NAME_RE = /^[a-zA-Z0-9_$:.-]{1,48}$/;

  function extractUrlMeta(rawUrl) {
    var out = {
      pathname: rawUrl || '/',
      host: undefined,
      isThirdParty: false,
      queryKeys: undefined,
      hasCompressionParam: false
    };
    if (!rawUrl || typeof rawUrl !== 'string') return out;
    try {
      var u = new URL(rawUrl, window.location.href);
      out.pathname = u.pathname || '/';
      out.host = u.host || undefined;
      out.isThirdParty = Boolean(u.origin && window.location && u.origin !== window.location.origin);
      var qKeys = [];
      var seenQ = {};
      if (u.searchParams) {
        u.searchParams.forEach(function (val, k) {
          if (k === 'compression' && val) {
            out.hasCompressionParam = true;
          }
          var safeKey = SENSITIVE_KEY_RE.test(k) ? '[redacted]' : k;
          if (!seenQ[safeKey] && qKeys.length < 8) {
            seenQ[safeKey] = true;
            qKeys.push(safeKey);
          }
        });
      }
      if (qKeys.length > 0) {
        out.queryKeys = qKeys;
      }
    } catch (_e) {
      out.pathname = rawUrl.split(/[?#]/)[0] || '/';
    }
    return out;
  }

  function pushRedactedKeys(rawKeys, outKeys, seenKeys) {
    for (var i = 0; i < rawKeys.length && outKeys.length < 8; i++) {
      var safeKey = SENSITIVE_KEY_RE.test(rawKeys[i]) ? '[redacted]' : rawKeys[i];
      if (!seenKeys[safeKey]) {
        seenKeys[safeKey] = true;
        outKeys.push(safeKey);
      }
    }
  }

  function pushSafeEventName(candidate, outEvents, seenEvents) {
    if (typeof candidate !== 'string') return;
    if (!SAFE_EVENT_NAME_RE.test(candidate)) return;
    if (!seenEvents[candidate] && outEvents.length < 6) {
      seenEvents[candidate] = true;
      outEvents.push(candidate);
    }
  }

  function extractPayloadMeta(body, hasCompressionParam, headersObj) {
    var rawCt = getHeaderValue(headersObj, 'content-type');
    var contentType = rawCt ? String(rawCt).split(';')[0].trim().toLowerCase() : undefined;
    var payloadKind = undefined;
    var outKeys = [];
    var seenKeys = {};
    var outEvents = [];
    var seenEvents = {};

    if (body !== undefined && body !== null) {
      try {
        if (typeof FormData !== 'undefined' && body instanceof FormData) {
          payloadKind = 'form';
          var fdKeys = [];
          body.forEach(function (_val, k) { fdKeys.push(k); });
          pushRedactedKeys(fdKeys, outKeys, seenKeys);
        } else if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) {
          payloadKind = 'form';
          var uspKeys = [];
          body.forEach(function (_val, k) { uspKeys.push(k); });
          pushRedactedKeys(uspKeys, outKeys, seenKeys);
        } else if (typeof body === 'string') {
          var trimmed = body.trim();
          if (trimmed.charAt(0) === '{') {
            try {
              var parsed = JSON.parse(trimmed);
              if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                payloadKind = 'json';
                pushRedactedKeys(Object.keys(parsed), outKeys, seenKeys);
                pushSafeEventName(parsed.event, outEvents, seenEvents);
                if (Array.isArray(parsed.batch)) {
                  for (var bi = 0; bi < parsed.batch.length && outEvents.length < 6; bi++) {
                    var bItem = parsed.batch[bi];
                    if (bItem && typeof bItem === 'object') {
                      pushSafeEventName(bItem.event, outEvents, seenEvents);
                    }
                  }
                }
              }
            } catch (_jsonErr) {
              payloadKind = hasCompressionParam ? 'compressed' : 'text';
            }
          } else if (trimmed.charAt(0) === '[') {
            try {
              var arr = JSON.parse(trimmed);
              if (Array.isArray(arr)) {
                payloadKind = 'json-array';
                for (var ai = 0; ai < arr.length; ai++) {
                  var item = arr[ai];
                  if (item && typeof item === 'object' && !Array.isArray(item)) {
                    if (ai < 4) {
                      pushRedactedKeys(Object.keys(item), outKeys, seenKeys);
                    }
                    pushSafeEventName(item.event, outEvents, seenEvents);
                  }
                }
              }
            } catch (_arrErr) {
              payloadKind = hasCompressionParam ? 'compressed' : 'text';
            }
          } else if (trimmed.length > 0) {
            payloadKind = hasCompressionParam ? 'compressed' : 'text';
          }
        } else if (
          (typeof Blob !== 'undefined' && body instanceof Blob) ||
          (typeof ArrayBuffer !== 'undefined' && (
            body instanceof ArrayBuffer ||
            (typeof ArrayBuffer.isView === 'function' && ArrayBuffer.isView(body))
          ))
        ) {
          payloadKind = hasCompressionParam ? 'compressed' : 'binary';
        }
      } catch (_e) {
        // Ignore unreadable payload types
      }
    }

    return {
      payloadKeys: outKeys.length > 0 ? outKeys : undefined,
      payloadKind: payloadKind,
      eventNames: outEvents.length > 0 ? outEvents : undefined,
      contentType: contentType || undefined
    };
  }

  function extractPayloadKeys(body) {
    return extractPayloadMeta(body, false, null).payloadKeys;
  }

  function extractFormPayloadKeys(form) {
    if (!form || !form.querySelectorAll) return undefined;
    var out = [];
    var seen = {};
    var fields = form.querySelectorAll('input[name], textarea[name], select[name]');
    for (var i = 0; i < fields.length && out.length < 10; i++) {
      var fld = fields[i];
      var fType = (fld.getAttribute && (fld.getAttribute('type') || '')).toLowerCase();
      if (fType === 'hidden' || fType === 'submit' || fType === 'button') continue;
      var fName = fld.getAttribute('name');
      if (!fName) continue;
      var safeName = SENSITIVE_KEY_RE.test(fName) ? '[redacted]' : fName;
      if (!seen[safeName]) {
        seen[safeName] = true;
        out.push(safeName);
      }
    }
    return out.length > 0 ? out : undefined;
  }

  function recordTrigger(targetEl, explicitSubmitter) {
    if (!targetEl || targetEl.nodeType !== 1 || isBridgeNode(targetEl)) return;
    var promoted = promoteSemanticTarget(targetEl);
    var labelSource = promoted;
    if (promoted.tagName === 'FORM') {
      labelSource = resolveFormSubmitControl(promoted, explicitSubmitter);
    } else if (explicitSubmitter && explicitSubmitter.nodeType === 1 && !isBridgeNode(explicitSubmitter)) {
      labelSource = explicitSubmitter;
    }
    var hrefAttr = promoted.tagName === 'A' ? (promoted.getAttribute('href') || '').trim() : '';
    var rawLabel = extractAccessibleName(labelSource);
    if (!rawLabel && promoted.tagName !== 'FORM') {
      rawLabel = extractAccessibleName(promoted);
    }
    lastTrigger = {
      label: rawLabel || promoted.tagName.toLowerCase(),
      selector: buildCssSelector(promoted),
      isNavLink: Boolean(hrefAttr && hrefAttr !== '#' && !/^javascript:/i.test(hrefAttr)),
      at: Date.now()
    };
  }

  function currentTriggerMeta() {
    if (lastTrigger && Date.now() - lastTrigger.at <= 2000) {
      return { triggerLabel: lastTrigger.label, triggerSelector: lastTrigger.selector };
    }
    return {};
  }

  var STATIC_ASSET_RE = /\\.(?:js|mjs|cjs|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot)(?:[?#]|$)/i;
  var FRAMEWORK_STATIC_RE = /^\\/(?:_next\\/static|@vite|@fs|@id|node_modules|__vite)(?:\\/|$)/i;

  function getHeaderValue(headersObj, targetName) {
    if (!headersObj || !targetName) return null;
    var lowerTarget = String(targetName).toLowerCase();
    try {
      if (typeof headersObj.get === 'function') {
        return headersObj.get(targetName);
      }
      if (Array.isArray(headersObj)) {
        for (var a = 0; a < headersObj.length; a++) {
          var pair = headersObj[a];
          if (pair && typeof pair[0] === 'string' && pair[0].toLowerCase() === lowerTarget) {
            return pair[1] !== undefined ? String(pair[1]) : '';
          }
        }
        return null;
      }
      if (typeof headersObj === 'object') {
        var keys = Object.keys(headersObj);
        for (var k = 0; k < keys.length; k++) {
          if (keys[k].toLowerCase() === lowerTarget) {
            return headersObj[keys[k]] !== undefined ? String(headersObj[keys[k]]) : '';
          }
        }
      }
    } catch (_e) {}
    return null;
  }

  function hasFrameworkNavHeader(headersObj) {
    return (
      getHeaderValue(headersObj, 'rsc') !== null ||
      getHeaderValue(headersObj, 'next-router-prefetch') !== null ||
      getHeaderValue(headersObj, 'next-router-state-tree') !== null
    );
  }

  function isSameOriginUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return false;
    try {
      return new URL(rawUrl, window.location.href).origin === window.location.origin;
    } catch (_e) {
      return rawUrl.charAt(0) === '/';
    }
  }

  function withReplayOnceHeader(headersObj) {
    if (typeof Headers !== 'undefined') {
      var h = new Headers(headersObj || undefined);
      h.set('X-RC-Replay-Once', '1');
      return h;
    }
    var copy = {};
    if (headersObj && typeof headersObj === 'object') {
      var ks = Object.keys(headersObj);
      for (var i = 0; i < ks.length; i++) copy[ks[i]] = headersObj[ks[i]];
    }
    copy['X-RC-Replay-Once'] = '1';
    return copy;
  }

  function isAuthHandshakeUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return false;
    var pathname = rawUrl;
    try {
      pathname = new URL(rawUrl, window.location.href).pathname || '/';
    } catch (_e) {
      pathname = rawUrl.split(/[?#]/)[0] || '/';
    }
    return TOP_LEVEL_AUTH_HANDSHAKE_RE.test(pathname) || API_AUTH_HANDSHAKE_RE.test(pathname);
  }

  function redactUrlForBridge(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return '/';
    try {
      var u = new URL(rawUrl, window.location.href);
      u.username = '';
      u.password = '';
      if (u.hash && /(?:token|code|secret|key|session|state)=/i.test(u.hash)) {
        u.hash = '';
      }
      if (u.searchParams) {
        var spKeys = [];
        u.searchParams.forEach(function (_v, k) { spKeys.push(k); });
        for (var i = 0; i < spKeys.length; i++) {
          var k = spKeys[i];
          var v = u.searchParams.get(k) || '';
          if (
            SENSITIVE_KEY_RE.test(k) ||
            (v.length >= 24 && /^(?:eyJ|sk_|pk_|ghp_|sbp_)/i.test(v)) ||
            /^[A-Za-z0-9_-]{32,}$/.test(v)
          ) {
            u.searchParams.set(k, '[redacted]');
          }
        }
      }
      if (u.origin && window.location && u.origin === window.location.origin) {
        return (u.pathname || '/') + (u.search || '') + (u.hash || '');
      }
      return u.toString();
    } catch (_e) {
      return rawUrl.split(/[?#]/)[0] || '/';
    }
  }

  function extractExternalOAuthInfo(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    try {
      var u = new URL(rawUrl, window.location.href);
      if (u.origin && u.origin !== window.location.origin && EXTERNAL_OAUTH_HOST_RE.test(u.href)) {
        return { url: u.href, providerHost: u.host };
      }
    } catch (_e) {}
    return null;
  }

  function collectAuthStorageMap() {
    var out = {};
    try {
      if (typeof window.localStorage === 'undefined') return out;
      for (var i = 0; i < window.localStorage.length; i++) {
        var k = window.localStorage.key(i);
        if (!k || !AUTH_STORAGE_KEY_RE.test(k)) continue;
        var val = window.localStorage.getItem(k);
        if (typeof val === 'string') {
          out[k] = val;
        }
      }
    } catch (_e) {}
    return out;
  }

  function syncNonHttpOnlyCookies(list) {
    try {
      for (var i = 0; i < appliedPersonaCookieKeys.length; i++) {
        var oldRec = appliedPersonaCookieKeys[i];
        document.cookie = oldRec.name + '=; Path=' + (oldRec.path || '/') + '; Max-Age=0; SameSite=Lax';
      }
      appliedPersonaCookieKeys = [];
      if (!Array.isArray(list)) return;
      for (var j = 0; j < list.length; j++) {
        var c = list[j];
        if (!c || !c.name) continue;
        var cPath = c.path || '/';
        document.cookie = c.name + '=' + (c.value || '') + '; Path=' + cPath + '; SameSite=Lax';
        appliedPersonaCookieKeys.push({ name: c.name, path: cPath });
      }
    } catch (_e) {}
  }

  function syncClientStorageMap(serverStorage) {
    try {
      if (typeof window.localStorage === 'undefined' || !rawOrigSetItem || !rawOrigRemoveItem) return;
      var targetMap = serverStorage && typeof serverStorage === 'object' ? serverStorage : {};
      var keysToRemove = [];
      for (var i = 0; i < window.localStorage.length; i++) {
        var k = window.localStorage.key(i);
        if (k && AUTH_STORAGE_KEY_RE.test(k) && !Object.prototype.hasOwnProperty.call(targetMap, k)) {
          keysToRemove.push(k);
        }
      }
      for (var r = 0; r < keysToRemove.length; r++) {
        rawOrigRemoveItem.call(window.localStorage, keysToRemove[r]);
      }
      var targetKeys = Object.keys(targetMap);
      for (var t = 0; t < targetKeys.length; t++) {
        var tk = targetKeys[t];
        if (typeof targetMap[tk] === 'string') {
          rawOrigSetItem.call(window.localStorage, tk, targetMap[tk]);
        }
      }
    } catch (_e) {}
  }

  function checkOAuthHandoffMeta() {
    try {
      if (typeof document === 'undefined' || !document.querySelector) return;
      var oauthMeta = document.querySelector('meta[name="rc-oauth-handoff"]');
      if (!oauthMeta) return;
      var host = oauthMeta.getAttribute('content') || '';
      var intendedMeta = document.querySelector('meta[name="rc-intended-route"]');
      post('rc:oauth-handoff-requested', {
        providerHost: host,
        intendedRoute: (intendedMeta && intendedMeta.getAttribute('content')) || window.location.pathname || '/'
      });
    } catch (_e) {}
  }

  function applyPersonaStateFromProxy(shouldReloadAfterSync) {
    if (!rawOrigFetch) return;
    if (window.location.origin === 'null' || window.location.protocol === 'about:') return;
    var pathQuery = encodeURIComponent(window.location.pathname || '/');
    rawOrigFetch('/__rc_persona_state?pathname=' + pathQuery, { cache: 'no-store' })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || typeof data !== 'object') return;
        activePersona = data.activePersona || activePersona || 'guest';
        syncClientStorageMap(data.storage);
        syncNonHttpOnlyCookies(data.nonHttpOnlyCookies);
        post('rc:persona-state', {
          activePersona: activePersona,
          pendingGuestCapture: Boolean(data.pendingGuestCapture),
          lastGateEvent: data.lastGateEvent || null
        });
        if (shouldReloadAfterSync) {
          window.location.reload();
        }
      })
      .catch(function () {});
  }

  function schedulePersonaStateRefresh(delayMs) {
    if (personaStateTimer) clearTimeout(personaStateTimer);
    personaStateTimer = setTimeout(function () {
      applyPersonaStateFromProxy(false);
    }, typeof delayMs === 'number' ? delayMs : 80);
  }

  function schedulePersonaStoragePush() {
    if (!rawOrigFetch) return;
    if (window.location.origin === 'null' || window.location.protocol === 'about:') return;
    if (personaSyncTimer) clearTimeout(personaSyncTimer);
    personaSyncTimer = setTimeout(function () {
      var snap = collectAuthStorageMap();
      rawOrigFetch('/__rc_persona_storage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storage: snap })
      })
        .then(function (r) { return r && r.ok ? r.json() : null; })
        .then(function (data) {
          if (data && typeof data === 'object') {
            post('rc:persona-state', {
              activePersona: data.activePersona || activePersona,
              pendingGuestCapture: Boolean(data.pendingGuestCapture),
              lastGateEvent: null
            });
          }
        })
        .catch(function () {});
    }, 220);
  }

  if (typeof Storage !== 'undefined' && Storage.prototype && rawOrigSetItem && rawOrigRemoveItem) {
    try {
      Storage.prototype.setItem = function (key, value) {
        rawOrigSetItem.call(this, key, value);
        try {
          if (this === window.localStorage && AUTH_STORAGE_KEY_RE.test(String(key || ''))) {
            schedulePersonaStoragePush();
          }
        } catch (_e) {}
      };
      Storage.prototype.removeItem = function (key) {
        rawOrigRemoveItem.call(this, key);
        try {
          if (this === window.localStorage && AUTH_STORAGE_KEY_RE.test(String(key || ''))) {
            schedulePersonaStoragePush();
          }
        } catch (_e) {}
      };
    } catch (_e) {}
  }

  function isUserTriggeredBackendCall(method, rawUrl, headersObj) {
    if (backendPolicy !== 'navigate-only') return false;
    if (!rawUrl || typeof rawUrl !== 'string') return false;
    if (rawUrl.indexOf('/__rc_') !== -1) return false;
    if (STATIC_ASSET_RE.test(rawUrl)) return false;

    var pathname = rawUrl;
    try {
      pathname = new URL(rawUrl, window.location.href).pathname || '/';
    } catch (_e) {
      pathname = rawUrl.split(/[?#]/)[0] || '/';
    }
    if (FRAMEWORK_STATIC_RE.test(pathname) || STATIC_ASSET_RE.test(pathname)) return false;
    if (isAuthHandshakeUrl(pathname)) return false;

    if (getHeaderValue(headersObj, 'next-action') !== null) return true;

    var upper = String(method || 'GET').toUpperCase();
    if (upper !== 'GET' && upper !== 'HEAD' && upper !== 'OPTIONS') {
      return true;
    }
    if (upper === 'GET') {
      if (hasFrameworkNavHeader(headersObj)) return false;
      var accept = String(getHeaderValue(headersObj, 'accept') || '').toLowerCase();
      if (accept.indexOf('text/event-stream') !== -1) return true;
      return Boolean(lastTrigger && Date.now() - lastTrigger.at <= 2000 && !lastTrigger.isNavLink);
    }
    return false;
  }

  function rememberPausedCall(id, replayFn) {
    pendingPausedCalls[id] = { replay: replayFn };
    pendingPausedOrder.push(id);
    while (pendingPausedOrder.length > 12) {
      var oldestId = pendingPausedOrder.shift();
      if (oldestId && pendingPausedCalls[oldestId]) {
        delete pendingPausedCalls[oldestId];
      }
    }
  }

  function showHighlightBox(specOrSelector, skipScroll) {
    if (!skipScroll) {
      activeHighlightSpec = specOrSelector || null;
    }
    if (!specOrSelector) {
      if (highlightEl && highlightEl.parentNode) highlightEl.parentNode.removeChild(highlightEl);
      highlightEl = null;
      return;
    }
    var target = findHighlightTarget(specOrSelector);
    if (!target) {
      if (highlightEl && highlightEl.parentNode) highlightEl.parentNode.removeChild(highlightEl);
      highlightEl = null;
      return;
    }
    var spec = typeof specOrSelector === 'object' && specOrSelector ? specOrSelector : {};
    if (!skipScroll && spec.scrollIntoView && typeof target.scrollIntoView === 'function') {
      try {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch (_e) {}
    }
    if (!skipScroll) {
      scheduleAnchorRects();
      if (spec.scrollIntoView) {
        setTimeout(scheduleAnchorRects, 260);
      }
    }
    var r = target.getBoundingClientRect();
    var color = spec.tone === 'signal' ? '#D94E28' : spec.tone === 'sage' ? '#157347' : '#1B54D0';
    var bgTint = spec.tone === 'signal' ? 'rgba(217,78,40,0.08)' : spec.tone === 'sage' ? 'rgba(21,115,71,0.08)' : 'rgba(27,84,208,0.08)';
    if (!highlightEl) {
      highlightEl = document.createElement('div');
      highlightEl.setAttribute('data-rc-bridge-ui', '1');
      highlightEl.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483647;border-radius:8px;transition:border-color 120ms ease,background-color 120ms ease;';
      document.documentElement.appendChild(highlightEl);
    }
    highlightEl.style.border = '2.5px solid ' + color;
    highlightEl.style.background = bgTint;
    highlightEl.style.boxShadow = '0 0 0 2px rgba(255,255,255,0.92), 0 8px 24px rgba(0,0,0,0.18)';
    highlightEl.style.left = Math.max(0, r.left - 4) + 'px';
    highlightEl.style.top = Math.max(0, r.top - 4) + 'px';
    highlightEl.style.width = Math.max(8, r.width + 8) + 'px';
    highlightEl.style.height = Math.max(8, r.height + 8) + 'px';
    highlightEl.innerHTML = '';
    if (spec.badgeLabel) {
      var pill = document.createElement('div');
      pill.style.cssText = 'position:absolute;left:-2px;top:-24px;padding:2px 8px;border-radius:999px;font:600 11px/1.3 system-ui,-apple-system,sans-serif;color:#fff;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.22);background:' + color + ';';
      pill.textContent = spec.badgeLabel;
      highlightEl.appendChild(pill);
    }
  }

  function isOnViewportScrollbar(e) {
    if (!e || typeof document === 'undefined' || !document.documentElement) return false;
    var cw = document.documentElement.clientWidth || window.innerWidth || 0;
    var ch = document.documentElement.clientHeight || window.innerHeight || 0;
    return (cw > 0 && e.clientX >= cw) || (ch > 0 && e.clientY >= ch);
  }

  // Capture-phase interaction & zero-blur Alt+drag support
  window.addEventListener('pointerdown', function (e) {
    var shouldIntercept = annotateArmed || e.altKey;
    if (!shouldIntercept) {
      recordTrigger(e.target);
      return;
    }
    if (e.button !== 0 || isOnViewportScrollbar(e)) {
      return;
    }
    if (e.altKey && !annotateArmed) {
      activeAltDrag = true;
    } else if (annotateArmed) {
      activeAnnotateDrag = true;
    }
    suppressContextUntil = Date.now() + 800;
    e.preventDefault();
    e.stopImmediatePropagation();
    var vw = Math.max(window.innerWidth || 1, 1);
    var vh = Math.max(window.innerHeight || 1, 1);
    post('rc:pointer-gesture', {
      phase: 'down',
      xPct: Number(((e.clientX / vw) * 100).toFixed(2)),
      yPct: Number(((e.clientY / vh) * 100).toFixed(2)),
      ctrlKey: Boolean(e.ctrlKey),
      altKey: Boolean(e.altKey),
      shiftKey: Boolean(e.shiftKey)
    });
  }, true);

  window.addEventListener('pointermove', function (e) {
    if (!annotateArmed && !activeAltDrag && !activeAnnotateDrag) return;
    var vw = Math.max(window.innerWidth || 1, 1);
    var vh = Math.max(window.innerHeight || 1, 1);
    var payload = {
      phase: 'move',
      xPct: Number(((e.clientX / vw) * 100).toFixed(2)),
      yPct: Number(((e.clientY / vh) * 100).toFixed(2)),
      ctrlKey: Boolean(e.ctrlKey),
      altKey: Boolean(e.altKey),
      shiftKey: Boolean(e.shiftKey)
    };
    if (activeAnnotateDrag || activeAltDrag) {
      post('rc:pointer-gesture', payload);
      return;
    }
    latestHoverMovePayload = payload;
    if (!rafHoverMovePending) {
      rafHoverMovePending = true;
      requestAnimationFrame(function () {
        rafHoverMovePending = false;
        if (!latestHoverMovePayload || !annotateArmed || activeAnnotateDrag) return;
        post('rc:pointer-gesture', latestHoverMovePayload);
      });
    }
  }, true);

  window.addEventListener('pointerup', function (e) {
    if (!activeAnnotateDrag && !activeAltDrag) return;
    activeAnnotateDrag = false;
    activeAltDrag = false;
    suppressContextUntil = Date.now() + 400;
    e.preventDefault();
    e.stopImmediatePropagation();
    var vw = Math.max(window.innerWidth || 1, 1);
    var vh = Math.max(window.innerHeight || 1, 1);
    post('rc:pointer-gesture', {
      phase: 'up',
      xPct: Number(((e.clientX / vw) * 100).toFixed(2)),
      yPct: Number(((e.clientY / vh) * 100).toFixed(2)),
      ctrlKey: Boolean(e.ctrlKey),
      altKey: Boolean(e.altKey),
      shiftKey: Boolean(e.shiftKey)
    });
  }, true);

  window.addEventListener('pointercancel', function () {
    activeAnnotateDrag = false;
    activeAltDrag = false;
  }, true);

  window.addEventListener('blur', function () {
    activeAnnotateDrag = false;
    activeAltDrag = false;
  });

  window.addEventListener('wheel', function (e) {
    if (annotateScrollLocked || activeAnnotateDrag) {
      e.preventDefault();
    }
  }, { capture: true, passive: false });

  window.addEventListener('mousedown', function (e) {
    if ((annotateArmed || e.altKey) && e.button === 0 && !isOnViewportScrollbar(e)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  window.addEventListener('click', function (e) {
    if ((annotateArmed || e.altKey) && e.button === 0 && !isOnViewportScrollbar(e)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    recordTrigger(e.target);
    var anchor = e.target && e.target.closest && e.target.closest('a[href]');
    if (anchor) {
      var href = anchor.getAttribute('href') || '';
      var oauthTarget = extractExternalOAuthInfo(anchor.href || href);
      if (oauthTarget) {
        e.preventDefault();
        e.stopImmediatePropagation();
        post('rc:oauth-handoff-requested', {
          providerHost: oauthTarget.providerHost,
          intendedRoute: window.location.pathname || '/'
        });
        return;
      }
      var isSrcDocFrame = window.location.origin === 'null' || window.location.protocol === 'about:';
      if (isSrcDocFrame && href && href.charAt(0) === '/') {
        e.preventDefault();
        post('rc:route-changed', {
          pathname: href.split(/[?#]/)[0] || '/',
          search: '',
          hash: '',
          title: document.title || '',
          href: href
        });
        return;
      }
      var targetMeta = document.querySelector('meta[name="rc-target-origin"]');
      var upstreamOrigin = targetMeta && targetMeta.getAttribute('content');
      if (upstreamOrigin && href.indexOf(upstreamOrigin) === 0) {
        e.preventDefault();
        var nextLocal = href.slice(upstreamOrigin.length) || '/';
        window.location.assign(nextLocal);
        return;
      }
      if (href && href.indexOf('http') !== 0 && href.indexOf('//') !== 0) {
        setTimeout(emitRouteChanged, 50);
      }
    }
  }, true);

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target) {
      var enterForm = e.target.closest && e.target.closest('form');
      if (enterForm) {
        recordTrigger(enterForm, resolveFormSubmitControl(enterForm, null));
      } else {
        recordTrigger(e.target);
      }
    }
  }, true);

  window.addEventListener('submit', function (e) {
    recordTrigger(e.target, e && e.submitter ? e.submitter : null);
  }, true);

  window.addEventListener('submit', function (e) {
    if (e.defaultPrevented) return;
    var form = e.target;
    if (!form || form.tagName !== 'FORM') return;
    var rawAction = form.getAttribute('action') || window.location.pathname || '/';
    var oauthFormTarget = extractExternalOAuthInfo(rawAction);
    if (oauthFormTarget) {
      e.preventDefault();
      post('rc:oauth-handoff-requested', {
        providerHost: oauthFormTarget.providerHost,
        intendedRoute: window.location.pathname || '/'
      });
      return;
    }
    if (backendPolicy !== 'navigate-only') return;
    if (isAuthHandshakeUrl(rawAction)) return;
    e.preventDefault();
    var method = (form.getAttribute('method') || 'GET').toUpperCase();
    var parsedActionPath = rawAction;
    try {
      parsedActionPath = new URL(rawAction, window.location.href).pathname || '/';
    } catch (_e) {}
    var trigger = currentTriggerMeta();
    var submitCtrl = resolveFormSubmitControl(form, e && e.submitter ? e.submitter : null);
    var cleanSubmitLabel = trigger.triggerLabel || extractAccessibleName(submitCtrl) || extractAccessibleName(form);
    var formPayloadKeys = extractFormPayloadKeys(form);
    var formSelector = trigger.triggerSelector || buildCssSelector(form);
    var pauseId = 'pause-' + (++pausedSeq);
    rememberPausedCall(pauseId, function () {
      try {
        if (typeof HTMLFormElement !== 'undefined' && HTMLFormElement.prototype && HTMLFormElement.prototype.submit) {
          HTMLFormElement.prototype.submit.call(form);
        } else {
          form.submit();
        }
      } catch (_err) {}
    });
    post('rc:backend-call-paused', {
      id: pauseId,
      routePath: window.location.pathname || '/',
      method: method,
      url: redactUrlForBridge(rawAction),
      pathname: parsedActionPath,
      triggerLabel: cleanSubmitLabel,
      triggerSelector: formSelector,
      payloadKeys: formPayloadKeys,
      isBackground: false,
      kind: 'form'
    });
  }, false);

  window.addEventListener('contextmenu', function (e) {
    if (annotateArmed || activeAltDrag || Date.now() < suppressContextUntil) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  // History navigation listeners
  var origPushState = history.pushState;
  history.pushState = function () {
    var ret = origPushState.apply(this, arguments);
    emitRouteChanged();
    scheduleLinksScan();
    return ret;
  };
  var origReplaceState = history.replaceState;
  history.replaceState = function () {
    var ret = origReplaceState.apply(this, arguments);
    emitRouteChanged();
    scheduleLinksScan();
    return ret;
  };
  window.addEventListener('popstate', function () { emitRouteChanged(); scheduleLinksScan(); });
  window.addEventListener('hashchange', function () { emitRouteChanged(); });

  // Scroll & resize tracking
  window.addEventListener('scroll', function () {
    scheduleAnchorRects();
    if (annotateArmed && !activeAnnotateDrag && !rafHoverScrollPending) {
      rafHoverScrollPending = true;
      requestAnimationFrame(function () {
        rafHoverScrollPending = false;
        if (annotateArmed && !activeAnnotateDrag) {
          post('rc:pointer-gesture', {
            phase: 'scroll',
            xPct: 0,
            yPct: 0,
            ctrlKey: false,
            altKey: false,
            shiftKey: false
          });
        }
      });
    }
  }, true);
  window.addEventListener('resize', scheduleAnchorRects);

  // Metadata-only fetch & XHR instrumentation
  if (typeof window.fetch === 'function') {
    var origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      var rawUrl = typeof input === 'string' ? input : (input && input.url) || '';
      if (rawUrl.indexOf('/__rc_') !== -1) {
        return origFetch(input, init);
      }
      var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      var effectiveHeaders = (init && init.headers) || (input && typeof input === 'object' && input.headers) || undefined;
      var start = Date.now();
      var trigger = currentTriggerMeta();
      var urlMeta = extractUrlMeta(rawUrl);
      var parsedPath = urlMeta.pathname;
      var payloadMeta = extractPayloadMeta(init && init.body, urlMeta.hasCompressionParam, effectiveHeaders);
      var payloadKeys = payloadMeta.payloadKeys;
      if (!bypassingPause && isUserTriggeredBackendCall(method, rawUrl, effectiveHeaders)) {
        var pauseId = 'pause-' + (++pausedSeq);
        rememberPausedCall(pauseId, function () {
          bypassingPause = true;
          try {
            var replayInit = init ? Object.assign({}, init) : {};
            if (isSameOriginUrl(rawUrl)) {
              replayInit.headers = withReplayOnceHeader(effectiveHeaders);
            }
            Promise.resolve(window.fetch(input, replayInit)).catch(function () {});
          } finally {
            bypassingPause = false;
          }
        });
        post('rc:backend-call-paused', {
          id: pauseId,
          routePath: window.location.pathname || '/',
          method: method,
          url: redactUrlForBridge(rawUrl),
          pathname: parsedPath,
          triggerLabel: trigger.triggerLabel,
          triggerSelector: trigger.triggerSelector,
          payloadKeys: payloadKeys,
          isBackground: !trigger.triggerLabel,
          kind: 'fetch'
        });
        return Promise.reject(
          typeof DOMException !== 'undefined'
            ? new DOMException('Paused by RepoCanvas (Navigate only)', 'AbortError')
            : new Error('Paused by RepoCanvas (Navigate only)')
        );
      }
      return origFetch(input, init).then(
        function (res) {
          if (res && (res.status === 401 || res.status === 403 || isAuthHandshakeUrl(rawUrl))) {
            schedulePersonaStateRefresh(80);
          }
          post('rc:network-event', {
            routePath: window.location.pathname || '/',
            method: method,
            url: redactUrlForBridge(rawUrl),
            pathname: parsedPath,
            host: urlMeta.host,
            isThirdParty: urlMeta.isThirdParty,
            transport: 'fetch',
            queryKeys: urlMeta.queryKeys,
            payloadKind: payloadMeta.payloadKind,
            eventNames: payloadMeta.eventNames,
            contentType: payloadMeta.contentType,
            status: res.status,
            ok: res.ok,
            durationMs: Date.now() - start,
            payloadKeys: payloadKeys,
            triggerLabel: trigger.triggerLabel,
            triggerSelector: trigger.triggerSelector
          });
          return res;
        },
        function (err) {
          post('rc:network-event', {
            routePath: window.location.pathname || '/',
            method: method,
            url: redactUrlForBridge(rawUrl),
            pathname: parsedPath,
            host: urlMeta.host,
            isThirdParty: urlMeta.isThirdParty,
            transport: 'fetch',
            queryKeys: urlMeta.queryKeys,
            payloadKind: payloadMeta.payloadKind,
            eventNames: payloadMeta.eventNames,
            contentType: payloadMeta.contentType,
            status: 0,
            ok: false,
            durationMs: Date.now() - start,
            payloadKeys: payloadKeys,
            triggerLabel: trigger.triggerLabel,
            triggerSelector: trigger.triggerSelector
          });
          throw err;
        }
      );
    };
  }

  if (typeof XMLHttpRequest !== 'undefined') {
    var origOpen = XMLHttpRequest.prototype.open;
    var origSetRequestHeader = XMLHttpRequest.prototype.setRequestHeader;
    var origSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (method, url, asyncArg, userArg, passwordArg) {
      this.__rcMeta = {
        method: String(method || 'GET').toUpperCase(),
        url: String(url || ''),
        async: asyncArg !== false,
        user: userArg,
        password: passwordArg
      };
      this.__rcHeaders = {};
      return origOpen.apply(this, arguments);
    };
    XMLHttpRequest.prototype.setRequestHeader = function (name, value) {
      if (this.__rcHeaders && name) {
        this.__rcHeaders[String(name)] = String(value);
      }
      return origSetRequestHeader.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function (body) {
      var xhr = this;
      var meta = xhr.__rcMeta || { method: 'GET', url: '', async: true };
      var headers = xhr.__rcHeaders || {};
      var start = Date.now();
      var trigger = currentTriggerMeta();
      var urlMeta = extractUrlMeta(meta.url);
      var parsedPath = urlMeta.pathname;
      var payloadMeta = extractPayloadMeta(body, urlMeta.hasCompressionParam, headers);
      var payloadKeys = payloadMeta.payloadKeys;

      if (!bypassingPause && isUserTriggeredBackendCall(meta.method, meta.url, headers)) {
        var pauseId = 'pause-' + (++pausedSeq);
        var replayHeaders = {};
        var headerKeys = Object.keys(headers);
        for (var hk = 0; hk < headerKeys.length; hk++) {
          replayHeaders[headerKeys[hk]] = headers[headerKeys[hk]];
        }
        var replayBody = body;
        rememberPausedCall(pauseId, function () {
          bypassingPause = true;
          try {
            var replayXhr = new XMLHttpRequest();
            origOpen.call(replayXhr, meta.method, meta.url, meta.async !== false, meta.user, meta.password);
            replayXhr.__rcMeta = { method: meta.method, url: meta.url, async: meta.async !== false };
            replayXhr.__rcHeaders = replayHeaders;
            var hKeys = Object.keys(replayHeaders);
            for (var hi = 0; hi < hKeys.length; hi++) {
              if (hKeys[hi].toLowerCase() === 'x-rc-replay-once') continue;
              origSetRequestHeader.call(replayXhr, hKeys[hi], replayHeaders[hKeys[hi]]);
            }
            if (isSameOriginUrl(meta.url)) {
              origSetRequestHeader.call(replayXhr, 'X-RC-Replay-Once', '1');
            }
            replayXhr.send(replayBody);
          } finally {
            bypassingPause = false;
          }
        });
        post('rc:backend-call-paused', {
          id: pauseId,
          routePath: window.location.pathname || '/',
          method: meta.method,
          url: redactUrlForBridge(meta.url),
          pathname: parsedPath,
          triggerLabel: trigger.triggerLabel,
          triggerSelector: trigger.triggerSelector,
          payloadKeys: payloadKeys,
          isBackground: !trigger.triggerLabel,
          kind: 'xhr'
        });
        setTimeout(function () {
          try {
            xhr.dispatchEvent(new Event('abort'));
            xhr.dispatchEvent(new Event('loadend'));
          } catch (_e) {}
        }, 0);
        return;
      }

      xhr.addEventListener('loadend', function () {
        if (meta.url && meta.url.indexOf('/__rc_') !== -1) return;
        if (xhr.status === 401 || xhr.status === 403 || isAuthHandshakeUrl(meta.url)) {
          schedulePersonaStateRefresh(80);
        }
        post('rc:network-event', {
          routePath: window.location.pathname || '/',
          method: meta.method,
          url: redactUrlForBridge(meta.url),
          pathname: parsedPath,
          host: urlMeta.host,
          isThirdParty: urlMeta.isThirdParty,
          transport: 'xhr',
          queryKeys: urlMeta.queryKeys,
          payloadKind: payloadMeta.payloadKind,
          eventNames: payloadMeta.eventNames,
          contentType: payloadMeta.contentType,
          status: xhr.status,
          ok: xhr.status >= 200 && xhr.status < 400,
          durationMs: Date.now() - start,
          payloadKeys: payloadKeys,
          triggerLabel: trigger.triggerLabel,
          triggerSelector: trigger.triggerSelector
        });
      });
      return origSend.apply(this, arguments);
    };
  }

  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    var origSendBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = function (url, data) {
      var rawUrl = String(url || '');
      var parsedPath = rawUrl;
      try {
        parsedPath = new URL(rawUrl, window.location.href).pathname || '/';
      } catch (_e) {}
      if (backendPolicy === 'navigate-only' && !bypassingPause) {
        var trigger = currentTriggerMeta();
        var beaconMeta = data ? extractPayloadMeta(data, false, null) : {};
        var pauseId = 'pause-' + (++pausedSeq);
        rememberPausedCall(pauseId, function () {
          bypassingPause = true;
          try {
            origSendBeacon(url, data);
          } finally {
            bypassingPause = false;
          }
        });
        post('rc:backend-call-paused', {
          id: pauseId,
          routePath: window.location.pathname || '/',
          method: 'POST',
          url: redactUrlForBridge(rawUrl),
          pathname: parsedPath,
          triggerLabel: trigger.triggerLabel,
          triggerSelector: trigger.triggerSelector,
          payloadKeys: beaconMeta.payloadKeys,
          isBackground: !trigger.triggerLabel,
          kind: 'fetch'
        });
        return false;
      }
      return origSendBeacon(url, data);
    };
  }

  if (typeof window.EventSource === 'function') {
    var OrigEventSource = window.EventSource;
    var WrappedEventSource = function (url, eventSourceInitDict) {
      var rawUrl = String(url || '');
      var parsedPath = rawUrl;
      try {
        parsedPath = new URL(rawUrl, window.location.href).pathname || '/';
      } catch (_e) {}
      if (backendPolicy === 'navigate-only' && !bypassingPause) {
        var trigger = currentTriggerMeta();
        var pauseId = 'pause-' + (++pausedSeq);
        rememberPausedCall(pauseId, function () {
          bypassingPause = true;
          try {
            new OrigEventSource(url, eventSourceInitDict);
          } finally {
            bypassingPause = false;
          }
        });
        post('rc:backend-call-paused', {
          id: pauseId,
          routePath: window.location.pathname || '/',
          method: 'GET',
          url: redactUrlForBridge(rawUrl),
          pathname: parsedPath,
          triggerLabel: trigger.triggerLabel,
          triggerSelector: trigger.triggerSelector,
          isBackground: !trigger.triggerLabel,
          kind: 'fetch'
        });
        return {
          url: rawUrl,
          withCredentials: Boolean(eventSourceInitDict && eventSourceInitDict.withCredentials),
          readyState: 2,
          CONNECTING: 0,
          OPEN: 1,
          CLOSED: 2,
          onopen: null,
          onmessage: null,
          onerror: null,
          close: function () {},
          addEventListener: function () {},
          removeEventListener: function () {},
          dispatchEvent: function () { return false; }
        };
      }
      return eventSourceInitDict !== undefined
        ? new OrigEventSource(url, eventSourceInitDict)
        : new OrigEventSource(url);
    };
    WrappedEventSource.CONNECTING = 0;
    WrappedEventSource.OPEN = 1;
    WrappedEventSource.CLOSED = 2;
    WrappedEventSource.prototype = OrigEventSource.prototype;
    window.EventSource = WrappedEventSource;
  }

  // Parent command listener
  window.addEventListener('message', function (event) {
    if (!event || event.source !== window.parent || window.parent === window) return;
    if (!isAllowedLocalParentOrigin(event.origin)) return;
    if (!trustedParentOrigin) {
      trustedParentOrigin = event.origin;
    } else if (event.origin !== trustedParentOrigin) {
      return;
    }
    var d = event && event.data;
    if (!d || d.source !== 'repocanvas-parent') return;
    if (d.type === 'rc:hit-test') {
      handleHitTest(d.reqId, Number(d.xPct || 0), Number(d.yPct || 0), Boolean(d.freePlace), d.region || null);
    } else if (d.type === 'rc:set-annotate-armed') {
      annotateArmed = Boolean(d.armed);
      annotateScrollLocked = Boolean(d.lockScroll);
      if (!annotateArmed) activeAnnotateDrag = false;
      if (document.documentElement) {
        document.documentElement.style.cursor = annotateArmed ? 'crosshair' : '';
      }
    } else if (d.type === 'rc:scroll-by') {
      try {
        window.scrollBy(Number(d.deltaX || 0), Number(d.deltaY || 0));
      } catch (_e) {}
    } else if (d.type === 'rc:set-backend-policy') {
      backendPolicy = d.policy === 'navigate-only' ? 'navigate-only' : 'run-backend';
    } else if (d.type === 'rc:replay-paused-call' && typeof d.id === 'string') {
      var pausedEntry = pendingPausedCalls[d.id];
      if (pausedEntry) {
        delete pendingPausedCalls[d.id];
        try {
          pausedEntry.replay();
        } catch (_e) {}
      }
    } else if (d.type === 'rc:watch-anchors') {
      watchedAnchors = Array.isArray(d.anchors) ? d.anchors : [];
      scheduleAnchorRects();
    } else if (d.type === 'rc:highlight-element') {
      showHighlightBox(d.target || d.selector || null);
    } else if (
      d.type === 'rc:navigate' &&
      typeof d.routePath === 'string' &&
      d.routePath.charAt(0) === '/' &&
      d.routePath.charAt(1) !== '/'
    ) {
      try {
        window.location.assign(d.routePath);
      } catch (_e) {}
    } else if (d.type === 'rc:sync-persona') {
      if (typeof d.personaId === 'string') activePersona = d.personaId;
      applyPersonaStateFromProxy(Boolean(d.reload));
    } else if (d.type === 'rc:ping') {
      post('rc:bridge-ready', { backendPolicy: backendPolicy, personaId: activePersona });
      emitRouteChanged();
      collectPageLinks();
      scheduleAnchorRects();
      schedulePersonaStateRefresh(10);
      checkOAuthHandoffMeta();
    }
  });

  if (typeof MutationObserver !== 'undefined') {
    var mo = new MutationObserver(function () {
      scheduleLinksScan();
      scheduleAnchorRects();
    });
    if (document.documentElement) {
      mo.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden', 'style', 'class', 'open', 'aria-hidden', 'data-state']
      });
    }
  }

  post('rc:bridge-ready', { backendPolicy: backendPolicy, personaId: activePersona });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      emitRouteChanged();
      collectPageLinks();
      applyPersonaStateFromProxy(false);
      checkOAuthHandoffMeta();
    });
  } else {
    emitRouteChanged();
    collectPageLinks();
    applyPersonaStateFromProxy(false);
    checkOAuthHandoffMeta();
  }
})();
`}var Ls=[3e3,3001,4e3,4321,5173,5174,8e3,8080,8081];function zt(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function js({targetOrigin:e,routePath:t,errorCode:r,errorMessage:n,parentOrigin:o}){let a=ao.randomBytes(16).toString("base64"),s=JSON.stringify({source:"repocanvas-bridge",type:"rc:proxy-unreachable",targetOrigin:e,routePath:t,errorCode:r||"",errorMessage:n||""}).replace(/</g,"\\u003c"),i=JSON.stringify(o||"*").replace(/</g,"\\u003c"),c=`Could not reach ${e}`,l=n||"The site did not respond.";return{nonce:a,html:`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${zt(c)}</title>
<style nonce="${a}">
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:#F6F5F1;color:#161615;font-family:system-ui,-apple-system,sans-serif;}
  .card{max-width:460px;width:100%;background:#FFFFFF;border:1px solid #E0DCD3;border-radius:12px;padding:20px 22px;box-shadow:0 8px 24px -12px rgba(22,22,21,0.12);}
  h1{margin:0 0 8px;font-size:15px;font-weight:600;line-height:1.35;}
  p{margin:0;font-size:13px;line-height:1.5;color:#52504A;}
  code{display:block;margin-top:12px;padding:8px 10px;border-radius:8px;background:#EEECE6;color:#161615;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;word-break:break-word;}
</style>
</head>
<body>
  <div class="card">
    <h1>${zt(c)}</h1>
    <p>RepoCanvas proxy could not reach ${zt(e)}. Choose a running local server, enter another URL, or view the code blueprint from the fallback menu.</p>
    <code>${zt(l)}</code>
  </div>
  <script nonce="${a}">
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(${s}, ${i});
      }
    } catch {}
  </script>
</body>
</html>`}}function Ds(e,t){if(t!=="GET")return!1;let r=String(e.headers["sec-fetch-dest"]||"").toLowerCase();return r==="iframe"||r==="document"?!0:String(e.headers.accept||"").toLowerCase().includes("text/html")}var Ns=4,so=new Set(["localhost","127.0.0.1","[::1]","::1"]),Ms=new Set(["","null","undefined","false","{}","[]"]),rt=new Map,Nr=0,io=/\.(?:js|mjs|cjs|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot)$/i,co=/^\/(?:_next\/static|@vite|@fs|@id|node_modules|__vite)(?:\/|$)/i,$s=/^\/(?:login|log-in|signin|sign-in|signup|sign-up|register|forgot-password|reset-password|auth|sso|oauth)(?:\/|$)/i,Hs=/^\/(?:login|log-in|signin|sign-in|oauth|sso|__clerk|auth\/callback|auth\/v1\/(?:token|callback|authorize|otp|magiclink|verify))(?:\/|$)/i,Fs=/^\/api\/auth(?:\/(?:signin|sign-in|login|log-in|callback|session|csrf|providers|token|refresh|verify|magic-link|otp|passkey|webauthn|two-factor|error)(?:\/|$)|\/?$)/i,Us=/(?:accounts\.google\.com|github\.com\/login|appleid\.apple\.com|login\.microsoftonline\.com|auth0\.com|clerk\.|okta\.com|supabase\.co\/auth)/i;function Mr(e){let t=String(e||"/").split("?")[0]||"/";return Hs.test(t)||Fs.test(t)}function $r(e){let t=Array.isArray(e)?e[0]:e;if(typeof t!="string")return!1;let r=t.trim();if(!r||r.toLowerCase()==="null")return!1;if(/^(?:vscode-webview|vscode-file|app|file):/i.test(r))return!0;try{let n=new URL(r);return n.protocol!=="http:"&&n.protocol!=="https:"?!1:so.has(n.hostname.toLowerCase())}catch{return!1}}function lo(e){if(typeof e!="string")return"";let t=e.trim();if(!t||!$r(t)||/^(?:vscode-webview|vscode-file|app|file):/i.test(t))return"";try{let r=new URL(t);return r.protocol!=="http:"&&r.protocol!=="https:"?"":r.origin}catch{return""}}function Jt(e={},t="GET",r={}){let n=e.host,o=Array.isArray(n)?n[0]:n;if(typeof o=="string"&&o.trim()){let P=o.trim();if(/[\s/?#@]/.test(P))return!1;try{let v=new URL(`http://${P}`);if(!so.has(v.hostname.toLowerCase()))return!1}catch{return!1}}let a=e.origin,s=Array.isArray(a)?a[0]:a,i=typeof s=="string"&&!!s.trim();if(i&&!$r(s))return!1;let c=e.referer,l=Array.isArray(c)?c[0]:c,h=typeof l=="string"&&!!l.trim();if(h&&!$r(l))return!1;let d=e["sec-fetch-site"],u=Array.isArray(d)?d[0]:d;if(typeof u=="string"&&u.trim()){let P=u.trim().toLowerCase();if(P==="same-origin"||P==="same-site"||P==="none")return!0;if(P==="cross-site"){if(r.sameOriginOnly===!0)return!1;let v=String(t||"GET").toUpperCase();if(v!=="GET"&&v!=="HEAD"&&v!=="OPTIONS")return!1;let y=e["sec-fetch-dest"],E=String(Array.isArray(y)?y[0]:y||"").trim().toLowerCase();return(E==="iframe"||E==="document")&&(i||h)}return!1}return!0}function Bs(e){let t=String(e||"").replace(/^\[|\]$/g,"").toLowerCase();return t==="localhost"||t==="127.0.0.1"||t==="::1"||t.endsWith(".local")}function Ks(e,t,r={}){let n=String(e||"GET").toUpperCase(),o=String(t||"/");if(o==="/__rc_bridge.js"||o.startsWith("/__rc_")||n==="OPTIONS"||n==="HEAD"||co.test(o)||io.test(o))return!1;let a=Mr(o);return r["next-action"]!==void 0||n!=="GET"?!a:r.rsc!==void 0||r["next-router-prefetch"]!==void 0||r["next-router-state-tree"]!==void 0?!1:!!String(r.accept||"").toLowerCase().includes("text/event-stream")}function Ws(e){let t=String(e?.url||"/");if(/^\/(?:_next\/webpack-hmr|@vite|__vite|hmr|sockjs-node)(?:[/?]|$)/i.test(t))return!0;let r=String(e?.headers?.["sec-websocket-protocol"]||"").toLowerCase();return r.includes("vite-hmr")||r.includes("webpack-hmr")}var Gs=new Set(["169.254.169.254","metadata.google.internal","metadata.goog"]);function qs(e){let t=e.replace(/^\[|\]$/g,"").toLowerCase();return!!(Gs.has(t)||t.startsWith("169.254.")||t.startsWith("fe80:"))}function uo(e){if(typeof e!="string"||!e.trim())throw new Error("Please enter a valid http:// or https:// website URL.");let t=e.trim();/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(t)||(t=/^localhost(?::|\/|$)|^127\.0\.0\.1(?::|\/|$)/i.test(t)?`http://${t}`:`https://${t}`);let r;try{r=new URL(t)}catch{throw new Error("Could not parse that URL. Try e.g. http://localhost:3000 or https://example.com.")}if(r.protocol!=="http:"&&r.protocol!=="https:")throw new Error("Only http:// and https:// URLs can be loaded in RepoCanvas.");if(r.username||r.password)throw new Error("URLs containing embedded username or password credentials are not allowed.");if(!r.hostname||qs(r.hostname))throw new Error("That destination address cannot be proxied.");return r}function Vs(e){return typeof e!="string"||!e.trim()?"":e.split(";").map(t=>t.trim()).filter(t=>t&&!/^frame-ancestors\b/i.test(t)).join("; ")}function zs(e){if(typeof e!="string"||!e.trim())return"";let t=e.split(";").map(r=>r.trim()).filter(Boolean);for(let r of["script-src-elem","script-src","default-src"]){let n=t.find(a=>new RegExp(`^${r}\\b`,"i").test(a));if(!n)continue;let o=n.match(/'nonce-([^']+)'/i);if(o&&o[1])return o[1]}return""}function Js(e){let t=Vs(e);return t?t.split(";").map(r=>r.trim()).filter(r=>r&&!/^(?:upgrade-insecure-requests|block-all-mixed-content)\b/i.test(r)).map(r=>{let n=r.match(/^(script-src(?:-elem)?)(?:\s+(.*))?$/i);if(!n)return r;let o=n[1],a=(n[2]||"").trim().split(/\s+/).filter(Boolean);return a.some(i=>/^'nonce-[^']+'$/i.test(i))||(a=a.filter(i=>!/^'strict-dynamic'$/i.test(i))),a.length===1&&/^'none'$/i.test(a[0])?a=["'self'"]:a.some(i=>/^'self'$/i.test(i)||i==="*")||a.unshift("'self'"),`${o} ${a.join(" ")}`.trim()}).join("; "):""}function ro(e){return typeof e!="string"?e:e.replace(/;\s*Domain=[^;]+/gi,"").replace(/;\s*Secure\b/gi,"").replace(/;\s*SameSite=None\b/gi,"; SameSite=Lax")}function no(e,t="/__rc_bridge.js",r="",n="navigate-only",o="",a="guest",s=""){if(typeof e!="string"||e.includes(t))return e;let i=String(r||"").replace(/"/g,"&quot;"),c=lo(s),l=n==="navigate-only"?"navigate-only":"run-backend",h=Ce(a)??"guest",d=String(o||"").trim();if(!d){let x=e.match(/<script\b[^>]*\bnonce=["']([^"']+)["']/i);x&&x[1]&&(d=x[1].trim())}let u=d.replace(/"/g,"&quot;"),P=u?` nonce="${u}"`:"",v=i?`<meta name="rc-target-origin" content="${i}">`:"",y=c?`<meta name="rc-parent-origin" content="${Hr(c)}">`:"",E=`<meta name="rc-backend-policy" content="${l}">`,m=`<meta name="rc-persona" content="${h}">`,S=`${v}${y}${E}${m}<script${P} src="${t}"></script>`;return/<head[^>]*>/i.test(e)?e.replace(/<head[^>]*>/i,x=>`${x}${S}`):/<html[^>]*>/i.test(e)?e.replace(/<html[^>]*>/i,x=>`${x}${S}`):/<\/body>/i.test(e)?e.replace(/<\/body>/i,`${S}</body>`):`${S}${e}`}function Hr(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Xs({providerHost:e,intendedRoute:t}){let r=Hr(e||"external OAuth"),n=Hr(t||"/");return`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="rc-oauth-handoff" content="${r}" />
  <meta name="rc-intended-route" content="${n}" />
  <title>Sign in with ${r}</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #F6F5F1; color: #161615; display: grid; place-items: center; min-height: 100vh; padding: 24px; }
    .card { max-width: 460px; width: 100%; background: #FFFFFF; border: 1px solid #E0DCD3; border-radius: 14px; padding: 24px; box-shadow: 0 12px 32px -14px rgba(22,22,21,0.16); }
    .tag { display: inline-block; font-family: ui-monospace, monospace; font-size: 11px; padding: 3px 8px; border-radius: 999px; background: #EEF3FC; color: #153FA0; border: 1px solid #C5D5F5; }
    h1 { margin: 12px 0 8px; font-size: 18px; font-weight: 600; }
    p { margin: 0; font-size: 13px; line-height: 1.5; color: #52504A; }
    code { font-family: ui-monospace, monospace; font-size: 12px; background: #EEECE6; padding: 1px 5px; border-radius: 4px; color: #161615; }
  </style>
</head>
<body>
  <main class="card">
    <span class="tag">${r}</span>
    <h1>External sign-in paused for preview</h1>
    <p><code>${r}</code> blocks embedding inside preview frames. Use <strong>Sign in via browser</strong> in the RepoCanvas bar above to complete sign-in on your real origin and automatically sync this session back into <code>${n}</code>.</p>
  </main>
</body>
</html>`}function oo(e){return new Promise((t,r)=>{let n=[],o=0;e.on("data",a=>{if(o+=a.byteLength,o>16*1024*1024){r(new Error("Proxied request body exceeded 16MB limit.")),e.destroy();return}n.push(a)}),e.on("end",()=>t(Buffer.concat(n))),e.on("error",r)})}function Ys(e,t,r,n=null,o={}){let a=o.bypassCache===!0,s={};for(let[i,c]of Object.entries(e)){if(c===void 0)continue;let l=i.toLowerCase();if(!(l==="host"||l==="connection"||l==="keep-alive"||l==="transfer-encoding"||l==="accept-encoding"||l==="x-rc-replay-once"||l==="cookie"||l.startsWith("sec-fetch-")||a&&(l==="if-none-match"||l==="if-modified-since"||l==="cache-control"||l==="pragma"))){if(l==="origin"&&typeof c=="string"&&c.startsWith(r)){s[i]=t.origin;continue}if(l==="referer"&&typeof c=="string"&&c.startsWith(r)){s[i]=`${t.origin}${c.slice(r.length)}`;continue}s[i]=c}}if(n?.customHeaders){let i=new Set(Object.keys(s).map(c=>c.toLowerCase()));for(let[c,l]of Object.entries(n.customHeaders)){let h=c.toLowerCase();if(i.has(h))for(let d of Object.keys(s))d.toLowerCase()===h&&delete s[d];s[c]=l}}return n?.cookieHeader&&(s.cookie=n.cookieHeader),s.host=t.host,s["accept-encoding"]="identity",a&&(s["cache-control"]="no-cache",s.pragma="no-cache"),s}function Zs(e,t,r,n={}){let o=n.isolateCookies!==!1,a=n.bypassCache===!0,s={};for(let[i,c]of Object.entries(e)){if(c===void 0)continue;let l=i.toLowerCase();if(!(l==="x-frame-options"||l==="strict-transport-security"||l==="content-security-policy-report-only"||l==="content-length"||l==="content-encoding"||l==="transfer-encoding"||a&&(l==="etag"||l==="last-modified"||l==="expires"||l==="cache-control"||l==="pragma"))){if(l==="content-security-policy"){let h=Array.isArray(c)?c.join("; "):String(c),d=Js(h);d&&(s[i]=d);continue}if(l==="set-cookie"){if(o)continue;s[i]=Array.isArray(c)?c.map(ro):ro(String(c));continue}if(l==="location"&&typeof c=="string"&&c.startsWith(t)){s[i]=`${r}${c.slice(t.length)}`;continue}s[i]=c}}if(n.enforceLocalFrameAncestors===!0){let i=Object.keys(s).find(c=>c.toLowerCase()==="content-security-policy");i&&typeof s[i]=="string"&&s[i].trim()?s[i]=`${s[i]}; ${mt}`:s["Content-Security-Policy"]=mt}return a&&(s["Cache-Control"]="no-store, no-cache, must-revalidate",s.Pragma="no-cache"),s}function Qs(e){return new Promise((t,r)=>{let n=a=>{e.off("listening",o),r(a)},o=()=>{e.off("error",n);let a=e.address();t(typeof a=="object"&&a?a.port:0)};e.once("error",n),e.once("listening",o),e.listen(0,"127.0.0.1")})}async function po(e){if(e){rt.delete(e.targetOrigin);try{e.server.closeAllConnections?.(),await new Promise(t=>{let r=setTimeout(t,1500);r.unref?.(),e.server.close(()=>{clearTimeout(r),t()})})}catch{}}}async function fo(e,t={}){let r=uo(e),n=r.origin,o=`${r.pathname||"/"}${r.search||""}${r.hash||""}`,a=t?.backendPolicy==="navigate-only"||t?.backendPolicy==="run-backend"?t.backendPolicy:null,s=typeof t?.personaId=="string"?Ce(t.personaId):null,i=typeof t?.personaScopeKey=="string"&&t.personaScopeKey.trim()?t.personaScopeKey.trim():null,c=t?.stateOptions&&typeof t.stateOptions=="object"?t.stateOptions:{},l=lo(t?.parentOrigin),h="navigate-only",d=rt.get(n);if(d)return d.lastUsedAt=Date.now(),a&&(d.backendPolicy=a),s&&(d.activePersona=s),i&&(d.personaScopeKey=i),t?.stateOptions&&typeof t.stateOptions=="object"&&(d.stateOptions=c),l&&(d.parentOrigin=l),{sessionId:d.sessionId,proxyOrigin:d.proxyOrigin,targetOrigin:d.targetOrigin,personaScopeKey:d.personaScopeKey,initialPath:o,backendPolicy:d.backendPolicy,activePersona:d.activePersona,personas:_e(d.personaScopeKey,d.stateOptions)};if(rt.size>=Ns){let j=null;for(let A of rt.values())(!j||A.lastUsedAt<j.lastUsedAt)&&(j=A);j&&await po(j)}let u=ao.randomBytes(8).toString("hex"),P=eo(),v=r.protocol==="https:",y=v?Is:to,E="",m={sessionId:u,proxyOrigin:"",targetOrigin:n,personaScopeKey:i??n,stateOptions:c,parentOrigin:l,server:null,backendPolicy:a??h,activePersona:s??"guest",pendingGuestCapture:null,lastGateEvent:null,hardReloadUntil:0,lastUsedAt:Date.now()};function S(j){return m.activePersona==="guest"?{cookieHeader:m.pendingGuestCapture?Sr(m.pendingGuestCapture.cookies,j):"",customHeaders:{}}:{cookieHeader:Sn(m.personaScopeKey,m.activePersona,j,m.stateOptions),customHeaders:kn(m.personaScopeKey,m.activePersona,m.stateOptions)}}let x=to.createServer(async(j,A)=>{let J=j.url||"/",W=J.split("?")[0],te=(j.method||"GET").toUpperCase();if(W==="/__rc_persona_state"&&te==="GET"){if(!Jt(j.headers,te,{sameOriginOnly:!0})){A.statusCode=403,A.setHeader("Content-Type","application/json; charset=utf-8"),A.end(JSON.stringify({error:"Forbidden cross-origin persona state request."}));return}let Q=new URL(J,"http://127.0.0.1").searchParams.get("pathname")||"/",G=m.activePersona==="guest"?{...m.pendingGuestCapture?.storage??{}}:xn(m.personaScopeKey,m.activePersona,m.stateOptions),ge=m.activePersona==="guest"?[]:Pn(m.personaScopeKey,m.activePersona,{...m.stateOptions,pathname:Q});A.statusCode=200,A.setHeader("Content-Type","application/json; charset=utf-8"),A.setHeader("Cache-Control","no-store"),A.setHeader("Cross-Origin-Resource-Policy","same-origin"),A.end(JSON.stringify({activePersona:m.activePersona,storage:G,nonHttpOnlyCookies:ge,pendingGuestCapture:!!m.pendingGuestCapture,lastGateEvent:m.lastGateEvent}));return}if(W==="/__rc_persona_storage"&&te==="POST"){if(!Jt(j.headers,te,{sameOriginOnly:!0})){A.statusCode=403,A.setHeader("Content-Type","application/json; charset=utf-8"),A.end(JSON.stringify({error:"Forbidden cross-origin persona storage request."}));return}if(!String(j.headers["content-type"]||"").toLowerCase().includes("application/json")){A.statusCode=415,A.setHeader("Content-Type","application/json; charset=utf-8"),A.end(JSON.stringify({error:"Content-Type must be application/json."}));return}try{let Q=await oo(j),G=Q.byteLength>0?JSON.parse(Q.toString("utf8")):{},ge=G?.storage&&typeof G.storage=="object"?G.storage:{},pe={},fe=0;for(let[Z,ye]of Object.entries(ge)){if(fe>=32)break;typeof Z=="string"&&Z.trim()&&typeof ye=="string"&&(pe[Z]=ye,fe+=1)}if(m.activePersona==="guest"){let Z={};for(let[ye,ce]of Object.entries(pe))Ms.has(ce.trim().toLowerCase())||(Z[ye]=ce);Object.keys(Z).length>0&&(m.pendingGuestCapture={cookies:m.pendingGuestCapture?.cookies??{},storage:{...m.pendingGuestCapture?.storage??{},...Z},updatedAt:Date.now()})}else An(m.personaScopeKey,m.activePersona,pe,m.stateOptions);A.statusCode=200,A.setHeader("Content-Type","application/json; charset=utf-8"),A.setHeader("Cache-Control","no-store"),A.end(JSON.stringify({ok:!0,activePersona:m.activePersona,pendingGuestCapture:!!m.pendingGuestCapture}))}catch(Q){A.statusCode=400,A.setHeader("Content-Type","application/json; charset=utf-8"),A.end(JSON.stringify({error:Q instanceof Error?Q.message:"Invalid storage snapshot"}))}return}if(!Jt(j.headers,te)){A.statusCode=403,A.setHeader("Content-Type","application/json; charset=utf-8"),A.end(JSON.stringify({error:"Forbidden cross-site or rebound request to RepoCanvas proxy."}));return}if(W==="/__rc_bridge.js"){A.statusCode=200,A.setHeader("Content-Type","application/javascript; charset=utf-8"),A.setHeader("Cache-Control","no-store"),A.setHeader("Cross-Origin-Resource-Policy","same-origin"),A.end(P);return}if(/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(J)||J.startsWith("//")){A.statusCode=400,A.setHeader("Content-Type","application/json; charset=utf-8"),A.end(JSON.stringify({error:"Absolute proxy URIs are not allowed."}));return}try{let X=new URL(J,n);if(X.origin!==n){A.statusCode=400,A.setHeader("Content-Type","application/json; charset=utf-8"),A.end(JSON.stringify({error:"Absolute proxy URIs are not allowed."}));return}let Q=X.searchParams.has("__rc_reload");Q&&(X.searchParams.delete("__rc_reload"),m.hardReloadUntil=Date.now()+3e3);let G=Q||Date.now()<m.hardReloadUntil;if(m.backendPolicy==="navigate-only"&&j.headers["x-rc-replay-once"]!=="1"&&Ks(te,W,j.headers)){A.statusCode=423,A.setHeader("Content-Type","application/json; charset=utf-8"),A.setHeader("Cache-Control","no-store"),A.end(JSON.stringify({paused:!0,reason:"Paused by RepoCanvas (Navigate only)",method:te,pathname:W}));return}let pe=te!=="GET"&&te!=="HEAD"?await oo(j):null,fe=S(W),Z=Ys(j.headers,X,E,fe,{bypassCache:G});pe&&pe.byteLength>0&&(Z["content-length"]=String(pe.byteLength));let ye=y.request({protocol:X.protocol,hostname:X.hostname,port:X.port||(v?443:80),path:`${X.pathname}${X.search}`,method:te,headers:Z},V=>{let ee=V.headers["set-cookie"];if(ee)if(m.activePersona==="customer"||m.activePersona==="admin")bn(m.personaScopeKey,m.activePersona,ee,m.stateOptions);else{let be=br(m.pendingGuestCapture?.cookies??{},ee);(be.sawNonEmptyValue||m.pendingGuestCapture&&be.mutated)&&(Object.keys(be.cookies).length>0||Object.keys(m.pendingGuestCapture?.storage??{}).length>0?m.pendingGuestCapture={cookies:be.cookies,storage:m.pendingGuestCapture?.storage??{},updatedAt:Date.now()}:m.pendingGuestCapture=null)}let F=V.statusCode||200,Me=co.test(W)||io.test(W)||j.headers.rsc!==void 0||j.headers["next-router-prefetch"]!==void 0,me=te==="GET"&&!Me&&(String(j.headers.accept||"").toLowerCase().includes("text/html")||j.headers["sec-fetch-dest"]==="iframe"||j.headers["sec-fetch-dest"]==="document");if(F>=300&&F<400&&typeof V.headers.location=="string")try{let be=new URL(V.headers.location,X);if(be.origin!==n&&Us.test(be.href)){if(m.lastGateEvent={id:++Nr,intendedRoute:W,redirectedTo:`${be.origin}${be.pathname}`,oauthProviderHost:be.host,status:F,at:Date.now()},me){V.resume();let Se=no(Xs({providerHost:be.host,intendedRoute:W}),"/__rc_bridge.js",n,m.backendPolicy,"",m.activePersona,m.parentOrigin),Ue=Buffer.from(Se,"utf8");A.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Content-Security-Policy":mt,"Content-Length":String(Ue.byteLength)}),A.end(Ue);return}}else!Mr(W)&&$s.test(be.pathname)&&(m.lastGateEvent={id:++Nr,intendedRoute:W,redirectedTo:be.pathname,status:F,at:Date.now()})}catch{}else(F===401||F===403)&&!Mr(W)&&me&&(m.lastGateEvent={id:++Nr,intendedRoute:W,redirectedTo:W,status:F,at:Date.now()});let je=String(V.headers["content-type"]||"").toLowerCase().includes("text/html"),re=Zs(V.headers,n,E,{isolateCookies:!0,enforceLocalFrameAncestors:je,bypassCache:G});if(!je){A.writeHead(F,re),V.pipe(A);return}let le=[],Ae=V.headers["content-security-policy"],De=Array.isArray(Ae)?Ae.join("; "):String(Ae||""),Je=zs(De);V.on("data",be=>le.push(be)),V.on("end",()=>{let be=Buffer.concat(le).toString("utf8"),Se=no(be,"/__rc_bridge.js",n,m.backendPolicy,Je,m.activePersona,m.parentOrigin),Ue=Buffer.from(Se,"utf8");re["content-length"]=String(Ue.byteLength),A.writeHead(F,re),A.end(te==="HEAD"?void 0:Ue)})}),ce=Bs(X.hostname)?12e4:3e4;ye.setTimeout(ce,()=>{ye.destroy(new Error("Upstream request timed out"))}),j.on("close",()=>{A.writableEnded||ye.destroy()}),ye.on("error",V=>{if(A.headersSent)A.destroy();else{A.statusCode=502;let ee=typeof V?.code=="string"?V.code:"",F=V instanceof Error?V.message:String(V||"Upstream error");if(Ds(j,te)){let{nonce:Me,html:me}=js({targetOrigin:n,routePath:W||"/",errorCode:ee,errorMessage:F,parentOrigin:m.parentOrigin});A.setHeader("Content-Type","text/html; charset=utf-8"),A.setHeader("Content-Security-Policy",`default-src 'none'; style-src 'nonce-${Me}'; script-src 'nonce-${Me}'; ${mt}`),A.setHeader("Cache-Control","no-store"),A.end(me)}else A.setHeader("Content-Type","text/plain; charset=utf-8"),A.end(`RepoCanvas proxy could not reach ${n}: ${F}`)}}),pe&&pe.byteLength>0&&ye.write(pe),ye.end()}catch(X){A.headersSent||(A.statusCode=500,A.setHeader("Content-Type","text/plain; charset=utf-8"),A.end(X instanceof Error?X.message:"Proxy error"))}});return x.on("upgrade",(j,A,J)=>{let W=j.url||"/";if(!Jt(j.headers,"GET")||/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(W)||W.startsWith("//")){try{A.write(`HTTP/1.1 403 Forbidden\r
Connection: close\r
\r
`)}catch{}try{A.destroy()}catch{}return}let te=null;try{te=new URL(W,n)}catch{te=null}if(!te||te.origin!==n){try{A.write(`HTTP/1.1 403 Forbidden\r
Connection: close\r
\r
`)}catch{}try{A.destroy()}catch{}return}if(m.backendPolicy==="navigate-only"&&!Ws(j)){try{A.write(`HTTP/1.1 423 Locked\r
Connection: close\r
\r
`)}catch{}try{A.destroy()}catch{}return}let X=Number(r.port||(v?443:80)),Q={host:r.hostname,port:X,...v?{servername:r.hostname}:{}},G=v?_s.connect(Q):Rs.connect(Q);G.once("connect",()=>{let pe=(j.url||"/").split("?")[0]||"/",fe=S(pe),Z=[`${j.method||"GET"} ${j.url||"/"} HTTP/${j.httpVersion||"1.1"}`],ye=new Set(Object.keys(fe.customHeaders).map(ce=>ce.toLowerCase()));for(let[ce,V]of Object.entries(j.headers)){if(V===void 0)continue;let ee=ce.toLowerCase();if(!(ee==="cookie"||ye.has(ee)))if(ee==="host")Z.push(`Host: ${r.host}`);else if(ee==="origin"&&typeof V=="string"&&V.startsWith(E))Z.push(`Origin: ${n}`);else if(Array.isArray(V))for(let F of V)Z.push(`${ce}: ${F}`);else Z.push(`${ce}: ${V}`)}fe.cookieHeader&&Z.push(`Cookie: ${fe.cookieHeader}`);for(let[ce,V]of Object.entries(fe.customHeaders))Z.push(`${ce}: ${V}`);G.write(`${Z.join(`\r
`)}\r
\r
`),J&&J.byteLength>0&&G.write(J),A.pipe(G),G.pipe(A)});let ge=()=>{try{A.destroy()}catch{}try{G.destroy()}catch{}};G.on("error",ge),A.on("error",ge)}),E=`http://127.0.0.1:${await Qs(x)}`,x.unref?.(),m.proxyOrigin=E,m.server=x,m.lastUsedAt=Date.now(),rt.set(n,m),{sessionId:u,proxyOrigin:E,targetOrigin:n,personaScopeKey:m.personaScopeKey,initialPath:o,backendPolicy:m.backendPolicy,activePersona:m.activePersona,personas:_e(m.personaScopeKey,m.stateOptions)}}function It(e){let t=String(e||"").trim();if(!t)return null;for(let r of rt.values())if(r.sessionId===t||r.targetOrigin===t)return r;return null}function ho(e,t){let r=It(e),n=t==="navigate-only"?"navigate-only":"run-backend";return r?(r.backendPolicy=n,r.lastUsedAt=Date.now(),{ok:!0,backendPolicy:r.backendPolicy}):{ok:!1}}function mo(e,t,r={}){let n=It(e),o=Ce(t);return!n||!o?{ok:!1}:(n.activePersona=o,o==="guest"&&r.clearGuestCapture!==!1&&(n.pendingGuestCapture=null),r.clearGateEvent!==!1&&(n.lastGateEvent=null),(r.backendPolicy==="navigate-only"||r.backendPolicy==="run-backend")&&(n.backendPolicy=r.backendPolicy),n.lastUsedAt=Date.now(),{ok:!0,activePersona:n.activePersona,backendPolicy:n.backendPolicy,personas:_e(n.personaScopeKey,n.stateOptions)})}function go(e,t){let r=It(e),n=Ce(t,{allowGuest:!1});if(!r||!n)return{ok:!1,error:"Active proxy session and customer/admin persona required."};let o=r.pendingGuestCapture??{cookies:{},storage:{}},a=On(r.personaScopeKey,n,{cookiesMap:o.cookies,storageMap:o.storage},r.stateOptions);return r.pendingGuestCapture=null,r.activePersona=n,r.lastGateEvent=null,r.lastUsedAt=Date.now(),{ok:!0,activePersona:r.activePersona,personas:a.statuses}}function yo(e,t=void 0,r={}){let n=It(e);if(!n){let o=String(e||"").trim(),a=typeof t=="string"&&t.trim()?t.trim():o;return{targetOrigin:o,personaScopeKey:a,activePersona:"guest",personas:_e(a,r),pendingGuestCapture:!1,lastGateEvent:null}}return{targetOrigin:n.targetOrigin,personaScopeKey:n.personaScopeKey,activePersona:n.activePersona,personas:_e(n.personaScopeKey,n.stateOptions),pendingGuestCapture:!!n.pendingGuestCapture,lastGateEvent:n.lastGateEvent}}function vo(e,t,r=void 0,n={}){let o=It(e),a=Ce(t),s=o?.targetOrigin||String(e||"").trim(),i=o?.personaScopeKey||(typeof r=="string"&&r.trim()?r.trim():s),c=o?.stateOptions??n;if(a==="guest")return o&&(o.pendingGuestCapture=null,o.lastGateEvent=null),{ok:!0,activePersona:o?.activePersona??"guest",personas:_e(i,c)};let l=In(i,a,c);return o&&(o.lastGateEvent=null,o.lastUsedAt=Date.now()),{ok:l.cleared,activePersona:o?.activePersona??"guest",personas:l.statuses}}async function wo(e,t={}){let r=uo(e),n=t.fetchImpl??fetch;try{let o=await n(r.toString(),{method:"GET",redirect:"manual",signal:AbortSignal.timeout(t.timeoutMs??1200),headers:{Accept:"text/html,*/*;q=0.8"}});return await o.body?.cancel?.().catch(()=>{}),{reachable:o.status>0&&o.status<500,status:o.status}}catch(o){let a=o&&typeof o=="object"&&"code"in o&&typeof o.code=="string"?o.code:void 0;return{reachable:!1,status:0,...a?{errorCode:a}:{}}}}async function bo(){let e=[...rt.values()];await Promise.all(e.map(t=>po(t)))}function ei(e){let t=e.match(/<title[^>]*>([^<]{1,120})<\/title>/i);return t&&t[1].replace(/\s+/g," ").trim()||void 0}function ti(e,t){if(String(t.get("x-powered-by")||"").toLowerCase().includes("next")||e.includes("/_next/"))return"Next.js";if(e.includes("/@vite/client")||e.includes("__vite_plugin_react"))return"Vite";if(e.includes("__remix"))return"Remix";if(e.includes("astro-island"))return"Astro"}async function So(e={}){let t=new Set((e.excludePorts||[]).map(s=>Number(s)).filter(s=>Number.isFinite(s)));for(let s of rt.values())try{let i=Number(new URL(s.proxyOrigin).port);i>0&&t.add(i)}catch{}let r=(e.ports||Ls).filter(s=>!t.has(s)),n=e.fetchImpl||fetch,o=r.map(async s=>{let i=`http://localhost:${s}`;try{let c=await n(i,{method:"GET",signal:AbortSignal.timeout(380),headers:{Accept:"text/html,*/*;q=0.8"}});if(!c.ok&&c.status>=500)return null;let l=String(c.headers.get("content-type")||""),h,d;if(l.includes("text/html")){let u=await c.text();u.includes("RepoCanvas")&&u.includes("Vite"),h=ei(u),d=ti(u,c.headers)}return{url:i,port:s,status:c.status,title:h,frameworkHint:d}}catch{return null}});return(await Promise.all(o)).filter(Boolean)}import Po from"node:path";var ri=new Set(["169.254.169.254","metadata.google.internal","metadata.goog"]);function ni(e){let t=String(e||"").replace(/^\[|\]$/g,"").toLowerCase();return!!(!t||ri.has(t)||t.startsWith("169.254.")||t.startsWith("fe80:"))}function Fr(e,t=512){if(typeof e!="string")return null;let r=e.trim();if(!r||r.length>t||/[\0\r\n]/.test(r))return null;let n;try{n=new URL(r)}catch{return null}return n.protocol!=="http:"&&n.protocol!=="https:"||n.username||n.password||ni(n.hostname)?null:n}function oi(e){if(typeof e!="string")return;let t=e.trim();if(!(!t||t.length>256||/[\0\r\n]/.test(t)||!t.startsWith("/")||t.startsWith("//")||t.split("?")[0].split("#")[0].split("/").some(o=>o==="..")))return t}function xo(e){if(e===null)return null;if(typeof e!="string")return;let t=e.trim();if(!(!t||t.length>512||/[\0\r\n]/.test(t)))return t}function Ao(e){if(!e||typeof e!="object"||Array.isArray(e))return{};let t={};if(Object.prototype.hasOwnProperty.call(e,"activeRoute")){let r=oi(e.activeRoute);r!==void 0&&(t.activeRoute=r)}if(Object.prototype.hasOwnProperty.call(e,"activeSiteUrl"))if(e.activeSiteUrl==="")t.activeSiteUrl="";else{let r=Fr(e.activeSiteUrl,512);r&&(t.activeSiteUrl=r.origin)}if(Object.prototype.hasOwnProperty.call(e,"activePersona")&&(e.activePersona==="guest"||e.activePersona==="customer"||e.activePersona==="admin")&&(t.activePersona=e.activePersona),Object.prototype.hasOwnProperty.call(e,"backendPolicy")&&(e.backendPolicy==="navigate-only"||e.backendPolicy==="run-backend")&&(t.backendPolicy=e.backendPolicy),Object.prototype.hasOwnProperty.call(e,"device")&&(e.device==="desktop"||e.device==="mobile")&&(t.device=e.device),Object.prototype.hasOwnProperty.call(e,"isDataOpen")&&typeof e.isDataOpen=="boolean"&&(t.isDataOpen=e.isDataOpen),Object.prototype.hasOwnProperty.call(e,"toolKind")&&(e.toolKind==="arrow"||e.toolKind==="box"||e.toolKind==="freehand")&&(t.toolKind=e.toolKind),Object.prototype.hasOwnProperty.call(e,"mcpDeliveryMode")&&(e.mcpDeliveryMode==="standard"||e.mcpDeliveryMode==="live-listener")&&(t.mcpDeliveryMode=e.mcpDeliveryMode),Object.prototype.hasOwnProperty.call(e,"preferredDevPort")&&(e.preferredDevPort===null?t.preferredDevPort=null:typeof e.preferredDevPort=="number"&&Number.isInteger(e.preferredDevPort)&&e.preferredDevPort>=1024&&e.preferredDevPort<=65535&&(t.preferredDevPort=e.preferredDevPort)),Object.prototype.hasOwnProperty.call(e,"recentOrigins")&&Array.isArray(e.recentOrigins)){let r=new Set,n=[];for(let o of e.recentOrigins){let a=Fr(o,512);if(!a)continue;let s=jt(a.origin)||a.origin.toLowerCase();if(!r.has(s)&&(r.add(s),n.push(s),n.length>=5))break}t.recentOrigins=n}return t}function ko(e){if(!e||typeof e!="object"||Array.isArray(e))return{};let t={};if(Object.prototype.hasOwnProperty.call(e,"colorScheme")&&(e.colorScheme==="light"||e.colorScheme==="dark"||e.colorScheme==="system")&&(t.colorScheme=e.colorScheme),Object.prototype.hasOwnProperty.call(e,"preferredIde")&&(e.preferredIde==="antigravity"||e.preferredIde==="cursor"||e.preferredIde==="vscode"||e.preferredIde==="other")&&(t.preferredIde=e.preferredIde),Object.prototype.hasOwnProperty.call(e,"autoListen")&&typeof e.autoListen=="boolean"&&(t.autoListen=e.autoListen),Object.prototype.hasOwnProperty.call(e,"browserAutoRescan")&&typeof e.browserAutoRescan=="boolean"&&(t.browserAutoRescan=e.browserAutoRescan),Object.prototype.hasOwnProperty.call(e,"lastWorkspacePath")){let r=xo(e.lastWorkspacePath);r!==void 0&&(t.lastWorkspacePath=r)}if(Object.prototype.hasOwnProperty.call(e,"recentWorkspaces")&&Array.isArray(e.recentWorkspaces)){let r=new Set,n=[];for(let o of e.recentWorkspaces){let a=xo(o);if(!a)continue;let s=process.platform==="win32"||process.platform==="darwin"?a.toLowerCase():a;if(!r.has(s)&&(r.add(s),n.push(a),n.length>=10))break}t.recentWorkspaces=n}if(Object.prototype.hasOwnProperty.call(e,"lastSiteUrl"))if(e.lastSiteUrl===null)t.lastSiteUrl=null;else{let r=Fr(e.lastSiteUrl,512);r&&(t.lastSiteUrl=r.origin)}return t}function ai(e,t={}){return lt(e,"workspace-state.json",{...t,errorMessage:"A valid workspace path or target origin is required for workspace state storage."})}function Xt(e,t={}){let r=ai(e,t),{data:n}=ot(r,o=>!!(o&&typeof o=="object"&&o.state&&typeof o.state=="object"));return n?{version:1,scopeKey:e,updatedAt:typeof n.updatedAt=="string"?n.updatedAt:null,storePath:r,state:Ao(n.state)}:{version:1,scopeKey:e,updatedAt:null,storePath:r,state:{}}}function Ur(e,t={},r={}){let n=Xt(e,r),o=Ao(t),a={...n.state,...o};if(o.activeSiteUrl){let i=jt(o.activeSiteUrl)||o.activeSiteUrl.toLowerCase(),c=Array.isArray(a.recentOrigins)?a.recentOrigins:[];a.recentOrigins=[i,...c.filter(l=>l!==i)].slice(0,5)}let s=new Date().toISOString();return nt(n.storePath,{version:1,scopeKey:e,updatedAt:s,state:a},{mode:384}),{version:1,scopeKey:e,updatedAt:s,storePath:n.storePath,state:a}}function si(e={}){let t=e.platform??process.platform,r=t==="win32"?Po.win32:Po.posix,n=or(e),o=r.resolve(r.join(n,"preferences.json"));if(typeof e.repoRoot=="string"&&e.repoRoot.trim()){let a=r.resolve(e.repoRoot.trim());if(ct(a,o,t))throw new Error("Security violation: preferences store must reside outside repoRoot.")}return o}function Yt(e={}){let t=si(e),{data:r}=ot(t,n=>!!(n&&typeof n=="object"&&n.preferences&&typeof n.preferences=="object"));return r?{version:1,updatedAt:typeof r.updatedAt=="string"?r.updatedAt:null,storePath:t,preferences:ko(r.preferences)}:{version:1,updatedAt:null,storePath:t,preferences:{}}}function Br(e={},t={}){let r=Yt(t),n=ko(e),o={...r.preferences,...n};if(typeof n.lastWorkspacePath=="string"&&n.lastWorkspacePath.trim()){let s=l=>process.platform==="win32"||process.platform==="darwin"?l.toLowerCase():l,i=Array.isArray(o.recentWorkspaces)?o.recentWorkspaces:[],c=s(n.lastWorkspacePath);o.recentWorkspaces=[n.lastWorkspacePath,...i.filter(l=>typeof l=="string"&&s(l)!==c)].slice(0,10)}let a=new Date().toISOString();return nt(r.storePath,{version:1,updatedAt:a,preferences:o},{mode:384}),{version:1,updatedAt:a,storePath:r.storePath,preferences:o}}var Ro=ci(import.meta.url),_o=M.dirname(Ro),li=M.resolve(_o,"../dist"),Eo=M.resolve(_o,"mcpServer.mjs"),Lo="__CSP_NONCE__",di=1024*1024,ui={"app-code":1e4,"config-schema":500,"automation-script":600,"ai-context":150},pi=new Set(["node_modules",".git",".hg",".svn",".next",".nuxt",".svelte-kit",".astro","dist","build","out","coverage",".turbo","__pycache__",".venv","venv",".cache",".vercel",".output",".wrangler",".parcel-cache","worktrees","vendor","playwright-report","e2e-report","deployed-e2e-report","real-world-e2e-report","test-results",".nyc_output",".vibemap","baselines","fixtures","__tests__","__snapshots__","__mocks__","__fixtures__","__generated__","e2e","logs",".logs",".ob-tmp","target",".anchor"]),fi=new Set(["package-lock.json","pnpm-lock.yaml","yarn.lock","bun.lockb","skills-lock.json","cargo.lock","poetry.lock"]),hi=new Set([".agents",".claude",".cursor",".gemini",".copilot",".vscode",".whyiq",".listing-packets"]),mi=new Set(["vercel.json","netlify.toml","railway.json","railway.toml","fly.toml","render.yaml","wrangler.toml","dockerfile","docker-compose.yml","docker-compose.yaml","_redirects","_headers","robots.txt","sitemap.xml","cname"]),gi=new Set(["package.json","tsconfig.json","jsconfig.json","vibemap.json",".mcp.json","pyproject.toml","cargo.toml","go.mod","requirements.txt","composer.json","gemfile"]),yi=new Set(["todo.md","tasks.md","claude.md","agents.md","gemini.md","roadmap.md","readme.md","deploy.md"]),vi=new Set([".ts",".tsx",".js",".jsx",".mjs",".cjs",".html",".vue",".svelte",".astro",".py",".go",".rs",".rb",".php",".java",".kt",".cs",".swift"]),wi=new Set([".ts",".tsx",".js",".jsx",".mjs",".cjs",".py"]),bi=new Set([".sql",".prisma",".graphql",".gql"]),To=new Set(["blogs","blog-posts","docs","research","memory","personas","design","assets","repocanvas-renders"]),Si=new Set(["web","app","apps","server","backend","frontend"]),Pi={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".mjs":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",".xml":"application/xml; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp",".ico":"image/x-icon",".woff":"font/woff",".woff2":"font/woff2",".txt":"text/plain; charset=utf-8",".map":"application/json; charset=utf-8"},jo=new Set(["localhost","127.0.0.1","[::1]","::1"]);function qr(e){return e.replace(/\\/g,"/").replace(/^\/+/,"")}function Do(e){return!!(!e||pi.has(e.toLowerCase())||/^\..*-(shots|tmp)$/i.test(e))}function No(e){let t=String(e||"").trim().toLowerCase();return t?t===".env"||t.startsWith(".env.")||t.startsWith(".env")||t.endsWith(".env")||t===".dev.vars"||t.startsWith(".dev.vars."):!1}function Mo(e){let t=String(e||"").trim().toLowerCase();return t==="storagestate.json"||t==="cookies"||t==="cookies-journal"}function xi(e){let r=qr(e).split("/");if(r.length<2)return null;let n=(r[r.length-1]??"").toLowerCase();if(!n.endsWith(".md")&&!n.endsWith(".mdx"))return null;let o=r[0].toLowerCase();return o==="blogs"||o==="blog-posts"||o==="content"?o:null}function Ai(e){return/\.(?:generated|gen)\.(?:[mc]?[tj]sx?)$/i.test(e)||e==="database.types.ts"||/\.types\.generated\.ts$/i.test(e)}function $o(e){let t=qr(e);if(!t)return"ignore";if(t.toLowerCase()===".git/logs/head")return"ai-context";let r=t.split("/"),o=(r[r.length-1]??"").toLowerCase(),a=r.slice(0,-1);for(let d of a){if(Do(d))return"ignore";let u=d.toLowerCase();if(u==="tests"||u==="test")return"ignore"}if(fi.has(o)||No(o)||Mo(o))return"ignore";if(/(?:^|\/)(?:repocanvas-renders|(?:public\/)?demo-renders)\/manifest\.json$/i.test(t))return"ai-context";if(/\.(test|spec)\.[a-z0-9]+$/i.test(o)||o.endsWith(".d.ts")||o.endsWith(".min.js")||o.endsWith(".min.css")||Ai(o))return"ignore";let s=a.some(d=>hi.has(d)),i=(a[0]??"").toLowerCase(),c=o.lastIndexOf("."),l=c>0?o.slice(c):"";if(!s&&!To.has(i)&&(mi.has(o)||t.toLowerCase().startsWith(".github/workflows/")&&(l===".yml"||l===".yaml")||bi.has(l)||l===".css"&&!o.endsWith(".module.css")&&/^(?:globals?|app|index|theme|tokens|variables|styles)\.css$/i.test(o)||gi.has(o)||/^tsconfig\..+\.json$/i.test(o)))return"config-schema";if(o==="todos.json")return"ai-context";let h=a.some(d=>d.toLowerCase()==="scripts");if(!h&&(l===".md"||l===".mdx")){if(r.length===1)return"ai-context";let d=(a[0]??"").toLowerCase();return d==="docs"||d==="memory"||a.length===1&&Si.has(d)&&yi.has(o)?"ai-context":"ignore"}return!s&&h&&wi.has(l)?"automation-script":!s&&!h&&vi.has(l)&&!To.has(i)?"app-code":"ignore"}function Kr(e){let t=M.resolve(e);if(!ue.statSync(t).isDirectory())throw new Error(`Not a directory: ${t}`);let n=[],o={"app-code":0,"config-schema":0,"automation-script":0,"ai-context":0},a={},s=d=>o[d]<ui[d],i=()=>!s("app-code")&&!s("config-schema")&&!s("automation-script")&&!s("ai-context");function c(d,u=""){if(i())return;let P;try{P=ue.readdirSync(d,{withFileTypes:!0})}catch{return}P.sort((v,y)=>v.name.localeCompare(y.name));for(let v of P){if(i())break;let y=u?`${u}/${v.name}`:v.name,E=M.join(d,v.name);if(v.isDirectory())Do(v.name)||c(E,y);else if(v.isFile()){if(No(v.name)||Mo(v.name))continue;let m=xi(y);if(m){a[m]=(a[m]??0)+1;continue}let S=$o(y);if(S==="ignore"||!s(S))continue;try{if(ue.statSync(E).size<=di){let H=ue.readFileSync(E,"utf8");o[S]+=1,n.push({path:qr(y),content:H,role:S})}}catch{}}}}c(t);let l=new Set;for(let d of n)if((d.path.split("/").pop()??"")==="package.json"){let P=d.path.includes("/")?d.path.slice(0,d.path.lastIndexOf("/")):".";l.add(P)}let h={totalFilesRead:n.length,appCodeFiles:o["app-code"],configSchemaFiles:o["config-schema"],aiContextFiles:o["ai-context"],automationScriptFiles:o["automation-script"],detectedAppRoots:Array.from(l).sort(),...Object.keys(a).length>0?{contentCollectionFiles:a}:{}};return{folderPath:t,folderName:M.basename(t),files:n,stats:h}}function Ho({baseUrl:e="https://repocanvas.com",owner:t,repo:r,branch:n,subPath:o}){let a=new URL("/",e);return a.searchParams.set("github",`${t}/${r}`),n?.trim()&&a.searchParams.set("branch",n.trim()),o?.trim()&&a.searchParams.set("path",o.trim().replace(/^\/+|\/+$/g,"")),a.toString()}function vt(e,t,r,n){return new Promise(o=>{let a=!1,s=null,i=c=>{a||(a=!0,s&&clearTimeout(s),o(c))};try{let c=e(t,r,n);if(!c||typeof c.once!="function"){i({ok:!0});return}c.once("error",l=>{i({ok:!1,error:l instanceof Error?l.message:String(l)})}),c.once("spawn",()=>{c.unref?.(),i({ok:!0})}),s=setTimeout(()=>{c.unref?.(),i({ok:!0})},120),s.unref?.()}catch(c){i({ok:!1,error:c instanceof Error?c.message:String(c)})}})}async function it(e,t={}){let r;try{r=new URL(e)}catch{throw new Error(`Invalid URL: ${e}`)}if(r.protocol!=="http:"&&r.protocol!=="https:")throw new Error(`Refusing to open non-http(s) URL: ${r.protocol}`);let n=r.toString(),o=t.platform??process.platform,a=t.env??process.env,s=t.spawnImpl??ii;if(!(t.openBrowser!==!1)||a.REPOCANVAS_NO_BROWSER==="1")return{opened:!1,method:"disabled",url:n};let c={detached:!0,stdio:"ignore"},l=`'${n.replace(/'/g,"''")}'`;if(o==="win32"){let d=await vt(s,"powershell.exe",["-NoProfile","-NonInteractive","-WindowStyle","Hidden","-Command",`Start-Process -FilePath ${l}`],{...c,windowsHide:!0});if(d.ok)return{opened:!0,method:"win32-start-process",url:n};let u=await vt(s,"rundll32.exe",["url.dll,FileProtocolHandler",n],{...c,windowsHide:!0});return u.ok?{opened:!0,method:"win32-rundll32",url:n}:{opened:!1,method:"headless-fallback",reason:u.error||d.error||"Could not spawn a Windows desktop browser.",url:n}}if(o==="linux"&&(a.WSL_DISTRO_NAME||a.WSL_INTEROP)){let d=await vt(s,"powershell.exe",["-NoProfile","-NonInteractive","-Command",`Start-Process -FilePath ${l}`],c);if(d.ok)return{opened:!0,method:"wsl-host-browser",url:n};let u=await vt(s,"wslview",[n],c);return u.ok?{opened:!0,method:"wsl-host-browser",url:n}:{opened:!1,method:"headless-fallback",reason:u.error||d.error||"Could not launch the Windows host browser from WSL.",url:n}}if(o==="darwin"){let d=await vt(s,"open",[n],c);return d.ok?{opened:!0,method:"macos-open",url:n}:{opened:!1,method:"headless-fallback",reason:d.error||"Could not spawn macOS open.",url:n}}if(!a.DISPLAY&&!a.WAYLAND_DISPLAY)return{opened:!1,method:"headless-fallback",reason:"No desktop GUI display detected (DISPLAY/WAYLAND_DISPLAY unset). Open the URL in your local browser or IDE port-forwarder.",url:n};let h=await vt(s,"xdg-open",[n],c);return h.ok?{opened:!0,method:"linux-xdg-open",url:n}:{opened:!1,method:"headless-fallback",reason:h.error||"Could not spawn xdg-open.",url:n}}function ki(e,t=Qt.homedir()){let r=new Set,n=[];e&&(r.add(M.resolve(e).toLowerCase()),n.push({name:M.basename(e),path:e,parentHint:`${M.basename(M.dirname(e))}/${M.basename(e)}`}));let o=M.join(t,".gemini","antigravity","scratch");try{if(ue.existsSync(o)){let a=ue.readdirSync(o,{withFileTypes:!0});for(let s of a){if(!s.isDirectory()||s.name.startsWith(".")||s.name==="node_modules")continue;let i=M.resolve(o,s.name);r.has(i.toLowerCase())||(r.add(i.toLowerCase()),n.push({name:s.name,path:i,parentHint:`scratch/${s.name}`}))}}}catch{}return n.slice(0,10)}async function Ci({ports:e=[5173,4173],host:t="127.0.0.1",fetchImpl:r=fetch}={}){for(let n of e){let o=`http://${t}:${n}`;try{let a=await r(`${o}/api/live/status`,{signal:AbortSignal.timeout(800)});if(!a.ok)continue;let s=await a.json();if(s&&s.available===!0)return{baseUrl:o,port:n,status:s}}catch{}}return null}function Fo(e=null){return Bn({nonce:e})}var Ei={"X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin","Permissions-Policy":"camera=(), geolocation=(), microphone=(self), payment=(), usb=(), focus-without-user-activation=()","Cross-Origin-Opener-Policy":"same-origin-allow-popups"};function ze(e,{nonce:t=null,corp:r="same-origin"}={}){e.setHeader("Content-Security-Policy",Fo(t));for(let[n,o]of Object.entries(Ei))e.setHeader(n,o);e.setHeader("Cross-Origin-Resource-Policy",r)}function D(e,t,r){ze(e);let n=JSON.stringify(r);e.statusCode=t,e.setHeader("Content-Type","application/json; charset=utf-8"),e.setHeader("Cache-Control","no-store"),e.setHeader("Content-Length",Buffer.byteLength(n)),e.end(n)}function Rt(e,t,r){ze(e),e.statusCode=t,e.setHeader("Content-Type","text/plain; charset=utf-8"),e.setHeader("Cache-Control","no-store"),e.setHeader("Content-Length",Buffer.byteLength(r)),e.end(r)}function Ti(e,t){let r=M.join(t,"index.html"),n;try{n=ue.readFileSync(r,"utf8")}catch{Rt(e,503,'RepoCanvas built UI (dist/index.html) is missing. Run "npm run build" first.');return}let o=Io.randomBytes(16).toString("base64"),a=n.replaceAll(Lo,o),s=Buffer.from(a,"utf8");ze(e,{nonce:o,corp:"cross-origin"}),e.statusCode=200,e.setHeader("Content-Type","text/html; charset=utf-8"),e.setHeader("Cache-Control","no-cache"),e.setHeader("Content-Length",s.byteLength),e.end(s)}function Oo(e){let t=Array.isArray(e)?e[0]:e;if(typeof t!="string"||!t.trim())return null;try{let r=new URL(t.trim());return r.protocol!=="http:"&&r.protocol!=="https:"||!jo.has(r.hostname.toLowerCase())?null:r}catch{return null}}function Oi(e){let t=Array.isArray(e)?e[0]:e;if(typeof t!="string"||!t.trim())return!0;let r=t.trim();if(/[\s/?#@]/.test(r))return!1;try{let n=new URL(`http://${r}`);return jo.has(n.hostname.toLowerCase())}catch{return!1}}function Ii(e){if(!Oi(e.host))return!1;let t=e.origin,r=Array.isArray(t)?t[0]:t,n=typeof r=="string"&&!!r.trim(),o=n?Oo(r):null;if(n&&!o)return!1;let a=e.referer,s=Array.isArray(a)?a[0]:a,i=typeof s=="string"&&!!s.trim(),c=i?Oo(s):null;if(i&&!c)return!1;let l=e["sec-fetch-site"],h=Array.isArray(l)?l[0]:l;if(typeof h=="string"&&h.trim()){let d=h.trim().toLowerCase();if(d==="same-origin"||d==="none")return!0;if(d==="cross-site"){let u=e.host,P=Array.isArray(u)?u[0]:u,v=typeof P=="string"?P.trim().toLowerCase():"";if(!v)return!1;let y=!!(o&&o.host.toLowerCase()===v),E=!!(c&&c.host.toLowerCase()===v);return y||E}return!1}return!0}function we(e,t=256*1024){return new Promise((r,n)=>{let o=[],a=0,s=!1;e.on("data",i=>{if(!s){if(a+=i.byteLength,a>t){s=!0,n(new Error("Request payload too large.")),e.destroy();return}o.push(i)}}),e.on("end",()=>{if(!s){s=!0;try{let i=Buffer.concat(o).toString("utf8").trim();r(i?JSON.parse(i):{})}catch{n(new Error("Invalid JSON request body."))}}}),e.on("error",i=>{s||(s=!0,n(i))})})}function Uo(e,t){let r=M.resolve(e),n=M.join(r,"vibemap.json");return ue.writeFileSync(n,`${JSON.stringify(t,null,2)}
`,"utf8"),n}function Ri(e,t){let r=M.resolve(e);Uo(r,t);let n=["vibemap.json"],o=["## VibeMap Live Sync","","This project uses `vibemap.json` (v2) so RepoCanvas stays synchronized with architectural WHY and open work.","","- Keep `vibemap.json` v2 semantic fields updated as you build: `productStory` (`headline`, `elevatorPitch`, `primaryPersona`, `architectureRationale`), `valueFlows` (end-to-end user capabilities), and `blockIntent` (`whyItExists`, `userJob`, `guardRules`, `serviceDetail`).","- When pausing mid-task or leaving follow-ups, record items in `openNotes` (`id`, `blockId`, `filePath`, `text`, `resolved`) inside `vibemap.json`.",""].join(`
`),a=M.join(r,"AGENTS.md");if(ue.existsSync(a)){let s=ue.readFileSync(a,"utf8");if(!s.includes("Live Sync")){let i=s.endsWith(`
`)?`
`:`

`;ue.writeFileSync(a,`${s}${i}${o}`,"utf8")}}else ue.writeFileSync(a,o,"utf8");return n.push("AGENTS.md"),n}async function Wr(e,t,r){return new Promise((n,o)=>{let a=i=>{e.off("listening",s),o(i)},s=()=>{e.off("error",a);let i=e.address();n(typeof i=="object"&&i?i.port:t)};e.once("error",a),e.once("listening",s),e.listen(t,r)})}var _i=/^[a-zA-Z0-9_-]{12,64}$/;function Gr(e,t=""){if(!e||typeof e!="object")return null;let r=typeof e.token=="string"?e.token.trim():"";if(!_i.test(r))return null;let n=typeof e.uiOrigin=="string"&&e.uiOrigin.trim()?e.uiOrigin.trim().replace(/\/+$/,""):t,o;try{o=new URL(n)}catch{return null}if(o.protocol!=="https:"&&o.protocol!=="http:")return null;let a=o.hostname.toLowerCase();return o.protocol==="http:"&&a!=="localhost"&&a!=="127.0.0.1"&&a!=="[::1]"&&a!=="::1"?null:{token:r,uiOrigin:o.origin,target:e.target==="browser"?"browser":"ide",completed:!1}}function Zt(e,t,r=fetch){if(!e||!e.token||!e.uiOrigin)return Promise.resolve(!1);let n=`${e.uiOrigin}/api/launch-handoff/${encodeURIComponent(e.token)}`;return Promise.resolve().then(()=>r(n,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:t,target:e.target==="browser"?"browser":"ide"}),signal:AbortSignal.timeout(3e3)})).then(o=>!!o?.ok).catch(()=>!1)}async function er(e={}){let t=M.resolve(e.distDir??li),r=typeof e.uiOrigin=="string"&&e.uiOrigin.trim()?e.uiOrigin.trim().replace(/\/+$/,""):"",o=!(e.forceRemoteUi===!0)&&ue.existsSync(M.join(t,"index.html")),a=typeof e.bridgeVersion=="string"&&e.bridgeVersion.trim()?e.bridgeVersion.trim():"2.0.0",s=e.stateOptions??{},i=ue.existsSync(Eo),c=e.mcpScriptPath??(i?Eo:Ro),l=e.mcpArgs??(i?[c]:[c,"--mcp"]),h=e.host??"127.0.0.1",d=typeof e.preferredPort=="number"?e.preferredPort:5173,u=typeof e.reuseExisting=="boolean"?e.reuseExisting:d!==0,P=e.fetchImpl??fetch,v=e.env??process.env,y=e.homeDir??Qt.homedir(),E=new Map,m=e.folderPath?M.resolve(e.folderPath):null;if(m&&!ue.statSync(m).isDirectory())throw new Error(`Not a directory: ${m}`);if(u&&m){let b=await Ci({ports:[5173,4173],host:h,fetchImpl:P});if(b){let f=await P(`${b.baseUrl}/api/live/watch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({folderPath:m,autoOpen:!0,...e.handoff?{handoff:e.handoff}:{}})});if(f.ok){let g=await f.json();return{url:`${b.baseUrl}/?live=1`,baseUrl:b.baseUrl,port:b.port,reusedExisting:!0,watchedPath:g.folderPath??m,folderName:g.folderName??M.basename(m),fileCount:g.files?.length??g.project?.scanStats?.totalFilesRead??0,close:async()=>{}}}}}let S=null,x=null,H=!1,j=null,A=0,J=null,W=null,te=null,X=0,Q=null,G=null,ge=null,pe=null,fe=null,Z=0,ye="",ce=Gr(e.handoff,r);ce&&Zt(ce,"starting",P);let V=new Set,ee=(b,f)=>{let g=`event: ${b}
data: ${JSON.stringify(f)}

`;for(let k of V)k.writableEnded||k.write(g)},F=b=>{let f=b||pe||x||void 0,g=x||(f&&!/^https?:\/\//i.test(f)?f:void 0);return yn({repoRoot:g,scopeKey:f,serverScriptPath:c,options:s})},Me=()=>{G&&(clearTimeout(G),G=null),Q&&(Q.close(),Q=null)},me=()=>{if(!Q)try{let b=ut(s),f=M.dirname(b),g=M.basename(b);ue.mkdirSync(f,{recursive:!0,mode:448}),Q=ue.watch(f,(k,T)=>{let Y=T?String(T):"";Y&&Y!==g&&!Y.startsWith(`${g}.`)||(G&&clearTimeout(G),G=setTimeout(()=>{try{let B=F();ye=JSON.stringify({state:B.connectionState,clients:B.liveClients.map(se=>[se.clientId,!!se.awaitingNotes])}),ee("mcp-status-updated",B)}catch{}},80))}),Q.unref?.()}catch{Q=null}},Ge=()=>{fe&&(clearTimeout(fe),fe=null),ge&&(ge.close(),ge=null),pe=null},je=b=>{if(b&&!(pe===b&&ge)){Ge(),pe=b;try{let f=At(b,s),g=M.dirname(f),k=M.basename(f);ue.mkdirSync(g,{recursive:!0,mode:448}),ge=ue.watch(g,(T,Y)=>{if(Date.now()<Z)return;let B=Y?String(Y):"";B&&B!==k&&!B.startsWith(`${k}.`)||(fe&&clearTimeout(fe),fe=setTimeout(()=>{try{let se=F(b);ee("mcp-dispatch-updated",{scopeKey:b,dispatches:se.dispatches}),ee("mcp-status-updated",se)}catch{}},80))}),ge.unref?.()}catch{ge=null}}},re=()=>{te&&(clearTimeout(te),te=null),J&&(J.close(),J=null),W=null},le=b=>{if(b&&(je(b),!(W===b&&J))){re(),W=b;try{let f=ar(b,s),g=M.dirname(f);ue.mkdirSync(g,{recursive:!0,mode:448});let k=M.basename(f);J=ue.watch(g,(T,Y)=>{if(Date.now()<X)return;let B=Y?String(Y):"";B&&B!==k&&!B.startsWith(`${k}.`)||(te&&clearTimeout(te),te=setTimeout(()=>{try{let se=He(b,s);ee("annotations-updated",se)}catch{}},120))}),J.unref?.()}catch{J=null}}},Ae=()=>{j&&(clearTimeout(j),j=null),S&&(S.close(),S=null),x=null,re(),Ge()},De=(b,{markAutoOpen:f=!1,watchOnly:g=!1}={})=>{let k=M.resolve(b),T=g?(()=>{if(!ue.statSync(k).isDirectory())throw new Error(`Not a directory: ${k}`);return{folderPath:k,folderName:M.basename(k)}})():Kr(b);Ae(),x=T.folderPath;try{Br({lastWorkspacePath:T.folderPath},s)}catch{}le(T.folderPath),f&&(H=!0);let Y=(B,se)=>{if(Date.now()<A)return;let p=typeof se=="string"?se.replace(/\\/g,"/"):"";if(p===".vibemap"||p.startsWith(".vibemap/"))return;let C=p===".git/HEAD"||p===".git/logs/HEAD"||p.startsWith(".git/refs/heads/");p&&!C&&$o(p)==="ignore"||(j&&clearTimeout(j),j=setTimeout(()=>{if(x)try{let O=Kr(x);ee("project-updated",{folderPath:O.folderPath,folderName:O.folderName,files:O.files,stats:O.stats,changedFile:p||"project files"})}catch{}},250))};try{S=ue.watch(T.folderPath,{recursive:!0},Y)}catch{try{S=ue.watch(T.folderPath,Y)}catch{S=null}}return T},Je=null;m&&(Je=De(m,{markAutoOpen:!0}));let be=setInterval(()=>{for(let b of V)b.writableEnded||b.write(`: ping

`);try{let b=F(),f=JSON.stringify({state:b.connectionState,clients:b.liveClients.map(g=>[g.clientId,!!g.awaitingNotes])});f!==ye&&(ye=f,ee("mcp-status-updated",b))}catch{}},2e4);be.unref?.();let Se=null,Ue=async(b,f)=>{let g=b.method??"GET",k=new URL(b.url??"/",`http://${h}`),T=decodeURIComponent(k.pathname),Y=k.search;if((g==="GET"||g==="HEAD")&&(T==="/api/github/callback"||T==="/api/github/oauth/callback")){ze(f),f.statusCode=302,f.setHeader("Location",`/${Y}`),f.end();return}if(T.startsWith("/api/live/")||T.startsWith("/api/github/")){if(f.setHeader("Vary","Sec-Fetch-Dest, Sec-Fetch-Mode, Sec-Fetch-Site"),!Ii(b.headers)){D(f,403,{error:"Forbidden cross-site request to local bridge."});return}try{if(g==="GET"&&T==="/api/github/status"){let p=process.env.GITHUB_CLIENT_ID?.trim()||null,C=process.env.GITHUB_CLIENT_SECRET?.trim()||null,O=!!(p&&C);D(f,200,{oauthConfigured:O,clientId:O?p:null,appSlug:O&&process.env.GITHUB_APP_SLUG?.trim()||null,redirectUri:O&&process.env.GITHUB_REDIRECT_URI?.trim()||null});return}if(g==="GET"&&T==="/api/live/status"){let p=k.searchParams.get("consumeAutoOpen")==="1",C=H;p&&(H=!1),me();let O=F();D(f,200,{available:!0,bridgeVersion:a,watchedPath:x,autoOpenPending:C,scratchDir:x?M.dirname(x):M.join(y,".gemini","antigravity","scratch"),selfPath:x??process.cwd(),suggestedProjects:ki(x,y),installedIdes:[],mcp:O});return}if(g==="GET"&&T==="/api/live/mcp/status"){let p=k.searchParams.get("scopeKey")?.trim()||k.searchParams.get("folderPath")?.trim()||x||void 0;me(),p&&je(p),D(f,200,F(p));return}if(g==="POST"&&T==="/api/live/mcp/send"){let p=await we(b,1048576),C=typeof p.scopeKey=="string"&&p.scopeKey.trim()||typeof p.folderPath=="string"&&p.folderPath.trim()||x||"";if(!C){D(f,400,{error:"Missing scopeKey or watched workspace path."});return}me(),je(C);let O=F(C);if(!O.isConnected){D(f,409,{error:"MCP server is not actively connected in your IDE.",mcp:O});return}let L=Array.isArray(p.annotationIds)?p.annotationIds.filter(ve=>typeof ve=="string"&&!!ve.trim()):[],_=He(C,s).annotations,N=typeof p.noteSummary=="string"?p.noteSummary.trim():"",$=Array.isArray(p.noteSummaries)?p.noteSummaries.filter(ve=>typeof ve=="string"&&ve.trim()).map(ve=>tt(ve,110)).filter(Boolean):[],ne=new Map(_.filter(ve=>ve&&typeof ve.id=="string").map(ve=>[ve.id,ve])),Te=L.length>0?L.map(ve=>ne.get(ve)).filter(Boolean):_.filter(ve=>ve&&ve.status==="open"),z=Te[0]??null,K=N||z?.comment||"",ke=K?tt(K,160):void 0,ie=$.length>0?$:Te.map(ve=>{let nr=tt(ve.comment,110);return nr?new Set(Te.map(Jo=>Jo.routePath).filter(Boolean)).size>1&&ve.routePath?`[${ve.routePath}] ${nr}`:nr:""}).filter(Boolean);Z=Date.now()+250;let oe=pr(C,{mode:p.mode==="batch"?"batch":p.mode==="reply"?"reply":"single",annotationIds:L,routePath:typeof p.routePath=="string"?p.routePath:void 0,...ke?{noteSummary:ke}:{},...ie.length>0?{noteSummaries:ie}:{},promptText:typeof p.promptText=="string"?p.promptText:""},s),Be=x||(/^https?:\/\//i.test(C)?void 0:C),Pe=await Rr({dispatch:oe.dispatch,statusSnapshot:O,repoRoot:Be,preferredDeliveryMode:typeof p.preferredDeliveryMode=="string"?p.preferredDeliveryMode:void 0,env:v,fetchImpl:P});if(!Pe.ok){D(f,409,{error:Pe.error||"Could not deliver dispatch to IDE."});return}Z=Date.now()+250;let Ve=at(C,oe.dispatch.id,{...Pe.deliveryMethod?{deliveryMethod:Pe.deliveryMethod}:{},...Pe.targetClient?{targetClient:Pe.targetClient}:{},...Pe.conversationId?{conversationId:Pe.conversationId}:{}},s),Lt=Ve?.dispatch??oe.dispatch,bt=Ve?.dispatches??oe.dispatches;ee("mcp-dispatch-updated",{scopeKey:C,dispatches:bt}),ee("mcp-status-updated",F(C)),D(f,200,{ok:!0,dispatch:Lt,delivery:Pe,dispatches:bt});return}if(g==="POST"&&T==="/api/live/mcp/install"){let p=await we(b,16384),C=typeof p.ide=="string"?p.ide:"",O=typeof p.scope=="string"?p.scope:"global",L=typeof p.folderPath=="string"&&p.folderPath.trim()||x||void 0,_=fn({ide:C,scope:O,repoRoot:L,serverScriptPath:c,serverArgs:l},s),N=F(L);ee("mcp-status-updated",N),D(f,200,{..._,mcp:N});return}if(g==="POST"&&T==="/api/live/mcp/uninstall"){let p=await we(b,16384),C=typeof p.ide=="string"?p.ide:"",O=typeof p.scope=="string"?p.scope:"all",L=typeof p.folderPath=="string"&&p.folderPath.trim()||x||void 0,_=hn({ide:C,scope:O,repoRoot:L},s),N=F(L);ee("mcp-status-updated",N),D(f,200,{..._,mcp:N});return}if(g==="GET"&&T==="/api/live/events"){me(),ze(f),f.statusCode=200,f.setHeader("Content-Type","text/event-stream; charset=utf-8"),f.setHeader("Cache-Control","no-cache, no-transform"),f.setHeader("Connection","keep-alive"),f.flushHeaders?.(),f.write(`event: connected
data: ${JSON.stringify({watchedPath:x})}

`);try{f.write(`event: mcp-status-updated
data: ${JSON.stringify(F())}

`)}catch{}V.add(f),b.on("close",()=>{V.delete(f)});return}if(g==="POST"&&T==="/api/live/handoff-arm"){let p=await we(b,4096),C=Gr(p?.handoff??p,r);if(!C){D(f,400,{error:"Invalid launch handoff payload."});return}ce=C,Zt(ce,"starting",P),D(f,200,{ok:!0,armed:!0});return}if(g==="POST"&&T==="/api/live/handoff-complete"){let p=await we(b,4096);if(!ce||ce.completed){D(f,200,{ok:!0,notified:!1});return}p?.inIde===!0&&(ce.target="ide"),ce.completed=!0;let C=await Zt(ce,"loaded",P);D(f,200,{ok:!0,notified:C,target:ce.target});return}if(g==="POST"&&T==="/api/live/watch"){let p=await we(b),C=typeof p.folderPath=="string"?p.folderPath.trim():"";if(!C){D(f,400,{error:"Please provide a folder path to watch."});return}if(p.handoff){let N=Gr(p.handoff,r);N&&(ce=N,Zt(ce,"starting",P))}let O=p.watchOnly===!0,L=De(C,{markAutoOpen:p.autoOpen===!0,watchOnly:O});if(O){D(f,200,{folderPath:L.folderPath,folderName:L.folderName});return}let _={folderPath:L.folderPath,folderName:L.folderName,files:L.files,stats:L.stats};p.autoOpen===!0&&ee("project-updated",_),D(f,200,_);return}if(g==="POST"&&T==="/api/live/unwatch"){H=!1,Ae(),D(f,200,{ok:!0});return}if(g==="POST"&&T==="/api/live/shutdown"){D(f,200,{ok:!0}),setTimeout(()=>{I()},40).unref?.();return}if(g==="POST"&&T==="/api/live/resolve-folder"){let p=await we(b),C=typeof p.folderName=="string"?p.folderName.trim():"",O=C.toLowerCase(),_=(Array.isArray(p.sampleFiles)?p.sampleFiles.filter($=>typeof $=="string"):[]).map($=>$.replace(/\s+\([^)]+\)$/,"").replace(/:\d+(?::\d+)?$/,"").trim()).filter($=>!!$&&!M.isAbsolute($)),N=null;if(O){let $=Qt.homedir(),ne=process.cwd(),Te=[M.resolve(ne,".."),M.join($,".gemini","antigravity","scratch"),$,M.join($,"Desktop"),M.join($,"Documents"),M.join($,"Documents","GitHub"),M.join($,"Projects"),M.join($,"projects"),M.join($,"Code"),M.join($,"code"),M.join($,"dev"),M.join($,"src"),M.join($,"workspace"),M.join($,"repos")],z=[],K=new Set,ke=ie=>{if(!ie)return;let oe=M.resolve(ie),Be=process.platform==="win32"?oe.toLowerCase():oe;if(!K.has(Be)&&(K.add(Be),M.basename(oe).toLowerCase()===O))try{ue.existsSync(oe)&&ue.statSync(oe).isDirectory()&&z.push(oe)}catch{}};x&&ke(x),ke(ne);for(let ie of Te){ke(M.join(ie,C));try{if(!ue.existsSync(ie))continue;for(let oe of ue.readdirSync(ie,{withFileTypes:!0}))oe.isDirectory()&&oe.name.toLowerCase()===O&&ke(M.join(ie,oe.name))}catch{}}if(_.length>0){for(let ie of z)if(_.some(Be=>{let Pe=M.resolve(ie,Be),Ve=process.platform==="win32"?M.relative(ie.toLowerCase(),Pe.toLowerCase()):M.relative(ie,Pe);return!(Ve===".."||Ve.startsWith(`..${M.sep}`)||Ve.startsWith("../")||M.isAbsolute(Ve))&&ue.existsSync(Pe)})){N=ie;break}}else z.length>0&&(N=z[0])}D(f,200,{matchedPath:N});return}if(g==="POST"&&T==="/api/live/save-map"){let p=await we(b,4194304),C=typeof p.folderPath=="string"?p.folderPath.trim():x||"";if(!C){D(f,400,{error:"Missing folderPath."});return}A=Date.now()+600;let O=Uo(C,p.payload??{});D(f,200,{ok:!0,savedPath:O});return}if(g==="POST"&&T==="/api/live/install-ai-sync"){let p=await we(b,4194304),C=typeof p.folderPath=="string"?p.folderPath.trim():x||"";if(!C){D(f,400,{error:"Missing folderPath."});return}A=Date.now()+600;let O=Ri(C,p.payload??{});D(f,200,{ok:!0,updatedFiles:O});return}if(g==="POST"&&T==="/api/live/capture-screens"){let p=await we(b,524288),C=typeof p.folderPath=="string"&&p.folderPath.trim()||x||"";if(!C){D(f,400,{error:"Connect a local project folder first."});return}let O=Se.address(),L=typeof O=="object"&&O?O.port:0;A=Date.now()+1500;let _=await qt({repoRoot:C,baseUrl:typeof p.baseUrl=="string"?p.baseUrl:void 0,routes:Array.isArray(p.routes)?p.routes:void 0,includeMobile:p.includeMobile===!0,autoStartDevServer:p.autoStartDevServer===!0,maxScreens:typeof p.maxScreens=="number"?p.maxScreens:void 0,personaId:p.personaId==="guest"||p.personaId==="customer"||p.personaId==="admin"?p.personaId:void 0,excludePorts:L>0?[L]:[]});if(x&&M.resolve(x)===M.resolve(C)){let N=Kr(x);ee("project-updated",{folderPath:N.folderPath,folderName:N.folderName,files:N.files,stats:N.stats,..._?.manifest?{renderManifest:_.manifest}:{},changedFile:"repocanvas-renders/manifest.json"})}D(f,200,_);return}if(g==="POST"&&T==="/api/live/auth-signin"){let p=await we(b),C=typeof p.folderPath=="string"&&p.folderPath.trim()||x||"";if(!C){D(f,400,{error:"Connect a local project folder first."});return}let O=Se.address(),L=typeof O=="object"&&O?O.port:0,_=await Gt({repoRoot:C,url:typeof p.url=="string"?p.url:void 0,loginPath:typeof p.loginPath=="string"?p.loginPath:void 0,excludePorts:L>0?[L]:[]});D(f,200,{ok:!0,opened:_.opened,browserName:_.browserName,targetUrl:_.targetUrl,profileIsolated:!0});return}if((g==="GET"||g==="HEAD")&&T.startsWith("/api/live/renders/")){let p=T.slice(18),O=k.searchParams.get("folderPath")?.trim()||""||x||"",L=Hn(O,p);if(!L){D(f,404,{error:"Render asset not found."});return}ze(f),f.statusCode=200,f.setHeader("Content-Type",L.contentType),f.setHeader("Cache-Control","no-cache"),f.setHeader("Content-Length",L.content.byteLength),f.end(g==="HEAD"?void 0:L.content);return}if((g==="GET"||g==="HEAD")&&T==="/api/live/frame-check"){let p=k.searchParams.get("url")?.trim()||"",C=await Fn(p);D(f,200,C);return}if(g==="GET"&&T==="/api/live/workspaces"){let p=z=>{let K=M.resolve(z);return process.platform==="win32"||process.platform==="darwin"?K.toLowerCase():K},C=z=>{let K=M.resolve(z).split(/[\\/]+/).filter(Boolean);return K.length>=2?`${K[K.length-2]}/${K[K.length-1]}`:K[K.length-1]||z},O=z=>{try{return ue.existsSync(z)&&ue.statSync(z).isDirectory()}catch{return!1}},L=z=>{let K=M.resolve(z),ke=M.resolve(Qt.homedir());if(K.toLowerCase()===ke.toLowerCase())return!0;let ie=K.replace(/\\/g,"/").toLowerCase();return ie.includes("/appdata/local/programs/")||ie.includes("/program files")||ie.includes("/windows/system32")||ie==="/applications"||ie.startsWith("/applications/")||ie==="/usr"||ie.startsWith("/usr/")||ie==="/system"||ie.startsWith("/system/")},_=new Map,N=x?p(x):"",$=(z,K={})=>{if(typeof z!="string"||!z.trim())return;let ke=M.resolve(z.trim());if(L(ke)||!O(ke))return;let ie=p(ke),oe=_.get(ie),Be=!!(N&&ie===N);oe?(Be&&(oe.isActive=!0,oe.source="active"),K.devServerPort&&!oe.devServerPort&&(oe.devServerPort=K.devServerPort,oe.devServerUrl=K.devServerUrl,oe.source==="recent"&&(oe.source="server")),K.ideLabel&&!oe.ideLabel&&(oe.ideLabel=K.ideLabel,oe.source==="recent"&&(oe.source="ide")),K.ideAwaitingNotes&&(oe.ideAwaitingNotes=!0)):_.set(ie,{path:ke,name:M.basename(ke)||ke,parentHint:C(ke),isActive:Be,source:Be?"active":K.source||"recent",...K.devServerPort?{devServerPort:K.devServerPort}:{},...K.devServerUrl?{devServerUrl:K.devServerUrl}:{},...K.ideLabel?{ideLabel:K.ideLabel}:{},...K.ideAwaitingNotes?{ideAwaitingNotes:!0}:{}})};x&&$(x,{source:"active"});try{let z=Ht(s);for(let K of z)typeof K.workspacePath=="string"&&K.workspacePath.trim()&&$(K.workspacePath,{source:"ide",ideLabel:pt(K.clientKind,K.clientName),ideAwaitingNotes:K.awaitingNotes===!0})}catch{}try{let z=Qn();for(let K of z)$(K.repoRoot,{source:"server",devServerPort:K.port,devServerUrl:K.url})}catch{}try{let z=Yt(s).preferences;if(typeof z.lastWorkspacePath=="string"&&z.lastWorkspacePath.trim()&&$(z.lastWorkspacePath,{source:"recent"}),Array.isArray(z.recentWorkspaces))for(let K of z.recentWorkspaces)$(K,{source:"recent"})}catch{}let ne=z=>z.isActive?0:z.ideLabel&&z.devServerPort?1:z.ideLabel?2:z.devServerPort?3:4,Te=Array.from(_.values()).sort((z,K)=>ne(z)-ne(K));D(f,200,{workspaces:Te});return}if(g==="GET"&&T==="/api/live/detect-servers"){let p=Se.address(),C=typeof p=="object"&&p?p.port:0,O=await So({excludePorts:C>0?[C]:[]});D(f,200,{servers:O});return}if(g==="POST"&&T==="/api/live/ensure-project-server"){let p=await we(b,8192),C=typeof p.folderPath=="string"&&p.folderPath.trim()||x||"";if(!C){D(f,400,{ok:!1,status:"error",reason:"No local project folder path is connected."});return}let O=Se.address(),L=typeof O=="object"&&O?O.port:0,_;try{let $=Xt(C,s);typeof $.state?.preferredDevPort=="number"&&Number.isInteger($.state.preferredDevPort)&&(_=$.state.preferredDevPort)}catch{}let N=await Zn(C,{excludePorts:L>0?[L]:[],..._?{preferredPort:_}:{},installIfMissing:p.installIfMissing===!0,forceRestart:p.forceRestart===!0});if(N.ok&&typeof N.port=="number"&&N.port>=1024)try{Ur(C,{preferredDevPort:N.port},s)}catch{}D(f,200,N);return}if(g==="POST"&&T==="/api/live/stop-project-server"){await Dr(),D(f,200,{ok:!0});return}if(g==="GET"&&T==="/api/live/proxy-health"){let p=k.searchParams.get("targetUrl")?.trim()||"";if(!p){D(f,400,{error:"targetUrl query parameter is required."});return}let C=await wo(p);D(f,200,C);return}if(g==="POST"&&T==="/api/live/proxy-session"){let p=await we(b,8192),C=typeof p.targetUrl=="string"?p.targetUrl.trim():"",O=typeof p.backendPolicy=="string"?p.backendPolicy:void 0,L=typeof p.personaScopeKey=="string"&&p.personaScopeKey.trim()||typeof p.scopeKey=="string"&&p.scopeKey.trim()||void 0,_=p.personaId==="guest"||p.personaId==="customer"||p.personaId==="admin"?p.personaId:void 0,N=typeof b.headers.origin=="string"&&b.headers.origin.trim()?b.headers.origin.trim():typeof b.headers.referer=="string"&&b.headers.referer.trim()?b.headers.referer.trim():void 0,$=await fo(C,{backendPolicy:O,personaId:_,personaScopeKey:L,stateOptions:s,parentOrigin:N});D(f,200,$);return}if(g==="POST"&&T==="/api/live/proxy-policy"){let p=await we(b,4096),C=typeof p.sessionId=="string"?p.sessionId.trim():"",O=typeof p.targetOrigin=="string"?p.targetOrigin.trim():"",L=typeof p.policy=="string"?p.policy:"run-backend",_=ho(C||O,L);D(f,200,_);return}if(g==="GET"&&T==="/api/live/personas"){let p=k.searchParams.get("sessionId")?.trim()||"",C=k.searchParams.get("targetOrigin")?.trim()||"",O=k.searchParams.get("personaScopeKey")?.trim()||k.searchParams.get("scopeKey")?.trim()||void 0;D(f,200,yo(p||C,O,s));return}if(g==="POST"&&T==="/api/live/personas/select"){let p=await we(b,4096),C=typeof p.sessionId=="string"?p.sessionId.trim():"",O=typeof p.targetOrigin=="string"?p.targetOrigin.trim():"",L=typeof p.personaId=="string"?p.personaId:"guest",_=typeof p.backendPolicy=="string"?p.backendPolicy:void 0,N=mo(C||O,L,{backendPolicy:_});D(f,200,N);return}if(g==="POST"&&T==="/api/live/personas/promote-guest"){let p=await we(b,4096),C=typeof p.sessionId=="string"?p.sessionId.trim():"",O=typeof p.targetOrigin=="string"?p.targetOrigin.trim():"",L=typeof p.personaId=="string"?p.personaId:"customer",_=go(C||O,L);if(!_.ok){D(f,400,{error:_.error||"Could not promote guest session."});return}D(f,200,_);return}if(g==="POST"&&T==="/api/live/personas/headers"){let p=await we(b,16384),C=typeof p.targetOrigin=="string"?p.targetOrigin.trim():"",O=typeof p.personaScopeKey=="string"&&p.personaScopeKey.trim()||typeof p.scopeKey=="string"&&p.scopeKey.trim()||C,L=typeof p.personaId=="string"?p.personaId:"",_=p.headers&&typeof p.headers=="object"&&!Array.isArray(p.headers)?p.headers:{},N=typeof p.accountHint=="string"?p.accountHint:void 0;if(!O){D(f,400,{error:"targetOrigin or personaScopeKey is required."});return}let $=En(O,L,_,N,s);D(f,200,{ok:!0,personas:$.statuses});return}if(g==="POST"&&T==="/api/live/personas/clear"){let p=await we(b,4096),C=typeof p.sessionId=="string"?p.sessionId.trim():"",O=typeof p.targetOrigin=="string"?p.targetOrigin.trim():"",L=typeof p.personaScopeKey=="string"&&p.personaScopeKey.trim()||typeof p.scopeKey=="string"&&p.scopeKey.trim()||void 0,_=typeof p.personaId=="string"?p.personaId:"guest",N=vo(C||O,_,L,s);D(f,200,N);return}if(g==="POST"&&T==="/api/live/personas/signin-browser"){let p=await we(b,8192),C=typeof p.folderPath=="string"&&p.folderPath.trim()||x||"",O=typeof p.targetOrigin=="string"?p.targetOrigin.trim():"",L=typeof p.personaScopeKey=="string"&&p.personaScopeKey.trim()||typeof p.scopeKey=="string"&&p.scopeKey.trim()||C||void 0,_=p.personaId==="admin"?"admin":"customer",N=typeof p.loginPath=="string"&&p.loginPath.trim()?p.loginPath.trim():"/login",$=Se.address(),ne=typeof $=="object"&&$?$.port:0,Te=await $n({repoRoot:C||void 0,targetOrigin:O||void 0,personaScopeKey:L,stateOptions:s,personaId:_,loginPath:N,excludePorts:ne>0?[ne]:[],onSynced:({targetOrigin:z,personaScopeKey:K,personaId:ke,personas:ie})=>{ee("persona-updated",{targetOrigin:z,...K?{personaScopeKey:K}:{},personaId:ke,personas:ie})}});D(f,200,{ok:!0,opened:Te.opened,browserName:Te.browserName,personaId:Te.personaId,targetOrigin:Te.targetOrigin,targetUrl:Te.targetUrl,profileIsolated:!0});return}if(T==="/api/live/workspace-state"){let p=k.searchParams.get("scopeKey")?.trim()||k.searchParams.get("folderPath")?.trim()||x||"";if(g==="GET"){if(!p){D(f,200,{version:1,scopeKey:null,updatedAt:null,state:{}});return}D(f,200,Xt(p,s));return}if(g==="POST"){let C=await we(b,16384),O=typeof C.scopeKey=="string"&&C.scopeKey.trim()||typeof C.folderPath=="string"&&C.folderPath.trim()||p;if(!O){D(f,400,{error:"Missing scopeKey or watched workspace path."});return}let L=C.patch&&typeof C.patch=="object"&&!Array.isArray(C.patch)?C.patch:C;D(f,200,Ur(O,L,s));return}}if(T==="/api/live/preferences"){if(g==="GET"){D(f,200,Yt(s));return}if(g==="POST"){let p=await we(b,16384),C=p.patch&&typeof p.patch=="object"&&!Array.isArray(p.patch)?p.patch:p;D(f,200,Br(C,s));return}}if(T==="/api/live/annotations/sync"&&g==="POST"){let p=await we(b,2097152),C=typeof p.scopeKey=="string"&&p.scopeKey.trim()||typeof p.folderPath=="string"&&p.folderPath.trim()||k.searchParams.get("scopeKey")?.trim()||x||"";if(!C){D(f,400,{error:"Missing scopeKey or watched workspace path."});return}le(C),X=Date.now()+400;let O=nn(C,{upsert:Array.isArray(p.upsert)?p.upsert:[],deleteIds:Array.isArray(p.deleteIds)?p.deleteIds:[]},s),L={version:1,scopeKey:C,updatedAt:O.updatedAt,annotations:O.annotations};ee("annotations-updated",L),D(f,200,O);return}if(T==="/api/live/annotations"){let p=k.searchParams.get("scopeKey")?.trim()||k.searchParams.get("folderPath")?.trim()||x||"";if(g==="GET"){if(!p){D(f,200,{version:1,scopeKey:null,updatedAt:null,annotations:[]});return}le(p),D(f,200,He(p,s));return}if(g==="POST"){let C=await we(b,2097152),O=typeof C.scopeKey=="string"&&C.scopeKey.trim()||typeof C.folderPath=="string"&&C.folderPath.trim()||p;if(!O){D(f,400,{error:"Missing scopeKey or watched workspace path."});return}le(O),X=Date.now()+400;let L=en(O,C.annotation,s),_={version:1,scopeKey:O,updatedAt:L.annotation.updatedAt,annotations:L.annotations};ee("annotations-updated",_),D(f,200,L);return}}if(T.startsWith("/api/live/annotations/")){let p=T.slice(22),C=k.searchParams.get("scopeKey")?.trim()||k.searchParams.get("folderPath")?.trim()||x||"";if(g==="POST"&&p.endsWith("/reply")){let L=decodeURIComponent(p.slice(0,-6)),_=await we(b,512*1024),N=typeof _.scopeKey=="string"&&_.scopeKey.trim()||typeof _.folderPath=="string"&&_.folderPath.trim()||C;if(!N){D(f,400,{error:"Missing scopeKey or watched workspace path."});return}let $=typeof _.text=="string"?_.text.trim():"";if(!$){D(f,400,{error:"Reply text is required."});return}le(N),X=Date.now()+400;let ne=Nt(N,L,{author:_.author==="llm"?"llm":"user",...typeof _.authorLabel=="string"?{authorLabel:_.authorLabel}:{},text:$,...typeof _.needsReply=="boolean"?{needsReply:_.needsReply}:{}},s);if(!ne){D(f,404,{error:"Annotation not found."});return}if(ee("annotations-updated",{version:1,scopeKey:N,updatedAt:ne.annotation.updatedAt,annotations:ne.annotations}),_.sendToAi===!0){me(),je(N);let Te=F(N);if(!Te.isConnected){D(f,200,{ok:!0,...ne,delivery:{ok:!1,error:"MCP server is not actively connected in your IDE."}});return}let z=typeof _.promptText=="string"?_.promptText.trim():"",K=(ne.annotation.thread??[]).map(ve=>`  - ${ve.author==="llm"?`AI (${ve.authorLabel||"Assistant"})`:"User"}: ${ve.text}`),ke=[`Follow-up user reply on ${ne.annotation.routePath}:`,`- Original note: ${ne.annotation.comment}`,...K.length>0?["- Thread:",...K]:[],`- Latest user reply: ${$}`].join(`
`),ie=tt(`${$} (re: ${ne.annotation.comment})`,160);Z=Date.now()+250;let oe=pr(N,{mode:"reply",annotationIds:[L],routePath:ne.annotation.routePath,...ie?{noteSummary:ie}:{},promptText:z||ke},s),Be=x||(/^https?:\/\//i.test(N)?void 0:N),Pe=await Rr({dispatch:oe.dispatch,statusSnapshot:Te,repoRoot:Be,preferredDeliveryMode:typeof _.preferredDeliveryMode=="string"?_.preferredDeliveryMode:void 0,env:v,fetchImpl:P});if(!Pe.ok){D(f,200,{ok:!0,...ne,delivery:Pe});return}Z=Date.now()+250;let Ve=at(N,oe.dispatch.id,{...Pe.deliveryMethod?{deliveryMethod:Pe.deliveryMethod}:{},...Pe.targetClient?{targetClient:Pe.targetClient}:{},...Pe.conversationId?{conversationId:Pe.conversationId}:{}},s),Lt=Ve?.dispatch??oe.dispatch,bt=Ve?.dispatches??oe.dispatches;ee("mcp-dispatch-updated",{scopeKey:N,dispatches:bt}),ee("mcp-status-updated",F(N)),D(f,200,{ok:!0,...ne,dispatch:Lt,delivery:Pe,dispatches:bt});return}D(f,200,{ok:!0,...ne});return}let O=decodeURIComponent(p);if(g==="PATCH"){let L=await we(b,524288),_=typeof L.scopeKey=="string"&&L.scopeKey.trim()||typeof L.folderPath=="string"&&L.folderPath.trim()||C;if(!_){D(f,400,{error:"Missing scopeKey or watched workspace path."});return}le(_),X=Date.now()+400;let N=xt(_,O,L,s);if(!N){D(f,404,{error:"Annotation not found."});return}if(L.status==="resolved"){let ne=N.annotations.filter(z=>z&&z.status==="open").map(z=>z.id);Ft(_,O,ne,s).length>0&&ee("mcp-dispatch-updated",{scopeKey:_,dispatches:F(_).dispatches})}let $={version:1,scopeKey:_,updatedAt:N.annotation.updatedAt,annotations:N.annotations};ee("annotations-updated",$),D(f,200,N);return}if(g==="DELETE"){if(!C){D(f,400,{error:"Missing scopeKey or watched workspace path."});return}le(C),X=Date.now()+400;let L=rn(C,O,s),_={version:1,scopeKey:C,updatedAt:new Date().toISOString(),annotations:L.annotations};ee("annotations-updated",_),D(f,200,L);return}}D(f,404,{error:"Unknown local live bridge route."})}catch(p){D(f,400,{error:p instanceof Error?p.message:"Local bridge error"})}return}if(g!=="GET"&&g!=="HEAD"){Rt(f,405,"Method Not Allowed");return}if(!o&&r)try{let p=b.url??"/",C=g==="GET"&&T.startsWith("/assets/");if(C&&E.has(p)){let $=E.get(p);ze(f,{corp:"cross-origin"}),f.statusCode=$.status,f.setHeader("Content-Type",$.contentType),$.cacheControl&&f.setHeader("Cache-Control",$.cacheControl),f.setHeader("Content-Length",$.buf.byteLength),f.end($.buf);return}let O=await P(`${r}${p}`,{method:g,redirect:"follow",signal:AbortSignal.timeout(15e3)}),L=String(O.headers.get("content-type")||"application/octet-stream");if(L.includes("text/html")||T==="/"||T==="/index.html"){let $=await O.text(),ne=Io.randomBytes(16).toString("base64"),Te=$.replaceAll(Lo,ne).replace(/\bnonce=(?:"[^"]*"|'[^']*')/gi,`nonce="${ne}"`),z=Buffer.from(Te,"utf8");ze(f,{nonce:ne,corp:"cross-origin"}),f.statusCode=O.status,f.setHeader("Content-Type","text/html; charset=utf-8"),f.setHeader("Cache-Control","no-cache"),f.setHeader("Content-Length",z.byteLength),f.end(g==="HEAD"?void 0:z);return}let _=Buffer.from(await O.arrayBuffer()),N=O.headers.get("cache-control");C&&O.ok&&E.set(p,{status:O.status,contentType:L,cacheControl:N,buf:_}),ze(f,{corp:"cross-origin"}),f.statusCode=O.status,f.setHeader("Content-Type",L),N&&f.setHeader("Cache-Control",N),f.setHeader("Content-Length",_.byteLength),f.end(g==="HEAD"?void 0:_);return}catch(p){Rt(f,502,p instanceof Error?p.message:"Upstream UI temporarily unavailable.");return}if(T==="/"||T==="/index.html"){Ti(f,t);return}let B=T.replace(/^\/+/,""),se=M.resolve(t,B);if(se!==t&&!se.startsWith(`${t}${M.sep}`)){Rt(f,403,"Forbidden");return}try{if(ue.statSync(se).isFile()){let C=M.extname(se).toLowerCase(),O=ue.readFileSync(se);ze(f,{corp:"cross-origin"}),f.statusCode=200,f.setHeader("Content-Type",Pi[C]??"application/octet-stream"),f.setHeader("Cache-Control",T.startsWith("/assets/")?"public, max-age=31536000, immutable":"no-cache"),f.setHeader("Content-Length",O.byteLength),f.end(g==="HEAD"?void 0:O);return}}catch{}Rt(f,404,"Not found")};Se=Co.createServer(Ue);let R;try{R=await Wr(Se,d,h)}catch(b){if(d!==0&&b&&b.code==="EADDRINUSE")R=await Wr(Se,0,h);else throw clearInterval(be),Ae(),Me(),b}let w=null;if(h==="127.0.0.1"&&R>0){let b=Co.createServer(Ue);try{await Wr(b,R,"::1"),w=b}catch{try{b.close()}catch{}}}let U=`http://${h}:${R}`,I=async()=>{clearInterval(be),Ae(),Me(),await bo(),await Dr();for(let b of V)b.end();V.clear(),w&&(w.closeAllConnections?.(),await new Promise(b=>w.close(()=>b())),w=null),Se.closeAllConnections?.(),await new Promise(b=>Se.close(()=>b()))};return{url:`${U}/?live=1`,baseUrl:U,port:R,reusedExisting:!1,watchedPath:x,folderName:Je?.folderName??(x?M.basename(x):null),fileCount:Je?.files.length??0,server:Se,watchFolder:De,getState:()=>({watchedPath:x,autoOpenPending:H}),close:I}}var Di={name:"repocanvas",version:"0.2.0"},wt="repocanvas://inbox",Ni=[{uri:wt,name:"RepoCanvas AI Dispatch Inbox",description:"Live visual review notes and point-aware dispatches triggered from RepoCanvas Send to my AI.",mimeType:"application/json"}],Mi=[{name:"fix_latest_dispatch",description:"Fetch the newest queued RepoCanvas AI dispatch and resolve its point-aware annotations.",arguments:[{name:"dispatchId",description:"Optional RepoCanvas dispatch id (e.g. dsp_a1b2c3).",required:!1}]},{name:"fix_all_open_notes",description:"Pull all open point-aware RepoCanvas annotations for the current workspace and resolve each after fixing.",arguments:[{name:"routePath",description:"Optional route path filter (e.g. /pricing).",required:!1}]},{name:"start_live_review_loop",description:"Start a live push listener with repocanvas_await_notes so Send to my AI pushes notes directly into this chat turn.",arguments:[{name:"folderPath",description:"Optional project root folder path.",required:!1}]}],$i=[{name:"open_repocanvas",description:"Open a local workspace folder or GitHub repository in RepoCanvas directly inside the user OS default visual desktop browser (with 0 onboarding clicks and live SSE file sync). After calling this tool, do NOT curl or open the returned URL in a headless/internal browser \u2014 let the user view it in their desktop browser and share the clickable URL in chat if a GUI opener was unavailable.",inputSchema:{type:"object",properties:{folderPath:{type:"string",description:"Absolute path to the local workspace directory for THIS chat's active project. ALWAYS pass this explicitly when working in an IDE that may have multiple projects or chats open, so RepoCanvas opens the right project instead of falling back to another workspace or the IDE directory."},githubRepo:{type:"string",description:"Optional GitHub URL or owner/repo shorthand to open directly in RepoCanvas hosted web mode when no local folder should be served."},branch:{type:"string",description:"Optional GitHub branch name when using githubRepo."},subPath:{type:"string",description:"Optional monorepo subpath when using githubRepo."},openBrowser:{type:"boolean",description:"Whether to spawn the user OS default visual browser automatically (default: true).",default:!0}},additionalProperties:!1}},{name:"repocanvas_status",description:"Return the active RepoCanvas local bridge URL and watched workspace folder started by this MCP server.",inputSchema:{type:"object",properties:{},additionalProperties:!1}},{name:"repocanvas_sync_intent",description:"Write or safely merge semantic WHY intent (productStory, valueFlows, blockIntent, openNotes) into vibemap.json v2 in the target workspace folder so RepoCanvas displays human rationale alongside deterministic AST wiring.",inputSchema:{type:"object",properties:{folderPath:{type:"string",description:"Workspace folder containing vibemap.json. Defaults to the currently watched RepoCanvas folder or current working directory."},productStory:{type:"object",description:"High-level product story (headline, elevatorPitch, primaryPersona, architectureRationale).",properties:{headline:{type:"string"},elevatorPitch:{type:"string"},primaryPersona:{type:"string"},architectureRationale:{type:"array",items:{type:"string"}}}},valueFlows:{type:"array",description:"Named end-to-end user value flows merged by id.",items:{type:"object",properties:{id:{type:"string"},title:{type:"string"},summary:{type:"string"},triggerLabel:{type:"string"},orderedBlockIds:{type:"array",items:{type:"string"}},orderedFiles:{type:"array",items:{type:"string"}},stepVerbs:{type:"array",items:{type:"string"}}},required:["id","title","summary"]}},blockIntent:{type:"object",description:"Map of blockId or filePath to { whyItExists, userJob, guardRules, serviceDetail }.",additionalProperties:{type:"object"}},openNotes:{type:"array",description:"Drafting notes / mid-task AI handoffs merged by id.",items:{type:"object",properties:{id:{type:"string"},blockId:{type:"string"},filePath:{type:"string"},text:{type:"string"},author:{type:"string"},updatedAt:{type:"string"},resolved:{type:"boolean"}},required:["id","text"]}},replaceOpenNotes:{type:"boolean",description:"When true, replaces openNotes array instead of merging by id."}},additionalProperties:!1}},{name:"repocanvas_capture_screens",description:"Capture real 1280x800 .webp page screenshots and interactive DOM hotspot bounding boxes into <folderPath>/repocanvas-renders/ using installed system Chrome, Edge, or Brave via headless CDP.",inputSchema:{type:"object",properties:{folderPath:{type:"string",description:"Local repository root path. Defaults to the currently watched RepoCanvas folder or current working directory."},baseUrl:{type:"string",description:"Optional running app URL (e.g. http://localhost:3000 or https://app.example.com). Auto-discovered when omitted."},routes:{type:"array",description:'Optional route paths to capture (e.g. ["/", "/pricing", "/dashboard"]).',items:{type:"string"}},includeMobile:{type:"boolean",description:"Also capture 390x844 mobile viewport screenshots."},launchAuthSignIn:{type:"boolean",description:"When true, launches a visible OS-isolated browser profile outside <repoRoot> so the user can sign in once before re-capturing protected routes."}},additionalProperties:!1}},{name:"repocanvas_get_annotations",description:"Fetch open or resolved point-aware visual/voice annotations created in RepoCanvas for this workspace (including arrow points, rectangle areas, freehand regions, multi-area additionalTargets, exact DOM selector, page coordinates, nearby elements, resolved source file/line, conversation thread, and connected lateral data flows). After applying a fix for each annotation, call repocanvas_resolve_annotation({ id, resolutionNote }), or call repocanvas_reply_annotation({ id, message }) to ask a clarifying question back on the note.",inputSchema:{type:"object",properties:{folderPath:{type:"string",description:"Absolute path to this chat's workspace folder or target site origin. Pass explicitly whenever multiple projects may be open in the IDE."},routePath:{type:"string",description:'Optional route path filter (e.g. "/pricing").'},status:{type:"string",enum:["open","resolved","all"],description:'Filter annotations by status (default: "open").'}},additionalProperties:!1}},{name:"repocanvas_reply_annotation",description:'Post a clarifying question or progress update back onto an existing RepoCanvas annotation thread, or sync back an answer the user gave directly in the IDE chat. When needsReply is true (default), RepoCanvas highlights the note and opens its reply box live in the user browser, and this tool stays listening for their inline RepoCanvas reply (unless waitForReply is false) so their follow-up answer lands directly back in THIS open chat instead of spawning a brand-new chat. IMPORTANT: If the user answers your question directly in the IDE chat instead of inside RepoCanvas, immediately call repocanvas_reply_annotation({ id, author: "user", message: "<concise summary of their answer>", needsReply: false }) (or pass needsReply: false) so RepoCanvas knows it was answered and closes the note comments/reply box live.',inputSchema:{type:"object",properties:{id:{type:"string",description:"The annotation id returned by repocanvas_get_annotations or repocanvas_get_dispatch."},message:{type:"string",description:"Plain-English question, option choice, progress update, or concise summary of the user answer given in the IDE chat. Optional only when needsReply is false to clear the pending reply box without posting a message."},author:{type:"string",enum:["llm","user"],description:'Who authored this message (default: "llm"). Pass "user" when recording an answer the user typed in the IDE chat instead of RepoCanvas (automatically sets needsReply to false).'},folderPath:{type:"string",description:"Absolute path to this chat's workspace folder or target site origin. Pass explicitly whenever multiple projects may be open in the IDE."},needsReply:{type:"boolean",description:"Whether the user still needs to answer this message (default: true for llm, always false for user). Set false when the user already answered in the IDE so RepoCanvas closes the note reply box.",default:!0},waitForReply:{type:"boolean",description:'When asking a question (author: "llm", needsReply: true), keep this chat parked as an annotation-scoped live listener so the user inline reply in RepoCanvas returns directly into THIS chat instead of opening a brand-new chat (default: true for non-channel IDEs). Pass false to post and return immediately.',default:!0},waitTimeoutSec:{type:"number",description:"Maximum seconds to wait for the inline RepoCanvas reply when waitForReply is true (1 to 300, default: 120)."},authorLabel:{type:"string",description:"Optional display label (e.g. Antigravity, Claude Code, Cursor, or IDE chat)."}},required:["id"],additionalProperties:!1}},{name:"repocanvas_resolve_annotation",description:"Mark a RepoCanvas point-aware annotation as resolved after applying code fixes so the pin transitions to Resolved live in the browser UI.",inputSchema:{type:"object",properties:{id:{type:"string",description:"The annotation id returned by repocanvas_get_annotations."},folderPath:{type:"string",description:"Absolute path to this chat's workspace folder or target site origin. Pass explicitly whenever multiple projects may be open in the IDE."},resolutionNote:{type:"string",description:"Concise summary of the fix applied."},resolvedBy:{type:"string",description:"Optional identifier of the agent or developer resolving the annotation."}},required:["id"],additionalProperties:!1}},{name:"repocanvas_get_dispatch",description:'Fetch the full point-aware context and annotations for a RepoCanvas "Send to my AI" dispatch (marking it picked up live in RepoCanvas). Defaults to the newest queued dispatch when dispatchId is omitted.',inputSchema:{type:"object",properties:{dispatchId:{type:"string",description:"Optional dispatch ID (e.g. dsp_a1b2c3)."},folderPath:{type:"string",description:"Absolute path to this chat's workspace folder or target site origin. Pass explicitly whenever multiple projects may be open in the IDE."}},additionalProperties:!1}},{name:"repocanvas_await_notes",description:'Park a lightweight listener waiting for the user to click "Send to my AI" or reply on a note in RepoCanvas. Returns immediately if a queued dispatch exists or wakes instantly when new notes are sent. Pass annotationId to listen specifically for a follow-up reply on one annotation without intercepting unrelated notes.',inputSchema:{type:"object",properties:{folderPath:{type:"string",description:"Absolute path to this chat's workspace folder or target site origin. Pass explicitly whenever multiple projects may be open in the IDE."},annotationId:{type:"string",description:"Optional annotation ID to listen specifically for a follow-up reply on that note so unrelated notes can still open their own chats."},timeoutSec:{type:"number",description:"Wait timeout in seconds (1 to 300, default: 120)."}},additionalProperties:!1}},{name:"repocanvas_ack_dispatch",description:"Acknowledge or manually resolve a RepoCanvas dispatch record (picked_up or resolved).",inputSchema:{type:"object",properties:{dispatchId:{type:"string",description:"Dispatch ID returned by repocanvas_get_dispatch or repocanvas_await_notes."},status:{type:"string",enum:["picked_up","resolved"],description:"Updated dispatch status."},folderPath:{type:"string",description:"Absolute path to this chat's workspace folder or target site origin. Pass explicitly whenever multiple projects may be open in the IDE."},note:{type:"string",description:"Optional summary note."}},required:["dispatchId","status"],additionalProperties:!1}}];function Hi(e,t={}){let r=Ne.resolve(e);if(!Ze.existsSync(r)||!Ze.statSync(r).isDirectory())throw new Error(`Project folder does not exist: ${r}`);let n=Ne.join(r,"vibemap.json"),o={};if(Ze.existsSync(n))try{let s=JSON.parse(Ze.readFileSync(n,"utf8"));s&&typeof s=="object"&&!Array.isArray(s)&&(o=s)}catch{o={}}let a={...o,vibemapVersion:2,savedAt:new Date().toISOString()};if(t.productStory&&typeof t.productStory=="object"&&(a.productStory={...o.productStory&&typeof o.productStory=="object"?o.productStory:{},...t.productStory}),Array.isArray(t.valueFlows)){let s=new Map;if(Array.isArray(o.valueFlows))for(let i of o.valueFlows)i&&typeof i.id=="string"&&s.set(i.id,i);for(let i of t.valueFlows)i&&typeof i.id=="string"&&i.title&&i.summary&&s.set(i.id,{...s.get(i.id)??{},...i});a.valueFlows=Array.from(s.values())}if(t.blockIntent&&typeof t.blockIntent=="object"){let i={...o.blockIntent&&typeof o.blockIntent=="object"?o.blockIntent:{}};for(let[c,l]of Object.entries(t.blockIntent))l&&typeof l=="object"&&(i[c]={...i[c]&&typeof i[c]=="object"?i[c]:{},...l});a.blockIntent=i}if(Array.isArray(t.openNotes)){let s=new Date().toISOString();if(t.replaceOpenNotes===!0)a.openNotes=t.openNotes.map(i=>({...i,updatedAt:i.updatedAt||s}));else{let i=new Map;if(Array.isArray(o.openNotes))for(let c of o.openNotes)c&&typeof c.id=="string"&&i.set(c.id,c);for(let c of t.openNotes)c&&typeof c.id=="string"&&typeof c.text=="string"&&i.set(c.id,{...i.get(c.id)??{},...c,updatedAt:c.updatedAt||s});a.openNotes=Array.from(i.values())}}return Ze.writeFileSync(n,`${JSON.stringify(a,null,2)}
`,"utf8"),{savedPath:n,valueFlowCount:Array.isArray(a.valueFlows)?a.valueFlows.length:0,blockIntentCount:a.blockIntent&&typeof a.blockIntent=="object"?Object.keys(a.blockIntent).length:0,openNotesCount:Array.isArray(a.openNotes)?a.openNotes.filter(s=>!s?.resolved).length:0,payload:a}}function Fe(e,t){return{jsonrpc:"2.0",id:e,result:t}}function Ye(e,t,r){return{jsonrpc:"2.0",id:e??null,error:{code:t,message:r}}}function Bo(e,{homeDir:t=Ko.homedir()}={}){if(typeof e!="string"||!e.trim())return!0;let r=Ne.resolve(e),n=Ne.resolve(t);if(r.toLowerCase()===n.toLowerCase())return!0;let o=r.replace(/\\/g,"/").toLowerCase();return!!(o.includes("/appdata/local/programs/")||o.includes("/program files")||o.includes("/windows/system32")||o==="/applications"||o.startsWith("/applications/")||o==="/usr"||o.startsWith("/usr/")||o==="/system"||o.startsWith("/system/")||o==="/bin"||o==="/sbin")}function Fi(e){if(typeof e!="string")return null;let t=e.trim();if(!t)return null;try{if(/^file:\/\//i.test(t)){let r=Wo(t);return Ne.resolve(r)}if(Ne.isAbsolute(t))return Ne.resolve(t)}catch{return null}return null}function Ui(e={}){let t=null,r=e.defaultCwd??process.cwd(),n=e.homeDir??Ko.homedir(),o=typeof e.preferredPort=="number"?e.preferredPort:5173,a=e.distDir,s=e.openBrowserImpl??it,i=e.captureScreensImpl??qt,c=e.authSignInImpl??Gt,l=e.webOrigin??"https://repocanvas.com",h=typeof e.sendNotification=="function"?e.sendNotification:()=>{},d=typeof e.clientId=="string"&&e.clientId.trim()?e.clientId.trim():`mcp-${process.pid}-${Li.randomBytes(3).toString("hex")}`,u=e.stateOptions??{},P=e.disableHeartbeat===!0,v=typeof e.heartbeatIntervalMs=="number"&&e.heartbeatIntervalMs>0?e.heartbeatIntervalMs:15e3,y=typeof e.awaitPollMs=="number"?e.awaitPollMs:1500,E=typeof e.rootsRequestTimeoutMs=="number"&&e.rootsRequestTimeoutMs>0?e.rootsRequestTimeoutMs:1200,m=!1,S=null,x=!1,H=[],j=!1,A=!1,J=[],W=!1,te=1,X=new Map,Q="unknown",G=null,ge=new Set,pe=new Set,fe=new Map,Z=new Set,ye=new Set;function ce(R,w={},U=E){if(typeof e.sendNotification!="function")return Promise.resolve(null);let I=`rc_srv_${te++}`;return new Promise(b=>{let f=setTimeout(()=>{X.delete(I),b(null)},U);f.unref?.(),X.set(I,{resolve:g=>{clearTimeout(f),X.delete(I),b(g)}});try{h({jsonrpc:"2.0",id:I,method:R,params:w})}catch{clearTimeout(f),X.delete(I),b(null)}})}async function V(){if(!A&&typeof e.requestClientRoots!="function")return J;try{let R=typeof e.requestClientRoots=="function"?await e.requestClientRoots():await ce("roots/list",{}),w=Array.isArray(R?.roots)?R.roots:Array.isArray(R)?R:[],U=new Set,I=[];for(let b of w){let f=typeof b=="string"?b:b?.uri,g=Fi(f);if(!g||Bo(g,{homeDir:n}))continue;let k=ee(g);!k||U.has(k)||(U.add(k),I.push(g))}J=I,W=!0}catch{}return J}function ee(R){if(typeof R!="string")return"";let w=R.trim();if(!w)return"";if(/^https?:\/\//i.test(w))try{return new URL(w).origin.toLowerCase()}catch{return w.toLowerCase()}let U=Ne.resolve(w);return process.platform==="win32"||process.platform==="darwin"?U.toLowerCase():U}function F(R){let w=typeof R=="string"?R.trim():"",U=t?.getState?t.getState().watchedPath:t?.watchedPath;return w||U||r}function Me(){if(Z.size===0)return{awaitingNotes:!1,awaitingAnnotationIds:[]};let R=new Set,w=!1;for(let U of Z)U.annotationId?R.add(U.annotationId):w=!0;return{awaitingNotes:!0,awaitingAnnotationIds:w?[]:Array.from(R)}}function me(R={}){if(!m||!S)return null;typeof R.awaitingNotes=="boolean"&&(x=R.awaitingNotes),Array.isArray(R.awaitingAnnotationIds)?H=R.awaitingAnnotationIds:R.awaitingNotes===!1&&(H=[]);let w=typeof R.workspacePath=="string"&&R.workspacePath.trim()?R.workspacePath.trim():F(),U=cn(d,{workspacePath:w,awaitingNotes:x,awaitingAnnotationIds:H},u);return U||ur({...S,workspacePath:w,awaitingNotes:x,awaitingAnnotationIds:H},u)}function Ge(R){let w=Me();x=w.awaitingNotes,H=w.awaitingAnnotationIds,m&&me({...R?{workspacePath:R}:{},awaitingNotes:w.awaitingNotes,awaitingAnnotationIds:w.awaitingAnnotationIds})}function je(R,w){if(!R||R.status!=="queued")return!1;if(typeof w.minCreatedAtMs=="number"&&w.minCreatedAtMs>0){let U=Date.parse(R.createdAt||"");if(Number.isFinite(U)&&U<w.minCreatedAtMs)return!1}return w.annotationId?Array.isArray(R.annotationIds)&&R.annotationIds.includes(w.annotationId):!0}async function re({scopeKey:R,annotationId:w,timeoutSec:U=120,minCreatedAtMs:I=0,requestId:b}){let f=typeof w=="string"&&w.trim()?w.trim():"",g=Number.isFinite(Number(U))?Math.min(300,Math.max(1,Number(U))):120,k=ee(R),T={scopeKey:R,scopeKeyNorm:k,annotationId:f,minCreatedAtMs:I,requestId:b},Y=()=>{try{return qe(R,u).dispatches.find(p=>je(p,T))??null}catch{return null}},B=Y();if(B)return pe.add(B.id),B;De(R);let se=null;try{return await new Promise(p=>{let C=!1,O=null,L=null,_=$=>{C||(C=!0,O&&clearTimeout(O),L&&clearInterval(L),se&&(Z.delete(se),Ge()),p($))};se={...T,resolve:$=>_($)},Z.add(se),Ge(R);let N=Y();if(N){_(N);return}O=setTimeout(()=>_(null),g*1e3),O.unref?.(),L=setInterval(()=>{let $=Y();$&&_($)},y),L.unref?.()})}finally{se&&Z.has(se)&&(Z.delete(se),Ge())}}function le(R,w){let U=He(R,u),I=new Set(Array.isArray(w.annotationIds)?w.annotationIds:[]),b=I.size>0?U.annotations.filter(k=>k&&I.has(k.id)):U.annotations.filter(k=>k&&k.status==="open"),f=w;w.status==="queued"&&(f=at(R,w.id,{status:"picked_up",...Q!=="unknown"?{targetClient:Q}:{}},u)?.dispatch??{...w,status:"picked_up"});let g=f.mode==="rollback";return{scopeKey:R,found:!0,dispatch:f,noteSummary:f.noteSummary,promptText:f.promptText,count:b.length,annotations:b,instruction:g?"ROLLBACK REQUEST: Surgically undo ONLY the code/UI changes previously applied for this resolved annotation (see annotation.comment, annotation.resolutionNote, and promptText). Do NOT affect blast-radius neighbors, shared components, connected data flows, or unrelated edits in the same files, and do NOT run blanket git resets. When the rollback is complete, call repocanvas_resolve_annotation({ id, resolutionNote }) summarizing what was reverted.":b.length>0?"Apply the requested fix for each annotation below (check annotation.thread if there is a follow-up reply). When fixed, call repocanvas_resolve_annotation({ id, resolutionNote }), or call repocanvas_reply_annotation({ id, message }) to ask a clarifying question back on the note.":"Review the dispatch promptText above and call repocanvas_ack_dispatch when finished."}}function Ae(R){let w;try{w=qe(R,u)}catch{return}let U=w.dispatches.filter(g=>g&&g.status==="queued");if(U.length===0)return;let I=ee(R),b=new Set,f=Array.from(Z).filter(g=>g.scopeKeyNorm===I).sort((g,k)=>(k.annotationId?1:0)-(g.annotationId?1:0));for(let g of f){let k=U.find(T=>!b.has(T.id)&&je(T,g));k&&(b.add(k.id),Z.delete(g),g.resolve(k))}for(let g of U)if(!pe.has(g.id)){if(pe.add(g.id),ge.has(wt))try{h({jsonrpc:"2.0",method:"notifications/resources/updated",params:{uri:wt}})}catch{}if(j)try{let k=g.mode==="rollback"?"Rollback":g.mode==="reply"?"Reply":"Note",T=g.noteSummary?`${k}${g.routePath?` on ${g.routePath}`:""}: ${g.noteSummary}

`:"";h({jsonrpc:"2.0",method:"notifications/claude/channel",params:{content:`${T}${g.promptText}`,meta:{source:"repocanvas",dispatch_id:g.id,mode:g.mode||"single",note_summary:g.noteSummary||"",count:String(Array.isArray(g.annotationIds)?g.annotationIds.length:0),route:g.routePath||"/"}}}),at(R,g.id,{status:"picked_up",deliveryMethod:"claude-channel",targetClient:"claude-code"},u)}catch{}}}function De(R){if(!R)return;let w=ee(R);if(!w||fe.has(w))return;let U;try{U=At(R,u)}catch{return}let I=Ne.dirname(U),b=Ne.basename(U),f={watcher:null,debounceTimer:null,dir:I};fe.set(w,f);try{Ze.mkdirSync(I,{recursive:!0,mode:448});let g=qe(R,u).dispatches;for(let k of g)k&&k.status!=="queued"&&pe.add(k.id);f.watcher=Ze.watch(I,(k,T)=>{T&&String(T)!==b||(f.debounceTimer&&clearTimeout(f.debounceTimer),f.debounceTimer=setTimeout(()=>{f.debounceTimer=null,Ae(R)},60),f.debounceTimer.unref?.())}),f.watcher.unref?.()}catch{f.watcher=null}}async function Je(R){let w=Ne.resolve(R);if(!Ze.existsSync(w)||!Ze.statSync(w).isDirectory())throw new Error(`Project folder does not exist: ${w}`);if(t&&!t.reusedExisting){t.watchFolder(w,{markAutoOpen:!0});let U=t.getState();return{url:t.url,watchedPath:U.watchedPath??w,folderName:Ne.basename(w),fileCount:t.fileCount,reusedExisting:!1}}return t?.reusedExisting&&(t=null),t=await er({folderPath:w,preferredPort:o,...a?{distDir:a}:{}}),{url:t.url,watchedPath:t.watchedPath,folderName:t.folderName,fileCount:t.fileCount,reusedExisting:t.reusedExisting}}async function be(R,w={},U={}){if(R==="repocanvas_status"){let I=t?{running:!0,url:t.url,watchedPath:t.getState?t.getState().watchedPath:t.watchedPath,reusedExisting:t.reusedExisting}:{running:!1,url:null,watchedPath:null,reusedExisting:!1};return{content:[{type:"text",text:JSON.stringify(I,null,2)}]}}if(R==="open_repocanvas"){let I=w.openBrowser!==!1,b=typeof w.githubRepo=="string"?w.githubRepo.trim():"",f=typeof w.folderPath=="string"?w.folderPath.trim():"";if(b&&!f){let se=b.replace(/^https?:\/\/(?:www\.)?github\.com\//i,"").replace(/\.git$/i,"").replace(/^\/+|\/+$/g,"").split("/").filter(Boolean);if(se.length<2)return{isError:!0,content:[{type:"text",text:`Invalid githubRepo "${b}". Pass owner/repo or a GitHub URL.`}]};let[p,C]=se,O=Ho({baseUrl:l,owner:p,repo:C,branch:typeof w.branch=="string"?w.branch:void 0,subPath:typeof w.subPath=="string"?w.subPath:void 0}),L=await s(O,{openBrowser:I});return{content:[{type:"text",text:[`RepoCanvas visual URL: ${L.url}`,`Target GitHub repository: ${p}/${C}`,`Desktop browser launch: ${L.opened?`opened via ${L.method}`:`${L.method}${L.reason?` \u2014 ${L.reason}`:""}`}`,"Important: Do NOT use curl, fetch, or an internal headless browser tool on this URL. Display the clickable URL above in chat if needed."].join(`
`)}]}}let g=f;if(!g)if((A||typeof e.requestClientRoots=="function")&&!W&&await V(),J.length===1)g=J[0];else{if(J.length>1)return{isError:!0,content:[{type:"text",text:["Multiple workspace roots are open in your IDE, so RepoCanvas cannot guess which project this chat belongs to:",...J.map(B=>`- ${B}`),"Re-call open_repocanvas with the explicit folderPath for the project this chat is working on."].join(`
`)}]};if(!Bo(r,{homeDir:n}))g=r;else return{isError:!0,content:[{type:"text",text:`No project folderPath was provided, and the MCP server working directory (${r}) is a system/home/IDE directory rather than a project workspace. Re-call open_repocanvas({ folderPath: "<absolute-path-to-this-chat-project>" }) with the exact project folder for this chat.`}]}}let k=await Je(g);ye.add(ee(k.watchedPath)),m&&me({workspacePath:k.watchedPath});let T=await s(k.url,{openBrowser:I});return{content:[{type:"text",text:[`RepoCanvas visual URL: ${k.url}`,`Watched local folder: ${k.watchedPath} (${k.fileCount} files indexed)`,`Desktop browser launch: ${T.opened?`opened via ${T.method}`:`${T.method}${T.reason?` \u2014 ${T.reason}`:""}`}`,"Important: Do NOT use curl, fetch, or an internal headless browser tool on this URL. Let the user interact with the real desktop browser tab or click the URL above."].join(`
`)}]}}if(R==="repocanvas_sync_intent"){let I=F(w.folderPath),b=Hi(I,w);return{content:[{type:"text",text:[`Synced vibemap.json v2 intent: ${b.savedPath}`,`Value flows: ${b.valueFlowCount} | Block intents: ${b.blockIntentCount} | Active openNotes: ${b.openNotesCount}`].join(`
`)}]}}if(R==="repocanvas_capture_screens"){let I=F(w.folderPath),b=t?.port?[t.port]:[];if(w.launchAuthSignIn===!0){let k=await c({repoRoot:I,url:typeof w.baseUrl=="string"?w.baseUrl:void 0,excludePorts:b});return{content:[{type:"text",text:`Opened OS-isolated sign-in window (${k.browserName}) at ${k.targetUrl}. Sign in once, then call repocanvas_capture_screens again to capture authenticated routes.`}]}}let f=await i({repoRoot:I,baseUrl:typeof w.baseUrl=="string"?w.baseUrl:void 0,routes:Array.isArray(w.routes)?w.routes:void 0,includeMobile:w.includeMobile===!0,excludePorts:b});return{content:[{type:"text",text:[`Captured ${f.capturedCount} screen render(s) from ${f.baseUrl} via ${f.browserName}`,`Manifest written: ${f.manifestPath}`,...f.authRedirectCount>0?[`Auth-gated redirects detected: ${f.authRedirectCount} (run with launchAuthSignIn: true to sign in once via OS-isolated profile)`]:[]].join(`
`)}]}}if(R==="repocanvas_get_annotations"){let I=F(w.folderPath),b=w.status==="resolved"||w.status==="all"?w.status:"open",f=typeof w.routePath=="string"?w.routePath.trim():"",k=He(I,u).annotations.filter(Y=>!(!Y||b!=="all"&&Y.status!==b||f&&Y.routePath!==f)).map((Y,B)=>({ann:Y,index:B})).sort((Y,B)=>{let se=Date.parse(Y.ann.updatedAt||Y.ann.createdAt||"")||0,p=Date.parse(B.ann.updatedAt||B.ann.createdAt||"")||0;if(p!==se)return p-se;let C=Date.parse(Y.ann.createdAt||"")||0,O=Date.parse(B.ann.createdAt||"")||0;return O!==C?O-C:B.index-Y.index}).map(Y=>Y.ann),T={scopeKey:I,count:k.length,instruction:k.length>0?"Apply the requested fix for each annotation below, then call repocanvas_resolve_annotation({ id, resolutionNote }) so RepoCanvas marks the pin resolved live (or repocanvas_reply_annotation({ id, message }) to ask a clarifying question on the note).":"No matching annotations found.",annotations:k};return{content:[{type:"text",text:JSON.stringify(T,null,2)}]}}if(R==="repocanvas_reply_annotation"){let I=typeof w.id=="string"?w.id.trim():"",b=typeof w.message=="string"?w.message.trim():"",f=w.author==="user"?"user":"llm",g=f==="user"?!1:w.needsReply!==!1;if(!I)return{isError:!0,content:[{type:"text",text:"Annotation id is required."}]};let k=F(w.folderPath);if(!b){if(g!==!1)return{isError:!0,content:[{type:"text",text:"Reply message is required."}]};let p=xt(k,I,{needsReply:!1});return p?{content:[{type:"text",text:JSON.stringify({ok:!0,id:p.annotation.id,routePath:p.annotation.routePath,needsReply:!1,clearedPendingReply:!0,threadLength:p.annotation.thread?.length??0,nextStep:"Cleared pending reply state in RepoCanvas and closed the note reply box."},null,2)}]}:{isError:!0,content:[{type:"text",text:`Annotation "${I}" was not found for ${k}.`}]}}let T=typeof w.authorLabel=="string"&&w.authorLabel.trim()?w.authorLabel.trim():f==="user"?Q!=="unknown"?`${pt(Q)} IDE`:"IDE chat":pt(Q),Y=Date.now(),B=Nt(k,I,{author:f,authorLabel:T,text:b,needsReply:g},u);if(!B)return{isError:!0,content:[{type:"text",text:`Annotation "${I}" was not found for ${k}.`}]};if(f==="llm"&&g&&!j&&w.waitForReply!==!1){let p=Number(w.waitTimeoutSec),C=Number.isFinite(p)?Math.min(300,Math.max(1,p)):120,O=await re({scopeKey:k,annotationId:I,timeoutSec:C,minCreatedAtMs:Y-1e3,requestId:U.requestId});if(O){pe.add(O.id);let L=le(k,O),_=L.annotations.find(ne=>ne&&ne.id===I)??B.annotation,N=Array.isArray(_?.thread)?_.thread:[],$=[...N].reverse().find(ne=>ne&&ne.author==="user");return{content:[{type:"text",text:JSON.stringify({ok:!0,id:_.id,routePath:_.routePath,needsReply:!!_.needsReply,message:B.message,threadLength:N.length,replyReceived:!0,userReply:$?.text||O.noteSummary||"",dispatch:L.dispatch,annotations:L.annotations,nextStep:"The user replied inline in RepoCanvas (see userReply and annotations[0].thread above). Apply the requested fix now in THIS same chat, then call repocanvas_resolve_annotation({ id, resolutionNote })."},null,2)}]}}return{content:[{type:"text",text:JSON.stringify({ok:!0,id:B.annotation.id,routePath:B.annotation.routePath,needsReply:B.annotation.needsReply,message:B.message,threadLength:B.annotation.thread?.length??0,replyReceived:!1,timedOut:!0,nextStep:`No inline RepoCanvas reply arrived within ${C}s. You can ask the user in this chat (if they answer here, call repocanvas_reply_annotation({ id: "${I}", author: "user", message: "<their answer>", needsReply: false }) to close the RepoCanvas reply box) or call repocanvas_await_notes({ folderPath: ${JSON.stringify(k)}, annotationId: "${I}" }) to keep waiting in this same chat.`},null,2)}]}}return{content:[{type:"text",text:JSON.stringify({ok:!0,id:B.annotation.id,routePath:B.annotation.routePath,needsReply:B.annotation.needsReply,message:B.message,threadLength:B.annotation.thread?.length??0,nextStep:g?`The user sees "Needs reply" live in RepoCanvas. Call repocanvas_await_notes({ folderPath: ${JSON.stringify(k)}, annotationId: "${I}" }) to receive their inline reply in THIS same chat. If the user answers directly in the IDE chat instead of RepoCanvas, immediately call repocanvas_reply_annotation({ id, author: "user", message: "<their answer>", needsReply: false }) so RepoCanvas closes the note reply box.`:"Synced to the note thread in RepoCanvas and closed the pending reply box."},null,2)}]}}if(R==="repocanvas_resolve_annotation"){let I=typeof w.id=="string"?w.id.trim():"";if(!I)return{isError:!0,content:[{type:"text",text:"Annotation id is required."}]};let b=F(w.folderPath),f=tn(b,I,{resolvedBy:typeof w.resolvedBy=="string"&&w.resolvedBy.trim()?w.resolvedBy.trim():"llm",resolutionNote:typeof w.resolutionNote=="string"?w.resolutionNote:void 0},u);if(!f)return{isError:!0,content:[{type:"text",text:`Annotation "${I}" was not found for ${b}.`}]};let g=f.annotations.filter(k=>k&&k.status==="open").map(k=>k.id);return Ft(b,I,g,u),{content:[{type:"text",text:`Resolved annotation "${I}" on ${f.annotation.routePath}${f.annotation.resolutionNote?`: ${f.annotation.resolutionNote}`:""}.`}]}}if(R==="repocanvas_get_dispatch"){let I=F(w.folderPath),b=typeof w.dispatchId=="string"?w.dispatchId.trim():"",f=b?mn(I,b,u):null;if(!f&&b&&!(typeof w.folderPath=="string"&&w.folderPath.trim())){let k=gn(b,u);k&&(I=k.scopeKey,f=k.dispatch)}if(!f&&!b){let k=qe(I,u).dispatches,T=k.filter(B=>B&&B.status==="queued"),Y=k.filter(B=>B&&B.status==="picked_up");f=T[T.length-1]??Y[Y.length-1]??null}if(!f)return{content:[{type:"text",text:JSON.stringify({scopeKey:I,found:!1,dispatch:null,annotations:[],message:"No active RepoCanvas dispatch found."},null,2)}]};let g=le(I,f);return{content:[{type:"text",text:JSON.stringify(g,null,2)}]}}if(R==="repocanvas_await_notes"){let I=F(w.folderPath),b=typeof w.annotationId=="string"&&w.annotationId.trim()?w.annotationId.trim():"",f=Number(w.timeoutSec),g=Number.isFinite(f)?Math.min(300,Math.max(1,f)):120,k=await re({scopeKey:I,annotationId:b,timeoutSec:g,requestId:U.requestId});if(k){pe.add(k.id);let T=le(I,k);return{content:[{type:"text",text:JSON.stringify({status:"received",...T},null,2)}]}}return{content:[{type:"text",text:JSON.stringify({status:"timeout",scopeKey:I,...b?{annotationId:b}:{},message:"No new RepoCanvas notes arrived before timeout. Call repocanvas_await_notes again to stay listening."},null,2)}]}}if(R==="repocanvas_ack_dispatch"){let I=typeof w.dispatchId=="string"?w.dispatchId.trim():"",b=w.status==="resolved"?"resolved":"picked_up";if(!I)return{isError:!0,content:[{type:"text",text:"dispatchId is required."}]};let f=F(w.folderPath),g=at(f,I,{status:b,...typeof w.note=="string"&&w.note.trim()?{note:w.note.trim()}:{}},u);return g?{content:[{type:"text",text:`Updated dispatch "${I}" to ${g.dispatch.status}.`}]}:{isError:!0,content:[{type:"text",text:`Dispatch "${I}" was not found for ${f}.`}]}}return null}async function Se(R){if(!R||typeof R!="object")return Ye(null,-32600,"Invalid Request");let{id:w,method:U,params:I}=R,b=w==null;if(U===void 0&&!b&&X.has(w))return X.get(w)?.resolve(Object.prototype.hasOwnProperty.call(R,"result")?R.result:null),null;if(U==="notifications/initialized")return(A||typeof e.requestClientRoots=="function")&&V(),null;if(U==="notifications/roots/list_changed")return W=!1,V(),null;if(U==="notifications/cancelled"){let f=I?.requestId;if(f!=null)for(let g of Array.from(Z))g.requestId===f&&(Z.delete(g),g.resolve(null));return null}if(U==="initialize"){let f=typeof I?.clientInfo?.name=="string"?I.clientInfo.name.trim():"",g=typeof I?.clientInfo?.version=="string"?I.clientInfo.version.trim():void 0;Q=lr(f);let k=I?.capabilities&&typeof I.capabilities=="object"?I.capabilities:{},T=k.experimental&&typeof k.experimental=="object"?k.experimental:{};j=!!(Object.prototype.hasOwnProperty.call(T,"claude/channel")||Object.prototype.hasOwnProperty.call(k,"claude/channel")),A=!!k.roots;let Y=ur({clientId:d,pid:process.pid,clientName:f,clientKind:Q,clientVersion:g,workspacePath:F(),capabilities:{supportsClaudeChannel:j,supportsResourcesSubscribe:!0,supportsSampling:!!k.sampling},awaitingNotes:!1},u);return S={clientId:d,pid:process.pid,clientName:f,clientKind:Q,clientVersion:g,capabilities:Y.capabilities,startedAt:Y.startedAt},x=!1,m=!0,j&&De(F()),!P&&!G&&(G=setInterval(()=>{if(m)try{me()}catch{}},v),G.unref?.()),Fe(w,{protocolVersion:typeof I?.protocolVersion=="string"&&I.protocolVersion?I.protocolVersion:"2024-11-05",capabilities:{tools:{},resources:{subscribe:!0,listChanged:!1},prompts:{listChanged:!1},experimental:{"claude/channel":{}}},instructions:'Events arrive as <channel source="repocanvas" dispatch_id="..."> when the user clicks Send to my AI in RepoCanvas. Call repocanvas_get_dispatch({ dispatchId }) if you need extra DOM/source context, apply the fix, then call repocanvas_resolve_annotation({ id, resolutionNote }) \u2014 or call repocanvas_reply_annotation({ id, message }) to ask the user a clarifying question directly on the note. If the user answers your clarifying question directly in the IDE chat instead of inside RepoCanvas, immediately call repocanvas_reply_annotation({ id, author: "user", message: "<concise summary of their answer>", needsReply: false }) so RepoCanvas closes the note reply box live.',serverInfo:Di})}if(m&&!b)try{me()}catch{}if(U==="ping")return b?null:Fe(w,{});if(U==="tools/list")return Fe(w,{tools:$i});if(U==="resources/list")return Fe(w,{resources:Ni});if(U==="resources/read"){let f=typeof I?.uri=="string"?I.uri.trim():"";if(f!==wt)return Ye(w,-32602,`Unknown resource URI: ${f}`);let g=F(I?.folderPath),k=qe(g,u).dispatches,T=He(g,u).annotations.filter(Y=>Y&&Y.status==="open");return Fe(w,{contents:[{uri:wt,mimeType:"application/json",text:JSON.stringify({scopeKey:g,dispatches:k,openAnnotations:T},null,2)}]})}if(U==="resources/subscribe"){let f=typeof I?.uri=="string"?I.uri.trim():"";return f!==wt?Ye(w,-32602,`Unknown resource URI: ${f}`):(ge.add(f),De(F(I?.folderPath)),Fe(w,{}))}if(U==="resources/unsubscribe"){let f=typeof I?.uri=="string"?I.uri.trim():"";return ge.delete(f),Fe(w,{})}if(U==="prompts/list")return Fe(w,{prompts:Mi});if(U==="prompts/get"){let f=typeof I?.name=="string"?I.name.trim():"",g=I?.arguments&&typeof I.arguments=="object"?I.arguments:{};if(f==="fix_latest_dispatch"){let k=typeof g.dispatchId=="string"&&g.dispatchId.trim()?g.dispatchId.trim():"",T=k?`Call repocanvas_get_dispatch({ dispatchId: "${k}" }), apply each requested UI/code fix, then call repocanvas_resolve_annotation for each completed item.`:"Call repocanvas_get_dispatch({}), apply each requested UI/code fix, then call repocanvas_resolve_annotation for each completed item.";return Fe(w,{description:"Fix the latest RepoCanvas AI dispatch.",messages:[{role:"user",content:{type:"text",text:T}}]})}if(f==="fix_all_open_notes"){let k=typeof g.routePath=="string"&&g.routePath.trim()?`, routePath: "${g.routePath.trim()}"`:"";return Fe(w,{description:"Fix all open RepoCanvas visual review annotations.",messages:[{role:"user",content:{type:"text",text:`Call repocanvas_get_annotations({ status: "open"${k} }), implement every requested fix, and call repocanvas_resolve_annotation({ id, resolutionNote }) after each change.`}}]})}if(f==="start_live_review_loop"){let k=typeof g.folderPath=="string"&&g.folderPath.trim()?`{ folderPath: "${g.folderPath.trim()}" }`:"{}";return Fe(w,{description:"Listen continuously for Send to my AI dispatches from RepoCanvas.",messages:[{role:"user",content:{type:"text",text:`Start listening for RepoCanvas notes by calling repocanvas_await_notes(${k}). When notes arrive, apply the requested fixes, resolve each item via repocanvas_resolve_annotation, and call repocanvas_await_notes again so live push stays active.`}}]})}return Ye(w,-32602,`Unknown prompt: ${f}`)}if(U==="tools/call"){let f=typeof I?.name=="string"?I.name:"",g=I?.arguments&&typeof I.arguments=="object"?I.arguments:{};try{let k=await be(f,g,{requestId:w});return k?Fe(w,k):Ye(w,-32602,`Unknown tool: ${f}`)}catch(k){return Fe(w,{isError:!0,content:[{type:"text",text:k instanceof Error?k.message:String(k)}]})}}return b?null:Ye(w,-32601,`Method not found: ${String(U)}`)}async function Ue(){G&&(clearInterval(G),G=null);for(let R of Array.from(Z))Z.delete(R),R.resolve(null);for(let R of Array.from(X.values()))R.resolve(null);X.clear();for(let R of fe.values())if(R.debounceTimer&&clearTimeout(R.debounceTimer),R.watcher)try{R.watcher.close()}catch{}if(fe.clear(),m){m=!1;try{ln(d,u)}catch{}}t&&(await t.close(),t=null)}return{handleMessage:Se,shutdown:Ue}}function Bi(e,t){let r=JSON.stringify(e);return t==="content-length"?`Content-Length: ${Buffer.byteLength(r,"utf8")}\r
\r
${r}`:`${r}
`}function Vr(){let e=Buffer.alloc(0),t="ndjson",r=l=>{l&&process.stdout.write(Bi(l,t))},n=Ui({sendNotification:l=>r(l)}),o=null,a=l=>{let d=(async()=>{l?.method!=="initialize"&&o&&await o.catch(()=>{});let u=await n.handleMessage(l);r(u)})().catch(u=>{process.stderr.write(`RepoCanvas MCP error: ${u instanceof Error?u.message:String(u)}
`)});l?.method==="initialize"&&(o=d)},s=()=>{for(;e.length>0;){if(e.indexOf("Content-Length:")===0){t="content-length";let u=e.indexOf(`\r
\r
`),P=e.indexOf(`

`),v=u>=0?u:P>=0?P:-1,y=u>=0?4:2;if(v===-1)break;let m=e.subarray(0,v).toString("utf8").match(/Content-Length:\s*(\d+)/i);if(!m){e=e.subarray(v+y),r(Ye(null,-32700,"Invalid Content-Length header"));continue}let S=Number(m[1]),x=v+y;if(e.length<x+S)break;let H=e.subarray(x,x+S).toString("utf8");e=e.subarray(x+S);try{let j=JSON.parse(H);a(j)}catch{r(Ye(null,-32700,"Parse error"))}continue}let h=e.indexOf(10);if(h===-1)break;t="ndjson";let d=e.subarray(0,h).toString("utf8").trim();if(e=e.subarray(h+1),!!d)try{let u=JSON.parse(d);a(u)}catch{r(Ye(null,-32700,"Parse error"))}}};process.stdin.on("data",l=>{e=Buffer.concat([e,l]),s()});let i=!1,c=async()=>{i||(i=!0,await n.shutdown(),process.exit(0))};process.stdin.on("end",()=>void c()),process.once("SIGINT",()=>void c()),process.once("SIGTERM",()=>void c())}var Ki=typeof process.argv[1]=="string"&&Ne.basename(Wo(import.meta.url))==="mcpServer.mjs"&&import.meta.url===ji(Ne.resolve(process.argv[1])).href;Ki&&Vr();var zr=Gi(import.meta.url),_t="2.5.0",Jr="https://repocanvas.com",zo=4173,Go=/^[a-zA-Z0-9_-]{12,64}$/;function qo(e){return new Promise(t=>setTimeout(t,e))}function qi(){return Le.join(rr.tmpdir(),"repocanvas-open-bridge.json")}function Vi(e,t=globalThis.__RC_CLI_ARGS__){let n=e.slice(1);if(n.length>0){let a=n[0],s=!1;try{s=Re.existsSync(a)&&Re.statSync(a).isFile()}catch{s=!1}if(!s&&/\.(?:m?js|cjs)$/i.test(a))try{Re.existsSync(a)&&Re.statSync(a).isDirectory()||(s=!0)}catch{s=!0}s&&(n=n.slice(1))}n[0]==="--"&&(n=n.slice(1));let o=Array.isArray(t)?t.filter(a=>typeof a=="string"&&a.length>0):[];return o.length>0?[...o,...n]:n}function zi(e,{homeDir:t=rr.homedir()}={}){if(!e)return!0;let r=Le.resolve(e),n=Le.resolve(t);if(r.toLowerCase()===n.toLowerCase())return!0;let o=r.replace(/\\/g,"/").toLowerCase();return!!(o.includes("/appdata/local/programs/")||o.includes("/program files")||o.includes("/windows/system32")||o==="/applications"||o.startsWith("/applications/")||o==="/usr"||o.startsWith("/usr/")||o==="/system"||o.startsWith("/system/")||o==="/bin"||o==="/sbin")}function Vo(e,{stopAtDir:t}={}){let r=Le.resolve(e),n=t?Le.resolve(t).toLowerCase():"";for(;r&&!(n&&r.toLowerCase()===n);){try{if(Re.existsSync(Le.join(r,"package.json"))||Re.existsSync(Le.join(r,".git")))return r}catch{}let o=Le.dirname(r);if(!o||o===r)break;r=o}return null}function Ji(e=rr.homedir()){let t=Le.join(e,".gemini","antigravity","scratch"),r=[];try{if(!Re.existsSync(t))return r;for(let n of Re.readdirSync(t,{withFileTypes:!0})){if(!n.isDirectory()||n.name.startsWith(".")||n.name==="node_modules")continue;let o=Le.resolve(t,n.name);r.push({name:n.name,path:o,parentHint:`scratch/${n.name}`})}}catch{}return r}function Xi({explicitFolder:e,cwd:t=process.cwd(),homeDir:r=rr.homedir()}={}){let n=Ji(r);if(typeof e=="string"&&e.trim()){let o=Le.resolve(e.trim()),a=o;try{Re.existsSync(o)&&Re.statSync(o).isFile()&&(a=Le.dirname(o))}catch{}return{mode:"watch",folderPath:Vo(a,{stopAtDir:r})??a,discovered:n}}if(!zi(t,{homeDir:r})){let o=Vo(t,{stopAtDir:r});if(o)return{mode:"watch",folderPath:o,discovered:n};if(Re.existsSync(Le.join(t,"index.html"))||Re.existsSync(Le.join(t,"package.json"))||Re.existsSync(Le.join(t,".git")))return{mode:"watch",folderPath:Le.resolve(t),discovered:n}}return n.length===1?{mode:"watch",folderPath:n[0].path,discovered:n}:{mode:"picker",folderPath:"",discovered:n}}function Yi(e){let t="",r="",n=Jr,o="",a=zo,s=!1,i=!1,c=!0,l=!1,h=!1,d=!1,u=qi(),P="",v="";for(let y=0;y<e.length;y+=1){let E=e[y];if(E==="--mcp")d=!0;else if(E==="--daemon")h=!0;else if(E==="--no-open")s=!0;else if(E==="--once")i=!0;else if(E==="--keep-alive")c=!0,l=!1;else if(E==="--detach")l=!0,c=!1;else if(E==="--handoff"&&y+1<e.length){let m=String(e[y+1]??"").trim();Go.test(m)&&(P=m),y+=1}else if(E.startsWith("--handoff=")){let m=E.slice(10).trim();Go.test(m)&&(P=m)}else if(E==="--handoff-target"&&y+1<e.length){let m=String(e[y+1]??"").trim().toLowerCase();(m==="ide"||m==="browser")&&(v=m),y+=1}else if(E.startsWith("--handoff-target=")){let m=E.slice(17).trim().toLowerCase();(m==="ide"||m==="browser")&&(v=m)}else if(E==="--origin"&&y+1<e.length)n=e[y+1],y+=1;else if(E.startsWith("--origin="))n=E.slice(9);else if(E==="--watch"&&y+1<e.length)r=e[y+1],y+=1;else if(E==="--dist"&&y+1<e.length)o=e[y+1],y+=1;else if(E==="--state-file"&&y+1<e.length)u=e[y+1],y+=1;else if(E==="--port"&&y+1<e.length){let m=Number(e[y+1]);Number.isInteger(m)&&m>=0&&m<=65535&&(a=m),y+=1}else if(E.startsWith("--port=")){let m=Number(E.slice(7));Number.isInteger(m)&&m>=0&&m<=65535&&(a=m)}else!E.startsWith("-")&&!t&&(t=E)}return{folderArg:t,watchPath:r,uiOrigin:n.trim().replace(/\/+$/,"")||Jr,distDir:o,preferredPort:a,noOpen:s,once:i,keepAlive:c,detach:l,isDaemon:h,isMcp:d,stateFile:u,handoffToken:P,handoffTarget:v||(s?"ide":"browser")}}async function Xr(e={}){let t=e.uiOrigin??Jr,r=e.watchPath||e.folderPath||void 0;return await er({...e,folderPath:r,uiOrigin:t,forceRemoteUi:!e.distDir,bridgeVersion:_t,reuseExisting:!1,mcpScriptPath:zr,mcpArgs:[zr,"--mcp"]})}async function Zi(e=[zo,5173]){for(let t of e){let r=`http://127.0.0.1:${t}`;try{let n=await fetch(`${r}/api/live/status`,{signal:AbortSignal.timeout(700)});if(!n.ok)continue;let o=await n.json();if(o&&o.available===!0&&Array.isArray(o.suggestedProjects))return{baseUrl:r,port:t,status:o}}catch{}}return null}function tr({baseUrl:e,suffix:t,folderPath:r,fileCount:n,launch:o}){let a=`${e}${t}`;console.log(`RepoCanvas v${_t} ready`),console.log(`  \u279C  Local:   ${a}`),r&&console.log(`Connected workspace: ${r}${typeof n=="number"?` (${n} files indexed)`:""}`),o&&console.log(`Browser launch: ${o.method}`)}async function Qi(e){let t=e.handoffToken?{token:e.handoffToken,uiOrigin:e.uiOrigin,target:e.handoffTarget}:void 0,r=await Xr({uiOrigin:e.uiOrigin,distDir:e.distDir||void 0,preferredPort:e.preferredPort,watchPath:e.watchPath||void 0,handoff:t});if(e.stateFile)try{Re.writeFileSync(e.stateFile,JSON.stringify({pid:process.pid,port:r.port,baseUrl:r.baseUrl,bridgeVersion:_t,startedAt:Date.now()}),"utf8")}catch{}let n=async()=>{await r.close(),process.exit(0)};process.once("SIGINT",()=>void n()),process.once("SIGTERM",()=>void n())}async function ec(e){let t=Xi({explicitFolder:e.folderArg||e.watchPath,cwd:process.cwd()}),r=t.folderPath,n=t.mode==="watch"?"/?live=1":"/?picker=1",o=e.handoffToken?{token:e.handoffToken,uiOrigin:e.uiOrigin,target:e.handoffTarget}:void 0;if(e.once){let v=await Xr({uiOrigin:e.uiOrigin,distDir:e.distDir||void 0,preferredPort:e.preferredPort,watchPath:r||void 0,handoff:o}),y=`${v.baseUrl}${n}`,E=await it(y,{openBrowser:!e.noOpen});tr({port:v.port,baseUrl:v.baseUrl,suffix:n,folderPath:r,fileCount:v.fileCount,launch:E}),await v.close();return}let a=await Zi([e.preferredPort,5173]);if(a)if(a.port===e.preferredPort&&a.status.bridgeVersion!==_t)try{await fetch(`${a.baseUrl}/api/live/shutdown`,{method:"POST",signal:AbortSignal.timeout(500)}),await qo(120)}catch{}else{let v;if(r){let m=await fetch(`${a.baseUrl}/api/live/watch`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({folderPath:r,autoOpen:!0,...o?{handoff:o}:{}}),signal:AbortSignal.timeout(4e3)});if(m.ok)try{let S=await m.json();Array.isArray(S?.files)&&(v=S.files.length)}catch{}}else await fetch(`${a.baseUrl}/api/live/unwatch`,{method:"POST",signal:AbortSignal.timeout(1500)}),o&&await fetch(`${a.baseUrl}/api/live/handoff-arm`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({handoff:o}),signal:AbortSignal.timeout(1500)}).catch(()=>{});let y=`${a.baseUrl}${n}`,E=await it(y,{openBrowser:!e.noOpen});tr({port:a.port,baseUrl:a.baseUrl,suffix:n,folderPath:r,fileCount:v,launch:E}),process.exit(0)}try{Re.rmSync(e.stateFile,{force:!0})}catch{}if(e.keepAlive&&!e.detach){let v=await Xr({uiOrigin:e.uiOrigin,distDir:e.distDir||void 0,preferredPort:e.preferredPort,watchPath:r||void 0,handoff:o});if(e.stateFile)try{Re.writeFileSync(e.stateFile,JSON.stringify({pid:process.pid,port:v.port,baseUrl:v.baseUrl,bridgeVersion:_t,startedAt:Date.now()}),"utf8")}catch{}let y=`${v.baseUrl}${n}`,E=await it(y,{openBrowser:!e.noOpen});tr({port:v.port,baseUrl:v.baseUrl,suffix:n,folderPath:r,fileCount:v.fileCount,launch:E}),console.log("Press Ctrl+C to stop (keep this running while using RepoCanvas).");let m=async()=>{await v.close(),process.exit(0)};process.once("SIGINT",()=>void m()),process.once("SIGTERM",()=>void m());return}let s=[zr,"--daemon","--port",String(e.preferredPort),"--origin",e.uiOrigin,"--state-file",e.stateFile,...r?["--watch",r]:[],...e.distDir?["--dist",e.distDir]:[],...e.handoffToken?["--handoff",e.handoffToken,"--handoff-target",e.handoffTarget]:[]];Wi(process.execPath,s,{detached:!0,stdio:"ignore",windowsHide:!0}).unref();let c=`http://127.0.0.1:${e.preferredPort}`,l=!1,h=Date.now()+4500;for(;Date.now()<h;){let v=e.preferredPort;try{if(Re.existsSync(e.stateFile)){let y=JSON.parse(Re.readFileSync(e.stateFile,"utf8"));typeof y.port=="number"&&y.port>0&&(v=y.port)}}catch{}c=`http://127.0.0.1:${v}`;try{if((await fetch(`${c}/api/live/status`,{signal:AbortSignal.timeout(400)})).ok){l=!0;break}}catch{}await qo(60)}if(!l)throw new Error("RepoCanvas local bridge daemon did not become ready in time.");let d=`${c}${n}`,u=Number(new URL(c).port)||e.preferredPort,P=await it(d,{openBrowser:!e.noOpen});tr({port:u,baseUrl:c,suffix:n,folderPath:r,launch:P}),process.exit(0)}async function tc(){let e=Vi(process.argv),t=Yi(e);if(t.isMcp){Vr();return}t.isDaemon?await Qi(t):await ec(t)}globalThis.__REPOCANVAS_LIB_ONLY__||tc().catch(e=>{console.error(e instanceof Error?e.message:String(e)),process.exit(1)});export{Fo as buildCspHeader,Vi as extractCliArgs,zi as isSystemOrIdeBinaryDir,Yi as parseCliOptions,Xi as resolveInitialProjectTarget,Xr as startProxyBridgeServer};
