import {test} from 'node:test';
import assert from 'node:assert/strict';
import {quantity, validate} from '../index.js';

const width = {field:'width',op:'between',min:'80 cm',max:'1 m'};
test('converts equivalent dimensions', () => {
  assert.deepEqual(quantity('2.54 cm'),quantity('1 in'));
  assert.equal(validate({width:'900 mm'},[width]).status,'pass');
});
test('inclusive boundaries', () => {
  assert.equal(validate({width:'80 cm'},[width]).status,'pass');
  assert.equal(validate({width:'1 m'},[width]).status,'pass');
});
test('verified mismatch fails', () => assert.equal(validate({width:'101 cm'},[width]).status,'fail'));
test('missing information is not a match', () => assert.equal(validate({},[width]).status,'unknown'));
test('incompatible units are unknown', () => assert.equal(validate({width:'1 kg'},[width]).status,'unknown'));
test('ambiguous and malformed strings are unknown', () => {
  for (const widthValue of ['80 x 100 cm','approximately 90 cm','90','Infinity cm','NaN cm'])
    assert.equal(validate({width:widthValue},[width]).status,'unknown');
});
test('exact equality, including false and zero', () => {
  assert.equal(validate({color:'blue',foldable:false,count:0},[
    {field:'color',op:'equals',value:'blue'},{field:'foldable',op:'equals',value:false},
    {field:'count',op:'equals',value:0}]).status,'pass');
});
test('types are not silently coerced', () => assert.equal(validate({count:'0'},[{field:'count',op:'equals',value:0}]).status,'unknown'));
test('failure takes priority over unknown', () => {
  assert.equal(validate({width:'2 m'},[width,{field:'color',op:'equals',value:'blue'}]).status,'fail');
});
test('empty rule set is not evidence', () => assert.equal(validate({},[]).status,'unknown'));
test('invalid rules are rejected', () => {
  for (const rule of [{...width,min:'1 kg'},{...width,min:'2 m'},{...width,op:'guess'},{...width,field:''}])
    assert.throws(()=>validate({},[rule]),TypeError);
});
test('inherited properties are not evidence',()=>assert.equal(validate(Object.create({width:'90 cm'}),[width]).status,'unknown'));
