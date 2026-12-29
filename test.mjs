import {Chess} from "chess.js";
import {readFileSync as read} from "node:fs";
import assert from "node:assert/strict";
const levels=JSON.parse(read("src/missions.json"));
assert.equal(levels.length,10);
for(const [name,fen,from,to] of levels){
 const game=new Chess(fen);
 assert(game.move({from,to}), name);
 if(name===levels.at(-1)[0])assert(game.isCheckmate());
}
for(const side of "wb")for(const piece of "prnbqk")for(const form of "gt"){
 if(side+piece==="wq")continue;
 const file=read("public/models/"+side+piece+form+".glb");
 assert.equal(file.toString("ascii",0,4),"glTF");
 assert.equal(file.readUInt32LE(8),file.length);
}
console.log("10 misiones y 22 modelos verificados");

