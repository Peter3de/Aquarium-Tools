/* Reef Tools Pro shared calculation engine */
(function(root){
 'use strict';
 const PURE_FACTORS={alk:.030,ca:.00367,mg:.00836};
 const PARAMETER_DAILY_LIMITS={alk:1,ca:20,mg:50};
 const PRODUCT_FACTORS={
 'Sodium bicarbonate (food or lab grade)':.030,'Sodium carbonate, anhydrous (food or lab grade)':.0189,
 'Red Sea Reef Foundation B (liquid)':.1,'Red Sea Reef Foundation B (powder)':.0303,'Seachem Reef Builder (powder)':.0286,
 'Calcium chloride dihydrate (food or lab grade)':.00367,'Calcium chloride anhydrous (food or lab grade)':.00277,
 'Red Sea Reef Foundation A (liquid)':.005,'Red Sea Reef Foundation A (powder)':.00278,'Seachem Reef Advantage Calcium (powder)':.00278,
 'Magnesium chloride hexahydrate (food or lab grade)':.00836,'Magnesium sulfate heptahydrate (food or lab grade)':.01014,
 'Red Sea Reef Foundation C (liquid)':.01,'Red Sea Reef Foundation C (powder)':1/134,'Seachem Reef Advantage Magnesium (powder)':.0125
 };
 const PRODUCT_PARAMETERS={
  'Sodium bicarbonate (food or lab grade)':'alk','Sodium carbonate, anhydrous (food or lab grade)':'alk',
  'Red Sea Reef Foundation B (liquid)':'alk','Red Sea Reef Foundation B (powder)':'alk','Seachem Reef Builder (powder)':'alk',
  'Calcium chloride dihydrate (food or lab grade)':'ca','Calcium chloride anhydrous (food or lab grade)':'ca',
  'Red Sea Reef Foundation A (liquid)':'ca','Red Sea Reef Foundation A (powder)':'ca','Seachem Reef Advantage Calcium (powder)':'ca',
  'Magnesium chloride hexahydrate (food or lab grade)':'mg','Magnesium sulfate heptahydrate (food or lab grade)':'mg',
  'Red Sea Reef Foundation C (liquid)':'mg','Red Sea Reef Foundation C (powder)':'mg','Seachem Reef Advantage Magnesium (powder)':'mg'
 };
 function maxDailyIncrease(k,name){if(!Object.prototype.hasOwnProperty.call(PARAMETER_DAILY_LIMITS,k))return 0;return k==='mg'&&/Seachem Reef Advantage Magnesium/i.test(name||'')?25:PARAMETER_DAILY_LIMITS[k]}
 function planDose(k,delta,litres,name){
  if(!Object.prototype.hasOwnProperty.call(PURE_FACTORS,k)||!Number.isFinite(delta)||delta<0||!Number.isFinite(litres)||litres<=0)throw new Error('A valid parameter, non-negative change and positive system volume are required.');
  if(name!=null&&name!==''&&!Object.prototype.hasOwnProperty.call(PRODUCT_FACTORS,name))throw new Error('Unknown dosing product. Select a recognised product or leave the product blank for the pure-compound estimate.');
  if(name!=null&&name!==''&&PRODUCT_PARAMETERS[name]!==k)throw new Error('The selected dosing product is not compatible with this parameter.');
  const hasProduct=Object.prototype.hasOwnProperty.call(PRODUCT_FACTORS,name),factor=hasProduct?PRODUCT_FACTORS[name]:PURE_FACTORS[k],unit=hasProduct&&/liquid/i.test(name)?'mL':'g',limit=maxDailyIncrease(k,name);
  if(!(limit>0))throw new Error('No safe planning limit is defined for this parameter.');
  const days=Math.max(1,Math.ceil(delta/limit-1e-9)),total=delta*litres*factor;
  return {days,total,perDay:total/days,maxIncrease:limit,factor,unit};
 }
 function waterChangePlan(current,target,newWater,maxDaily,tolerance,maxChanges){
  const max=maxChanges==null?10:maxChanges,steps=[];let value=current;
  if(![current,target,newWater,maxDaily,tolerance].every(Number.isFinite)||current<0||target<0||newWater<0||maxDaily<=0||tolerance<0||!Number.isInteger(max)||max<=0)throw new Error('Invalid water-change inputs.');
  if(current<=target+tolerance)return Object.assign(steps,{reached:true,finalValue:current});
  if(newWater>=target+tolerance||newWater>=current)return Object.assign(steps,{reached:false,finalValue:current,reason:'replacement-water-cannot-reach-target'});
  while(value-target>tolerance&&steps.length<max){const gradient=value-newWater,rawFraction=Math.min(.25,maxDaily/gradient,(value-target)/gradient),fraction=Math.floor(rawFraction*1e6)/1e6;if(!(fraction>0))break;steps.push(fraction);value-=gradient*fraction}
  return Object.assign(steps,{reached:value-target<=tolerance,finalValue:value,reason:value-target>tolerance?'maximum-changes-reached':null});
 }
 function waterChangeDisplayFraction(fraction){
  if(!Number.isFinite(fraction)||fraction<0||fraction>1)throw new Error('Water-change fraction must be between 0 and 1.');
  // UI displays percentages to two decimal places; always round down so the displayed instruction cannot exceed the calculated safe fraction.
  return Math.floor(fraction*10000)/10000;
 }
 function runSelfTests(){
  const tests=[];const eq=(name,a,e,t)=>tests.push({name,pass:Math.abs(a-e)<=(t||1e-9),actual:a,expected:e});
  eq('Red Sea Foundation C powder label factor',PRODUCT_FACTORS['Red Sea Reef Foundation C (powder)'],1/134,1e-12);
  eq('Seachem Reef Advantage Magnesium',PRODUCT_FACTORS['Seachem Reef Advantage Magnesium (powder)'],.0125);
  eq('Seachem magnesium daily limit',maxDailyIncrease('mg','Seachem Reef Advantage Magnesium (powder)'),25);
  eq('Seachem Mg 100 ppm in 500 L',planDose('mg',100,500,'Seachem Reef Advantage Magnesium (powder)').total,625);
  eq('Pure alkalinity factor',PURE_FACTORS.alk,.030);
  const replacementAtTolerance=waterChangePlan(10,8,8.05,1,.05);
  tests.push({name:'Replacement water at target tolerance cannot reach target in finite changes',pass:replacementAtTolerance.reached===false&&replacementAtTolerance.reason==='replacement-water-cannot-reach-target',actual:replacementAtTolerance.reason,expected:'replacement-water-cannot-reach-target'});
  const wc=waterChangePlan(10,8,7,1,.05);
  const displayFraction=waterChangeDisplayFraction(1/15);
  tests.push({name:'Displayed water-change percentage never exceeds calculated fraction',pass:displayFraction<=1/15,actual:displayFraction,expected:'<= 0.066666...'});
  tests.push({name:'Displayed water-change percentage preserves daily reduction cap at boundary',pass:15*displayFraction<=1+1e-9,actual:15*displayFraction,expected:'<= 1'});
  tests.push({name:'Water change daily cap',pass:wc.every(p=>(10-7)*p<=1+1e-9),actual:wc,expected:'each daily reduction <= 1'});
  tests.push({name:'Water change reports completion',pass:typeof wc.reached==='boolean',actual:wc.reached,expected:'boolean'});
  return {passed:tests.filter(t=>t.pass).length,failed:tests.filter(t=>!t.pass).length,tests};
 }
 root.ReefCalc={version:'1.0.0',PURE_FACTORS,PARAMETER_DAILY_LIMITS,PRODUCT_FACTORS,PRODUCT_PARAMETERS,maxDailyIncrease,planDose,waterChangePlan,waterChangeDisplayFraction,runSelfTests};
 if(typeof module!=='undefined'&&module.exports)module.exports=root.ReefCalc;
})(typeof window!=='undefined'?window:globalThis);
