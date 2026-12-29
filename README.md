# ORBI Nexus Chess · 0.9

[Entrar al juego](https://orbi-nexus-chess.vercel.app/)

Juego educativo de ajedrez del universo ORBI. Las capturas representan el resultado de una jugada legal. La presentación de energía nunca altera las reglas.

- **Partida** contra Explorador, Estratega, Maestro o una segunda persona en el mismo dispositivo. Maestro ejecuta una búsqueda local con poda alfa-beta, límite temporal y hasta cuatro medias jugadas de profundidad. El nombre no certifica un Elo.
- **Campaña** con cinco posiciones independientes. GAIA, HYDRO y TERMO introducen mates en una. FOTON y QUANTUM requieren una secuencia de mate en dos con defensa forzada. Se permite elegir cualquier capítulo.
- **Academia** con diez ejercicios guiados. Las pistas son opcionales.
- **Arena** con once guardianes, cámara lenta y salida con Escape. Los esqueletos procedurales se calculan sobre los GLB en tiempo de ejecución. QUANTUM blanca conserva su modelo provisional.
- **Guardado** de partida, mundo, medallas y ejercicios en el navegador. La campaña y la academia conservan la partida normal. No hay sincronización entre equipos.
- **Accesibilidad** con vista táctica, efectos de sonido opcionales y tablero 2D automático sin WebGL. La arena requiere WebGL 2.

## Desarrollo

Usar Node 22 o posterior con npm. Ejecutar `npm ci`, `npm run dev` y abrir la dirección indicada. `npm test` comprueba modelos, articulaciones, academia, líneas de campaña y una posición de mate para el motor. `npm run build` ejecuta las pruebas y empaqueta el juego y el motor en public. Vercel publica esa carpeta.

Ver [canon](docs/ORBI_CANON.md). Los avisos de Three.js y chess.js se conservan en public.
