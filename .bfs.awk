function dirname(p, a, i, out) { n=split(p,a,"/"); out=""; for(i=1;i<n;i++){out = out (i>1?"/":"") a[i]} return out }
function norm(p, a, i, n, st, k) { n=split(p,a,"/"); k=0; for(i=1;i<=n;i++){ if(a[i]==""||a[i]==".") continue; if(a[i]==".."){k--} else {k++; st[k]=a[i]} } out=""; for(i=1;i<=k;i++){ out=out (i>1?"/":"") st[i] } return out }
function resolve(from, spec, base, cand, idx, m) {
  if (spec ~ /^\@\//) base = "/app/src/" substr(spec, 3)
  else if (spec ~ /^\./) base = norm(dirname(from) "/" spec)
  else return ""
  ncand = split(base " " base ".tsx " base ".ts " base ".jsx " base ".js " base ".mjs " base ".css " base ".json " base "/index.tsx " base "/index.ts " base "/index.jsx " base "/index.js", cands, " ")
  for (idx = 1; idx <= ncand; idx++) if (cands[idx] in isfile) return cands[idx]
  return ""
}
BEGIN { while ((getline line < "/app/.all_files.txt") > 0) isfile[line]=1 }
{ from=$1; spec=$2; d=resolve(from, spec); if (d != "") print from "\t" d > "/app/.edges_resolved.txt" }
