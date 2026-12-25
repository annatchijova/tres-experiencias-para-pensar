# Bitácora

Registro en orden, con lo que se ajustó y lo que se había visto al ajustarlo.

- **Calibración con mudos.** Los parámetros de la ecología se fijaron mirando solamente mundos con el
  canal cortado (semillas 901 a 903). Con los valores calculados a mano de entrada la población se
  sostiene alrededor de 510 de 1040 celdas, y una temporada de 60 ticks mata cerca de 280. No hizo
  falta ajustar nada. Todavía no se corrió ningún mundo con habla.
- **Primer mundo con habla (semillas 801 y 802): fracaso.** Hablan en el 91% de los encuentros, actúan en
  el 73% y aciertan casi lo mismo que al azar. Yo esperaba que, si fracasaban, se callaran. Balbucean.
- **Defecto mío, no hallazgo.** También hablaban el 86% de las veces con el canal cortado, donde hablar solo
  cuesta. Causa: el olvido llevaba todos los pesos hacia cero, y callarse o no actuar dan recompensa cero,
  así que eran las únicas opciones que se olvidaban sin poder recuperarse. Corrección: olvidar es volver al
  estado ingenuo (los pesos con los que se nace), no a la nada. El criterio para aceptar la corrección es
  del mundo cortado: ahí tienen que aprender a callarse.
- **Segunda corrección, mismo criterio.** Con el canal cortado seguían hablando el 83%: los jóvenes veían los
  trazos pero no podían ver un silencio. Ahora también ven que el testigo se calló. En el mundo cortado
  bajan a 65%, y se quedan ahí: con tan pocas consecuencias negativas (0,05 por trazo) no llegan a callarse
  en una vida. Eso ya no lo toqué.
- **Lo que no esperaba.** Con mi configuración preferida, jóvenes que imitan todo lo que ven, no hay lenguaje
  ni en 12000 ticks (87 generaciones). Si solo imitan lo que salió bien, aparece en las tres semillas piloto,
  con particiones distintas del anillo, y la población pasa de unos 620 a unos 1030 habitantes.
- **Cambio de diseño que sale de ahí.** "Imitar todo" y "imitar lo que sirve" dejan de ser dos modos y pasan a
  ser los extremos de una perilla, q: cuánto pesa lo que se vio fallar en relación con lo que se vio
  funcionar. Pregunta nueva, que no estaba en el plan: ¿hay algún q que permita a la vez construir un
  lenguaje y conservar algo que hace generaciones que no se pone a prueba?
- **Barrido piloto (semilla 805; fuerza de imitación 0,3/1/2, peso ingenuo 0,1/0,05/0,02, q 0/0,1/0,3/1).**
  En las nueve combinaciones, con q=1 no hay lenguaje. Con q hasta 0,3 lo hay en casi todas. La configuración
  inicial estaba pegada al umbral: alcanzaba q=0,02 para que no naciera nada. Base elegida: el centro del
  barrido (imitación 1, peso ingenuo 0,05), no la combinación que mejor rinde. q base 0,1.
- **Temporadas de 60 ticks no alcanzan** para que nazca un aviso (semilla 806): mueren unos 770 y no aprenden
  nada. El "acontecimiento" pasa a ser una *era* peligrosa de 600 ticks, unas tres vidas. Ahí sí aparece un
  aviso para resguardarse (la cadena presagio-trazo-resguardo sube de 0,003 a 0,80) mientras la población
  cae y se recupera.
- **Pregunta 1, primera respuesta: no.** Cuando la era termina, el aviso se pierde casi del todo antes de que
  muera el último que la vivió (de 0,80 a 0,015), y una generación después no se distingue del mundo sin era.
  Pasa con todos los q y con resguardo gratis o caro (semilla 807).
- **Lo que no esperaba:** el costo de resguardarse no cambia nada. Yo pensaba que el aviso moría castigado por
  las falsas alarmas. No: muere por transmisión. Cada generación lo recibe un poco más diluido.
- **Hipótesis que sale de ahí.** Estos habitantes eligen en proporción exacta a lo que vieron. Así, una costumbre
  sin consecuencias solo puede diluirse, porque nada la empuja de vuelta. Una mente que *regulariza* (que
  exagera lo más frecuente, como hacen los chicos con una lengua inconsistente) podría sostenerla. Se agrega
  ese rasgo como interruptor, para probarlo. Esto se diseñó DESPUÉS de ver el resultado negativo.
- **Mi expectativa 8 está mal, al menos en el piloto (semilla 811).** En el mundo donde ambos ven lo mismo y
  nadie oye, no nacen palabras supersticiosas ordenadas. Los que eligen en proporción balbucean sin
  estructura (0,005 bits entre trazo y condición) y los que regularizan se callan. Motivo: si todo sale bien
  digas lo que digas, ningún trazo le gana a otro y nada rompe la simetría. La estructura necesita que
  equivocarse de trazo cueste algo.
- **Entonces hace falta un impostor mejor.** Para que la pregunta 4 sea difícil de verdad se agrega un mundo donde el
  lenguaje nace con función y después la pierde: primero solo pueden oír; más tarde empiezan a ver la
  condición con sus propios ojos y el canal se corta. Si siguen hablando, es habla con estructura que nadie
  escucha.
- **El impostor funcionó mejor de lo que imaginaba (semilla 812).** Un pueblo que regulariza, que primero tuvo un
  lenguaje útil y después empezó a ver con sus propios ojos y quedó sordo, sigue hablando 20 generaciones más
  tarde: habla en el 99% de los encuentros, con casi el mismo reparto de trazos que sus antepasados, y nadie oye.
  Si el mismo mundo empieza directamente sordo y con ojos, se calla. Lo que hacen los vivos depende entonces de una época
  que ninguno vivió. Con una sola semilla no afirmo nada: va a las corridas confirmatorias.
- **Motor congelado.** A partir de acá no se tocan reglas ni parámetros base. Semillas confirmatorias: 1001 en
  adelante, nunca usadas.
- **Reinicio de las corridas confirmatorias, a los tres minutos.** Dos procesos escribían en el mismo archivo y las
  líneas largas podían mezclarse. Ahora cada corrida escribe el suyo. Mismas semillas, mismo motor sellado: como el
  mundo es determinista, los resultados no pueden cambiar por reiniciar.
- **Durante las corridas.** Miré los primeros mundos de F antes de que terminara el lote, para elegir el nombre del
  proyecto y armar la interfaz. No cambió ninguna regla, semilla ni umbral.
- **Exploratorio G, posterior a ver F.** Para entender por qué sigue el habla que nadie oye. Lo que espero antes de correrlo:
  sin jóvenes que miren, se corta en dos generaciones; aguanta que hablar cueste 0,4 pero no 0,8; si los ojos llegan una
  generación más tarde sobrevive, si llegan tres más tarde no. Al no estar sellado de antemano, cuenta como pista, no como
  confirmación.
- **El análisis se cayó por un motivo que no había previsto: mundos vacíos.** Con hablar a 0,8 hay pueblos de mente P que
  se extinguieron. No se callan: siguen hablando hasta morirse de hambre. El análisis dividía por cero encuentros. Ahora los
  cuenta como "extintos". No se tocó ni un dato.
- **G me corrigió.** La letanía sigue en 12 de 12 mundos con las condiciones de F y en 0 de 12 con casi cualquier otra:
  si hablar cuesta 0,2 en vez de 0,05, si los jóvenes no miran o si los ojos llegan una sola generación más tarde.
  Acerté lo de los jóvenes y me equivoqué en las otras dos.
- **Exploratorio G2.** Queda una duda: ¿es frágil siempre, o solo en el momento de la transición? Espero que, una vez
  instalada (10 generaciones), aguante un costo de 0,2 y de 0,4, y que con 0,8 se apague de a poco.
- **G2 también me corrigió, para el otro lado.** Una vez instalada, la letanía aguanta un costo de 0,8 (16 veces el
  original) en 12 de 12 mundos, 30 generaciones más. Con ese costo un lenguaje útil ni siquiera nace. Mecanismo que
  propongo: a cada trazo le sigue algo bueno, que hubiera pasado igual, y el trazo se lleva el crédito. Si es así, con un
  costo mayor que cualquier ganancia posible (1,2) se tiene que apagar. Corro eso como última prueba.
- **Un hueco que encontré al escribir.** Comparar muertes contra el gemelo sin era mezcla dos cosas: el recuerdo y que la
  era dejó otra población. En mente P con q=0,3 hay 15% menos muertes una generación después, casi sin aviso. Prueba de
  amnesia: el mismo mundo, en el mismo instante, borrando en los vivos solo lo aprendido sobre presagio y resguardo. La
  diferencia entre recordar y no recordar es entonces solo del recuerdo. Exploratorio.
- **La prueba de amnesia me dio la razón a medias.** El 15% de la mente P era efecto de la población, no del recuerdo: al
  borrar la memoria no cambia nada. En la mente R el recuerdo sí evita muertes por sí solo. El informe usa estos números.
- **Nombre.** Letanía: lo que se sigue diciendo cuando ya nadie lo está escuchando.
