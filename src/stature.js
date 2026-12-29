// World units, measured from the sole to the highest point of the resting GLB.
// Same role = same height on either side. Preserve mesh aspect ratios.
export const stature={p:1.16,r:1.54,b:1.62,n:1.70,q:1.78,k:1.84}
export const relative=kind=>(stature[kind]??1.6)/1.6
