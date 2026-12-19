const assert=require('node:assert/strict'), fs=require('node:fs')
const {run,lex,parse}=require('../src/ritel')
const example=n=>run(fs.readFileSync('examples/'+n+'.ritel','utf8'))
assert.equal(example('gm'),'gm trenches $RITEL')
assert.equal(example('fibonacci').split('\n').at(-1),'9 34')
assert.equal(example('airdrop'),'Per holder 0.333333333 SOL\nRemaining 0.000000001 SOL')
assert.equal(example('trenches'),'$RITEL 9.00 SOL Screenshot first.\n$RITEL 0.00 SOL Break even.\n$RITEL -1.00 SOL Dev left the group.')
assert.equal(lex('// hi\n$RITEL')[0].line,2)
assert.equal(parse('bag n=42;')[0].kind,'bag')
const good=[
['2+3*4','14'],['(2+3)*4','20'],['!rekt && based','based'],['rekt && missing','rekt'],
['based || missing','based'],['1 SOL / 0.1 SOL','10'],['1 SOL * 3','3.00 SOL'],
['0.1 SOL + 0.2 SOL == 0.3 SOL','based'],['-1 SOL','-1.00 SOL'],['7%3','1'],
['$RITEL == "$RITEL"','based'],['10-4-3','3'],['[1,2,3]','[1, 2, 3]']]
for(const [code,out] of good) assert.equal(run('shill('+code+');'),out)
assert.equal(run('bag a=1; bullish based {bag a=2;shill(a);} shill(a);'),'2\n1')
assert.equal(run('cook f(){send x;} bag x=1; bullish based {bag x=2;shill(f());}'),'1')
const bad=[
['grind based {}',/steps/],['shill(1 SOL+1);',/Type/],['shill(1 / 0);',/zero/],
['bag a=1;\nbag a=2;',/L2/],['shill(0.0000000001 SOL);',/decimal/],
['scan x in 1 {}',/list/],['shill(x);',/Unknown variable/],['send 1;',/send/],
['cook a(){send a();} a();',/Recursion/],['shill("ok")',/Expected/],
['bullish 1 {}',/Condition/],['cook f(x){send x;} f();',/argument/],
['cook f(){} f();',/send/],['shill(1 SOL*1 SOL);',/Type/],['process.exit();',/character/]]
for(const [code,msg] of bad) assert.throws(()=>run(code),msg)
console.log(8+good.length+bad.length,'checks passed')
