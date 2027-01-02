# Novedades de andandará

Versiones de prueba para Android 13 o superior.

**Numeración:** el segundo número sube con cada función nueva (0.7, 0.8…) y se añade un tercero si solo hay correcciones (0.8.1). La 1.0 será la primera versión estable, probada en varios móviles reales.

## 0.17.1 (2 de enero de 2027)

- Corregido: al cambiar de app, las pantallas «Trae tus datos» y «andandará se ha mudado» podían enviarte de una a otra sin salida.
- La app antigua guarda durante 7 días una copia cifrada de tus datos, por si la nueva los pierde y los vuelve a pedir.

## 0.17 (2 de enero de 2027)

- La app de Android estrena nombre interno, `com.andandara.app`, y firma propia. Android la trata como una app nueva.
- Si tienes la anterior, se actualiza y te ofrece instalar esta. Trae sola tus amigos, lugares y ajustes, y no borra nada hasta que esté todo aquí. Hay que dar los permisos otra vez.
- La versión para iPhone no cambia.

## 0.16 (2 de enero de 2027)

- Corregido: la ubicación en directo y la programada no se actualizaban si el móvil estaba quieto. En directo se envía cada 15 segundos en movimiento y cada 30 parado.
- Ver la ubicación programada de alguien ya no necesita que la acepte. Esa persona recibe siempre un aviso, lo ve en la notificación fija y puede pararlo. Cada uno puede volver a «preguntar siempre» en las opciones de cada amigo.
- Actividad en tres pestañas: zumbidos, programación y otros. El iPhone ya tiene actividad.
- Las claves de cifrado de cada pareja de amigos se renuevan solas cada 7 días.
- La app avisa cuando un amigo tiene la app del iPhone cerrada, o cuando su móvil está conectado pero no puede enviar su ubicación.
- Permiso opcional para volver a compartir tras reiniciar el móvil o actualizarse la app.
- Corregido: el amigo de prueba zumbaba al recibir cualquier aviso.

## 0.15 (1 de enero de 2027)

- Servicio de mensajes propio en Cloudflare, para Android y iPhone. Reparte los mensajes ya cifrados, no puede leerlos y los borra a las 12 horas. Desaparece el tope de 250 mensajes al día.
- El iPhone ya puede enviar: ubicación, zumbidos, lugares e invitaciones aceptadas.
- La app de Android puede actualizarse sola, con tu permiso, y enseña las novedades al terminar. Solo acepta versiones con su misma firma.
- Con amigos que aún tengan una versión anterior, la app de Android sigue usando también ntfy.sh. El iPhone solo conecta con Android 0.15 o superior.

## 0.14.1 (1 de enero de 2027)

- Corregido: al abrir una invitación corta salía «No se encuentra la invitación» aunque fuera válida, en iPhone y en Android.
- En iPhone, si el servicio de mensajes falla o llega a su límite, ahora lo dice.

## 0.14 (1 de enero de 2027)

- Nueva ayuda con buscador en el menú: escribe el nombre de un botón o una función y verás qué hace, sus opciones y un consejo.
- Primera versión de prueba para iPhone, desde Safari y sin App Store: grupo, mapa, zumbidos, lugares, rutas, fotos y ubicación en directo, con el mismo cifrado que en Android.
- En iPhone, la ubicación se envía y los zumbidos se reciben solo con la app abierta. Un aviso lo explica y se puede ocultar.

## 0.13.1 (1 de enero de 2027)

- Corregido: los zumbidos llegan aunque estés en pausa, sin ubicación o con el móvil recién reiniciado.
- Para dejar de recibirlos de alguien, está la opción «Puede enviarme zumbidos» en su ficha.

## 0.13 (1 de enero de 2027)

- El enlace de invitación es corto: la invitación viaja cifrada aparte.
- Vista previa con imagen al compartir el enlace.
- Las invitaciones cortas caducan a los 7 días. Los enlaces largos ya enviados siguen valiendo.

## 0.12 (1 de enero de 2027)

- El zumbido tiene un sonido grave, sin agudos, y se puede elegir entre tres.
- Corregido: el amigo de prueba repetía zumbidos antiguos al abrir la app.
- Un zumbido que llega con más de 2 minutos de retraso avisa, pero no suena.
- Seguridad: al bloquearse la app se cierran también los paneles abiertos.
- Seguridad: el contenido de la app no aparece en la lista de aplicaciones recientes.
- Seguridad: conexiones sin cifrar prohibidas de forma explícita, también en la web.
- Rendimiento: los cambios se guardan agrupados y en segundo plano.
- Los nombres largos se muestran en dos líneas.

## 0.11 (1 de enero de 2027)

- Nueva imagen: el mapa ocupa toda la pantalla y el estado, los botones y la ficha flotan encima.
- Acciones con icono, y textos que se ajustan para no cortarse con letra grande.
- La ficha se pliega con un toque en la barra superior.
- Botón siempre visible para ir a tu ubicación y actualizarla.
- Guardar el sitio donde estás como lugar favorito, desde el inicio.
- Menús y avisos en paneles con el mismo estilo.
- El mapa de municipios sin conexión solo se carga cuando hace falta.

## 0.10 (1 de enero de 2027)

- Corregido: el zumbido no sonaba en ninguna versión, solo vibraba.
- Ubicación en directo: se actualiza cada 20 segundos mientras hay movimiento.
- Programar admite 5, 10, 15 y 30 minutos, más horas, o el intervalo y la duración que quieras.
- Quien recibe una ubicación programada también puede pararla.
- Botón para ver el mapa a pantalla completa.
- Un solo acceso a los lugares: el botón de la estrella, que en la ficha de un amigo muestra los suyos.
- Corregido: un lugar conjunto podía llegar como compartido.

## 0.9 (1 de enero de 2027)

- Botón Lugares en el inicio: lista de favoritos con quién añadió cada uno.
- Botón Lugares en cada amigo, con los que ha compartido.
- Al tocar un lugar, el mapa va hasta allí y se abre su ficha: dirección, Maps, cómo llegar y cambios.
- Lugares conjuntos: cualquiera del grupo puede cambiarlos.
- Lugares solo para ti: eliges si compartes cada uno.
- El zumbido tiene un nuevo sonido al ritmo de la vibración.
- El zumbido puede sonar con No molestar, si le das permiso.

## 0.8 (1 de enero de 2027)

- Zumbido rehecho: suena fuerte desde el primer segundo y llega al máximo en 12, con vibración casi continua y destellos de linterna.
- Botón para probar tu propio zumbido en Ajustes.
- Mi perfil: nombre, datos y una foto que ve todo tu grupo.
- Las fotos se pueden mover, ampliar, girar y recortar.
- Si le pones otra foto a un amigo, tú verás la tuya.

## 0.7 (1 de enero de 2027)

- Al guardar un lugar puedes elegir cuánto mide, de 100 a 500 metros, con la zona dibujada en el mapa.
- Tus lugares y tu casa se pueden cambiar de nombre, sitio o tamaño sin borrarlos.
- Los avisos de salida tienen en cuenta el tamaño del lugar.

## 0.6 (1 de enero de 2027)

- El zumbido suena cada vez más fuerte y más seguido, también con el móvil en silencio, hasta que se confirma con «Estoy aquí» o pasa 1 minuto.
- Quien zumba ve si la otra persona lo ha confirmado.
- Botones nuevos: Zumbar, actualizar a tu amigo y actualizarte tú. El mapa se acerca al máximo.
- Dirección de cada ubicación, para copiarla, abrirla en Maps o compartir la tuya.
- Al tocar el icono de un amigo con la ubicación recién actualizada, Maps calcula la ruta.
- Fotos para reconocer a tus amigos. Se guardan solo en tu móvil.
- La pantalla de inicio muestra tu ubicación.
- Los datos guardados se abren solos; desaparecen los botones «Abrir datos» y «Cerrar datos».
- Corregido: las rutas pedidas no se veían en el mapa.
- Corregido: los nombres largos salían cortados.

## 0.5 (1 de enero de 2027)

- Aviso dentro de la app cuando hay una versión nueva, con sus novedades.
- La página de invitaciones ya viene configurada.

## 0.4 (1 de enero de 2027)

- Amigo de prueba: un usuario simulado para probar la app con un solo móvil.

## 0.3 (1 de enero de 2027)

- La app pasa a llamarse andandará.
- Invitaciones desde tus contactos por WhatsApp, con un enlace que abre la app.

## 0.2 (1 de enero de 2027)

- Conexión por internet con mensajes cifrados, en lugar de SMS.
- Mapa con calles de OpenStreetMap.
- Recordatorio para activar la ubicación al reiniciar el móvil.
- Corregido: no siempre avisaba al salir de casa o de un lugar favorito.
- Corregido: los lugares se perdían si el otro móvil estaba apagado.
- Corregido: reiniciar borraba las actualizaciones programadas.

## 0.1 (1 de enero de 2027)

- Primera versión: grupo, zumbido, actualizar ubicación, lugares y rutas de 7 días.
