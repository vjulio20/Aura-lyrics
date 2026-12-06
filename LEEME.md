# Aura 4.15.1 · Karaoke Neón

Publicá el contenido de esta carpeta en la misma dirección HTTPS que tu versión anterior. Si Aura ya estaba abierta, cerrá sus ventanas y volvé a abrirla. Spotify Connect requiere una cuenta y un dispositivo compatibles. La demo funciona sin cuenta y se puede abrir sin conexión tras preparar el modo sin conexión.

## Letras en el teléfono

En **Ajustes → Escena y letras**, elegí el idioma de destino. Este ajuste se guarda por separado en cada navegador. En modo automático se intenta detectar el origen. Si la detección no está disponible, Aura usa inglés (español para la demo). Podés indicar el idioma explícitamente. Aura pasa al servicio web si el traductor integrado falla o tarda demasiado. La traducción en línea envía el texto de los versos al servicio externo. Los resultados recuperados se guardan localmente. El botón de reintento recupera los pendientes. La disponibilidad depende de la red, del servicio y de sus límites de uso.

El efecto **Neón del verso activo** incluye verde aurora, violeta y ámbar. Elegí Clásico para volver a la presentación original.

## Biblioteca local

En **Elegir fuente → Mi música**, agregá tus archivos y, si querés, sus letras sincronizadas .lrc. Activá **Guardar biblioteca en este dispositivo** para conservar copias de las canciones y letras en el navegador. La próxima vez, **Continuar donde quedé** abre la pista en el último punto registrado. La reproducción necesita un toque. El almacenamiento disponible lo determina el navegador. Borrar los datos del sitio también elimina la biblioteca guardada.

Desactivar el guardado borra la copia local guardada y mantiene los archivos disponibles en la sesión. Vaciar la cola también vacía la biblioteca de Aura si está activado el guardado. Los originales del dispositivo se conservan.

## Música y mascotas

El selector de fuente reúne Spotify, Mi música y la demo. Spotify muestra el dispositivo activo, y habilita volumen remoto si lo admite. La demo y Mi música tienen volumen local. En Ajustes podés elegir mascota, imagen personalizada, calidad gráfica, accesorio e intensidad. El 3D requiere WebGL y acceso al motor gráfico. El modo ambiental web funciona mientras la página está visible.
En Ajustes → Mascota, accesorios y sonido, usá tu imagen con Quitar fondo y Crear relieve 3D activados. La malla sigue la silueta, con frente, reverso aproximado y bordes. Se preserva la transparencia existente. El recorte automático requiere un fondo reconocible en los bordes; para fotos complejas usá PNG transparente. Los GIF conservan la ruta animada anterior.
En Modo ambiental aparecen controles permanentes. Vista de ruta oculta letras y figuras. Configurá estas opciones con el carro estacionado. Mi música y la demo registran órdenes multimedia si el navegador lo admite. En Spotify, los botones ambientales usan Connect. La voz por toque es opcional para archivos locales y depende del navegador. La PWA no agrega una app al tablero Android Auto o CarPlay.

## Galería compartida

Publicá el contenido de este paquete y conservá la carpeta galeria en tu repositorio público. En galeria-config.json indicá "repositorio": "propietario/nombre" y "carpeta": "galeria" (o la ruta real desde la raíz del repositorio). Si "rama" queda vacía se usa la rama predeterminada. En una dirección estándar propietario.github.io/nombre/ Aura intenta deducir el repositorio; en dominios personalizados completá ese campo.

Los visitantes acceden desde Ajustes → Escena y letras o Mascota, accesorios y sonido. La elección de cada usuario se guarda localmente; el catálogo es el mismo para todos. La publicación es explícita: subir una imagen en el selector local no la hace pública.

Para aportar, agregá JPG, PNG, GIF o WebP de hasta 12 MiB en la carpeta compartida. El botón Aportar en GitHub lleva a esa carpeta para subir el archivo. Los colaboradores sujetos a revisión deben usar una rama y solicitud de cambios. Quien no tenga acceso de escritura puede hacer un fork y proponer el archivo mediante una solicitud de cambios. La imagen aparece al integrarse en la rama configurada y actualizar la galería. Configurá protección de rama en GitHub si querés revisión obligatoria. Para retirar un archivo, el mantenedor lo quita de esa rama.

La consulta requiere conexión, usa la API pública de GitHub sin credenciales y está sujeta a sus límites. Esta edición lista un directorio de hasta 1.000 entradas. Las imágenes ya aplicadas usan el almacenamiento local de Aura.

## Karaoke

Tocá el micrófono de la barra superior para seguir el verso palabra por palabra. La demo y los archivos con tiempos por verso usan una guía aproximada. Los archivos LRC con marcas internas de tiempo usan sus tiempos originales. Tocá de nuevo para volver a la vista habitual.

El color del karaoke se elige en Ajustes → Neón del verso activo. Aurora, Violeta y Ámbar iluminan la palabra mientras se canta. Clásico destaca la palabra activa con un brillo blanco suave. Con movimiento reducido, el indicador cambia de palabra sin barrido.
