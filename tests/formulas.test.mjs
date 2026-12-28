import test from 'node:test';
import assert from 'node:assert/strict';
import {number,solve,bmi,fat,rest,cycle,hydration,day} from '../src/data/formulas.js';
import {extra} from '../src/data/extra.js';
test('Local numeric input and core formulas',()=>{
 for(const value of ['70','٧٠','۷۰','٧٠٫٠','70,0']) assert.equal(number(value),70);
 for(const value of ['','1e3','-2','..','+','Infinity'])assert.ok(Number.isNaN(number(value)));
 assert.equal(+bmi(70,175).toFixed(2),22.86);
 assert.equal(rest(80,175,30,true),1748.75);
 assert.equal(rest(80,175,30,false),1582.75);
 assert.equal(fat(180,90,true),24);
 assert.equal(hydration(false),2.7);
 assert.equal(cycle(0,28,true),280*day);
 assert.equal(cycle(0,28,false),12*day);
});
const expected={sleep:400,beats:4320,breaths:23040,sugar:24,'pulse-pressure':40,map:93.333333,steps:3.5,pace:5,glucose:5,'average-glucose':154.2,units:68.897638,'lab-units':200};
for(const tool of extra) test(tool.id+' example, blank and impossible inputs',()=>{
 const data=tool.fields.map(f=>f.sample);
 for (const lang of [true,false]){
 const result=solve(tool,data,lang);
 assert.ok(Number.isFinite(result.amount),tool.id);
 assert.ok(Math.abs(result.amount-expected[tool.id])<0.001,tool.id+' '+result.amount);
 assert.ok(result.display&&!result.display.includes('undefined'));
 }
 for(const [i,f] of tool.fields.entries()){
   assert.equal(solve(tool,data.with(i,'')).invalid,i);
   if(f.type==='text')assert.equal(solve(tool,data.with(i,f.max+1)).invalid,i);
 }
});
