/* DrillBear – pislogás (a főmenü sárkányszeme): tiszta időzítés, a rajza a js/mm2.js-ben, számai a data/mmdrill.js BLINK-ben. */
(function(W){'use strict';
const f=(v,d)=>Number.isFinite(v)?v:d,sm=t=>t*t*(3-2*t);
W.BLNK={
 // mennyire csukott a szem (0 nyitva … 1 csukva) a pislogás kezdete után t mp-cel; hibás időnél nyitva
 at(t,D){t=f(t,-1);if(t<0)return 0;if(t<D.CLOSE_S)return sm(t/Math.max(D.CLOSE_S,1e-6));t-=D.CLOSE_S;if(t<D.HOLD_S)return 1;t-=D.HOLD_S;return t<D.OPEN_S?1-sm(t/Math.max(D.OPEN_S,1e-6)):0},
 // a kép kockája a csukottsághoz (-1 = nyitva, nincs mit rajzolni)
 frame(k,D){let r=-1;for(let i=0;i<D.CLOSE.length;i++)if(f(k,0)>=(D.CLOSE[i]+(i?D.CLOSE[i-1]:0))/2)r=i;return r},
 // ennyi mp múlva jön a következő; r: véletlen 0…1
 next(r,D){return D.GAP_S[0]+(D.GAP_S[1]-D.GAP_S[0])*Math.min(1,Math.max(0,f(r,.5)))}
};
})(typeof window!=='undefined'?window:globalThis);
