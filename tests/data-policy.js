const a=require('node:assert/strict'),fs=require('node:fs')
const Local=require('../src/local-series')
const generated=require('../scripts/scenarios')()
a.deepEqual(require('../data/markets.json'),generated)
a.equal(require('../package.json').license,'MIT')
a.deepEqual(fs.readdirSync('fixtures'),['demo.json'])
const header='close_utc,close_usdt\n'
const one='2000-01-01T00:00:00Z,1.23456789'
const two='2000-01-02T00:00:00.000Z,0.00000001'
const custom=Local.csv(header+one+'\n'+two)
a.deepEqual(custom.rows.map(x=>x[1]),[123456789,1])
for(const bad of ['no header',header+one,header+two+'\n'+one,header+one+'\n'+one,header+one+'\n'+two+'1',header+one+'\n'+two.replace('01-02','02-31'),header+one+'\n'+two.replace('0.00000001','=1')])a.throws(()=>Local.csv(bad))
for(const app of ['Club','Start','Fork','Playground']){
 const html=fs.readFileSync('Ritel-'+app+'.html','utf8')
 a.ok(html.includes(fs.readFileSync('LICENSE','utf8').trim()))
 a.doesNotMatch(html,/api\.binance\.com|api\.gateio\.ws/)
}
const points=[['2000-01-01',1],['2000-01-02',2]]
const mock={format:'ritel-cm-1',license:'CC BY-NC 4.0',series:['PNUT','MELANIA','BOME'].map(symbol=>({symbol,cap:points,usd:points}))}
a.equal(Local.archive(JSON.stringify(mock)).length,3)
a.throws(()=>Local.archive(JSON.stringify({...mock,license:'MIT'})))
a.throws(()=>Local.archive('{"format":"bad"}'))
console.log('Synthetic data, attribution, standalone notices and local import checks passed')
