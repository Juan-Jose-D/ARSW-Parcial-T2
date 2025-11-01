# ARSW - Parcial T2 Tic-tac-toe

La base del juego está hecha siguiendo el tutorial [https://reactjs.org/tutorial/tutorial.html#before-we-start-the-tutorial](https://reactjs.org/tutorial/tutorial.html#before-we-start-the-tutorial)

En el cual hacemos un juego basico de triqui usando componentes react.

## Single Player

Lo primero que hice es una pantalla inicial en la cual la persona puede seleccionar si jugará multijugador o solo.

![alt text](/img/image.png)

Si le damos a solo aparece el juego base que ya teniamos:

![alt text](/img/image-1.png)

El modo solitario permite devolvernos en las jugadas, esto se logra haciendo que los movimientos no sobreescriban nuestro tablero de triqui actual, sino que se crea una copia del array y en esa copia se realiza el nuevo movimiento, además se tiene un arreglo de historial.

![alt text](/img/image-3.png)

![alt text](/img/image-4.png)

![alt text](/img/image-5.png)

Le damos en "Go to move #1":

![alt text](/img/image-6.png)

SI después de eso le damos a "Go to move #3"

![alt text](/img/image-7.png)

Y así tenemos disponible todos los movimientos que hemos hecho a lo largo del juego.

## Multijugador

Para el multijugador se implementó un servidor backend:

[https://github.com/Juan-Jose-D/ARSW-Parcial-T2_BACK](https://github.com/Juan-Jose-D/ARSW-Parcial-T2_BACK)

El sistema multijugador lo realizamos mediante la combinación de eventos de mensajería y websockets. Nuestro back funciona como broker de un sistema pulicador-suscriptor, cuando un cliente se une a una sala se suscribe a esa sala publicada por el cliente que creó la sala, además queda como intermediario entre los dos clientes en la conexión de WebSockets.

### Ejemplo

De vuelta a nuestro menú. Si le damos a multijugador:

![alt text](/img/image-2.png)

Vemos una pantalla para colocar nuestro nombre de jugador y crear o unirnos a una sala; para unirnos a una es necesario un codigo que se le proporciona al jugador que crea la sala. En este ejemplo creo una sala:

![alt text](/img/image-8.png)

Abro mi pagina web en otra pestaña del navegador, le doy a multijugador y en join room pongo el código:

![alt text](/img/image-9.png)

Cuando ambos jugadores están en la sala.  En la pantalla del que creó la sala dice que ya tiene rival conectado, que es su turno y que jugará con "X":

![alt text](/img/image-10.png)

Y en la pantalla del rival que se conectó a la sala aparece que su rival también está conectado, que es turno del rival y que jugará con "O":

![alt text](/img/image-11.png)

Una vez hecho esto ambos pueden jugar normalmente.

Al acabar el juego puede haber empate o puede ganar alguno de los dos jugadores:

![alt text](/img/image-13.png)

![alt text](/img/image-12.png)

Para jugar otra vez es necesario que ambos jugadores le den al botón play Again, y se resetearán los tableros como si se comenzara de nuevo el juego:

![alt text](/img/image-14.png)

En el nuevo juego hubo un empate:

![alt text](/img/image-15.png)

![alt text](/img/image-16.png)


## Ejecutación local

Para correr el juego en local debe hacer lo siguiente:

Tener localmente el repositorio del cliente y del servidor:

```sh
git clone https://github.com/Juan-Jose-D/ARSW-Parcial-T2.git
git clone https://github.com/Juan-Jose-D/ARSW-Parcial-T2_BACK
```

Ejecutar nuestro servidor backend:

```sh
mvn spring-boot:run
```

Ejecutar el cliente web

```sh
npm install
npm start
```

Si al abrirse el navegador web sale un error de dependencias, instalar manualmente estas dos dependencias e intentar de nuevo:

```sh
npm install @stomp/stompjs
npm install sockjs-client 
```

## Autor

Juan José Díaz Gómez

