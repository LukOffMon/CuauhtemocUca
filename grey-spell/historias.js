/* Grey~Spell — series de los otros cinco cursos (A1 y A2: 16 episodios cada una) y pares de sonidos de los seis.
   Mismo formato que historias-fr.js. */
GS.hist.pt = { me: 'Diego', nombre: 'Diego em São Paulo', eps: [] };
GS.hist.sv = { me: 'Sofía', nombre: 'Sofía i Stockholm', eps: [] };
GS.hist.ru = { me: 'Daniel', nombre: 'Даниэль в Москве', eps: [] };
GS.hist.de = { me: 'Andrea', nombre: 'Andrea in Berlin', eps: [] };
GS.hist.en = { me: 'Mateo', nombre: 'Mateo in New York', eps: [] };

/* ================= portugués ================= */
GS.H('pt', 'Bem-vindo!', 'Diego llega de Guadalajara a su nuevo departamento en São Paulo.',
`Bia: Oi! Você é o Diego?=¡Hola! ¿Eres Diego?
Diego: Oi! Sou eu. Tudo bem?=¡Hola! Soy yo. ¿Todo bien?
Bia: Tudo ótimo! Eu sou a Bia. Prazer!=¡Todo excelente! Yo soy Bia. ¡Mucho gusto!
Diego: O prazer é meu. Eu sou mexicano.=El gusto es mío. Soy mexicano.
Bia: Que legal! Seja bem-vindo ao Brasil.=¡Qué padre! Bienvenido a Brasil.
Diego: Obrigado, Bia!=¡Gracias, Bia!`,
`¿De dónde es Diego?|De México|De Brasil|De Portugal
¿Quién es Bia?|Quien lo recibe|Su hermana|Su jefa`);
GS.H('pt', 'A foto', 'Bia ve una foto de la familia de Diego.',
`Bia: Quem é essa mulher?=¿Quién es esa mujer?
Diego: É a minha mãe. E este é o meu pai.=Es mi mamá. Y este es mi papá.
Bia: Você tem irmãos?=¿Tienes hermanos?
Diego: Tenho uma irmã. Ela tem vinte anos.=Tengo una hermana. Tiene veinte años.
Bia: Eu tenho três irmãos e um cachorro.=Yo tengo tres hermanos y un perro.
Diego: Que família grande!=¡Qué familia tan grande!`,
`¿Cuántos años tiene la hermana de Diego?|20|12|30
¿Cuántos hermanos tiene Bia?|Tres|Uno|Dos`);
GS.H('pt', 'Na padaria', 'Primer desayuno en la panadería de la esquina.',
`Atendente: Bom dia! O que vai querer?=¡Buenos días! ¿Qué va a querer?
Diego: Bom dia! Eu quero um pão na chapa, por favor.=¡Buenos días! Quiero un pan a la plancha, por favor.
Atendente: E para beber?=¿Y para tomar?
Diego: Um café com leite, sem açúcar.=Un café con leche, sin azúcar.
Atendente: Você não gosta de açúcar?=¿No le gusta el azúcar?
Diego: Gosto, mas prefiro sem.=Sí me gusta, pero lo prefiero sin.`,
`¿Qué toma Diego?|Café con leche|Jugo|Té
¿Cómo lo quiere?|Sin azúcar|Con mucha azúcar|Frío`);
GS.H('pt', 'Que horas são?', 'Diego va tarde a su primera clase.',
`Diego: Bia, que horas são?=Bia, ¿qué hora es?
Bia: São oito e meia.=Son las ocho y media.
Diego: A minha aula é às nove!=¡Mi clase es a las nueve!
Bia: Calma, hoje é domingo.=Tranquilo, hoy es domingo.
Diego: Domingo? Então a aula é amanhã!=¿Domingo? ¡Entonces la clase es mañana!
Bia: Vamos tomar café?=¿Vamos a desayunar?`,
`¿Qué hora es?|Las 8:30|Las 9:00|Las 6:30
¿Por qué no hay clase?|Es domingo|Se canceló|Ya terminó`);
GS.H('pt', 'Cadê o controle?', 'No aparece el control de la tele.',
`Diego: Cadê o controle da TV?=¿Dónde está el control de la tele?
Bia: Está na mesa da sala.=Está en la mesa de la sala.
Diego: Não está. Tem só um livro.=No está. Solo hay un libro.
Bia: Olha embaixo do sofá.=Mira debajo del sofá.
Diego: Achei! Está na cozinha, no micro-ondas.=¡Lo encontré! Está en la cocina, en el microondas.
Bia: No micro-ondas? Que estranho!=¿En el microondas? ¡Qué raro!`,
`¿Dónde estaba el control?|En el microondas|En el sofá|En la mesa
¿Qué hay en la mesa?|Un libro|El control|Nada`);
GS.H('pt', 'A camisa amarela', 'Hoy juega Brasil y Diego necesita camiseta.',
`Diego: Gosto desta camisa amarela.=Me gusta esta camiseta amarilla.
Vendedora: Qual é o seu tamanho?=¿Cuál es su talla?
Diego: Médio. Posso experimentar?=Mediana. ¿Me la puedo probar?
Vendedora: Claro! Ficou muito bonita.=¡Claro! Le quedó muy bonita.
Diego: Quanto custa?=¿Cuánto cuesta?
Vendedora: Cem reais. É barata!=Cien reales. ¡Es barata!`,
`¿De qué color es la camiseta?|Amarilla|Azul|Verde
¿Cuánto cuesta?|100 reales|10 reales|200 reales`);
GS.H('pt', 'Onde fica o museu?', 'Diego busca el MASP en la avenida Paulista.',
`Diego: Com licença, onde fica o museu?=Disculpe, ¿dónde queda el museo?
Senhora: Vai reto e vira à direita.=Vaya derecho y dé vuelta a la derecha.
Diego: É longe?=¿Está lejos?
Senhora: Não, fica a cinco minutos a pé.=No, queda a cinco minutos a pie.
Diego: E onde tem um banco?=¿Y dónde hay un banco?
Senhora: Ao lado da farmácia.=Al lado de la farmacia.`,
`¿Hacia dónde da vuelta?|A la derecha|A la izquierda|No da vuelta
¿Cuánto se tarda?|5 minutos a pie|15 minutos en metro|Una hora`);
GS.H('pt', 'Bom dia, preguiça', 'Bia y Diego comparan sus rutinas.',
`Bia: A que horas você se levanta?=¿A qué hora te levantas?
Diego: Eu me levanto às sete. E você?=Me levanto a las siete. ¿Y tú?
Bia: Às cinco. Eu vou à academia.=A las cinco. Voy al gimnasio.
Diego: Às cinco? Eu ainda estou sonhando!=¿A las cinco? ¡Yo todavía estoy soñando!
Bia: E à noite, eu durmo às dez.=Y en la noche, me duermo a las diez.
Diego: Eu durmo à meia-noite.=Yo me duermo a medianoche.`,
`¿A qué hora se levanta Bia?|A las 5|A las 7|A las 10
¿Qué hace en la mañana?|Va al gimnasio|Trabaja|Duerme`);
GS.H('pt', 'Futebol na praia', 'Fin de semana en la playa de Santos.',
`Bia: Você joga futebol?=¿Juegas futbol?
Diego: Jogo, mas não jogo bem.=Sí juego, pero no juego bien.
Bia: Não tem problema. Vamos jogar na praia!=No hay problema. ¡Vamos a jugar en la playa!
Diego: Prefiro tocar violão.=Prefiero tocar la guitarra.
Bia: Então você toca e a gente joga.=Entonces tú tocas y nosotros jugamos.
Diego: Combinado!=¡Trato hecho!`,
`¿Qué prefiere hacer Diego?|Tocar la guitarra|Nadar|Dormir
¿Dónde van a jugar?|En la playa|En el parque|En la escuela`);
GS.H('pt', 'Garoa', 'São Paulo es famosa por su llovizna.',
`Diego: Está chovendo de novo!=¡Está lloviendo otra vez!
Bia: Isso não é chuva, é garoa.=Eso no es lluvia, es llovizna.
Diego: Está frio e eu não tenho casaco.=Hace frío y no tengo abrigo.
Bia: Leva o meu guarda-chuva.=Llévate mi paraguas.
Diego: No Brasil não faz sempre calor?=¿En Brasil no hace siempre calor?
Bia: No verão, sim. Agora é inverno!=En verano, sí. ¡Ahora es invierno!`,
`¿Qué le presta Bia?|Un paraguas|Un abrigo|Unas botas
¿En qué estación están?|Invierno|Verano|Primavera`);
GS.H('pt', 'Na feira', 'Diego quiere preparar tacos para los amigos de Bia.',
`Vendedor: Olha a fruta fresquinha!=¡Mire la fruta fresquecita!
Diego: Quanto custa este abacate?=¿Cuánto cuesta este aguacate?
Vendedor: Três por dez reais.=Tres por diez reales.
Diego: Está caro! Faz um desconto?=¡Está caro! ¿Me hace un descuento?
Vendedor: Quatro por dez, só para você.=Cuatro por diez, solo para usted.
Diego: Fechado! E aquele limão também.=¡Trato! Y aquel limón también.`,
`¿Cuántos aguacates se lleva por diez reales?|Cuatro|Tres|Dos
¿Qué más compra?|Un limón|Pan|Una piña`);
GS.H('pt', 'Como foi a viagem?', 'Diego volvió de Río de Janeiro.',
`Bia: Como foi a viagem ao Rio?=¿Qué tal el viaje a Río?
Diego: Foi incrível! Visitei o Cristo Redentor.=¡Fue increíble! Visité el Cristo Redentor.
Bia: Você comeu feijoada?=¿Comiste feijoada?
Diego: Comi duas vezes! E dancei samba.=¡Comí dos veces! Y bailé samba.
Bia: Você? Dançou samba?=¿Tú? ¿Bailaste samba?
Diego: Tentei. Caí no chão.=Lo intenté. Me caí al suelo.`,
`¿Qué visitó?|El Cristo Redentor|El Amazonas|Brasilia
¿Qué pasó al bailar?|Se cayó|Ganó un premio|Se aburrió`);
GS.H('pt', 'Na farmácia', 'La caída tuvo consecuencias.',
`Farmacêutica: Boa tarde. O que você tem?=Buenas tardes. ¿Qué tiene?
Diego: Estou com dor nas costas.=Me duele la espalda.
Farmacêutica: Desde quando?=¿Desde cuándo?
Diego: Desde sábado. Fiz uma bobagem.=Desde el sábado. Hice una tontería.
Farmacêutica: Tome este remédio de oito em oito horas.=Tome esta medicina cada ocho horas.
Diego: Posso dançar?=¿Puedo bailar?`,
`¿Qué le duele?|La espalda|La cabeza|El pie
¿Cada cuánto toma la medicina?|Cada 8 horas|Una vez al día|Cada 12 horas`);
GS.H('pt', 'A entrevista', 'Diego busca trabajo como diseñador.',
`Gerente: O que você faz?=¿A qué se dedica?
Diego: Sou designer. Trabalhei dois anos no México.=Soy diseñador. Trabajé dos años en México.
Gerente: Você fala inglês?=¿Habla inglés?
Diego: Falo inglês, espanhol e português.=Hablo inglés, español y portugués.
Gerente: Ótimo. Quando você pode começar?=Excelente. ¿Cuándo puede empezar?
Diego: Vou começar amanhã, se quiser!=¡Voy a empezar mañana, si quiere!`,
`¿Cuál es su profesión?|Diseñador|Maestro|Ingeniero
¿Cuánta experiencia tiene?|Dos años|Un año|Diez años`);
GS.H('pt', 'A prova', 'Diego necesita ayuda con la tarea.',
`Diego: Bia, você pode me ajudar?=Bia, ¿me puedes ayudar?
Bia: Posso. O que você precisa?=Sí puedo. ¿Qué necesitas?
Diego: Preciso estudar para a prova de amanhã.=Necesito estudiar para el examen de mañana.
Bia: Quer estudar na biblioteca?=¿Quieres estudiar en la biblioteca?
Diego: Quero, mas ela fecha às seis.=Sí quiero, pero cierra a las seis.
Bia: Então estudamos em casa, com pipoca.=Entonces estudiamos en casa, con palomitas.`,
`¿Cuándo es el examen?|Mañana|Hoy|El viernes
¿Dónde van a estudiar?|En casa|En la biblioteca|En un café`);
GS.H('pt', 'O rodízio', 'Celebran en una churrasquería.',
`Garçom: Já escolheram?=¿Ya eligieron?
Bia: Queremos o rodízio, por favor.=Queremos el rodizio, por favor.
Diego: Eu nunca provei picanha.=Nunca he probado la picaña.
Garçom: Então vou trazê-la agora mesmo!=¡Entonces se la traigo ahora mismo!
Diego: Está uma delícia! Pode me trazer mais?=¡Está deliciosa! ¿Me puede traer más?
Bia: Deixa um pouco para mim!=¡Déjame un poco!`,
`¿Qué prueba Diego por primera vez?|La picaña|El pescado|La feijoada
¿Le gusta?|Sí, pide más|No|Le parece salada`);

/* ================= sueco ================= */
GS.H('sv', 'Välkommen!', 'Sofía llega de Monterrey a Estocolmo.',
`Erik: Hej! Är du Sofía?=¡Hola! ¿Eres Sofía?
Sofía: Hej! Ja, det är jag.=¡Hola! Sí, soy yo.
Erik: Jag heter Erik. Trevligt att träffas!=Me llamo Erik. ¡Mucho gusto!
Sofía: Detsamma! Jag kommer från Mexiko.=¡Igualmente! Vengo de México.
Erik: Vad roligt! Välkommen till Sverige!=¡Qué bien! ¡Bienvenida a Suecia!
Sofía: Tack så mycket!=¡Muchas gracias!`,
`¿De dónde viene Sofía?|De México|De España|De Suecia
¿Cómo se llama él?|Erik|Lars|Olle`);
GS.H('sv', 'Min familj', 'Sofía enseña una foto de su familia.',
`Erik: Är det din familj?=¿Es tu familia?
Sofía: Ja, det är min mamma och min pappa.=Sí, son mi mamá y mi papá.
Erik: Har du syskon?=¿Tienes hermanos?
Sofía: Ja, jag har en bror. Har du barn?=Sí, tengo un hermano. ¿Tienes hijos?
Erik: Nej, men jag har en katt.=No, pero tengo un gato.
Sofía: Vad heter katten?=¿Cómo se llama el gato?`,
`¿Cuántos hermanos tiene Sofía?|Uno|Dos|Ninguno
¿Qué mascota tiene Erik?|Un gato|Un perro|Un pez`);
GS.H('sv', 'Fika', 'La pausa sagrada: café y pan dulce.',
`Erik: Vill du ha kaffe?=¿Quieres café?
Sofía: Ja tack! Med mjölk.=¡Sí, gracias! Con leche.
Erik: Här är en kanelbulle också.=Aquí tienes también un rollo de canela.
Sofía: Den är jättegod!=¡Está riquísimo!
Erik: Vi dricker kaffe varje dag klockan tre.=Tomamos café todos los días a las tres.
Sofía: Jag älskar Sverige!=¡Amo Suecia!`,
`¿Cómo quiere el café?|Con leche|Con azúcar|Solo
¿Qué comen?|Un rollo de canela|Un pastel|Un sándwich`);
GS.H('sv', 'Vad är klockan?', 'En sueco, «halv nio» son las ocho y media.',
`Sofía: Ursäkta, vad är klockan?=Disculpa, ¿qué hora es?
Erik: Den är halv nio.=Son las ocho y media.
Sofía: Halv nio? Är det nio och en halv?=¿«Halv nio»? ¿Son las nueve y media?
Erik: Nej, det är åtta och trettio!=¡No, son las ocho y treinta!
Sofía: Bra! Bussen går klockan nio.=¡Qué bueno! El autobús sale a las nueve.
Erik: Då har du tid för kaffe.=Entonces tienes tiempo para un café.`,
`¿Qué hora es «halv nio»?|8:30|9:30|9:00
¿A qué hora sale el autobús?|A las 9|A las 8|A las 9:30`);
GS.H('sv', 'Var är mobilen?', 'Sofía perdió su celular en casa.',
`Sofía: Var är min mobil?=¿Dónde está mi celular?
Erik: Ligger den på bordet?=¿Está sobre la mesa?
Sofía: Nej, det finns bara en bok där.=No, ahí solo hay un libro.
Erik: Titta under sängen.=Busca debajo de la cama.
Sofía: Den är i badrummet!=¡Está en el baño!
Erik: Bra! Nu kan vi gå.=¡Bien! Ya podemos irnos.`,
`¿Dónde estaba?|En el baño|Debajo de la cama|Sobre la mesa
¿Qué hay sobre la mesa?|Un libro|El celular|Una taza`);
GS.H('sv', 'En varm jacka', 'Es noviembre y Sofía solo tiene un suéter.',
`Sofía: Jag behöver en varm jacka.=Necesito una chamarra calientita.
Expediten: Vilken färg vill du ha?=¿Qué color quieres?
Sofía: Den röda är fin.=La roja está bonita.
Expediten: Vilken storlek har du?=¿Qué talla eres?
Sofía: Medium. Vad kostar den?=Mediana. ¿Cuánto cuesta?
Expediten: Den kostar niohundra kronor.=Cuesta novecientas coronas.`,
`¿Qué color le gusta?|Rojo|Azul|Negro
¿Cuánto cuesta?|900 coronas|90 coronas|500 coronas`);
GS.H('sv', 'Var ligger stationen?', 'Sofía busca el metro.',
`Sofía: Ursäkta, var ligger tunnelbanan?=Disculpe, ¿dónde queda el metro?
Mannen: Gå rakt fram och sväng till höger.=Siga derecho y dé vuelta a la derecha.
Sofía: Är det långt?=¿Está lejos?
Mannen: Nej, det tar fem minuter.=No, toma cinco minutos.
Sofía: Vilken linje går till Gamla stan?=¿Qué línea va a Gamla stan?
Mannen: Den gröna linjen.=La línea verde.`,
`¿Hacia dónde da vuelta?|A la derecha|A la izquierda|Hacia atrás
¿Qué línea toma?|La verde|La roja|La azul`);
GS.H('sv', 'Tidigt på morgonen', 'Rutinas a menos diez grados.',
`Erik: När går du upp?=¿A qué hora te levantas?
Sofía: Jag går upp klockan sju. Och du?=Me levanto a las siete. ¿Y tú?
Erik: Klockan fem. Jag springer varje morgon.=A las cinco. Corro todas las mañanas.
Sofía: I snön?=¿En la nieve?
Erik: Ja! Sedan duschar jag och äter frukost.=¡Sí! Luego me baño y desayuno.
Sofía: Jag lägger mig igen.=Yo me vuelvo a acostar.`,
`¿Qué hace Erik cada mañana?|Corre|Nada|Lee
¿A qué hora se levanta Sofía?|A las 7|A las 5|A las 9`);
GS.H('sv', 'Vad gör du på helgen?', 'Planes para el fin de semana.',
`Erik: Vad gör du på helgen?=¿Qué haces el fin de semana?
Sofía: Jag vill inte stanna hemma.=No quiero quedarme en casa.
Erik: Tycker du om att åka skidor?=¿Te gusta esquiar?
Sofía: Jag vet inte, jag har aldrig provat!=¡No sé, nunca he probado!
Erik: Då åker vi till fjällen!=¡Entonces vamos a las montañas!
Sofía: Hjälp!=¡Auxilio!`,
`¿Qué propone Erik?|Esquiar|Ir al cine|Quedarse en casa
¿Sofía ha esquiado?|Nunca|Muchas veces|Una vez`);
GS.H('sv', 'Det snöar!', 'La primera nevada de Sofía.',
`Sofía: Titta, det snöar!=¡Mira, está nevando!
Erik: Ja, det är vinter nu.=Sí, ya es invierno.
Sofía: Det är minus tio grader!=¡Estamos a menos diez grados!
Erik: Det finns inget dåligt väder.=No existe el mal clima.
Sofía: Vad menar du?=¿Qué quieres decir?
Erik: Bara dåliga kläder!=¡Solo ropa inadecuada!`,
`¿Qué temperatura hace?|−10 °C|−2 °C|10 °C
¿Qué dice el refrán sueco?|No hay mal clima, solo mala ropa|El invierno es corto|La nieve trae suerte`);
GS.H('sv', 'I affären', 'Compras para la cena.',
`Sofía: Jag letar efter osten.=Busco el queso.
Expediten: Osten är där borta, bredvid mjölken.=El queso está allá, junto a la leche.
Sofía: Tack! Hur mycket kostar äpplena?=¡Gracias! ¿Cuánto cuestan las manzanas?
Expediten: Tjugo kronor kilot.=Veinte coronas el kilo.
Sofía: Jag tar två kilo.=Me llevo dos kilos.
Expediten: Vill du ha en påse?=¿Quieres una bolsa?`,
`¿Dónde está el queso?|Junto a la leche|Junto al pan|En la entrada
¿Cuántos kilos de manzana lleva?|Dos|Uno|Veinte`);
GS.H('sv', 'Resan till Göteborg', 'Sofía viajó en tren.',
`Erik: Hur var resan till Göteborg?=¿Qué tal el viaje a Gotemburgo?
Sofía: Den var bra! Jag åkte tåg.=¡Estuvo bien! Fui en tren.
Erik: Vad gjorde du där?=¿Qué hiciste ahí?
Sofía: Jag besökte ett museum och åt räkor.=Visité un museo y comí camarones.
Erik: Regnade det?=¿Llovió?
Sofía: Hela tiden!=¡Todo el tiempo!`,
`¿Cómo viajó?|En tren|En autobús|En avión
¿Qué comió?|Camarones|Carne|Sopa`);
GS.H('sv', 'Hos läkaren', 'Demasiada lluvia en Gotemburgo.',
`Läkaren: Hej! Hur mår du?=¡Hola! ¿Cómo te sientes?
Sofía: Jag mår inte bra. Jag har ont i halsen.=No me siento bien. Me duele la garganta.
Läkaren: Har du haft feber?=¿Has tenido fiebre?
Sofía: Ja, sedan i går.=Sí, desde ayer.
Läkaren: Du måste vila och dricka mycket vatten.=Tienes que descansar y tomar mucha agua.
Sofía: Får jag dricka kaffe?=¿Puedo tomar café?`,
`¿Qué le duele?|La garganta|El estómago|La espalda
¿Qué le recomienda el médico?|Descansar y tomar agua|Correr|Tomar café`);
GS.H('sv', 'Jobbintervjun', 'Entrevista en una empresa de videojuegos.',
`Chefen: Vad arbetar du med?=¿En qué trabajas?
Sofía: Jag är programmerare.=Soy programadora.
Chefen: Hur länge har du bott i Sverige?=¿Cuánto tiempo llevas viviendo en Suecia?
Sofía: Jag har bott här i ett år.=Llevo un año viviendo aquí.
Chefen: Du talar mycket bra svenska!=¡Hablas muy bien sueco!
Sofía: Tack! Jag ska lära mig mer.=¡Gracias! Voy a aprender más.`,
`¿A qué se dedica Sofía?|Es programadora|Es maestra|Es médica
¿Cuánto lleva en Suecia?|Un año|Un mes|Tres años`);
GS.H('sv', 'Provet', 'Sofía estudia para su examen de sueco.',
`Sofía: Kan du hjälpa mig?=¿Me puedes ayudar?
Erik: Ja, vad måste du göra?=Sí, ¿qué tienes que hacer?
Sofía: Jag måste läsa hela boken i kväll.=Tengo que leer todo el libro hoy en la noche.
Erik: Hela boken? När är provet?=¿Todo el libro? ¿Cuándo es el examen?
Sofía: I morgon klockan åtta.=Mañana a las ocho.
Erik: Då ska jag koka kaffe.=Entonces voy a preparar café.`,
`¿Qué tiene que hacer Sofía?|Leer todo el libro|Escribir una carta|Cocinar
¿Cuándo es el examen?|Mañana a las 8|Hoy a las 8|El lunes`);
GS.H('sv', 'Köttbullar', 'Cena para celebrar.',
`Servitören: Vad vill ni beställa?=¿Qué quieren ordenar?
Sofía: Jag vill gärna ha köttbullar.=Me gustaría pedir albóndigas.
Servitören: Med potatismos och lingon?=¿Con puré de papa y arándanos rojos?
Sofía: Ja tack! Kan du ge mig menyn också?=¡Sí, gracias! ¿Me puedes dar también el menú?
Erik: Hon klarade provet i dag!=¡Hoy pasó su examen!
Servitören: Grattis! Kaffet bjuder vi på.=¡Felicidades! El café va por nuestra cuenta.`,
`¿Qué pide Sofía?|Albóndigas|Salmón|Sopa
¿Qué celebran?|Que pasó el examen|Su cumpleaños|Un trabajo nuevo`);

/* ================= ruso ================= */
GS.H('ru', 'Привет!', 'Daniel llega de Puebla a Moscú.',
`Анна: Привет! Ты Даниэль?=¡Hola! ¿Eres Daniel?
Daniel: Да, привет! Как тебя зовут?=¡Sí, hola! ¿Cómo te llamas?
Анна: Меня зовут Анна. Очень приятно!=Me llamo Anna. ¡Mucho gusto!
Daniel: Очень приятно! Я из Мексики.=¡Mucho gusto! Soy de México.
Анна: Как дела?=¿Cómo estás?
Daniel: Хорошо, спасибо!=¡Bien, gracias!`,
`¿De dónde es Daniel?|De México|De Rusia|De España
¿Cómo está Daniel?|Bien|Mal|Cansado`);
GS.H('ru', 'Моя семья', 'Anna ve una foto.',
`Анна: Кто это?=¿Quién es?
Daniel: Это моя мама, а это мой папа.=Es mi mamá, y este es mi papá.
Анна: У тебя есть брат?=¿Tienes un hermano?
Daniel: Нет, у меня есть сестра.=No, tengo una hermana.
Анна: Как её зовут?=¿Cómo se llama?
Daniel: Её зовут Лусия.=Se llama Lucía.`,
`¿Qué tiene Daniel?|Una hermana|Un hermano|Dos hermanos
¿Cómo se llama ella?|Lucía|Anna|María`);
GS.H('ru', 'Чай или кофе?', 'En la cocina de Anna.',
`Анна: Ты хочешь чай или кофе?=¿Quieres té o café?
Daniel: Чай, пожалуйста.=Té, por favor.
Анна: Ты любишь борщ?=¿Te gusta el borsch?
Daniel: Я не знаю. Что это?=No sé. ¿Qué es?
Анна: Это суп. Я люблю борщ!=Es una sopa. ¡Me encanta el borsch!
Daniel: Очень вкусно!=¡Muy rico!`,
`¿Qué toma Daniel?|Té|Café|Agua
¿Qué es el borsch?|Una sopa|Un pan|Una bebida`);
GS.H('ru', 'Который час?', 'Daniel tiene clase.',
`Daniel: Анна, который час?=Anna, ¿qué hora es?
Анна: Сейчас девять часов.=Son las nueve.
Daniel: Мой урок в десять!=¡Mi clase es a las diez!
Анна: А какой сегодня день?=¿Y qué día es hoy?
Daniel: Сегодня понедельник.=Hoy es lunes.
Анна: Тогда иди быстро!=¡Entonces ve rápido!`,
`¿A qué hora es la clase?|A las 10|A las 9|A las 12
¿Qué día es?|Lunes|Martes|Domingo`);
GS.H('ru', 'Где мой паспорт?', 'Pánico en el departamento.',
`Daniel: Где мой паспорт?=¿Dónde está mi pasaporte?
Анна: Он на столе?=¿Está en la mesa?
Daniel: Нет. На столе книга.=No. En la mesa hay un libro.
Анна: А в комнате?=¿Y en el cuarto?
Daniel: Вот он! Он в холодильнике.=¡Aquí está! Está en el refrigerador.
Анна: В холодильнике? Почему?=¿En el refrigerador? ¿Por qué?`,
`¿Dónde estaba el pasaporte?|En el refrigerador|En la mesa|En el cuarto
¿Qué hay en la mesa?|Un libro|El pasaporte|Té`);
GS.H('ru', 'Тёплая шапка', 'Daniel necesita un gorro.',
`Daniel: Я хочу тёплую шапку.=Quiero un gorro calientito.
Продавец: Вот красная шапка.=Aquí hay un gorro rojo.
Daniel: Красивая! А чёрная есть?=¡Bonito! ¿Y hay negro?
Продавец: Да, вот чёрная.=Sí, aquí está el negro.
Daniel: Сколько стоит?=¿Cuánto cuesta?
Продавец: Тысяча рублей.=Mil rublos.`,
`¿Qué color pide Daniel?|Negro|Azul|Blanco
¿Cuánto cuesta?|1000 rublos|100 rublos|500 rublos`);
GS.H('ru', 'Где метро?', 'Daniel busca la estación más bella del mundo.',
`Daniel: Извините, где метро?=Disculpe, ¿dónde está el metro?
Женщина: Идите прямо, потом направо.=Vaya derecho, luego a la derecha.
Daniel: Это далеко?=¿Está lejos?
Женщина: Нет, пять минут.=No, cinco minutos.
Daniel: Большое спасибо!=¡Muchas gracias!
Женщина: Пожалуйста! Куда вы идёте?=¡De nada! ¿A dónde va?`,
`¿Cuánto falta para llegar?|5 minutos|15 minutos|Una hora
¿Hacia dónde da vuelta?|A la derecha|A la izquierda|No da vuelta`);
GS.H('ru', 'Мой день', 'Anna pregunta por la rutina de Daniel.',
`Анна: Когда ты просыпаешься?=¿Cuándo te despiertas?
Daniel: Я просыпаюсь в семь часов.=Me despierto a las siete.
Анна: А что ты делаешь потом?=¿Y qué haces después?
Daniel: Я завтракаю и иду в университет.=Desayuno y voy a la universidad.
Анна: А вечером?=¿Y en la noche?
Daniel: Вечером я учу русский язык!=¡En la noche estudio ruso!`,
`¿A qué hora se despierta?|A las 7|A las 6|A las 8
¿Qué hace en la noche?|Estudia ruso|Sale a correr|Trabaja`);
GS.H('ru', 'Ты играешь в футбол?', 'Planes para el sábado.',
`Анна: Ты играешь в футбол?=¿Juegas futbol?
Daniel: Нет, я играю на гитаре.=No, toco la guitarra.
Анна: Здорово! А я играю в шахматы.=¡Genial! Yo juego ajedrez.
Daniel: Это трудно?=¿Es difícil?
Анна: Нет, это интересно.=No, es interesante.
Daniel: Тогда давай играть!=¡Entonces vamos a jugar!`,
`¿Qué toca Daniel?|La guitarra|El piano|El violín
¿A qué juega Anna?|Ajedrez|Futbol|Tenis`);
GS.H('ru', 'Мне холодно', 'Enero en Moscú.',
`Daniel: Мне холодно!=¡Tengo frío!
Анна: Сегодня минус двадцать.=Hoy estamos a menos veinte.
Daniel: Идёт снег. Очень красиво!=Está nevando. ¡Qué bonito!
Анна: А какая погода в Мексике?=¿Y cómo está el clima en México?
Daniel: В Мексике тепло.=En México hace calorcito.
Анна: Я хочу в Мексику!=¡Quiero ir a México!`,
`¿Qué temperatura hace?|−20 °C|−12 °C|20 °C
¿A dónde quiere ir Anna?|A México|A Siberia|A su casa`);
GS.H('ru', 'На рынке', 'Compras para un guacamole en Moscú.',
`Продавец: Здравствуйте! Что вы хотите?=¡Buenos días! ¿Qué quiere?
Daniel: У вас есть авокадо?=¿Tiene aguacates?
Продавец: Да, есть. Сколько?=Sí, hay. ¿Cuántos?
Daniel: Три авокадо и килограмм помидоров.=Tres aguacates y un kilo de jitomates.
Продавец: Шестьсот рублей.=Seiscientos rublos.
Daniel: Это дорого!=¡Es caro!`,
`¿Cuántos aguacates pide?|Tres|Seis|Dos
¿Qué opina del precio?|Es caro|Es barato|Está bien`);
GS.H('ru', 'Поездка в Петербург', 'Daniel fue a San Petersburgo.',
`Анна: Где ты был?=¿Dónde estabas?
Daniel: Я был в Петербурге.=Estuve en San Petersburgo.
Анна: Что ты видел?=¿Qué viste?
Daniel: Я видел Эрмитаж. Я много гулял.=Vi el Hermitage. Caminé mucho.
Анна: Тебе понравилось?=¿Te gustó?
Daniel: Да, очень! Но я потерял шапку.=¡Sí, mucho! Pero perdí el gorro.`,
`¿Qué visitó?|El Hermitage|El Kremlin|El Bolshói
¿Qué perdió?|El gorro|El pasaporte|El boleto`);
GS.H('ru', 'У меня болит горло', 'Sin gorro a −20 °C…',
`Врач: Здравствуйте. Что у вас болит?=Buenos días. ¿Qué le duele?
Daniel: У меня болит горло.=Me duele la garganta.
Врач: У вас есть температура?=¿Tiene fiebre?
Daniel: Да, тридцать восемь.=Sí, treinta y ocho.
Врач: Пейте чай с мёдом и отдыхайте.=Tome té con miel y descanse.
Daniel: Спасибо, доктор.=Gracias, doctor.`,
`¿Qué le duele?|La garganta|La cabeza|La mano
¿Qué debe tomar?|Té con miel|Café|Jugo`);
GS.H('ru', 'Кем ты будешь?', 'Hablan del futuro.',
`Анна: Кем ты работаешь?=¿En qué trabajas?
Daniel: Я студент, но я буду инженером.=Soy estudiante, pero voy a ser ingeniero.
Анна: Ты будешь работать в Москве?=¿Vas a trabajar en Moscú?
Daniel: Может быть. А ты?=Tal vez. ¿Y tú?
Анна: Я врач. Я работаю в больнице.=Soy médica. Trabajo en un hospital.
Daniel: Это важная работа.=Es un trabajo importante.`,
`¿Qué será Daniel?|Ingeniero|Médico|Maestro
¿Dónde trabaja Anna?|En un hospital|En una escuela|En un banco`);
GS.H('ru', 'Экзамен', 'Mañana hay examen.',
`Daniel: Анна, ты можешь мне помочь?=Anna, ¿me puedes ayudar?
Анна: Да, могу. Что случилось?=Sí puedo. ¿Qué pasó?
Daniel: Завтра экзамен. Мне надо учиться.=Mañana hay examen. Tengo que estudiar.
Анна: Ты хочешь читать или писать?=¿Quieres leer o escribir?
Daniel: Я хочу говорить!=¡Quiero hablar!
Анна: Отлично! Начнём.=¡Excelente! Empecemos.`,
`¿Cuándo es el examen?|Mañana|Hoy|El lunes
¿Qué quiere practicar Daniel?|Hablar|Leer|Escribir`);
GS.H('ru', 'В ресторане', 'Celebran en un restaurante georgiano.',
`Официант: Добрый вечер! Что вам принести?=¡Buenas noches! ¿Qué les traigo?
Daniel: Принесите мне хачапури, пожалуйста.=Tráigame un jachapuri, por favor.
Анна: А мне салат и воду.=Y a mí una ensalada y agua.
Daniel: Как вкусно! Мне очень нравится.=¡Qué rico! Me gusta mucho.
Анна: За твой экзамен!=¡Por tu examen!
Daniel: Счёт, пожалуйста. Я плачу!=La cuenta, por favor. ¡Yo pago!`,
`¿Qué pide Anna?|Ensalada y agua|Jachapuri|Sopa
¿Quién paga?|Daniel|Anna|El mesero`);

/* ================= alemán ================= */
GS.H('de', 'Willkommen!', 'Andrea llega de Querétaro a su WG (departamento compartido) en Berlín.',
`Jonas: Hallo! Bist du Andrea?=¡Hola! ¿Eres Andrea?
Andrea: Hallo! Ja, ich bin Andrea.=¡Hola! Sí, soy Andrea.
Jonas: Freut mich! Ich heiße Jonas.=¡Mucho gusto! Me llamo Jonas.
Andrea: Freut mich auch. Ich komme aus Mexiko.=El gusto es mío. Vengo de México.
Jonas: Super! Wie geht es dir?=¡Genial! ¿Cómo estás?
Andrea: Gut, danke! Ich bin nur müde.=¡Bien, gracias! Solo estoy cansada.`,
`¿De dónde viene Andrea?|De México|De Alemania|De Chile
¿Cómo está?|Bien, pero cansada|Enferma|Enojada`);
GS.H('de', 'Das Foto', 'Jonas ve una foto en el refri.',
`Jonas: Ist das deine Familie?=¿Es tu familia?
Andrea: Ja, das sind meine Eltern.=Sí, son mis papás.
Jonas: Hast du Geschwister?=¿Tienes hermanos?
Andrea: Ich habe einen Bruder. Er ist zehn.=Tengo un hermano. Tiene diez años.
Jonas: Ich habe eine Schwester und eine Katze.=Yo tengo una hermana y una gata.
Andrea: Wie heißt die Katze?=¿Cómo se llama la gata?`,
`¿Cuántos años tiene el hermano?|10|2|20
¿Qué mascota tiene Jonas?|Una gata|Un perro|Un pájaro`);
GS.H('de', 'Beim Bäcker', 'La panadería alemana, territorio serio.',
`Verkäuferin: Guten Morgen! Was möchten Sie?=¡Buenos días! ¿Qué desea?
Andrea: Guten Morgen! Ich möchte zwei Brötchen, bitte.=¡Buenos días! Quisiera dos panecillos, por favor.
Verkäuferin: Sonst noch etwas?=¿Algo más?
Andrea: Einen Kaffee mit Milch.=Un café con leche.
Verkäuferin: Das macht vier Euro fünfzig.=Son cuatro euros con cincuenta.
Andrea: Bitte schön. Einen schönen Tag!=Aquí tiene. ¡Que tenga buen día!`,
`¿Cuántos panecillos compra?|Dos|Uno|Cuatro
¿Cuánto paga?|4.50 €|5.40 €|4.15 €`);
GS.H('de', 'Halb vier', 'En alemán, «halb vier» son las tres y media. Andrea lo aprende a la mala.',
`Andrea: Wie spät ist es?=¿Qué hora es?
Jonas: Es ist halb vier.=Son las tres y media.
Andrea: Gut, mein Termin ist um vier Uhr dreißig.=Bien, mi cita es a las cuatro treinta.
Jonas: Du hast also noch eine Stunde.=Entonces todavía tienes una hora.
Andrea: Welcher Tag ist heute?=¿Qué día es hoy?
Jonas: Heute ist Mittwoch.=Hoy es miércoles.`,
`¿Qué hora es «halb vier»?|3:30|4:30|4:00
¿Qué día es?|Miércoles|Lunes|Viernes`);
GS.H('de', 'Wo ist mein Schlüssel?', 'Andrea busca su llave.',
`Andrea: Wo ist mein Schlüssel?=¿Dónde está mi llave?
Jonas: Liegt er auf dem Tisch?=¿Está sobre la mesa?
Andrea: Nein, ich sehe nur einen Apfel.=No, solo veo una manzana.
Jonas: Und im Bad?=¿Y en el baño?
Andrea: Ich habe den Schlüssel! Er war im Kühlschrank.=¡Tengo la llave! Estaba en el refri.
Jonas: Im Kühlschrank? Typisch!=¿En el refri? ¡Típico!`,
`¿Dónde estaba la llave?|En el refri|En el baño|Sobre la mesa
¿Qué hay en la mesa?|Una manzana|La llave|Un libro`);
GS.H('de', 'Die blaue Jacke', 'Compras para el invierno.',
`Andrea: Ich suche eine warme Jacke.=Busco una chamarra calientita.
Verkäufer: Welche Größe haben Sie?=¿Qué talla es?
Andrea: Größe achtunddreißig.=Talla treinta y ocho.
Verkäufer: Diese blaue Jacke ist sehr schön.=Esta chamarra azul es muy bonita.
Andrea: Ja! Und die Schuhe sind auch toll.=¡Sí! Y los zapatos también están increíbles.
Verkäufer: Die Schuhe kosten neunzig Euro.=Los zapatos cuestan noventa euros.`,
`¿De qué color es la chamarra?|Azul|Negra|Roja
¿Cuánto cuestan los zapatos?|90 €|19 €|38 €`);
GS.H('de', 'Zum Museum', 'Andrea va a la Isla de los Museos.',
`Andrea: Entschuldigung, wie komme ich zum Museum?=Disculpe, ¿cómo llego al museo?
Mann: Gehen Sie geradeaus und dann links.=Siga derecho y luego a la izquierda.
Andrea: Ist es weit?=¿Está lejos?
Mann: Nein, nur zehn Minuten zu Fuß.=No, solo diez minutos a pie.
Andrea: Fährt auch ein Bus?=¿También pasa un autobús?
Mann: Ja, der Bus Nummer hundert.=Sí, el autobús número cien.`,
`¿Cuánto se tarda a pie?|10 minutos|100 minutos|2 minutos
¿Qué autobús va al museo?|El 100|El 10|El 200`);
GS.H('de', 'Ich stehe früh auf', 'Rutinas en la WG.',
`Jonas: Wann stehst du auf?=¿A qué hora te levantas?
Andrea: Ich stehe um sieben Uhr auf. Und du?=Me levanto a las siete. ¿Y tú?
Jonas: Um sechs. Ich gehe zuerst joggen.=A las seis. Primero salgo a correr.
Andrea: Und wann kaufst du ein?=¿Y cuándo haces las compras?
Jonas: Am Samstag. Am Sonntag ist alles zu!=El sábado. ¡El domingo todo está cerrado!
Andrea: Alles? Oh nein!=¿Todo? ¡Ay, no!`,
`¿Qué hace Jonas a las seis?|Sale a correr|Desayuna|Trabaja
¿Qué pasa el domingo?|Todo está cerrado|Hay descuentos|Trabajan`);
GS.H('de', 'Am Wochenende', 'Planes de fin de semana.',
`Jonas: Was machst du gern?=¿Qué te gusta hacer?
Andrea: Ich spiele gern Gitarre.=Me gusta tocar la guitarra.
Jonas: Spielst du auch Fußball?=¿También juegas futbol?
Andrea: Nein, ich spiele nicht gern Fußball.=No, no me gusta jugar futbol.
Jonas: Dann gehen wir ins Kino!=¡Entonces vamos al cine!
Andrea: Gute Idee! Aber ich habe kein Geld.=¡Buena idea! Pero no tengo dinero.`,
`¿Qué le gusta a Andrea?|Tocar la guitarra|El futbol|Cocinar
¿Cuál es el problema?|No tiene dinero|Está enferma|El cine está cerrado`);
GS.H('de', 'So ein Wetter!', 'Noviembre en Berlín.',
`Andrea: Es regnet schon wieder!=¡Está lloviendo otra vez!
Jonas: Im November regnet es immer.=En noviembre siempre llueve.
Andrea: Mir ist kalt.=Tengo frío.
Jonas: Nimm meinen Schal. Morgen schneit es.=Toma mi bufanda. Mañana va a nevar.
Andrea: Schnee? Ich habe noch nie Schnee gesehen!=¿Nieve? ¡Nunca he visto la nieve!
Jonas: Dann wird es ein schöner Tag.=Entonces será un día bonito.`,
`¿Qué va a pasar mañana?|Va a nevar|Va a hacer sol|Va a llover
¿Qué le presta Jonas?|Una bufanda|Un paraguas|Un gorro`);
GS.H('de', 'Auf dem Markt', 'Aguacates en el mercado turco de Kreuzberg.',
`Verkäufer: Bitte schön, was darf es sein?=Dígame, ¿qué le doy?
Andrea: Ich möchte drei Avocados.=Quisiera tres aguacates.
Verkäufer: Diese hier sind reif.=Estos de aquí están maduros.
Andrea: Was kosten diese Tomaten?=¿Cuánto cuestan estos jitomates?
Verkäufer: Zwei Euro das Kilo.=Dos euros el kilo.
Andrea: Dann nehme ich ein Kilo.=Entonces me llevo un kilo.`,
`¿Cuántos aguacates quiere?|Tres|Dos|Cinco
¿Cuánto cuesta el kilo de jitomate?|2 €|3 €|12 €`);
GS.H('de', 'Eine Reise nach Hamburg', 'Andrea cuenta su viaje.',
`Jonas: Was hast du am Wochenende gemacht?=¿Qué hiciste el fin de semana?
Andrea: Ich habe Hamburg besucht.=Visité Hamburgo.
Jonas: Hast du den Hafen gesehen?=¿Viste el puerto?
Andrea: Ja, und ich habe Fisch gegessen.=Sí, y comí pescado.
Jonas: Hat es dir gefallen?=¿Te gustó?
Andrea: Sehr! Aber ich habe meinen Schal vergessen.=¡Mucho! Pero olvidé mi bufanda.`,
`¿Qué ciudad visitó?|Hamburgo|Múnich|Colonia
¿Qué olvidó?|La bufanda|El boleto|El celular`);
GS.H('de', 'Beim Arzt', 'Sin bufanda en Hamburgo…',
`Ärztin: Guten Tag. Was fehlt Ihnen?=Buenos días. ¿Qué le pasa?
Andrea: Ich habe Halsschmerzen und Fieber.=Tengo dolor de garganta y fiebre.
Ärztin: Seit wann?=¿Desde cuándo?
Andrea: Seit gestern. Ich bin am Hafen spazieren gegangen.=Desde ayer. Salí a pasear por el puerto.
Ärztin: Sind Sie lange dort geblieben?=¿Se quedó mucho tiempo ahí?
Andrea: Ja, drei Stunden im Regen.=Sí, tres horas bajo la lluvia.`,
`¿Desde cuándo está enferma?|Desde ayer|Desde hace una semana|Desde hoy
¿Cuánto tiempo estuvo bajo la lluvia?|Tres horas|Una hora|Todo el día`);
GS.H('de', 'Das Vorstellungsgespräch', 'Entrevista en una empresa de ingeniería.',
`Chefin: Was sind Sie von Beruf?=¿Cuál es su profesión?
Andrea: Ich bin Ingenieurin.=Soy ingeniera.
Chefin: Können Sie auch am Freitag arbeiten?=¿También puede trabajar los viernes?
Andrea: Ja, aber ich muss um vier Uhr gehen.=Sí, pero tengo que irme a las cuatro.
Chefin: Kein Problem. Wann wollen Sie anfangen?=No hay problema. ¿Cuándo quiere empezar?
Andrea: Ich kann am Montag anfangen.=Puedo empezar el lunes.`,
`¿Qué profesión tiene?|Ingeniera|Médica|Maestra
¿Cuándo puede empezar?|El lunes|El viernes|Mañana`);
GS.H('de', 'Die Prüfung', 'Andrea prepara su examen de alemán.',
`Andrea: Kannst du mir helfen?=¿Me puedes ayudar?
Jonas: Klar! Was ist los?=¡Claro! ¿Qué pasa?
Andrea: Ich verstehe den Dativ nicht.=No entiendo el dativo.
Jonas: Du lernst mit dem Buch, richtig?=Estudias con el libro, ¿verdad?
Andrea: Ja, mit dem Buch und mit der App.=Sí, con el libro y con la app.
Jonas: Siehst du? Das war schon Dativ!=¿Ves? ¡Eso ya era dativo!`,
`¿Qué no entiende Andrea?|El dativo|El pasado|Los números
¿Qué le demuestra Jonas?|Que ya lo usa bien|Que debe rendirse|Que el libro está mal`);
GS.H('de', 'Im Restaurant', 'Celebran en un restaurante de Kreuzberg.',
`Kellner: Haben Sie schon gewählt?=¿Ya eligieron?
Andrea: Ich nehme das Schnitzel, bitte.=Voy a pedir el schnitzel, por favor.
Kellner: Und für Sie?=¿Y para usted?
Jonas: Für mich die Suppe. Kannst du mir das Brot geben?=Para mí la sopa. ¿Me puedes dar el pan?
Andrea: Hier. Das Schnitzel ist riesig!=Ten. ¡El schnitzel es enorme!
Jonas: Wir möchten bitte zahlen. Zusammen!=Queremos pagar, por favor. ¡Todo junto!`,
`¿Qué pide Andrea?|Schnitzel|Sopa|Ensalada
¿Cómo pagan?|Todo junto|Por separado|No pagan`);

/* ================= inglés ================= */
GS.H('en', 'Welcome!', 'Mateo llega de la Ciudad de México a su departamento en Queens.',
`Zoe: Hi! Are you Mateo?=¡Hola! ¿Eres Mateo?
Mateo: Hi! Yes, I am.=¡Hola! Sí, soy yo.
Zoe: Nice to meet you! I'm Zoe.=¡Mucho gusto! Soy Zoe.
Mateo: Nice to meet you too. I'm from Mexico.=Igualmente. Soy de México.
Zoe: Awesome! How are you?=¡Genial! ¿Cómo estás?
Mateo: I'm tired, but I'm happy to be here.=Estoy cansado, pero feliz de estar aquí.`,
`¿De dónde es Mateo?|De México|De Estados Unidos|De Colombia
¿Cómo está?|Cansado, pero feliz|Triste|Enojado`);
GS.H('en', 'The Photo', 'Zoe ve la foto de fondo del celular de Mateo.',
`Zoe: Is that your family?=¿Esa es tu familia?
Mateo: Yes. This is my mom, and this is my dad.=Sí. Esta es mi mamá y este es mi papá.
Zoe: Do you have any brothers or sisters?=¿Tienes hermanos o hermanas?
Mateo: I have an older sister. She has a baby.=Tengo una hermana mayor. Tiene un bebé.
Zoe: So you're an uncle!=¡Entonces eres tío!
Mateo: Yes! He's six months old.=¡Sí! Tiene seis meses.`,
`¿Quién tiene un bebé?|La hermana de Mateo|Zoe|La mamá de Mateo
¿Cuántos meses tiene el bebé?|Seis|Dos|Diez`);
GS.H('en', 'Bagels', 'Desayuno típico de Nueva York.',
`Cashier: Good morning! What can I get you?=¡Buenos días! ¿Qué te sirvo?
Mateo: Can I have a bagel with cheese, please?=¿Me da un bagel con queso, por favor?
Cashier: Sure. Anything to drink?=Claro. ¿Algo de tomar?
Mateo: A small coffee with milk.=Un café chico con leche.
Cashier: For here or to go?=¿Para aquí o para llevar?
Mateo: To go, please. Thanks!=Para llevar, por favor. ¡Gracias!`,
`¿Qué pide de comer?|Un bagel con queso|Huevos|Una dona
¿Es para llevar?|Sí|No, para comer ahí|No lo dice`);
GS.H('en', 'What Time Is It?', 'Mateo tiene su primera clase.',
`Mateo: Zoe, what time is it?=Zoe, ¿qué hora es?
Zoe: It's a quarter to nine.=Son las nueve menos cuarto.
Mateo: Oh no! My class starts at nine!=¡Ay, no! ¡Mi clase empieza a las nueve!
Zoe: Relax. Your class is on Thursday.=Relájate. Tu clase es el jueves.
Mateo: What day is it today?=¿Qué día es hoy?
Zoe: It's Tuesday!=¡Es martes!`,
`¿Qué hora es?|8:45|9:15|9:45
¿Qué día es la clase?|El jueves|El martes|Hoy`);
GS.H('en', 'Where Are My Keys?', 'Mateo no encuentra sus llaves.',
`Mateo: Where are my keys?=¿Dónde están mis llaves?
Zoe: Are they on the kitchen table?=¿Están en la mesa de la cocina?
Mateo: No, there's only a banana on the table.=No, solo hay un plátano en la mesa.
Zoe: Look under the couch.=Busca debajo del sillón.
Mateo: There are two socks, but no keys.=Hay dos calcetines, pero no hay llaves.
Zoe: They're in the fridge!=¡Están en el refri!`,
`¿Dónde están las llaves?|En el refri|Debajo del sillón|En la mesa
¿Qué hay debajo del sillón?|Dos calcetines|Un plátano|Nada`);
GS.H('en', 'A Blue Shirt', 'Mateo necesita ropa para una entrevista.',
`Mateo: I'm looking for a blue shirt.=Busco una camisa azul.
Clerk: What size are you?=¿Qué talla eres?
Mateo: I'm a medium. Can I try it on?=Soy mediana. ¿Me la puedo probar?
Clerk: Of course. The fitting room is over there.=Por supuesto. El probador está por allá.
Mateo: It fits, but the sleeves are too long.=Me queda, pero las mangas son demasiado largas.
Clerk: Try this one. It looks great on you!=Prueba esta. ¡Te queda increíble!`,
`¿Qué talla es Mateo?|Mediana|Chica|Grande
¿Cuál es el problema de la primera camisa?|Las mangas son muy largas|Es muy cara|El color`);
GS.H('en', 'Lost on the Subway', 'Mateo quiere ir a Central Park.',
`Mateo: Excuse me, how do I get to Central Park?=Disculpe, ¿cómo llego a Central Park?
Woman: Take the N train to 59th Street.=Toma el tren N hasta la calle 59.
Mateo: Where is the station?=¿Dónde está la estación?
Woman: Go straight and turn left at the bank.=Ve derecho y da vuelta a la izquierda en el banco.
Mateo: Is it far from here?=¿Está lejos de aquí?
Woman: No, it's next to the pharmacy.=No, está al lado de la farmacia.`,
`¿Qué tren debe tomar?|El N|El A|El 7
¿Dónde está la estación?|Al lado de la farmacia|Dentro del banco|En el parque`);
GS.H('en', 'Early Bird', 'Rutinas muy distintas.',
`Zoe: What time do you usually get up?=¿A qué hora te levantas normalmente?
Mateo: I usually get up at seven. And you?=Normalmente me levanto a las siete. ¿Y tú?
Zoe: I never get up before ten.=Nunca me levanto antes de las diez.
Mateo: When do you work?=¿Cuándo trabajas?
Zoe: At night. I always go to bed at three.=En la noche. Siempre me acuesto a las tres.
Mateo: That's why you're always sleepy!=¡Por eso siempre tienes sueño!`,
`¿Cuándo trabaja Zoe?|En la noche|En la mañana|No trabaja
¿A qué hora se acuesta?|A las 3|A las 10|A las 7`);
GS.H('en', 'Weekend Plans', 'Zoe quiere jugar basquetbol.',
`Zoe: Do you like basketball?=¿Te gusta el basquetbol?
Mateo: Yes, but I don't play very well.=Sí, pero no juego muy bien.
Zoe: That doesn't matter. Come with us on Sunday!=Eso no importa. ¡Ven con nosotros el domingo!
Mateo: I can't. I don't have sneakers.=No puedo. No tengo tenis.
Zoe: My brother doesn't use his. What's your size?=Mi hermano no usa los suyos. ¿De qué número calzas?
Mateo: Okay, okay. You win!=Está bien, está bien. ¡Tú ganas!`,
`¿Por qué dice que no puede?|No tiene tenis|Tiene que trabajar|Está lastimado
¿Cuándo van a jugar?|El domingo|El sábado|Hoy`);
GS.H('en', "It's Snowing!", 'Mateo llama a su mamá, que habla inglés para practicar.',
`Mom: What's the weather like in New York?=¿Cómo está el clima en Nueva York?
Mateo: It's snowing, Mom! I'm wearing three sweaters.=¡Está nevando, mamá! Traigo puestos tres suéteres.
Mom: It's sunny here. I'm drinking lemonade.=Aquí está soleado. Estoy tomando limonada.
Mateo: That's not fair!=¡No es justo!
Mom: Are you eating well?=¿Estás comiendo bien?
Mateo: Yes, Mom. Zoe is cooking right now.=Sí, mamá. Zoe está cocinando ahorita.`,
`¿Qué tiempo hace en Nueva York?|Está nevando|Está soleado|Llueve
¿Qué hace la mamá?|Toma limonada|Cocina|Trabaja`);
GS.H('en', 'At the Market', 'Ingredientes para un buen guacamole.',
`Mateo: How much are these avocados?=¿Cuánto cuestan estos aguacates?
Seller: They're two dollars each.=Cuestan dos dólares cada uno.
Mateo: Two dollars? That's expensive!=¿Dos dólares? ¡Qué caro!
Seller: Those over there are cheaper.=Aquellos de allá son más baratos.
Mateo: Great. I'll take four, and this lime.=Excelente. Me llevo cuatro, y este limón.
Seller: That's five dollars.=Son cinco dólares.`,
`¿Cuántos aguacates se lleva?|Cuatro|Dos|Cinco
¿Cuánto paga en total?|5 dólares|8 dólares|2 dólares`);
GS.H('en', 'A Trip to Boston', 'Mateo volvió de su primer viaje.',
`Zoe: How was your trip to Boston?=¿Qué tal tu viaje a Boston?
Mateo: It was great! I visited two museums.=¡Estuvo increíble! Visité dos museos.
Zoe: Did you travel by train?=¿Viajaste en tren?
Mateo: Yes, but I missed the first one.=Sí, pero perdí el primero.
Zoe: What happened?=¿Qué pasó?
Mateo: I walked to the wrong station!=¡Caminé a la estación equivocada!`,
`¿Cuántos museos visitó?|Dos|Uno|Tres
¿Por qué perdió el tren?|Fue a la estación equivocada|Se quedó dormido|Olvidó el boleto`);
GS.H('en', "At the Doctor's", 'El partido de basquetbol no terminó bien.',
`Doctor: What happened to you?=¿Qué te pasó?
Mateo: I fell and hurt my ankle.=Me caí y me lastimé el tobillo.
Doctor: When did it happen?=¿Cuándo pasó?
Mateo: Yesterday. I felt a lot of pain last night.=Ayer. Sentí mucho dolor anoche.
Doctor: Did you put ice on it?=¿Te pusiste hielo?
Mateo: No, I went to bed.=No, me fui a dormir.`,
`¿Qué se lastimó?|El tobillo|La muñeca|La rodilla
¿Se puso hielo?|No|Sí|Solo un rato`);
GS.H('en', 'The Interview', 'Mateo busca trabajo de medio tiempo.',
`Manager: Tell me about yourself.=Háblame de ti.
Mateo: I'm a designer. I worked in Mexico for two years.=Soy diseñador. Trabajé en México dos años.
Manager: What are your plans?=¿Cuáles son tus planes?
Mateo: I'm going to finish my degree next year.=Voy a terminar mi carrera el próximo año.
Manager: When can you start?=¿Cuándo puedes empezar?
Mateo: I can start on Monday.=Puedo empezar el lunes.`,
`¿Cuánta experiencia tiene?|Dos años|Un año|Ninguna
¿Cuándo termina la carrera?|El próximo año|Este mes|En dos años`);
GS.H('en', 'The Final', 'Hay que estudiar.',
`Mateo: Can you help me with my essay?=¿Me puedes ayudar con mi ensayo?
Zoe: Sure. What do you have to write about?=Claro. ¿Sobre qué tienes que escribir?
Mateo: I have to write about my city.=Tengo que escribir sobre mi ciudad.
Zoe: That's easy! You talk about it every day.=¡Es fácil! Hablas de ella todos los días.
Mateo: But I can't use Spanish.=Pero no puedo usar español.
Zoe: You don't have to. Your English is great!=No necesitas. ¡Tu inglés es muy bueno!`,
`¿Sobre qué es el ensayo?|Su ciudad|Su familia|La comida
¿Qué opina Zoe de su inglés?|Que es muy bueno|Que es malo|Que necesita clases`);
GS.H('en', 'Dinner Is on Me', 'Celebran la buena calificación.',
`Server: Are you ready to order?=¿Están listos para ordenar?
Mateo: Yes. I'd like the burger, please.=Sí. Quisiera la hamburguesa, por favor.
Server: Would you like fries with it?=¿La quiere con papas?
Mateo: Yes, please. And hot sauce, if you have it.=Sí, por favor. Y salsa picante, si tiene.
Zoe: Can you bring me the soup?=¿Me puede traer la sopa?
Mateo: And the check for me. Dinner is on me!=Y la cuenta a mí. ¡La cena va por mi cuenta!`,
`¿Qué pide Zoe?|Sopa|Hamburguesa|Ensalada
¿Quién paga?|Mateo|Zoe|Cada quien lo suyo`);

/* ================= pares de sonidos: a|b|qué los distingue ================= */
GS.PARES = {
  fr: `tu|tout|u con labios de «u» y lengua de «i», contra nuestra «u»
rue|roue|u francesa contra «ou»
dessus|dessous|arriba y debajo: solo cambia la vocal final
vu|vous|u francesa contra «ou»
vent|vin|nasal de «a» contra nasal de «e»
bon|bain|nasal de «o» contra nasal de «e»
blanc|blond|nasal de «a» contra nasal de «o»
cent|sont|nasal de «a» contra nasal de «o»
beau|bon|«o» limpia contra «o» nasal
bas|banc|«a» limpia contra «a» nasal
poisson|poison|«s» contra «z»: pescado y veneno
dessert|désert|«s» contra «z»: postre y desierto
ils sont|ils ont|«s» contra «z»: son y tienen
chou|joue|«sh» contra «zh»
bouche|bouge|«sh» contra «zh» al final: boca y mueve
vois|bois|«v» con dientes en el labio contra «b»
vin|bain|«v» contra «b»
peur|peu|vocal abierta con «r» contra vocal cerrada
le|les|«e» muda contra «é»: singular y plural
je|j'ai|«e» muda contra «é»: yo y tengo
deux|doux|«eu» contra «ou»
cœur|corps|«œu» contra «o» abierta
plein|plan|nasal de «e» contra nasal de «a»`,
  pt: `avó|avô|abuela (o abierta) contra abuelo (o cerrada)
pão|pau|«ão» nasal contra «au»
mão|mau|«ão» nasal contra «au»
caro|carro|«r» suave contra «r» de garganta
casa|caça|«z» contra «s»
sim|si|vocal nasal contra vocal limpia
lã|lá|«a» nasal contra «a» abierta
vela|bela|«v» con dientes en el labio contra «b»: vela y bella
chá|já|«sh» contra «zh»
queixo|queijo|«sh» contra «zh»: barbilla y queso
pais|país|un golpe contra dos: papás y país`,
  sv: `glas|glass|vocal larga contra corta: vidrio y helado
vit|vitt|vocal larga contra corta
ful|full|vocal larga contra corta: feo y lleno
tak|tack|vocal larga contra corta: techo y gracias
bot|båt|«o» contra «å»
öra|åra|«ö» contra «å»: oreja y remo
här|hör|«ä» contra «ö»
bär|bör|«ä» contra «ö»
by|bi|«y» (labios redondos) contra «i»
ny|ni|«y» (labios redondos) contra «i»
köra|göra|el sonido «tj» contra «j»: manejar y hacer
tjock|chock|«tj» contra «sj»: gordo y choque`,
  ru: `был|бил|«ы» contra «и»: era y golpeaba
мы|ми|«ы» contra «и»
мыло|мило|«ы» contra «и»: jabón y lindo
брат|брать|«т» dura contra blanda: hermano y tomar
угол|уголь|«л» dura contra blanda: esquina y carbón
мел|мель|«л» dura contra blanda
лук|люк|«л» dura contra blanda: cebolla y escotilla
шар|жар|«ш» contra «ж»
дом|том|«д» contra «т»
зуб|суп|«з» contra «с»: diente y sopa
жить|шить|«ж» contra «ш»: vivir y coser
плащ|плач|«щ» contra «ч»: gabardina y llanto`,
  de: `schon|schön|«o» contra «ö»: ya y bonito
Mutter|Mütter|«u» contra «ü»: mamá y mamás
drucken|drücken|«u» contra «ü»: imprimir y apretar
Kuchen|Küchen|pastel y cocinas
Bett|Beet|vocal corta contra larga
Staat|Stadt|vocal larga contra corta: Estado y ciudad
offen|Ofen|vocal corta contra larga: abierto y horno
Wein|fein|«v» contra «f»
Kirche|Kirsche|«ich» contra «sch»: iglesia y cereza
mich|misch|«ich» contra «sch»
lesen|lösen|«e» contra «ö»
vier|für|«i» contra «ü»`,
  en: `ship|sheep|«i» corta y relajada contra «i» larga
live|leave|«i» corta contra «i» larga
sit|seat|«i» corta contra «i» larga
bat|bet|«æ» abierta contra «e»
man|men|«æ» contra «e»: singular y plural
cup|cap|vocal relajada contra «æ»
think|sink|lengua entre los dientes contra «s»
three|tree|«th» contra «t»
they|day|«th» sonora contra «d»
very|berry|«v» con dientes en el labio contra «b»
yet|jet|«y» suave contra «j»
sheet|cheat|«sh» contra «ch»
sue|zoo|«s» contra «z»
full|fool|«u» corta contra «u» larga`
};
