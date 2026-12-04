import test from 'node:test';
import assert from 'node:assert/strict';
import {joinPlaces} from '../web/shared-model.mjs';

test('join requires a region and separates whole labels from final localities',()=>{
  const places=[{region:'NL',place:"St. John's",count:2},{region:'BC',place:'Vancouver',count:4}];
  const incidents=[
    {region:'NL',place:' ST.  JOHN’S '},{region:'BC',place:'English Bay, Vancouver'},
    {region:'ON',place:'Vancouver'},{region:'BC',place:'West Vancouver'},
    {region:'BC',place:'Vancouver, offshore'}
  ];
  const groups=joinPlaces(incidents,places);
  assert.equal(groups.length,2);
  assert.deepEqual(groups[0].full,[incidents[0]]);
  assert.deepEqual(groups[1].suffix,[incidents[1]]);
  assert.equal(groups[1].full.length,0);
  assert.equal(groups[1].count,4);
});

test('a complete location takes priority over a shorter locality',()=>{
  const rows=[{region:'QC',place:'Quai, Québec'}];
  const groups=joinPlaces(rows,[{region:'QC',place:'Quai, Quebec',count:1},{region:'QC',place:'Québec',count:3}]);
  assert.equal(groups.length,1);
  assert.deepEqual(groups[0].full,rows);
});
