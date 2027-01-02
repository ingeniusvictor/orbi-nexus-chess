import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export async function guardian(key){
 const b=readFileSync('public/models/'+key+'g.glb')
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
 assert.equal(j.images[0].mimeType,'image/webp')
 // Exercise the actual glTF skeleton and clone path without a DOM image decoder.
 globalThis.self=globalThis
 globalThis.createImageBitmap??=async()=>({width:1,height:1})
 const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 const copy=clone(scene)
 const skin=copy.getObjectByProperty('isSkinnedMesh',true)
 assert.notEqual(skin.skeleton.bones[0],scene.getObjectByProperty('isSkinnedMesh',true).skeleton.bones[0])
 return copy
}
