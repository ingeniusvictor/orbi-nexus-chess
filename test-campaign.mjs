import {missionsByWorld as chapters,progress,available,rewardKey} from './src/campaign.js'
import {Chess} from 'chess.js'
import assert from 'node:assert/strict'
for(const [world,,fen,line] of chapters){
 const g=new Chess(fen)
 for(const [i,m] of line.entries()){
  if(i%2)assert.equal(g.moves().length,1,world)
  g.move(m)
 }
 assert(g.isCheckmate(),world)
 console.log(world,g.history())
}
import {choose} from './src/engine.js'
assert.equal(choose(['f3','e5','g4']),'Qh4#')
const legacy={gaia:true,quantum:true}
assert.deepEqual(progress(legacy),{worlds:2,seals:0})
assert.ok(available(5,legacy)&&available(9,legacy)&&!available(6,legacy))
for(let i=0;i<10;i++){
 assert.ok(available(i,legacy))
 legacy[rewardKey(i)]=true
}
assert.deepEqual(progress(legacy),{worlds:5,seals:5})
