// Deterministic seeded random helpers for maps, shuffles, and events.
export function hashSeed(seed){let h=2166136261>>>0;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function makeRng(seed){let s=hashSeed(seed)||1;const api={seed:String(seed),next(){s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296},int(n){return Math.floor(api.next()*n)},pick(a){return a[api.int(a.length)]},shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=api.int(i+1);[b[i],b[j]]=[b[j],b[i]]}return b},get state(){return s}};return api}
export function seeded(seed){return makeRng(seed)}
