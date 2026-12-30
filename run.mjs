import { spawn, execFileSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { readFileSync, readdirSync, mkdirSync, copyFileSync, writeFileSync,
         existsSync, mkdtempSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { compare } from './ledger.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const work = mkdtempSync(join(root, 'run-'));
const modules = resolve(process.argv[2] ?? join(root, 'node_modules'));
const home = join(work, 'reader');
const author = join(work, 'builder');
for (const path of [home, author, join(author, 'managed')]) mkdirSync(path);
const names = ['cedar', 'ember', 'returns', 'order'];
const sources = names.map(name => {
  const path = join(root, 'rules', name + '.md');
  const folder = join(author, 'skills', name);
  mkdirSync(folder, {recursive:true});
  copyFileSync(path, join(folder, 'SKILL.md'));
  return readFileSync(path, 'utf8');
});
const report = compare(sources);
console.log('CASH_TESTS_PASS', JSON.stringify(report));
const binary = (pkg, entry) => join(modules, '@knolo', pkg, 'bin', entry + '.mjs');
const box = binary('box','knolo-box');
const cli = binary('cli','knolo');
const server = binary('mcp','knolo-mcp');
const run = (dir, cmd, ...args) => {
  try {
    return execFileSync(process.execPath,[cmd, ...args],{
      cwd:dir, encoding:'utf8', timeout:30000, stdio:'pipe',
      env:{HOME:dir,TMPDIR:dir,TEMP:dir,TMP:dir,XDG_CACHE_HOME:dir}}).trim();
  } catch (e) {
    throw Error([args[0], args[1], e.status, e.stderr?.slice(-440), e.stdout?.slice(-310)].join(' '));
  }
};
const conf = join(author,'box.config.json');
run(author,box,'init','--config',conf,'--skills',join(author,'skills'),
    '--managed-skills',join(author,'managed'),'--agent','publisher');
run(author,box,'build','--config',conf);
const base = join(author,'.knolo','box');
const read = file => JSON.parse(readFileSync(file, 'utf8'));
const { sha256, stateRoot } = read(join(base,'pins.json')).scopes.skills;
// The fixture is immutable. A changed input needs a fresh review and pin.
assert.equal(sha256, '45de793d58fd0a55e196d6a952e435c05019f373d1ab3b79282849aad9153e6e');
assert.equal(stateRoot, 'sha256-2289ad09e5b2e56997480c8f3b1151d626718eaf74ec88c29bf9823cb133565f');
console.log('PIN', JSON.stringify({sha256,stateRoot}));
const image = join(home,'skills.v5');
const policy = join(home,'policy.json');
const config = join(home,'knolo-mcp.json');
const audit = join(home,'audit');
copyFileSync(join(base,'skills.v5'),image);
copyFileSync(join(base,'policy.json'),policy);
run(home,cli,'verify',image);
run(home,cli,'mount','add','sha256:'+sha256,'--path',image,'--policy',policy,
    '--config',config,'--id','skills','--agent','receiver','--audit-dir',audit);

const child = spawn(process.execPath,[server,'--config',config],
  {cwd:home, env:{HOME:home,TMPDIR:home,TEMP:home,TMP:home,XDG_CACHE_HOME:home},stdio:['pipe','pipe','inherit']});
let index = 0;
const replies = new Map();
createInterface({input:child.stdout}).on('line', raw => {
  const msg = JSON.parse(raw);
  const waiter = replies.get(msg.id);
  if (waiter) { replies.delete(msg.id); waiter(msg); }
});
const send = data => child.stdin.write(JSON.stringify({jsonrpc:'2.0',...data})+'\n');
function rpc(method,params) {
  return new Promise((ok,fail) => {
    const id = ++index;
    const timer = setTimeout(()=>fail(Error(method+' timed out')),10000);
    replies.set(id, msg => {
      clearTimeout(timer);
      if (msg.error) fail(Error(JSON.stringify(msg.error)));
      else ok(msg.result);
    });
    send({id,method,params});
  });
}
const evidence=[];
try {
  await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},
    clientInfo:{name:'pocket-fair',version:'1.0.0'}});
  send({method:'notifications/initialized',params:{}});
  const {tools} = await rpc('tools/list',{});
  const search = tools.find(t=>t.name==='knolo_search');
  assert(search);
  for (const [idx,query] of ['CEDAR-27 Cedar Hall','EMBER-27 Ember Yard','RETURNS-27 Cash Flow','WREN-19 Wren Studio'].entries()) {
    const before=new Set(existsSync(audit)?readdirSync(audit):[]);
    const res=await rpc('tools/call',{name:'knolo_search',arguments:{query}});
    assert(!res.isError,JSON.stringify(res.content).slice(0,320));
    const files=readdirSync(audit).filter(f=>/^qr_.*\.json$/.test(f)&&!before.has(f));
    assert.equal(files.length,1,'expected a single fresh audit record');
    const receipt=files[0].slice(0,-5);
    const envelope=read(join(audit,files[0]));
    assert.equal(envelope.version,'openclaw-knolo-query-v1');
    const result=JSON.stringify(res.structuredContent??res.content);
    assert(result.includes(receipt),'search response and audit disagree');
    const rule=query.split(' ')[0];
    const hits=envelope.queryResult.hits;
    assert(hits?.length,'no evidence for '+rule);
    const {imageId, stateRoot:at}=envelope;
    assert.equal(at,stateRoot);
    const retrieved=await rpc('tools/call',{name:'knolo_get',arguments:{
      imageId,objectId:hits[0].objectId,stateRoot:at}});
    const evidenceText=JSON.stringify(retrieved.structuredContent??retrieved.content);
    assert(!retrieved.isError && evidenceText.includes(rule),'unexpected top hit for '+rule);
    const out=join(home,names[idx]+'.receipt.json');
    run(home,cli,'receipt','export',receipt,'--config',config,'--out',out,'--redact');
    const verify=run(home,cli,'receipt','verify',out,'--pack',image);
    const cite=run(home,cli,'receipt','cite',out,'--pack',image);
    const proof = JSON.parse(verify);
    const citation = JSON.parse(cite);
    assert.equal(proof.ok,true);
    assert.equal(proof.receiptId,receipt);
    assert.equal(proof.decision,'allow');
    assert.equal(proof.redactedCaller,true);
    assert.equal(proof.integrity,'record-and-replay');
    assert.equal(proof.byteSha256,sha256);
    assert.equal(proof.stateRoot,stateRoot);
    assert.equal(citation.version,'knolo-verified-answer-v1');
    assert.deepEqual(citation.pack,{byteSha256:sha256,stateRoot});
    assert.match(citation.bundleSha256,/^sha256-[a-f0-9]{64}$/);
    assert(!evidence.some(item=>item.receipt===receipt));
    evidence.push({query,receipt,verify,cite});
    console.log('VERIFIED',rule,receipt);
  }
} finally {
  child.stdin.end();
  child.kill();
}
writeFileSync(join(work,'results.json'),JSON.stringify({sha256,stateRoot,report,evidence},null,2)+'\n');
console.log('SUCCESS',work.split(/[\\/]/).at(-1));
