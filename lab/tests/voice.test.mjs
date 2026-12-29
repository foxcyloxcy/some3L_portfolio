import test from 'node:test';import assert from 'node:assert/strict';import {voiceScenarios as s} from '../src/voice-model.mjs';
test('successful call confirms after successful tool result',()=>{assert.equal(s.success.steps[3].output.status,'confirmed');assert.match(s.success.steps[4].output,/booked/)});
test('timeout never confirms booking',()=>{assert.equal(s.timeout.steps[3].error,true);assert.equal(s.timeout.steps[3].output.booking,'unconfirmed');assert.match(s.timeout.steps[4].output,/couldn’t verify/)});
test('handoff retains caller context',()=>assert.equal(s.handoff.steps[4].output.contextPreserved,true));
