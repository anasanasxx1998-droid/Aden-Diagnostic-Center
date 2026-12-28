import test from 'node:test';
import assert from 'node:assert/strict';
import {weightForAge,bmiForAge} from 'who-growth-standards';
test('Preview growth library reproduces its example and uses separate reference tables',()=>{
 const example=weightForAge(8.9,{sex:'female',ageDays:279});
 assert.ok(Math.abs(example.zScore-.5993)<.0001);
 assert.notEqual(bmiForAge(16,{sex:'male',ageDays:1095}).median,bmiForAge(16,{sex:'female',ageDays:1095}).median);
});
