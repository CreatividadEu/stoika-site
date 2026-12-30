# stoika.co

Portada de Stoika: «Hacemos que las empresas vendan más y operen mejor».

- `sitio/` es lo que se publica: HTML, CSS y JS sin dependencias ni build.
- `sitio/motor.js` es el motor 3D (WebGL2). Se arma desde `fuente/guion.js` y `fuente/red.js`.
- `sitio/m/` son las maquetas de los clientes, con su luz horneada, y las fotos fijas para cuando no hay 3D.
- `fuente/arma.py` arma `index.html` desde `fuente/pagina.html` y la lista de casos.
- `fuente/maquetas/` arma en Blender (`pip install bpy`) las tiendas de Maíz Kernel, Luisa Postres y Makakooo, sus mapas de profundidad y el botón de WhatsApp.
- Las fuentes Alliance No.2 no están en este repositorio porque es público. Van directas a Vercel.

- `sitio/amo/` y `sitio/sanse/` son lecturas privadas, una por cliente: la pantalla de acceso (`index.html`) y el contenido cifrado con su código (`amo.bin`, `sanse.bin`; AES-GCM con llave PBKDF2). El contenido en claro, sus imágenes y los códigos no viven en este repositorio, porque es público.

Enlaces directos: `stoika.co/#marketing` y `stoika.co/#operaciones` abren cada área.
Versión sin 3D, para probarla: `stoika.co/?3d=0`.

Vercel: proyecto `stoika`. Cada despliegue corre `fuente/prepara.mjs`, que baja `sitio/` de un commit fijo de este repositorio.
`main` es la versión publicada. La de febrero está en el commit `0c94a86`.
`CNAME` solo sirve para que la dirección antigua de GitHub Pages lleve a stoika.co.
