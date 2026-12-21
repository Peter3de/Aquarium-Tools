/* Run ReefCalcTests.run() in a browser after loading reef-calculation-engine.js. */
(function(root){
 'use strict';
 root.ReefCalcTests={run:function(){
  if(!root.ReefCalc)throw new Error('Load reef-calculation-engine.js first.');
  const r=root.ReefCalc.runSelfTests();
  const checks=[];
  const plan=root.ReefCalc.waterChangePlan(15,8,7,1,.05,10);
  let value=15,capSafe=true,quantized=true;
  plan.forEach(function(fraction){
   const drop=(value-7)*fraction;
   if(drop>1+1e-9)capSafe=false;
   if(Math.abs(fraction-Math.floor(fraction*1e6)/1e6)>1e-12)quantized=false;
   value-=drop;
  });
  checks.push({name:'Water-change steps respect daily cap after rounding',pass:capSafe});
  checks.push({name:'Water-change steps use displayed precision',pass:quantized});
  const capped=root.ReefCalc.waterChangePlan(20,8,7,1,.05,10);
  checks.push({name:'Ten-change cap is reported as incomplete',pass:capped.reached===false&&capped.reason==='maximum-changes-reached'});
  const failed=r.failed+checks.filter(function(t){return !t.pass}).length;
  if(failed)throw new Error(failed+' test(s) failed: '+JSON.stringify(r.tests.filter(function(t){return !t.pass}).concat(checks.filter(function(t){return !t.pass}))));
  return {passed:r.passed+checks.length,failed:0,tests:r.tests.concat(checks)};
 }};
})(typeof window!=='undefined'?window:this);
