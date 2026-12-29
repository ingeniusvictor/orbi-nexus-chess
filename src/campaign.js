// Each chapter is an independent position. A successful move must actually mate.
export const chapters=[
 ['gaia','El último bastión','6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',['a1a8'],'Blackout ha cercado el reactor. Da mate en una jugada con la torre.','Los propios peones del rey cierran su escape. La torre domina la última fila.'],
 ['hydro','La cámara sumergida','6rk/6pp/8/4N3/8/8/8/6K1 w - - 0 1',['e5f7'],'El santuario se inunda. Encuentra el mate en una con KINETRIX.','El caballo salta hasta f7. Las tres salidas del rey están ocupadas por sus propias piezas.'],
 ['termo','La torre del eclipse','r5k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',['a1a8'],'Una torre protege el corredor de lava. Captúrala y da mate en una.','La captura elimina al defensor y transforma la misma columna en una vía de ataque.'],
 ['foton','El prisma fracturado','3r2k1/5ppp/8/8/8/8/4R3/4R1K1 w - - 0 1',['e2e8','d8e8','e1e8'],'Abre el corredor solar. Obliga a la torre a abandonar su guardia y da mate en dos.','El sacrificio desvía al defensor. La segunda torre remata.'],
 ['quantum','La paradoja de Blackout','5r1k/6pp/7N/8/2Q5/8/8/6K1 w - - 0 1',['c4g8','f8g8','h6f7'],'Cierra la grieta con un sacrificio de reina y un mate de caballo en dos.','La torre rival ocupa la última salida del rey. KINETRIX consigue el mate de la coz.']
]

export const trials=[
 ['gaia','La última semilla','7k/5Krp/5P2/8/8/8/8/8 w - - 0 1',['f6g7'],'La Torre Null tiene a GAIA en jaque. Salva al rey y da mate en una.','SEED captura la torre y da jaque. GAIA protege al peón y controla g8.','Raíz vital'],
 ['hydro','La esclusa de hielo','7k/5Knp/8/8/3B4/8/8/8 w - - 0 1',['d4g7'],'Fracture Rider retiene la corriente. Busca un mate en una por la diagonal.','El alfil captura al caballo en g7. El rey blanco lo protege y cierra g8.','Marea profunda'],
 ['termo','El horno sellado','6rk/5bpp/8/4N3/8/8/8/6K1 w - - 0 1',['e5f7'],'El Alfil Null protege el horno. Salta las defensas y da mate en una.','KINETRIX captura en f7. Las propias piezas de Blackout encierran a su rey.','Brasa eterna'],
 ['foton','Doble destello','3rb1k1/5ppp/8/8/8/8/4R3/4R1K1 w - - 0 1',['e2e8','d8e8','e1e8'],'Dos guardianes bloquean la luz. Sacrifica una torre y da mate en dos.','El primer destello elimina al alfil y atrae a la Torre Null. La segunda torre aprovecha la columna abierta.','Luz gemela'],
 ['quantum','El espejo de Blackout','k1r5/pp6/N7/8/5Q2/8/8/1K6 w - - 0 1',['f4b8','c8b8','a6c7'],'La grieta se ha invertido. Desvía a la Torre Null y da mate en dos.','La torre abandona la columna c para capturar a QUANTUM. Ahora KINETRIX salta a c7 sin que la torre pueda capturarlo.','Espejo orbital']
]
export const missionsByWorld=[...chapters,...trials]
export function rewardKey(i){
 const realm=missionsByWorld[i][0]
 return i<chapters.length?realm:'seal-'+realm
}
export function progress(medals){
 const count=start=>chapters.filter((_,i)=>medals[rewardKey(start+i)]===true).length
 return {worlds:count(0),seals:count(chapters.length)}
}
export function available(i,medals){
 return i<chapters.length||medals[missionsByWorld[i][0]]===true
}
