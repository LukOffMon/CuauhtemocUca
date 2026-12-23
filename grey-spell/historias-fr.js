/* Grey~Spell — «Camila à Paris»: una serie de 48 episodios, uno por unidad.
   GS.H(curso, título, situación, líneas, preguntas)
   Línea:    Quién: texto=traducción   (tu papel es siempre el de Camila)
   Pregunta: pregunta|correcta|falsa|falsa */
window.GS = window.GS || { units: [] };
GS.hist = GS.hist || {};
GS.H = function (c, t, es, l, q) { (GS.hist[c] = GS.hist[c] || { me: '', eps: [] }).eps.push({ t, es, l, q }); };
GS.hist.fr = { me: 'Camila', nombre: 'Camila à Paris', eps: [] };

/* ---------- A1 ---------- */
GS.H('fr', 'Le nouvel appartement', 'Camila llega de la Ciudad de México a su departamento compartido en París. Hugo abre la puerta.',
`Hugo: Bonjour ! Tu es Camila ?=¡Hola! ¿Eres Camila?
Camila: Oui, bonjour ! Je suis Camila.=¡Sí, hola! Soy Camila.
Hugo: Enchanté ! Je m'appelle Hugo.=¡Mucho gusto! Me llamo Hugo.
Camila: Enchantée, Hugo. Comment ça va ?=Mucho gusto, Hugo. ¿Cómo estás?
Hugo: Ça va bien, merci. Tu es espagnole ?=Estoy bien, gracias. ¿Eres española?
Camila: Non, je suis mexicaine.=No, soy mexicana.
Hugo: Super ! Bienvenue à Paris !=¡Genial! ¡Bienvenida a París!
Camila: Merci beaucoup !=¡Muchas gracias!`,
`¿De dónde es Camila?|De México|De España|De Francia
¿Quién es Hugo?|La persona que la recibe en el departamento|Su hermano|Un taxista
¿Cómo está Hugo?|Bien|Cansado|Enfermo`);
GS.H('fr', 'La photo de famille', 'Hugo ve una foto en el celular de Camila.',
`Hugo: C'est ta famille ?=¿Es tu familia?
Camila: Oui, voici ma mère et mon père.=Sí, aquí están mi mamá y mi papá.
Hugo: Et lui, c'est ton frère ?=¿Y él es tu hermano?
Camila: Oui, il s'appelle Diego. Il a quinze ans.=Sí, se llama Diego. Tiene quince años.
Hugo: Tu as une sœur aussi ?=¿También tienes una hermana?
Camila: Non, mais j'ai un chien. Il s'appelle Taco.=No, pero tengo un perro. Se llama Taco.
Hugo: Taco ? J'adore ce nom !=¿Taco? ¡Me encanta ese nombre!
Camila: Et toi, tu as des frères et sœurs ?=¿Y tú, tienes hermanos?
Hugo: J'ai deux sœurs. Elles habitent à Lyon.=Tengo dos hermanas. Viven en Lyon.`,
`¿Cuántos años tiene Diego?|15|5|50
¿Quién es Taco?|El perro de Camila|El hermano de Camila|El gato de Hugo
¿Dónde viven las hermanas de Hugo?|En Lyon|En París|En México`);
GS.H('fr', 'À la boulangerie', 'Primera mañana. Camila baja a comprar el desayuno.',
`La vendeuse: Bonjour ! Vous désirez ?=¡Buenos días! ¿Qué desea?
Camila: Bonjour ! Je voudrais une baguette, s'il vous plaît.=¡Buenos días! Quisiera una baguette, por favor.
La vendeuse: Et avec ça ?=¿Algo más?
Camila: Deux croissants et un café.=Dos cuernitos y un café.
La vendeuse: Vous prenez du sucre dans le café ?=¿Le pone azúcar al café?
Camila: Non merci, mais avec du lait.=No, gracias, pero con leche.
La vendeuse: Voilà. Ça fait cinq euros vingt.=Aquí tiene. Son cinco euros con veinte.
Camila: Merci, bonne journée !=¡Gracias, que tenga buen día!`,
`¿Qué compra Camila para comer?|Una baguette y dos cuernitos|Dos baguettes y un cuernito|Solo un café
¿Cómo quiere el café?|Con leche y sin azúcar|Con azúcar y sin leche|Solo
¿Cuánto paga?|5.20 €|15.20 €|5.12 €`);
GS.H('fr', 'Quelle heure est-il ?', 'Camila tiene su primera cita en la universidad y no encuentra su reloj.',
`Camila: Hugo, quelle heure est-il ?=Hugo, ¿qué hora es?
Hugo: Il est neuf heures moins le quart.=Son las nueve menos cuarto.
Camila: Oh non ! J'ai rendez-vous à neuf heures et demie !=¡Ay, no! ¡Tengo cita a las nueve y media!
Hugo: Pas de panique. Le métro prend vingt minutes.=Que no cunda el pánico. El metro tarda veinte minutos.
Camila: Quel jour sommes-nous ?=¿Qué día es hoy?
Hugo: Nous sommes mardi.=Hoy es martes.
Camila: Mardi ? Mon rendez-vous est jeudi !=¿Martes? ¡Mi cita es el jueves!
Hugo: Alors, on prend un autre café ?=Entonces, ¿nos tomamos otro café?`,
`¿Qué hora es al principio?|Las 8:45|Las 9:15|Las 9:45
¿A qué hora es la cita?|A las 9:30|A las 9:00|A las 10:30
¿Por qué ya no hay prisa?|La cita es el jueves|La cita se canceló|Hugo la lleva en coche`);
GS.H('fr', 'Où sont mes clés ?', 'Camila va a salir, pero no encuentra sus llaves.',
`Camila: Hugo, où sont mes clés ?=Hugo, ¿dónde están mis llaves?
Hugo: Elles sont sur la table de la cuisine ?=¿Están en la mesa de la cocina?
Camila: Non, il n'y a rien sur la table.=No, no hay nada en la mesa.
Hugo: Regarde sous le lit, dans ta chambre.=Mira debajo de la cama, en tu recámara.
Camila: Il y a un livre et une chaussette, c'est tout.=Hay un libro y un calcetín, es todo.
Hugo: Et dans la salle de bains ?=¿Y en el baño?
Camila: Ah ! Elles sont dans le frigo !=¡Ah! ¡Están en el refri!
Hugo: Dans le frigo ? Tu es vraiment fatiguée !=¿En el refri? ¡De verdad estás cansada!`,
`¿Dónde estaban las llaves?|En el refri|Debajo de la cama|En el baño
¿Qué hay debajo de la cama?|Un libro y un calcetín|Las llaves|Un gato
¿Qué hay en la mesa de la cocina?|Nada|Un libro|El desayuno`);
GS.H('fr', 'Une robe rouge', 'Hay fiesta el sábado. Camila va de compras con Inès, una compañera de la universidad.',
`Inès: Regarde cette robe rouge !=¡Mira este vestido rojo!
Camila: Elle est belle, mais elle est trop courte.=Es bonito, pero es demasiado corto.
Inès: Et cette robe noire ?=¿Y este vestido negro?
Camila: J'aime bien. Je fais du trente-huit.=Me gusta. Soy talla treinta y ocho.
Inès: Elle te va très bien !=¡Te queda muy bien!
Camila: Merci ! Je cherche aussi des chaussures blanches.=¡Gracias! También busco unos zapatos blancos.
Inès: Des chaussures blanches avec une robe noire ? Très chic !=¿Zapatos blancos con un vestido negro? ¡Muy elegante!
Camila: Combien coûte la robe ?=¿Cuánto cuesta el vestido?
Inès: Quarante euros. C'est une bonne affaire !=Cuarenta euros. ¡Es una ganga!`,
`¿Por qué no quiere el vestido rojo?|Es demasiado corto|Es demasiado caro|No le gusta el color
¿Qué talla es Camila?|38|48|28
¿Cuánto cuesta el vestido negro?|40 €|14 €|24 €`);
GS.H('fr', 'Perdue dans le métro', 'Camila quiere ir al museo de Orsay y le pregunta a un señor en la calle.',
`Camila: Excusez-moi, monsieur. Où est le musée d'Orsay ?=Disculpe, señor. ¿Dónde está el museo de Orsay?
Le monsieur: C'est loin à pied. Prenez le métro.=Está lejos a pie. Tome el metro.
Camila: Où est la station de métro ?=¿Dónde está la estación del metro?
Le monsieur: Allez tout droit, puis tournez à gauche.=Vaya derecho y luego dé vuelta a la izquierda.
Camila: À gauche, après la banque ?=¿A la izquierda, después del banco?
Le monsieur: Oui, c'est à côté de la pharmacie.=Sí, está al lado de la farmacia.
Camila: C'est quelle ligne ?=¿Qué línea es?
Le monsieur: La ligne douze, direction Mairie d'Issy.=La línea doce, dirección Mairie d'Issy.
Camila: Merci beaucoup, monsieur !=¡Muchas gracias, señor!`,
`¿A dónde quiere ir Camila?|Al museo de Orsay|A la farmacia|Al banco
¿Dónde está la estación?|Al lado de la farmacia|Enfrente del museo|Antes del banco
¿Qué línea debe tomar?|La 12|La 2|La 10`);
GS.H('fr', 'Le matin de Hugo', 'Camila e Inès hablan de sus mañanas. La de Hugo es especial.',
`Inès: Tu te lèves à quelle heure ?=¿A qué hora te levantas?
Camila: Je me lève à sept heures. Et toi ?=Me levanto a las siete. ¿Y tú?
Inès: À six heures. Je me douche et je cours au parc.=A las seis. Me baño y corro en el parque.
Camila: Tous les jours ? Tu es courageuse !=¿Todos los días? ¡Qué valiente!
Inès: Et Hugo, il se réveille tôt ?=¿Y Hugo se despierta temprano?
Camila: Non ! Il se réveille à onze heures.=¡No! Se despierta a las once.
Inès: Et il travaille quand ?=¿Y cuándo trabaja?
Camila: Le soir. Il se couche à trois heures du matin.=En la noche. Se acuesta a las tres de la mañana.`,
`¿A qué hora se levanta Inès?|A las 6|A las 7|A las 11
¿Cuándo trabaja Hugo?|En la noche|En la mañana|No trabaja
¿Qué hace Inès después de bañarse?|Corre en el parque|Desayuna|Va al trabajo`);
/* ---------- A2 ---------- */
GS.H('fr', 'Un match au parc', 'Domingo. Hugo quiere convencer a Camila de jugar futbol.',
`Hugo: Tu fais du sport, Camila ?=¿Haces deporte, Camila?
Camila: Pas beaucoup. Je n'aime pas courir.=No mucho. No me gusta correr.
Hugo: On joue au foot dimanche. Tu viens ?=Jugamos futbol el domingo. ¿Vienes?
Camila: Je ne joue jamais au foot !=¡Nunca juego futbol!
Hugo: Une Mexicaine qui ne joue pas au foot ?=¿Una mexicana que no juega futbol?
Camila: Je préfère jouer de la guitare.=Prefiero tocar la guitarra.
Hugo: Parfait ! Viens avec ta guitare, tu fais la musique.=¡Perfecto! Ven con tu guitarra, tú pones la música.
Camila: D'accord, mais je ne cours pas !=De acuerdo, ¡pero no corro!`,
`¿Qué prefiere hacer Camila?|Tocar la guitarra|Correr|Jugar futbol
¿Cuándo es el partido?|El domingo|El sábado|Hoy
¿En qué quedan?|Ella va a llevar la música|Ella va a jugar de portera|Ella no va a ir`);
GS.H('fr', 'Il pleut encore', 'Noviembre en París. Camila llama a su mamá, que está en México.',
`Maman: Allô, ma chérie ? Quel temps fait-il à Paris ?=¿Bueno, mi amor? ¿Qué tiempo hace en París?
Camila: Il pleut, maman. Il pleut depuis lundi !=Llueve, mamá. ¡Llueve desde el lunes!
Maman: Ici, il fait beau. Il fait vingt-cinq degrés.=Aquí hace buen tiempo. Estamos a veinticinco grados.
Camila: J'ai froid. Il fait six degrés.=Tengo frío. Estamos a seis grados.
Maman: Tu as un manteau, au moins ?=¿Al menos tienes un abrigo?
Camila: Oui, et une écharpe, et des gants.=Sí, y una bufanda, y guantes.
Maman: Et au printemps, il fait meilleur ?=¿Y en primavera hace mejor tiempo?
Camila: Il paraît que oui. J'attends avril avec impatience !=Dicen que sí. ¡Espero abril con impaciencia!`,
`¿Desde cuándo llueve en París?|Desde el lunes|Desde ayer|Desde abril
¿Qué temperatura hace en México?|25 grados|6 grados|16 grados
¿Qué espera Camila?|Que llegue abril|Que nieve|Que su mamá la visite`);
GS.H('fr', 'Au marché', 'Camila quiere preparar guacamole para sus amigos.',
`Le marchand: Bonjour, madame ! Qu'est-ce que je vous sers ?=¡Buenos días, señora! ¿Qué le sirvo?
Camila: Je voudrais trois avocats, s'il vous plaît.=Quisiera tres aguacates, por favor.
Le marchand: Pour ce soir ou pour demain ?=¿Para hoy en la noche o para mañana?
Camila: Pour ce soir. Ceux-ci sont bien mûrs ?=Para hoy en la noche. ¿Estos están bien maduros?
Le marchand: Oui, touchez ! Et avec ça ?=¡Sí, tóquelos! ¿Algo más?
Camila: Un kilo de tomates et un citron vert.=Un kilo de jitomates y un limón.
Le marchand: Ça fait huit euros cinquante.=Son ocho euros con cincuenta.
Camila: C'est cher ! Au Mexique, c'est moins cher.=¡Es caro! En México es más barato.
Le marchand: Oui, mais vous n'êtes pas au Mexique !=¡Sí, pero no está en México!`,
`¿Para cuándo son los aguacates?|Para hoy en la noche|Para mañana|Para el fin de semana
¿Qué más compra?|Jitomates y un limón|Cebolla y cilantro|Solo aguacates
¿Qué opina del precio?|Que es caro|Que es barato|Que está bien`);
GS.H('fr', 'Un week-end à Marseille', 'Camila volvió de su primer viaje. Hugo quiere saberlo todo.',
`Hugo: Alors, ton week-end à Marseille ?=¿Y qué tal tu fin de semana en Marsella?
Camila: Génial ! J'ai mangé une bouillabaisse au port.=¡Genial! Comí una bouillabaisse en el puerto.
Hugo: Tu as vu la mer ?=¿Viste el mar?
Camila: Oui, et j'ai nagé dans les calanques !=¡Sí, y nadé en las calanques!
Hugo: En octobre ? Tu es folle !=¿En octubre? ¡Estás loca!
Camila: L'eau était froide, mais j'ai adoré.=El agua estaba fría, pero me encantó.
Hugo: Tu as voyagé en train ?=¿Viajaste en tren?
Camila: Oui, mais j'ai oublié mon billet à la maison.=Sí, pero olvidé mi boleto en la casa.
Hugo: Et tu as payé une amende ?=¿Y pagaste una multa?
Camila: Non, le contrôleur a été très gentil.=No, el revisor fue muy amable.`,
`¿Qué hizo Camila en el mar?|Nadó|Pescó|Navegó
¿Qué olvidó en casa?|Su boleto|Su pasaporte|Su traje de baño
¿Pagó una multa?|No, el revisor fue amable|Sí, cincuenta euros|Sí, pero después`);
GS.H('fr', 'Chez le médecin', 'Nadar en octubre tuvo consecuencias.',
`Le médecin: Bonjour. Qu'est-ce qui ne va pas ?=Buenos días. ¿Qué le pasa?
Camila: J'ai mal à la gorge et j'ai de la fièvre.=Me duele la garganta y tengo fiebre.
Le médecin: Depuis quand ?=¿Desde cuándo?
Camila: Depuis trois jours. Je suis allée à la mer.=Desde hace tres días. Fui al mar.
Le médecin: En octobre ? Vous êtes restée longtemps dans l'eau ?=¿En octubre? ¿Se quedó mucho tiempo en el agua?
Camila: Une heure… Je suis tombée malade le lendemain.=Una hora… Me enfermé al día siguiente.
Le médecin: Prenez ce sirop trois fois par jour.=Tome este jarabe tres veces al día.
Camila: Je peux aller en cours ?=¿Puedo ir a clases?
Le médecin: Non, reposez-vous jusqu'à vendredi.=No, descanse hasta el viernes.`,
`¿Qué síntomas tiene?|Dolor de garganta y fiebre|Dolor de estómago|Tos y dolor de oído
¿Cuántas veces al día toma el jarabe?|Tres|Dos|Una
¿Hasta cuándo debe descansar?|Hasta el viernes|Hasta el lunes|Una semana`);
GS.H('fr', 'Un petit boulot', 'Camila necesita dinero y va a una entrevista en un café.',
`La patronne: Vous avez déjà travaillé dans un café ?=¿Ya ha trabajado en un café?
Camila: Oui, j'ai été serveuse au Mexique pendant un an.=Sí, fui mesera en México durante un año.
La patronne: Vous parlez quelles langues ?=¿Qué idiomas habla?
Camila: Je parle espagnol, anglais et un peu français.=Hablo español, inglés y un poco de francés.
La patronne: Un peu ? Vous parlez très bien !=¿Un poco? ¡Habla muy bien!
Camila: Merci ! Quels sont les horaires ?=¡Gracias! ¿Cuáles son los horarios?
La patronne: Le samedi et le dimanche, de huit heures à quatorze heures.=Sábados y domingos, de ocho a dos de la tarde.
Camila: C'est parfait. Je vais commencer quand ?=Es perfecto. ¿Cuándo voy a empezar?
La patronne: Ce samedi. Bienvenue dans l'équipe !=Este sábado. ¡Bienvenida al equipo!`,
`¿Qué experiencia tiene Camila?|Un año de mesera|Un año de cocinera|Ninguna
¿Qué días va a trabajar?|Sábado y domingo|De lunes a viernes|Solo el sábado
¿A qué hora termina el turno?|A las 2 de la tarde|A las 4 de la tarde|A las 12`);
GS.H('fr', "L'examen", 'Mañana hay examen de historia y Camila no entiende sus apuntes.',
`Camila: Inès, tu peux m'aider ? Je ne comprends rien !=Inès, ¿me puedes ayudar? ¡No entiendo nada!
Inès: Qu'est-ce que tu dois étudier ?=¿Qué tienes que estudiar?
Camila: La Révolution française. L'examen est demain.=La Revolución francesa. El examen es mañana.
Inès: Demain ? Tu veux réviser ce soir ?=¿Mañana? ¿Quieres repasar hoy en la noche?
Camila: Oui, mais je dois travailler jusqu'à vingt heures.=Sí, pero tengo que trabajar hasta las ocho de la noche.
Inès: On peut se voir à la bibliothèque après.=Podemos vernos en la biblioteca después.
Camila: Elle ferme à quelle heure ?=¿A qué hora cierra?
Inès: À vingt-deux heures. Il faut commencer par 1789.=A las diez de la noche. Hay que empezar por 1789.
Camila: Tu me sauves la vie !=¡Me salvas la vida!`,
`¿De qué es el examen?|De la Revolución francesa|De gramática|De la Segunda Guerra Mundial
¿Dónde se van a ver?|En la biblioteca|En el café|En casa de Inès
¿Hasta qué hora trabaja Camila?|Hasta las 8 de la noche|Hasta las 10 de la noche|Hasta las 6 de la tarde`);
GS.H('fr', 'Le dîner surprise', 'Camila pasó su examen. Hugo e Inès la llevan a cenar.',
`Le serveur: Vous avez choisi ?=¿Ya eligieron?
Camila: Je vais prendre le canard. Il est bon ?=Voy a pedir el pato. ¿Está bueno?
Le serveur: Je vous le recommande ! Et comme entrée ?=¡Se lo recomiendo! ¿Y de entrada?
Hugo: Les escargots ! Camila, tu les as déjà goûtés ?=¡Los caracoles! Camila, ¿ya los has probado?
Camila: Jamais ! Mais je veux bien les essayer.=¡Nunca! Pero sí quiero probarlos.
Inès: Alors ? Tu les aimes ?=¿Y? ¿Te gustan?
Camila: Oui, mais il manque un peu de sauce piquante.=Sí, pero les falta un poco de salsa picante.
Hugo: Ne dis pas ça au chef !=¡No le digas eso al chef!
Camila: L'addition, s'il vous plaît. Je vous invite !=La cuenta, por favor. ¡Yo invito!`,
`¿Qué pide Camila de plato fuerte?|Pato|Caracoles|Pescado
¿Qué opina de los caracoles?|Le gustan, pero les falta picante|Le parecen horribles|No los quiso probar
¿Quién paga la cuenta?|Camila|Hugo|Inès`);
/* ---------- B1 ---------- */
GS.H('fr', 'La maison de Mamie', 'Hugo lleva a Camila al pueblo de su abuela.',
`Mamie: Quand Hugo était petit, il venait ici chaque été.=Cuando Hugo era niño, venía aquí cada verano.
Camila: Qu'est-ce qu'il faisait toute la journée ?=¿Qué hacía todo el día?
Mamie: Il grimpait aux arbres et il volait mes cerises !=¡Se trepaba a los árboles y se robaba mis cerezas!
Hugo: Mamie ! Je ne volais rien, je goûtais.=¡Abuela! No robaba nada, probaba.
Camila: Moi, je passais mes étés chez ma grand-mère à Oaxaca.=Yo pasaba mis veranos en casa de mi abuela, en Oaxaca.
Mamie: Et comment était sa maison ?=¿Y cómo era su casa?
Camila: Elle était bleue et ça sentait toujours le chocolat.=Era azul y siempre olía a chocolate.
Mamie: Alors, je vais te préparer un chocolat chaud.=Entonces te voy a preparar un chocolate caliente.`,
`¿Qué hacía Hugo en los veranos?|Trepaba árboles y comía cerezas|Trabajaba en el campo|Leía todo el día
¿A qué olía la casa de la abuela de Camila?|A chocolate|A café|A flores
¿Qué hace la abuela al final?|Le prepara un chocolate caliente|Le regala cerezas|Le enseña fotos`);
GS.H('fr', 'La rencontre avec le renard', 'Al día siguiente, Camila vuelve del bosque muy emocionada.',
`Camila: Tu ne devineras jamais ce que j'ai vu !=¡Nunca vas a adivinar lo que vi!
Hugo: Un ours ?=¿Un oso?
Camila: Mais non ! Je marchais dans la forêt quand j'ai entendu un bruit.=¡Claro que no! Caminaba por el bosque cuando oí un ruido.
Hugo: Et tu as eu peur ?=¿Y te dio miedo?
Camila: Un peu. Il faisait encore sombre et j'étais seule.=Un poco. Todavía estaba oscuro y yo estaba sola.
Hugo: Et alors ? C'était quoi ?=¿Y entonces? ¿Qué era?
Camila: Un renard ! Il me regardait, puis il est parti.=¡Un zorro! Me miraba y luego se fue.
Hugo: Tu as pris une photo ?=¿Tomaste una foto?
Camila: Non, mon téléphone n'avait plus de batterie.=No, mi celular ya no tenía batería.`,
`¿Qué animal vio?|Un zorro|Un oso|Un lobo
¿Por qué tenía un poco de miedo?|Estaba oscuro y estaba sola|El animal la atacó|Se había perdido
¿Por qué no hay foto?|El celular no tenía batería|El animal huyó muy rápido|Olvidó el celular`);
GS.H('fr', 'Le téléphone est mort', 'El celular de Camila ya no prende. En la tienda de reparación.',
`Camila: Bonjour, mon téléphone ne s'allume plus.=Buenos días, mi celular ya no prende.
Le réparateur: Il est tombé dans l'eau ?=¿Se cayó al agua?
Camila: Euh… oui, dans mon chocolat chaud.=Eh… sí, en mi chocolate caliente.
Le réparateur: C'est original ! Vous avez une sauvegarde ?=¡Qué original! ¿Tiene un respaldo?
Camila: Non. Vous pourrez récupérer mes photos ?=No. ¿Podrá recuperar mis fotos?
Le réparateur: J'essaierai, mais je ne vous promets rien.=Lo intentaré, pero no le prometo nada.
Camila: Quand est-ce que ce sera prêt ?=¿Cuándo estará listo?
Le réparateur: Je vous appellerai demain… enfin, je vous enverrai un mail !=La llamaré mañana… bueno, ¡le mandaré un correo!`,
`¿En qué se cayó el celular?|En chocolate caliente|En la alberca|En el café
¿Tiene Camila un respaldo?|No|Sí, en la nube|Sí, en su computadora
¿Cómo le va a avisar el técnico?|Por correo|Por teléfono|En persona`);
GS.H('fr', 'Le mal du pays', 'Camila está callada desde hace unos días. Inès se da cuenta.',
`Inès: Tu as l'air triste. Qu'est-ce qui se passe ?=Te ves triste. ¿Qué pasa?
Camila: Ma famille me manque. Surtout mon frère.=Extraño a mi familia. Sobre todo a mi hermano.
Inès: Tu leur as parlé cette semaine ?=¿Hablaste con ellos esta semana?
Camila: Non, je ne veux pas leur dire que je suis triste.=No, no quiero decirles que estoy triste.
Inès: Pourquoi ? Ils seraient contents de t'aider.=¿Por qué? Les daría gusto ayudarte.
Camila: Tu as raison. Je vais lui écrire ce soir.=Tienes razón. Le voy a escribir hoy en la noche.
Inès: Et samedi, on fait une soirée tacos chez moi !=¡Y el sábado hacemos una noche de tacos en mi casa!
Camila: Tu me fais rire. Merci d'être là.=Me haces reír. Gracias por estar aquí.`,
`¿A quién extraña más Camila?|A su hermano|A su mamá|A su perro
¿Por qué no les ha hablado?|No quiere decirles que está triste|No tiene celular|Está enojada con ellos
¿Qué propone Inès?|Una noche de tacos|Un viaje a México|Ir al cine`);
GS.H('fr', 'Une vraie information ?', 'Hugo leyó una noticia increíble en internet.',
`Hugo: Tu as lu cet article ? On va interdire les baguettes !=¿Leíste este artículo? ¡Van a prohibir las baguettes!
Camila: N'importe quoi ! Tu y crois vraiment ?=¡Qué tontería! ¿De verdad lo crees?
Hugo: C'est écrit ici, regarde.=Está escrito aquí, mira.
Camila: Et d'où vient l'information ?=¿Y de dónde viene la información?
Hugo: D'un site… que je ne connais pas.=De un sitio… que no conozco.
Camila: Il faut vérifier les sources. D'autres journaux en parlent ?=Hay que verificar las fuentes. ¿Otros periódicos hablan de eso?
Hugo: Attends, je vérifie… Non, personne n'en parle.=Espera, reviso… No, nadie habla de eso.
Camila: Tu vois ? C'est une fausse nouvelle.=¿Ves? Es una noticia falsa.
Hugo: Ouf ! J'en ai déjà acheté dix, au cas où.=¡Uf! Ya compré diez, por si acaso.`,
`¿Qué dice la noticia?|Que van a prohibir las baguettes|Que va a subir el pan|Que cierra una panadería
¿Cómo descubren que es falsa?|Ningún otro medio habla de eso|La panadera se los dice|El sitio lo aclara
¿Qué hizo Hugo «por si acaso»?|Compró diez baguettes|Compartió la noticia|Llamó al periódico`);
GS.H('fr', 'Si tu pouvais…', 'De noche, en el balcón, hablan de sus sueños.',
`Inès: Si tu gagnais au loto, qu'est-ce que tu ferais ?=Si te ganaras la lotería, ¿qué harías?
Camila: J'ouvrirais un petit café mexicain à Paris.=Abriría un cafecito mexicano en París.
Hugo: Je serais ton premier client !=¡Yo sería tu primer cliente!
Camila: Toi, tu mangerais tout sans payer.=Tú te comerías todo sin pagar.
Inès: Et tu n'aimerais pas retourner au Mexique ?=¿Y no te gustaría regresar a México?
Camila: Un jour, oui. Mais je voudrais d'abord finir mes études.=Algún día, sí. Pero primero quisiera terminar mis estudios.
Hugo: Moi, à ta place, je commencerais tout de suite.=Yo, en tu lugar, empezaría de inmediato.
Camila: Avec quel argent ? Il faudrait trouver des associés.=¿Con qué dinero? Habría que encontrar socios.`,
`¿Qué haría Camila con el dinero?|Abriría un café mexicano|Compraría una casa|Viajaría por el mundo
¿Qué quiere hacer primero?|Terminar sus estudios|Regresar a México|Aprender a cocinar
¿Cuál es el problema?|Falta dinero y socios|Hugo no quiere ayudar|No le gusta París`);
GS.H('fr', 'Le débat du dimanche', 'La idea del café se vuelve seria. No todos están de acuerdo.',
`Hugo: Je pense que c'est une excellente idée.=Pienso que es una idea excelente.
Inès: Je ne suis pas sûre que ce soit le bon moment.=No estoy segura de que sea el buen momento.
Camila: Pourquoi ? Tu as peur qu'on n'ait pas de clients ?=¿Por qué? ¿Tienes miedo de que no tengamos clientes?
Inès: Il faut que nous fassions un budget d'abord.=Primero es necesario que hagamos un presupuesto.
Camila: À mon avis, tu as raison sur ce point.=En mi opinión, tienes razón en ese punto.
Hugo: Mais il ne faut pas que nous attendions trop longtemps !=¡Pero no debemos esperar demasiado!
Camila: Je propose qu'on en parle avec ma patronne.=Propongo que lo hablemos con mi jefa.
Inès: D'accord. Elle connaît bien le métier.=De acuerdo. Ella conoce bien el oficio.`,
`¿Qué opina Inès?|Que no es seguro que sea buen momento|Que es una idea pésima|Que hay que abrir mañana
¿Qué quiere hacer Inès primero?|Un presupuesto|Buscar un local|Contratar gente
¿Con quién van a hablar?|Con la jefa de Camila|Con el banco|Con la abuela de Hugo`);
GS.H('fr', 'Le quartier où tout change', 'Buscan un local en un barrio popular del este de París.',
`L'agente: Voici le local dont je vous ai parlé.=Este es el local del que les hablé.
Camila: C'est la rue où il y avait un cinéma, non ?=Es la calle donde había un cine, ¿no?
L'agente: Exactement. Un quartier qui change très vite.=Exactamente. Un barrio que cambia muy rápido.
Inès: Et les gens qui habitent ici depuis longtemps ?=¿Y la gente que vive aquí desde hace mucho?
L'agente: Certains partent, parce que les loyers augmentent.=Algunos se van, porque las rentas suben.
Camila: Je voudrais un lieu que tout le monde puisse se payer.=Quisiera un lugar que todos puedan pagar.
Hugo: Un café solidaire, par exemple ?=¿Un café solidario, por ejemplo?
Camila: Oui, quelque chose qui rassemble les voisins.=Sí, algo que reúna a los vecinos.`,
`¿Qué había antes en esa calle?|Un cine|Una escuela|Un mercado
¿Por qué se van algunos vecinos?|Suben las rentas|Hay mucho ruido|Cerró la fábrica
¿Qué tipo de café quiere Camila?|Uno que todos puedan pagar|Uno muy elegante|Uno solo para estudiantes`);
/* ---------- B2 ---------- */
GS.H('fr', 'Zéro déchet', 'Están definiendo las reglas del futuro café.',
`Inès: Je suis ravie que tu veuilles un café sans plastique.=Me encanta que quieras un café sin plástico.
Camila: C'est dommage que tant de restaurants jettent autant de nourriture.=Es una lástima que tantos restaurantes tiren tanta comida.
Hugo: J'ai peur que ça coûte trop cher, tout ça.=Me temo que todo eso cueste demasiado.
Camila: Au contraire ! Moins de gaspillage, c'est moins de dépenses.=¡Al contrario! Menos desperdicio son menos gastos.
Inès: On pourrait composter et acheter aux producteurs locaux.=Podríamos hacer composta y comprarles a productores locales.
Hugo: Et les avocats ? Ils poussent en région parisienne, peut-être ?=¿Y los aguacates? ¿Acaso crecen en la región parisina?
Camila: Bon, je regrette que tu aies raison sur ce point.=Bueno, lamento que tengas razón en ese punto.
Inès: On fera du guacamole aux petits pois !=¡Haremos guacamole de chícharos!
Camila: Que ma grand-mère ne t'entende jamais !=¡Que mi abuela nunca te oiga!`,
`¿Qué le preocupa a Hugo?|El costo|La limpieza|Los vecinos
¿Qué argumento da Camila?|Menos desperdicio son menos gastos|El plástico es más barato|Los clientes lo exigen
¿Qué ingrediente es un problema?|El aguacate|El jitomate|El café`);
GS.H('fr', 'Le rendez-vous à la banque', 'Camila presenta su proyecto para pedir un préstamo.',
`Le banquier: Vous aviez déjà géré une entreprise avant ?=¿Ya había manejado una empresa antes?
Camila: Non, mais j'avais travaillé un an dans la restauration avant d'arriver.=No, pero había trabajado un año en restaurantes antes de llegar.
Le banquier: Et vos associés, quel est leur parcours ?=¿Y sus socios, cuál es su trayectoria?
Camila: Inès a étudié la gestion et Hugo est graphiste.=Inès estudió administración y Hugo es diseñador gráfico.
Le banquier: Votre dossier est solide, mais il manque un apport.=Su expediente es sólido, pero falta una aportación inicial.
Camila: Nous avions prévu de lancer un financement participatif.=Teníamos previsto lanzar un financiamiento colectivo.
Le banquier: Revenez me voir quand vous aurez réuni dix mille euros.=Vuelva a verme cuando haya reunido diez mil euros.
Camila: Vous pouvez compter sur nous.=Puede contar con nosotros.`,
`¿Qué falta en el expediente?|Una aportación inicial|La experiencia de los socios|Un permiso
¿A qué se dedica Hugo?|Es diseñador gráfico|Es administrador|Es cocinero
¿Cuánto deben reunir?|10 000 €|2 000 €|100 000 €`);
GS.H('fr', 'La fresque', 'Quieren que un artista pinte la pared del café.',
`Hugo: C'est l'artiste dont tout le monde parle en ce moment.=Es el artista del que todo el mundo habla en este momento.
Camila: J'aime la façon dont il mélange les couleurs.=Me gusta la manera en que mezcla los colores.
L'artiste: Quel est le mur sur lequel je peindrai ?=¿Cuál es la pared en la que pintaré?
Camila: Celui-ci, face à l'entrée. On le verra depuis la rue.=Esta, frente a la entrada. Se verá desde la calle.
L'artiste: Et le thème auquel vous avez pensé ?=¿Y el tema en el que pensaron?
Camila: Deux villes qui se parlent : Paris et Mexico.=Dos ciudades que se hablan: París y la Ciudad de México.
L'artiste: Une ligne de métro qui relierait les deux, par exemple ?=¿Una línea de metro que uniera las dos, por ejemplo?
Camila: C'est exactement ce dont je rêvais !=¡Es exactamente lo que soñaba!`,
`¿Dónde va a estar el mural?|Frente a la entrada|En la cocina|En la calle
¿Cuál es el tema?|París y la Ciudad de México|La Revolución francesa|Los volcanes
¿Qué idea propone el artista?|Una línea de metro que una las dos ciudades|Un retrato de Camila|Un mapa del barrio`);
GS.H('fr', 'La réunion publique', 'Los vecinos debaten el proyecto en la alcaldía del distrito.',
`Le maire: Le projet a été déposé par trois jeunes du quartier.=El proyecto fue presentado por tres jóvenes del barrio.
Un voisin: Et le bruit ? Nous n'avons pas été consultés !=¿Y el ruido? ¡No fuimos consultados!
Camila: Je comprends votre inquiétude. Le café fermera à vingt heures.=Entiendo su preocupación. El café cerrará a las ocho de la noche.
Une voisine: Est-ce que des emplois seront créés ?=¿Se crearán empleos?
Camila: Oui, deux postes seront réservés aux habitants du quartier.=Sí, dos puestos serán reservados para los habitantes del barrio.
Un voisin: On nous a déjà fait ce genre de promesses.=Ya nos han hecho ese tipo de promesas.
Camila: Alors, écrivons-le noir sur blanc.=Entonces, pongámoslo por escrito.
Le maire: Le projet est adopté à la majorité.=El proyecto queda aprobado por mayoría.`,
`¿Qué le preocupa al vecino?|El ruido|Los precios|La basura
¿Qué promete Camila?|Dos empleos para gente del barrio|Café gratis|Cerrar los domingos
¿Cómo termina la reunión?|El proyecto se aprueba|El proyecto se rechaza|Se pospone el voto`);
GS.H('fr', 'Si on avait su…', 'La máquina de café explota el día de la prueba.',
`Hugo: Si on avait lu le mode d'emploi, elle n'aurait pas explosé.=Si hubiéramos leído el instructivo, no habría explotado.
Camila: Si tu ne l'avais pas achetée d'occasion, non plus !=¡Si no la hubieras comprado usada, tampoco!
Inès: Calmez-vous. Personne n'est blessé, c'est l'essentiel.=Cálmense. Nadie está herido, es lo esencial.
Hugo: J'aurais dû vérifier la pression.=Debí haber revisado la presión.
Camila: Et moi, j'aurais dû appeler un technicien.=Y yo debí haber llamado a un técnico.
Inès: Si on la fait réparer, on ouvrira avec une semaine de retard.=Si la mandamos reparar, abriremos con una semana de retraso.
Camila: Et si on servait du café de olla en attendant ?=¿Y si servimos café de olla mientras tanto?
Hugo: Voilà ! C'est comme ça que naissent les grandes découvertes.=¡Eso es! Así nacen los grandes descubrimientos.`,
`¿Por qué explotó la máquina, según Hugo?|No leyeron el instructivo|Estaba mal conectada|Fue un sabotaje
¿Qué solución propone Camila?|Servir café de olla|Comprar una máquina nueva|Cancelar la apertura
¿Hubo heridos?|No|Sí, Hugo|Sí, un vecino`);
GS.H('fr', 'Il a dit que…', 'Hay tensión: Hugo dijo algo e Inès se lo cuenta a Camila.',
`Inès: Hugo m'a dit qu'il voulait quitter le projet.=Hugo me dijo que quería dejar el proyecto.
Camila: Quoi ? Il m'a juré qu'il resterait jusqu'au bout !=¿Qué? ¡Me juró que se quedaría hasta el final!
Inès: Il a ajouté qu'il se sentait inutile.=Agregó que se sentía inútil.
Camila: Je me demande pourquoi il ne m'en a pas parlé.=Me pregunto por qué no me habló de eso.
Inès: Il pensait que tu lui en voudrais.=Pensaba que te enojarías con él.
Camila: Je lui ai demandé trop de choses ces derniers temps.=Le he pedido demasiadas cosas últimamente.
Inès: Va le voir. Dis-lui ce que tu viens de me dire.=Ve a verlo. Dile lo que me acabas de decir.
Camila: Tu as raison. Une amitié vaut plus qu'un café.=Tienes razón. Una amistad vale más que un café.`,
`¿Qué quería hacer Hugo?|Dejar el proyecto|Pedir más dinero|Regresar a Lyon
¿Cómo se sentía?|Inútil|Enfermo|Orgulloso
¿Qué decide Camila?|Ir a hablar con él|Buscar otro socio|Cerrar el café`);
GS.H('fr', 'Les comptes', 'Inès revisa los números del primer mes.',
`Inès: En comparant les chiffres, je vois deux bonnes nouvelles.=Comparando las cifras, veo dos buenas noticias.
Camila: Tant que ça ? Dis-moi tout.=¿Tantas? Cuéntamelo todo.
Inès: Nous avons dépassé nos prévisions tout en réduisant les coûts.=Superamos nuestras previsiones y al mismo tiempo redujimos los costos.
Hugo: Et la mauvaise ? Il y en a toujours une.=¿Y la mala? Siempre hay una.
Inès: Le loyer augmentera de huit pour cent en janvier.=La renta subirá ocho por ciento en enero.
Camila: En négociant maintenant, on pourrait obtenir un délai.=Negociando ahora, podríamos conseguir un plazo.
Hugo: Et en vendant tes salsas en ligne, on compenserait.=Y vendiendo tus salsas en línea, lo compensaríamos.
Camila: C'est en discutant qu'on trouve des solutions !=¡Platicando es como se encuentran soluciones!`,
`¿Cómo les fue el primer mes?|Mejor de lo previsto|Peor de lo previsto|Igual
¿Cuánto sube la renta?|8 %|18 %|80 %
¿Qué propone Hugo?|Vender salsas en línea|Subir los precios|Cambiar de local`);
GS.H('fr', 'La nuit de la francophonie', 'El café organiza una noche con gente de todo el mundo francófono.',
`Camila: Merci d'être venus ! D'où venez-vous ?=¡Gracias por venir! ¿De dónde vienen?
Awa: De Dakar. Chez nous, on parle wolof et français.=De Dakar. En mi país hablamos wolof y francés.
Marc: Et moi, de Montréal. J'ai fini de souper, mais j'ai encore faim !=Y yo, de Montreal. Ya terminé de cenar, ¡pero todavía tengo hambre!
Camila: Souper ? Ici, on dit dîner, n'est-ce pas ?=¿Souper? Aquí se dice dîner, ¿verdad?
Marc: Oui, tandis que chez nous, dîner, c'est à midi.=Sí, mientras que en mi tierra «dîner» es a mediodía.
Awa: Au Sénégal, on dit « essencerie » au lieu de « station-service ».=En Senegal decimos «essencerie» en lugar de «station-service».
Camila: J'adore ! Le français n'appartient donc pas qu'à la France.=¡Me encanta! Entonces el francés no le pertenece solo a Francia.
Awa: Exactement. Et maintenant, il est un peu à toi aussi.=Exactamente. Y ahora también es un poco tuyo.`,
`¿Qué es «dîner» en Quebec, según Marc?|La comida del mediodía|El desayuno|Un antojito nocturno
¿Qué es una «essencerie» en Senegal?|Una gasolinera|Una perfumería|Una farmacia
¿Qué le dice Awa a Camila al final?|Que el francés ya es un poco suyo|Que debe aprender wolof|Que visite Dakar`);
/* ---------- C1 ---------- */
GS.H('fr', "Coup de fatigue", 'Un lunes difícil después de tres semanas sin descanso.',
`Hugo: Tu as une petite mine. Tu as fait nuit blanche ?=Tienes mala cara. ¿Pasaste la noche en blanco?
Camila: J'ai eu du pain sur la planche tout le week-end.=Tuve un montón de trabajo todo el fin de semana.
Hugo: Tu vas finir par tomber dans les pommes !=¡Vas a acabar desmayándote!
Camila: Je sais, mais je ne veux pas baisser les bras.=Lo sé, pero no quiero darme por vencida.
Hugo: Personne ne te demande de jeter l'éponge. Repose-toi.=Nadie te pide que tires la toalla. Descansa.
Camila: Et si un client nous pose un lapin comme samedi ?=¿Y si un cliente nos deja plantados como el sábado?
Hugo: On ne va pas en faire tout un fromage.=No vamos a hacer un drama por eso.
Camila: Bon, tu m'as convaincue. Demain, je fais la grasse matinée.=Bueno, me convenciste. Mañana me levanto tarde.`,
`¿Qué significa «avoir du pain sur la planche»?|Tener mucho trabajo|Tener mucha hambre|Ser panadero
¿Qué pasó el sábado?|Un cliente los dejó plantados|Se les quemó el pan|Hubo una pelea
¿Qué hará Camila mañana?|Levantarse tarde|Trabajar doble|Ir al médico`);
GS.H('fr', "L'émission de radio", 'Invitan a Camila a un debate sobre los pequeños comercios.',
`L'animateur: Certes, les petits cafés ont du charme, mais sont-ils rentables ?=Ciertamente, los cafés pequeños tienen encanto, pero ¿son rentables?
Camila: Je ne crois pas que la rentabilité ait jamais été leur seul but.=No creo que la rentabilidad haya sido jamás su único fin.
Un économiste: Il n'empêche que la moitié ferme avant trois ans.=Eso no quita que la mitad cierre antes de tres años.
Camila: J'en conviens. Toutefois, bien peu ont été soutenus.=Lo admito. Sin embargo, muy pocos recibieron apoyo.
Un économiste: Vous plaidez donc pour des subventions ?=¿Aboga entonces por subsidios?
Camila: Plutôt pour des loyers encadrés. En outre, un café crée du lien.=Más bien por rentas reguladas. Además, un café crea vínculos.
L'animateur: Je regrette que nous n'ayons pas eu plus de temps.=Lamento que no hayamos tenido más tiempo.
Camila: Alors, venez continuer le débat au comptoir !=¡Entonces vengan a continuar el debate en la barra!`,
`¿Qué dato da el economista?|La mitad cierra antes de tres años|Los cafés son muy rentables|Hay demasiados cafés
¿Qué pide Camila?|Rentas reguladas|Subsidios directos|Menos impuestos
¿Qué lamenta el conductor?|La falta de tiempo|El tono del debate|La ausencia del alcalde`);
GS.H('fr', 'Le cahier retrouvé', 'Detrás de una pared del café aparece un cuaderno de 1944. Inès lo lee en voz alta.',
`Inès: Écoute : « Elle entra, posa sa valise et ne dit rien. »=Escucha: «Ella entró, dejó su maleta y no dijo nada».
Camila: On dirait un roman. Qui l'a écrit ?=Parece una novela. ¿Quién lo escribió?
Inès: Une certaine Jeanne. « Ce soir-là, nous dansâmes jusqu'à l'aube. »=Una tal Jeanne. «Aquella noche bailamos hasta el alba».
Camila: « Dansâmes »… On ne dit plus ça aujourd'hui, si ?=«Dansâmes»… Eso ya no se dice hoy, ¿o sí?
Inès: À l'oral, jamais. Mais à l'écrit, cela donne du souffle au récit.=Oralmente, nunca. Pero por escrito le da aliento al relato.
Camila: Et que devint-elle, cette Jeanne ?=¿Y qué fue de esa Jeanne?
Inès: La dernière page est arrachée.=La última página está arrancada.
Camila: Alors, il faut absolument qu'on la retrouve.=Entonces tenemos que encontrarla a como dé lugar.`,
`¿Qué encontraron?|Un cuaderno de 1944|Un cuadro|Una caja de joyas
¿Cuándo se usa el passé simple hoy?|Solo por escrito|Todos los días al hablar|Nunca
¿Qué le falta al cuaderno?|La última página|La portada|El nombre de la autora`);
GS.H('fr', 'Le litige', 'El dueño reclama el cuaderno. Consultan a una abogada.',
`L'avocate: Le propriétaire exige la restitution du document.=El propietario exige la devolución del documento.
Camila: En a-t-il le droit ? Nous l'avons découvert pendant les travaux.=¿Tiene derecho? Lo descubrimos durante las obras.
L'avocate: La découverte d'un trésor obéit à des règles précises.=El hallazgo de un tesoro obedece a reglas precisas.
Hugo: Un cahier, c'est un trésor aux yeux de la loi ?=¿Un cuaderno es un tesoro a los ojos de la ley?
L'avocate: Cela dépend de l'identification de son auteure.=Depende de la identificación de su autora.
Camila: Si Jeanne est vivante, le cahier lui revient donc.=Si Jeanne está viva, el cuaderno le corresponde a ella, entonces.
L'avocate: Tout à fait. Vous auriez intérêt à la retrouver avant l'audience.=Así es. Les convendría encontrarla antes de la audiencia.
Camila: Nous avons trois semaines. Au travail !=Tenemos tres semanas. ¡A trabajar!`,
`¿Qué exige el propietario?|Que le devuelvan el cuaderno|Que paguen una multa|Que cierren el café
¿De qué depende el caso?|De identificar a la autora|Del valor del papel|Del contrato de renta
¿Cuánto tiempo tienen?|Tres semanas|Tres días|Tres meses`);
GS.H('fr', 'À qui appartient le passé ?', 'Mientras buscan, Inès se pone filosófica.',
`Inès: Quoi qu'on fasse, on trahit un peu son intimité.=Hagamos lo que hagamos, traicionamos un poco su intimidad.
Camila: Pourtant, on n'écrit pas pour que personne ne lise.=Sin embargo, uno no escribe para que nadie lea.
Inès: Encore faudrait-il savoir à qui elle s'adressait.=Habría que saber todavía a quién se dirigía.
Camila: Bien qu'elle soit inconnue, j'ai l'impression de la connaître.=Aunque es una desconocida, tengo la impresión de conocerla.
Inès: C'est tout le paradoxe de la mémoire : on s'invente des proches.=Es toda la paradoja de la memoria: nos inventamos seres cercanos.
Camila: Si profond que soit ton raisonnement, il me faut un café.=Por profundo que sea tu razonamiento, necesito un café.
Inès: Je pense, donc je bois. Descartes aurait approuvé.=Pienso, luego bebo. Descartes lo habría aprobado.`,
`¿Qué le preocupa a Inès?|Traicionar la intimidad de Jeanne|Perder el juicio|No terminar a tiempo
¿Qué responde Camila?|Que nadie escribe para que no lo lean|Que Jeanne ya murió|Que el cuaderno es suyo
¿Qué frase famosa parodia Inès?|«Pienso, luego existo»|«Ser o no ser»|«El Estado soy yo»`);
GS.H('fr', 'Aux archives', 'Una archivista les ayuda a seguir la pista de Jeanne.',
`L'archiviste: Jeanne Morel a rejoint la Résistance en 1942.=Jeanne Morel se unió a la Resistencia en 1942.
Camila: Une résistante ! Que faisait-elle au juste ?=¡Una miembro de la Resistencia! ¿Qué hacía exactamente?
L'archiviste: Elle transmettait des messages en les cachant dans des livres.=Transmitía mensajes escondiéndolos en libros.
Camila: Et après la Libération, qu'est-elle devenue ?=¿Y después de la Liberación, qué fue de ella?
L'archiviste: Figurez-vous qu'elle est partie pour le Mexique en 1946.=Imagínese que se fue a México en 1946.
Camila: Au Mexique ? Vous plaisantez ?=¿A México? ¿Está bromeando?
L'archiviste: Pas du tout. Voici son adresse de l'époque : rue de Oaxaca.=Para nada. Aquí está su dirección de entonces: calle Oaxaca.
Camila: J'en ai la chair de poule.=Se me pone la piel de gallina.`,
`¿Qué hizo Jeanne en la guerra?|Transmitía mensajes escondidos en libros|Era enfermera|Era piloto
¿A dónde se fue en 1946?|A México|A Canadá|A España
¿Cómo reacciona Camila?|Se le pone la piel de gallina|Se enoja|Se aburre`);
GS.H('fr', 'Madame, Monsieur…', 'Camila redacta una carta formal al consulado con ayuda de Inès.',
`Camila: « Je me permets de vous écrire au sujet de Jeanne Morel. »=«Me permito escribirle acerca de Jeanne Morel».
Inès: Très bien. Et ta demande ?=Muy bien. ¿Y tu petición?
Camila: « Je vous saurais gré de bien vouloir m'indiquer ses coordonnées. »=«Le agradecería que tuviera a bien indicarme sus datos de contacto».
Inès: Parfait. N'oublie pas les pièces jointes.=Perfecto. No olvides los archivos adjuntos.
Camila: « Vous trouverez ci-joint une copie du document. »=«Encontrará adjunta una copia del documento».
Inès: Et pour finir, la fameuse formule de politesse.=Y para terminar, la famosa fórmula de cortesía.
Camila: « Veuillez agréer mes salutations distinguées. » C'est interminable !=«Reciba mis atentos saludos». ¡Es interminable!
Inès: Bienvenue dans l'administration française !=¡Bienvenida a la burocracia francesa!`,
`¿A quién le escribe?|Al consulado|Al propietario|A la abogada
¿Qué pide?|Los datos de contacto de Jeanne|Una visa|Dinero para el juicio
¿Qué significa «ci-joint»?|Adjunto|Urgente|Firmado`);
GS.H('fr', 'Un truc de ouf', 'Llega la respuesta. Hugo no puede con la emoción, y se le sale el argot.',
`Hugo: Camila, ramène-toi, vite ! C'est un truc de ouf !=¡Camila, vente, rápido! ¡Está de locos!
Camila: Quoi, encore ? J'étais en train de bouffer, moi.=¿Ahora qué? Yo estaba tragando.
Hugo: Laisse tomber ta bouffe ! La meuf du consulat a répondu.=¡Deja tu comida! La chava del consulado contestó.
Camila: Sans déconner ? Et elle dit quoi ?=¿Neta? ¿Y qué dice?
Hugo: Jeanne a cent deux ans et elle kiffe toujours danser !=¡Jeanne tiene ciento dos años y le sigue latiendo bailar!
Camila: Arrête, tu me fais marcher.=Ya, me estás tomando el pelo.
Hugo: Grave pas ! Elle veut nous voir en visio ce soir.=¡Para nada! Quiere vernos por videollamada hoy en la noche.
Camila: J'hallucine. Je suis trop contente, là.=No lo puedo creer. Estoy súper feliz.`,
`¿Qué significa «une meuf»?|Una chava|Una carta|Una oficina
¿Cuántos años tiene Jeanne?|102|92|82
¿Qué quiere hacer Jeanne?|Verlos por videollamada|Vender el cuaderno|Venir a París`);
/* ---------- C2 ---------- */
GS.H('fr', "L'appel de Jeanne", 'Por fin, la videollamada con Jeanne Morel, desde Oaxaca.',
`Jeanne: Alors, c'est vous qui avez mis la main sur mon cahier ?=¿Así que ustedes son quienes dieron con mi cuaderno?
Camila: Oui, madame. Nous étions à mille lieues d'imaginer votre histoire.=Sí, señora. Estábamos a años luz de imaginar su historia.
Jeanne: J'en ai vu des vertes et des pas mûres, ma petite.=Las he visto de todos los colores, mi niña.
Camila: Pourquoi avoir arraché la dernière page ?=¿Por qué arrancó la última página?
Jeanne: Il ne faut pas réveiller le chat qui dort… mais soit.=Mejor no despertar al gato que duerme… pero está bien.
Camila: Nous ne voudrions pas remuer le couteau dans la plaie.=No quisiéramos hurgar en la herida.
Jeanne: À mon âge, on n'a plus de temps à perdre. Je l'ai gardée.=A mi edad ya no hay tiempo que perder. La guardé.
Camila: Vous l'avez encore ? Les bras m'en tombent !=¿Todavía la tiene? ¡Me quedo de una pieza!`,
`¿Dónde está la última página?|La tiene Jeanne|Se quemó|Está en el archivo
¿Qué significa «en voir des vertes et des pas mûres»?|Vivir de todo|Comer fruta verde|Ser inexperto
¿Qué tono tiene Jeanne?|Franco y con humor|Frío y molesto|Tímido`);
GS.H('fr', 'Les mots justes', 'Jeanne lee la página que faltaba, y buscan cómo traducirla.',
`Jeanne: J'avais écrit : « Je pars, non par lâcheté, mais par lassitude. »=Había escrito: «Me voy, no por cobardía, sino por hastío».
Camila: « Lassitude »… Fatigue ? Ennui ? Le mot m'échappe en espagnol.=«Lassitude»… ¿Cansancio? ¿Aburrimiento? Se me escapa la palabra en español.
Jeanne: Ni l'un ni l'autre. C'est la fatigue de l'âme.=Ni una ni otra. Es el cansancio del alma.
Camila: Hastío, peut-être. Ou desgano. La nuance est ténue.=Hastío, tal vez. O desgano. El matiz es tenue.
Jeanne: Vous voyez, traduire, c'est choisir ce que l'on accepte de perdre.=Ya ve, traducir es elegir lo que uno acepta perder.
Camila: Et parfois, découvrir ce que sa propre langue taisait.=Y a veces, descubrir lo que callaba la propia lengua.
Jeanne: Voilà une phrase que j'aurais aimé écrire.=Esa es una frase que me habría gustado escribir.`,
`¿Por qué se fue Jeanne?|Por hastío|Por miedo|Por amor
¿Qué es traducir, según Jeanne?|Elegir lo que se acepta perder|Copiar palabra por palabra|Traicionar al autor
¿Qué siente Jeanne por la frase de Camila?|Admiración|Desacuerdo|Indiferencia`);
GS.H('fr', 'À la une', 'La historia llega a un periódico nacional. Una periodista entrevista a Camila.',
`La journaliste: L'affaire aura fait couler beaucoup d'encre.=El caso habrá hecho correr mucha tinta.
Camila: À tort, parfois. On a prétendu que nous cherchions la gloire.=A veces sin razón. Se dijo que buscábamos la fama.
La journaliste: Le propriétaire aurait retiré sa plainte, selon nos sources.=El propietario habría retirado su demanda, según nuestras fuentes.
Camila: Je vous le confirme. D'ici mardi, tout aura été réglé.=Se lo confirmo. De aquí al martes, todo se habrá arreglado.
La journaliste: Que répondez-vous à ceux qui parlent d'un coup de pub ?=¿Qué les responde a quienes hablan de un truco publicitario?
Camila: Qu'ils viennent lire le cahier. Il est exposé au café, en accès libre.=Que vengan a leer el cuaderno. Está expuesto en el café, de libre acceso.
La journaliste: Voilà qui devrait clore la polémique.=Eso debería cerrar la polémica.`,
`¿Qué hizo el propietario?|Retiró su demanda|Vendió el local|Publicó el cuaderno
¿Qué indica «aurait retiré» en la prensa?|Información no confirmada|Un hecho futuro|Un deseo
¿Dónde está el cuaderno?|Expuesto en el café|En el Louvre|Con la policía`);
GS.H('fr', "L'encre invisible", 'Un laboratorio analiza el cuaderno y encuentra algo más.',
`Le chercheur: L'imagerie multispectrale a révélé une seconde couche d'écriture.=La imagen multiespectral reveló una segunda capa de escritura.
Camila: Vous voulez dire qu'il y a un texte sous le texte ?=¿Quiere decir que hay un texto debajo del texto?
Le chercheur: En quelque sorte. L'encre était à base de jus de citron.=En cierto modo. La tinta era a base de jugo de limón.
Camila: Un procédé artisanal, mais diablement efficace.=Un procedimiento artesanal, pero endiabladamente eficaz.
Le chercheur: Nos algorithmes ont reconstitué environ quatre-vingts pour cent des caractères.=Nuestros algoritmos reconstruyeron alrededor del ochenta por ciento de los caracteres.
Camila: Et que disent-ils, ces messages ?=¿Y qué dicen esos mensajes?
Le chercheur: Ce sont des noms. Ceux des familles qu'elle a sauvées.=Son nombres. Los de las familias que ella salvó.
Camila: Elle ne nous en avait pas soufflé mot.=No nos había dicho ni una palabra.`,
`¿Con qué estaba hecha la tinta?|Jugo de limón|Leche|Vino
¿Qué revela el texto oculto?|Los nombres de familias salvadas|Un mapa del tesoro|Una carta de amor
¿Jeanne les había contado esto?|No|Sí, en la llamada|Sí, por carta`);
GS.H('fr', 'Le discours', 'Homenaje a Jeanne. Camila toma la palabra ante cientos de personas.',
`Camila: Qui étions-nous pour ouvrir ce cahier ? Des passants, rien de plus.=¿Quiénes éramos nosotros para abrir ese cuaderno? Transeúntes, nada más.
Camila: Je craignais que ces pages ne se taisent à jamais.=Temía que esas páginas callaran para siempre.
Camila: Or, elles parlent. Elles parlent de courage, de peur et de pain partagé.=Ahora bien, hablan. Hablan de valor, de miedo y de pan compartido.
Hugo: Elle est impressionnante, non ?=Es impresionante, ¿no?
Inès: Dire qu'elle ne savait pas demander son chemin il y a quatre ans !=¡Y pensar que hace cuatro años no sabía preguntar por una calle!
Camila: Peut-être ne sommes-nous que les lecteurs de ceux qui nous précèdent.=Quizá no seamos sino los lectores de quienes nos preceden.
Camila: Alors lisons, et n'oublions pas d'écrire à notre tour.=Entonces leamos, y no olvidemos escribir a nuestra vez.`,
`¿Qué temía Camila?|Que las páginas callaran para siempre|Que nadie fuera al evento|Que Jeanne se enojara
En «que ces pages ne se taisent», el «ne» es…|expletivo: no niega|una negación|un error
¿Qué recuerda Inès?|Que Camila no sabía preguntar una dirección|Que Camila odiaba hablar en público|Que se conocieron en el metro`);
GS.H('fr', "L'invitation de Montréal", 'Marc llama desde Quebec con una propuesta.',
`Marc: Allô, Camila ! Es-tu assise ? J'ai toute une nouvelle !=¡Bueno, Camila! ¿Estás sentada? ¡Tengo una notición!
Camila: Vas-y, accouche ! Tu me fais peur.=¡Ándale, suéltalo! Me asustas.
Marc: On veut ouvrir une succursale de ton café icitte, à Montréal.=Queremos abrir una sucursal de tu café aquí, en Montreal.
Camila: T'es pas sérieux ! En plein hiver, à moins trente ?=¡No hablas en serio! ¿En pleno invierno, a menos treinta?
Marc: Ben là, c'est justement quand il fait frette qu'on veut du chocolat chaud !=¡Pues justo cuando hace un frío tremendo es cuando queremos chocolate caliente!
Camila: C'est pas bête. Et vous serviriez de la poutine au mole ?=No es mala idea. ¿Y servirían poutine con mole?
Marc: Tiguidou ! Tu viens d'inventer le plat national.=¡Perfecto! Acabas de inventar el platillo nacional.
Camila: Donne-moi une fin de semaine pour y penser.=Dame un fin de semana para pensarlo.`,
`¿Qué propone Marc?|Abrir una sucursal en Montreal|Vender el café|Escribir un libro
¿Qué significa «frette» en Quebec?|Mucho frío|Hambre|Prisa
¿Qué significa «icitte»?|Aquí|Ayer|Rápido`);
GS.H('fr', 'Le syndrome de l\'imposteur', 'Antes de decidir, Camila habla con una psicóloga.',
`La psychologue: Vous dites que tout cela relève de la chance.=Usted dice que todo esto es cuestión de suerte.
Camila: Oui, j'ai le sentiment qu'on finira par me démasquer.=Sí, siento que van a acabar por desenmascararme.
La psychologue: Et si vous vous accordiez le bénéfice du doute ?=¿Y si se diera a sí misma el beneficio de la duda?
Camila: C'est plus facile à dire qu'à faire.=Es más fácil decirlo que hacerlo.
La psychologue: Dans quelle langue vous jugez-vous ?=¿En qué idioma se juzga?
Camila: Tiens… En espagnol. Et je me console en français.=Vaya… En español. Y me consuelo en francés.
La psychologue: Voilà qui est éclairant. Qu'en déduisez-vous ?=Eso es revelador. ¿Qué deduce de ello?
Camila: Que j'ai désormais deux voix, et que l'une peut rassurer l'autre.=Que ahora tengo dos voces, y que una puede tranquilizar a la otra.`,
`¿Qué siente Camila?|Que la van a desenmascarar|Que está aburrida|Que extraña su casa
¿En qué idioma se consuela?|En francés|En español|En inglés
¿A qué conclusión llega?|Una de sus voces puede tranquilizar a la otra|Debe dejar el francés|La suerte lo es todo`);
GS.H('fr', 'Quatre ans plus tard', 'Suena el timbre del departamento. Esta vez abre Camila.',
`Un garçon: Bonjour… Je suis… euh… Mateo. Je suis mexicain.=Hola… Soy… eh… Mateo. Soy mexicano.
Camila: Enchantée, Mateo ! Bienvenue à Paris.=¡Mucho gusto, Mateo! Bienvenido a París.
Un garçon: Pardon, je ne parle pas bien français.=Perdón, no hablo bien francés.
Camila: Moi non plus, il y a quatre ans. Entre donc !=Yo tampoco, hace cuatro años. ¡Pásale!
Un garçon: C'est difficile ?=¿Es difícil?
Camila: C'est un chemin. Une demi-heure par jour, et un beau matin, tu rêves en français.=Es un camino. Media hora al día, y una buena mañana sueñas en francés.
Hugo: Camila, où sont mes clés ?=Camila, ¿dónde están mis llaves?
Camila: Dans le frigo, Hugo. Comme d'habitude.=En el refri, Hugo. Como siempre.`,
`¿Quién llega al departamento?|Un mexicano recién llegado|El hermano de Hugo|Un cliente del café
¿Qué consejo da Camila?|Media hora al día|Vivir con franceses|Ver películas
¿Dónde están las llaves de Hugo?|En el refri|En la mesa|En el café`);
