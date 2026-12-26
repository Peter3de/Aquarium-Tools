/* Node.js and browser regression tests for the shared ReefCalc engine. */
(function(root){
 'use strict';
 const ReefCalc=root.ReefCalc||(typeof require==='function'?require('./reef-calculation-engine.js'):null);
 if(!ReefCalc)throw new Error('Load reef-calculation-engine.js first.');
 const checks=[];
 const eq=(name,actual,expected,tolerance)=>checks.push({name,pass:Math.abs(actual-expected)<=(tolerance||1e-9),actual,expected});
 const ok=(name,pass,actual,expected)=>checks.push({name,pass,actual,expected});
 const base=ReefCalc.runSelfTests(); checks.push.apply(checks,base.tests);
 const dose=ReefCalc.planDose('mg',100,500,'Seachem Reef Advantage Magnesium (powder)');
 eq('Seachem magnesium total',dose.total,625);
 eq('Seachem magnesium days',dose.days,4);
 eq('Seachem magnesium daily amount',dose.perDay,156.25);
 const liquid=ReefCalc.planDose('alk',2,100,'Red Sea Reef Foundation B (liquid)');
 eq('Liquid alkalinity unit factor',liquid.total,20);
 ok('Liquid product unit is mL',liquid.unit==='mL',liquid.unit,'mL');
 const powder=ReefCalc.planDose('ca',10,100,'Calcium chloride dihydrate (food or lab grade)');
 eq('Calcium powder amount',powder.total,3.67);
 ok('Powder product unit is g',powder.unit==='g',powder.unit,'g');
 let threw=false;try{ReefCalc.planDose('unknown',1,100,'x')}catch(e){threw=true}
 ok('Reject unknown parameter',threw);
 threw=false;try{ReefCalc.planDose('ca',1,100,'Not a real product')}catch(e){threw=true}
 ok('Reject unknown product with otherwise valid inputs',threw);
 threw=false;try{ReefCalc.planDose('ca',1,100,'Red Sea Reef Foundation B (liquid)')}catch(e){threw=true}
 ok('Reject product selected for the wrong parameter',threw);
 const pure=ReefCalc.planDose('ca',0,100,'');
 eq('Zero-change pure estimate remains zero',pure.total,0);
 ok('Zero-change estimate has one planning day',pure.days===1,pure.days,1);
 threw=false;try{ReefCalc.planDose('ca',-1,100,'x')}catch(e){threw=true}
 ok('Reject negative dose change',threw);
 threw=false;try{ReefCalc.planDose('ca',1,0,'x')}catch(e){threw=true}
 ok('Reject non-positive system volume',threw);
 const plan=ReefCalc.waterChangePlan(15,8,7,1,.05,10);
 let value=15,capSafe=true,quantized=true;
 plan.forEach(function(fraction){
  const drop=(value-7)*fraction;
  if(drop>1+1e-9)capSafe=false;
  if(Math.abs(fraction-Math.floor(fraction*1e6)/1e6)>1e-12)quantized=false;
  value-=drop;
 });
 ok('Water-change steps respect daily cap after rounding',capSafe);
 ok('Water-change steps use displayed precision',quantized);
 const capped=ReefCalc.waterChangePlan(20,8,7,1,.05,10);
 ok('Ten-change cap is reported as incomplete',capped.reached===false&&capped.reason==='maximum-changes-reached',capped.reason,'maximum-changes-reached');
 const failed=checks.filter(x=>!x.pass);
 const result={passed:checks.length-failed.length,failed:failed.length,tests:checks};
 if(typeof module!=='undefined'&&module.exports){console.log(JSON.stringify(result,null,2));if(failed.length)process.exitCode=1}
 return result;
})(typeof globalThis!=='undefined'?globalThis:this);
