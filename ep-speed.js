'use strict';
(()=>{
const secondsBand = d => [d.fastSeconds,d.slowSeconds];
const usableBand = d => secondsBand(d).every(n=>Number.isFinite(n)&&n>=.01&&n<=3600)&&d.fastSeconds<=d.slowSeconds;

function speedTimeBand(baselineSeconds,from,to=from) {
  if (![baselineSeconds,from,to].every(value=>Number.isFinite(value)&&value>0) || from>to || to>100) return null;
  // A percentage of mean velocity over the same distance is reciprocal in time.
  const seconds=pct=>Number((baselineSeconds*100/pct).toFixed(9));
  const band={fastSeconds:seconds(to),slowSeconds:seconds(from)};
  return usableBand(band)?band:null;
}

const displayedSeconds = n => Math.round(Number((n*100).toFixed(7)))/100;
window.EPSpeed=Object.freeze({speedTimeBand,displayedSeconds});})();
