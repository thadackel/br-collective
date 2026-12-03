import test from 'node:test';
import assert from 'node:assert/strict';
import {allowedURL,key,recent,escape} from '../scripts/editorial-free.mjs';
test('free editorial source reader blocks private and lookalike destinations',()=>{for(const u of ['http://www.gold.org','https://127.0.0.1/','https://gold.org.bad.example/','https://a:b@www.gold.org/'])assert.equal(allowedURL(u),false);assert.equal(allowedURL('https://www.gold.org/goldhub/research'),true);});
test('free editorial freshness excludes old and future dates',()=>{const now=new Date('2026-12-03T15:00:00Z');assert.equal(recent('2026-12-02T15:00:00Z',now),true);assert.equal(recent('2026-11-01T00:00:00Z',now),false);assert.equal(recent('2027-01-01T00:00:00Z',now),false);});
test('free editorial day keys use Central time and render only escaped text',()=>{assert.equal(key(new Date('2026-12-04T01:00:00Z')),'2026-12-03');assert.equal(escape('<script>"&'), '&lt;script&gt;&quot;&amp;');});
