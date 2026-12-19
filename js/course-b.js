// Habla course content: units 7–12 (A1 → A2).
// Schema and answer-string mini-language: see course notes ('|' alternatives, '[a/b]' inline options, '(…)' hints).

export default [
// ───────────────────────────────────────────── Unit 7
{
  id: 'u7', title: 'Present tense: -er & -ir verbs', es: 'Verbos en -er e -ir', blurb: 'Eat, drink, live, write',
  tips: [
    { id: 'u7t1', title: '-er and -ir endings', html: `<p>Drop <b>-er</b> or <b>-ir</b> and add these endings. Good news: the two sets are identical except for <b>nosotros</b> and <b>vosotros</b>, where each verb keeps its own vowel.</p>
<table class="tbl"><tr><th></th><th>comer (eat)</th><th>vivir (live)</th></tr>
<tr><td>yo</td><td>como</td><td>vivo</td></tr>
<tr><td>tú</td><td>comes</td><td>vives</td></tr>
<tr><td>él/ella/usted</td><td>come</td><td>vive</td></tr>
<tr><td>nosotros</td><td>com<b>emos</b></td><td>viv<b>imos</b></td></tr>
<tr><td>vosotros</td><td>com<b>éis</b></td><td>viv<b>ís</b></td></tr>
<tr><td>ellos/ustedes</td><td>comen</td><td>viven</td></tr></table>
<p>Compare -ar verbs, which use <b>a</b> (hablas, habla). The -er and -ir verbs use <b>e</b> instead, so once you know <span class="es">comes</span> you already know <span class="es">vives</span>.</p>` },
    { id: 'u7t2', title: 'Deber + infinitive, and creo que sí', html: `<p><b>Deber</b> means "should" or "must". Conjugate deber, then add the second verb in the infinitive, just like English "should + verb": <span class="es">Debes dormir</span> = You should sleep. Never conjugate the second verb: <i>debes duermes</i> is wrong.</p>
<p><b>Creo que sí</b> / <b>Creo que no</b> (I think so / I don't think so) come from <b>creer</b> (to believe), another regular -er verb. Literally: "I believe that yes".</p>
<p>That <b>que</b> matters. In English "that" is optional (I think it's late), but in Spanish <b>que</b> is compulsory: <span class="es">Creo que es tarde</span>.</p>` },
  ],
  lessons: [
    { title: 'Eating & reading', tip: 'u7t1',
      items: [
        ['comer', 'to eat'],
        ['Como fruta todos los días.', 'I eat fruit every day.'],
        ['¿Qué bebes?', 'What are you drinking? (informal)|What do you drink? (informal)'],
        ['Bebemos agua.', 'We [drink/are drinking] water.'],
        ['Ella lee mucho.', 'She reads a lot.'],
        ['Leo el periódico.', 'I [read/am reading] the [newspaper/paper].'],
        ['Aprendo español.', 'I [am learning/learn] Spanish.'],
        ['Mi hermano corre por el parque.', 'My brother [runs/is running/goes running] [in/around/through] the park.'],
      ],
      fills: [
        { s: 'Ellos ___ en un restaurante.', a: 'comen', h: 'comer', en: 'They eat in a restaurant.', why: '-er verbs: ellos/ellas end in -en.' },
        { s: '¿Tú ___ café?', a: 'bebes', h: 'beber', en: 'Do you drink coffee? (informal)', why: '-er verbs: tú ends in -es.' },
      ] },
    { title: 'Living & writing',
      items: [
        ['vivir', 'to live'],
        ['¿Dónde vives?', 'Where do you live? (informal)'],
        ['Vivimos cerca de la universidad.', 'We live [near/close to/near to] the university.'],
        ['Comparto piso con dos amigos.', 'I share [a flat/an apartment] with two friends.', 'Compartir piso (to share a flat) is very common in Spain. In Latin America: compartir departamento/apartamento.'],
        ['Escribo un correo.', 'I [am writing/write] an email.'],
        ['¿Abres la ventana, por favor?', '[Can/Could/Will/Would] you open the window, please? (informal)|[Can/Could/Will/Would] you open the window? (informal)'],
        ['Recibo muchos mensajes.', 'I [get/receive] [a lot of/lots of/many] messages.'],
        ['¿Cuándo abre la tienda?', 'When does the [shop/store] open?'],
      ],
      fills: [
        { s: 'Nosotros ___ en el centro.', a: 'vivimos', h: 'vivir', en: 'We live in the centre.', why: '-ir verbs: nosotros ends in -imos, not -emos.' },
        { s: 'Vosotros ___ muchos correos.', a: 'escribís', h: 'escribir', en: 'You (plural, Spain) write lots of emails.', why: '-ir verbs: vosotros ends in -ís, with an accent.' },
        { s: 'Mi madre ___ la puerta.', a: 'abre', h: 'abrir', en: 'My mum opens the door.', why: '-ir verbs share the -er ending for él/ella: abre, like come.' },
      ] },
    { title: 'Should & understand', tip: 'u7t2',
      items: [
        ['No comprendo.', "I don't understand."],
        ['¿Comprendes?', 'Do you understand? (informal)'],
        ['Debes descansar.', 'You [should/must/ought to] rest. (informal)'],
        ['Debemos estudiar más.', 'We [should/must/ought to/need to] study more.'],
        ['Venden fruta en el mercado.', 'They [sell/are selling] fruit [at/in] the market.'],
        ['Creo que sí.', 'I think so.', 'Literally "I believe that yes".'],
        ['Creo que no.', "I don't think so.|I think not."],
        ['Tú decides.', "You decide. (informal)|It's up to you. (informal)|You choose. (informal)"],
      ],
      fills: [
        { s: 'Tú ___ llamar a tu madre.', a: 'debes', h: 'deber', en: 'You should call your mum. (informal)', why: 'Deber + infinitive = should; the tú form of deber is debes.' },
        { s: '¿Ellos ___ su coche?', a: 'venden', h: 'vender', en: 'Are they selling their car?', why: '-er verbs: ellos ends in -en.' },
      ] },
  ]
},

// ───────────────────────────────────────────── Unit 8
{
  id: 'u8', title: 'Irregular essentials', es: 'Verbos irregulares', blurb: 'Have, go, do, want, can',
  tips: [
    { id: 'u8t1', title: 'The big irregulars', html: `<p>The most useful verbs are irregular. That's no accident: verbs used constantly get worn down over the centuries. Learn these three by heart.</p>
<table class="tbl"><tr><th></th><th>tener (have)</th><th>ir (go)</th><th>hacer (do/make)</th></tr>
<tr><td>yo</td><td>tengo</td><td>voy</td><td>hago</td></tr>
<tr><td>tú</td><td>tienes</td><td>vas</td><td>haces</td></tr>
<tr><td>él/ella/usted</td><td>tiene</td><td>va</td><td>hace</td></tr>
<tr><td>nosotros</td><td>tenemos</td><td>vamos</td><td>hacemos</td></tr>
<tr><td>vosotros</td><td>tenéis</td><td>vais</td><td>hacéis</td></tr>
<tr><td>ellos/ustedes</td><td>tienen</td><td>van</td><td>hacen</td></tr></table>
<p>In Spanish you <b>have</b> hunger, thirst, cold and years: <span class="es">Tengo hambre</span> (I'm hungry), <span class="es">Tengo 19 años</span> (I'm 19). Never <i>soy 19</i>.</p>` },
    { id: 'u8t2', title: 'Boot verbs: e → ie, o → ue', html: `<p>Some verbs change their stem vowel whenever it is stressed: <b>e → ie</b> (querer → quiero) and <b>o → ue</b> (poder → puedo). The endings stay regular.</p>
<table class="tbl"><tr><th></th><th>querer (want)</th><th>poder (can)</th></tr>
<tr><td>yo</td><td><b>quie</b>ro</td><td><b>pue</b>do</td></tr>
<tr><td>tú</td><td><b>quie</b>res</td><td><b>pue</b>des</td></tr>
<tr><td>él/ella/usted</td><td><b>quie</b>re</td><td><b>pue</b>de</td></tr>
<tr><td>nosotros</td><td>queremos</td><td>podemos</td></tr>
<tr><td>vosotros</td><td>queréis</td><td>podéis</td></tr>
<tr><td>ellos/ustedes</td><td><b>quie</b>ren</td><td><b>pue</b>den</td></tr></table>
<p>Why not nosotros and vosotros? There the stress falls on the ending (que<b>re</b>mos), so the stem stays as it is. Draw a line round the changed forms and you get a <b>boot</b>. Tener is a boot verb too: tienes, tiene.</p>` },
    { id: 'u8t3', title: 'Two must-know structures', html: `<p><b>ir a + infinitive</b> = going to. It's the easy way to talk about the future: <span class="es">Voy a estudiar</span> (I'm going to study). <span class="es">Vamos a…</span> can also mean "Let's…": <span class="es">¡Vamos a comer!</span></p>
<p><b>tener que + infinitive</b> = have to: <span class="es">Tengo que trabajar</span> (I have to work). Don't forget the <b>que</b>: <i>tengo trabajar</i> is wrong.</p>
<p>In both, conjugate only the first verb; the second always stays in the infinitive: <span class="es">Ella va a llamar</span>, <span class="es">Tenemos que salir</span>.</p>` },
  ],
  lessons: [
    { title: 'Tener & ir', tip: 'u8t1',
      items: [
        ['Tengo hambre.', "I'm hungry.", 'Literally "I have hunger". Same pattern with sed (thirst), frío (cold) and años (years).'],
        ['¿Tienes sed?', 'Are you thirsty? (informal)'],
        ['Tenemos frío.', 'We [are/feel] cold.'],
        ['¿Cuántos años tienes?', 'How old are you? (informal)'],
        ['Mi hermana tiene diecinueve años.', 'My sister is nineteen [years old/].|My sister is 19 [years old/].'],
        ['¿Adónde vas?', 'Where are you going? (informal)|Where are you off to? (informal)'],
        ['Voy al trabajo.', 'I [am going/go] to work.'],
        ['Vamos a la playa.', "Let's go to the beach.|We [are going/go] to the beach.", 'Vamos a… can mean "we are going to…" or "let\'s go to…".'],
      ],
      fills: [
        { s: 'Yo ___ mucha sed.', a: 'tengo', h: 'tener', en: "I'm very thirsty.", why: 'Tener is irregular in the yo form: tengo.' },
        { s: '¿Tú ___ al cine esta noche?', a: 'vas', h: 'ir', en: 'Are you going to the cinema tonight? (informal)', why: 'Ir is fully irregular: voy, vas, va, vamos, vais, van.' },
      ] },
    { title: 'Do, want, can', tip: 'u8t2',
      items: [
        ['Hago los deberes.|Hago la tarea.', 'I [am doing/do] [my/the] homework.', 'Los deberes in Spain; la tarea in Latin America.'],
        ['Hace calor.', "It's [hot/warm].", 'Weather uses hacer: literally "it makes heat". Also hace frío (it\'s cold), hace sol (it\'s sunny).'],
        ['Hace mucho frío.', "It's [very/really] cold."],
        ['¿Qué haces?', 'What are you doing? (informal)|What do you do? (informal)'],
        ['Quiero ir a casa.', 'I want to go home.|I would like to go home.'],
        ['¿Quieres venir?', 'Do you want to come? (informal)|Would you like to come? (informal)'],
        ['¿Puedo pasar?', '[Can/May] I come in?'],
        ['No puedo dormir.', "I can't sleep."],
      ],
      fills: [
        { s: 'Nosotros no ___ venir mañana.', a: 'podemos', h: 'poder', en: "We can't come tomorrow.", why: 'Boot verbs keep the normal stem in nosotros: podemos, not puedemos.' },
        { s: '¿Tú ___ ver una película?', a: 'quieres', h: 'querer', en: 'Do you want to watch a film? (informal)', why: 'Querer is a boot verb: e changes to ie in the tú form.' },
        { s: 'Hoy ___ sol.', a: 'hace', h: 'hacer', en: "It's sunny today.", why: 'Weather uses hace (it makes): hace sol, hace calor, hace frío.' },
      ] },
    { title: 'Plans & obligations', tip: 'u8t3',
      items: [
        ['Tengo que trabajar.', 'I [have to/must/have got to/need to] work.'],
        ['¿Tienes que estudiar hoy?', 'Do you have to study today? (informal)|Have you got to study today? (informal)'],
        ['Voy a llamar a mi madre.', "I'm going to [call/phone/ring] my [mum/mom/mother].|I will [call/phone/ring] my [mum/mom/mother]."],
        ['Vamos a comer.', "Let's eat.|We are going to eat."],
        ['¿Qué vas a hacer mañana?', 'What are you going to do tomorrow? (informal)|What will you do tomorrow? (informal)'],
        ['Va a llover.', "It's going to rain.|It will rain."],
        ['No tengo que ir.', "I don't [have/need] to go.|I have not got to go."],
        ['Van a hacer una fiesta.', 'They are going to [have/throw/hold] a party.|They will [have/throw/hold] a party.'],
      ],
      fills: [
        { s: 'Mañana ___ a estudiar.', a: 'voy', h: 'ir', en: "Tomorrow I'm going to study.", why: 'Ir a + infinitive: conjugate ir (voy), then a, then the infinitive.' },
        { s: 'Ella tiene ___ trabajar el sábado.', a: 'que', en: 'She has to work on Saturday.', why: 'Obligation is tener que + infinitive; the que cannot be left out.' },
      ] },
  ]
},

// ───────────────────────────────────────────── Unit 9
{
  id: 'u9', title: 'Likes & dislikes', es: 'Gustos', blurb: 'Gustar, hobbies, what you love',
  tips: [
    { id: 'u9t1', title: 'Gustar works backwards', html: `<p>Spanish doesn't say "I like chocolate". It says <span class="es">Me gusta el chocolate</span>: "chocolate <b>pleases</b> me". The thing liked is the subject, so the verb agrees with <b>the thing</b>, not with you.</p>
<ul><li>One thing → <b>gusta</b>: <span class="es">Me gusta la música</span></li>
<li>Several things → <b>gustan</b>: <span class="es">Me gustan los perros</span></li>
<li>An activity (infinitive) counts as one "thing" → always <b>gusta</b>: <span class="es">Me gusta nadar</span></li></ul>
<p>To change who is pleased, change the pronoun: <b>me</b>, <b>te</b> (you), <b>le</b> (him/her/you formal), <b>nos</b> (us), <b>os</b> (you all, Spain), <b>les</b> (them/you all). Note the article too: <i>el</i> chocolate, <i>la</i> música.</p>` },
    { id: 'u9t2', title: 'A mí, a ella, a Juan', html: `<p><b>Le</b> can mean him, her or you (formal), so Spanish often adds <b>a + person</b> to make it clear: <span class="es">A ella le gusta correr</span> (she likes running).</p>
<p>With a name or noun this is how you say who: <span class="es">A Juan le gustan los videojuegos</span>. Notice that <b>le</b> stays even though Juan is named: it is not optional.</p>
<p>With <b>a mí, a ti, a nosotros…</b> you add emphasis or contrast, like stressing a word in English: <span class="es">A mí me gusta, pero a él no</span> (<i>I</i> like it, but he doesn't).</p>
<p>Quick replies: <span class="es">A mí también</span> (me too), <span class="es">A mí tampoco</span> (me neither).</p>` },
    { id: 'u9t3', title: 'Encantar, interesar & preferir', html: `<p><b>Encantar</b> (to love, for things and activities) and <b>interesar</b> (to interest) work backwards exactly like gustar: <span class="es">Me encantan los gatos</span>, <span class="es">¿Te interesa el arte?</span> Never say <i>yo encanto</i>.</p>
<p><b>Preferir</b> is the opposite: a normal verb where <b>you</b> are the subject. It's also a boot verb (e → ie): <b>prefiero, prefieres, prefiere</b>, preferimos, preferís, <b>prefieren</b>.</p>
<p>For people you love, use <b>querer</b>: <span class="es">Te quiero</span> (I love you).</p>` },
  ],
  lessons: [
    { title: 'I like it', tip: 'u9t1',
      items: [
        ['Me gusta el chocolate.', 'I like chocolate.'],
        ['Me gustan los perros.', 'I like dogs.'],
        ['¿Te gusta la música?', 'Do you like music? (informal)'],
        ['No me gusta el fútbol.', "I don't like [football/soccer]."],
        ['Nos gusta cocinar.', 'We like [cooking/to cook].'],
        ['Le gusta leer.', '[He/She] likes [reading/to read].|You like [reading/to read]. (formal)', 'Le can mean him, her or you (formal).'],
        ['¿Os gustan las películas de terror?', 'Do you like horror [films/movies]? (plural, Spain)'],
        ['Les gusta bailar.', 'They like [dancing/to dance].|You like [dancing/to dance]. (plural)'],
      ],
      fills: [
        { s: 'Me ___ las fresas.', a: 'gustan', h: 'gustar', en: 'I like strawberries.', why: 'Las fresas is plural, so the verb is gustan.' },
        { s: '¿___ gusta nadar?', a: 'Te', en: 'Do you like swimming? (informal)', why: 'Te means "to you" (informal); gustar needs this pronoun in front.' },
      ] },
    { title: 'Hobbies', tip: 'u9t2',
      items: [
        ['nadar', 'to swim'],
        ['A mí me gusta nadar.', 'I like [swimming/to swim].', 'A mí adds emphasis: "I (for my part) like swimming".'],
        ['A ella le gusta correr.', 'She likes [running/to run].'],
        ['A Juan le gustan los videojuegos.', 'Juan likes [video games/videogames/computer games].'],
        ['¿A usted le gusta viajar?', 'Do you like [travelling/traveling/to travel]? (formal)'],
        ['A mis padres les gusta el cine.', 'My parents like [the cinema/cinema/films/movies/the movies].'],
        ['A mí también.', 'Me too.|So do I.', 'Agreeing with something positive. To agree with a negative, say "A mí tampoco".'],
        ['A mí tampoco.', 'Me neither.|Neither do I.|Nor do I.|Me either.'],
      ],
      fills: [
        { s: 'A mi padre ___ gusta cocinar.', a: 'le', en: 'My dad likes cooking.', why: 'Even after "a mi padre" you still need le before gusta.' },
        { s: 'A nosotros ___ gustan los conciertos.', a: 'nos', en: 'We like concerts.', why: 'A nosotros pairs with nos: a nosotros nos gustan.' },
      ] },
    { title: 'Love, interest, prefer', tip: 'u9t3',
      items: [
        ['¡Me encanta!', 'I love it!'],
        ['Me encanta esta canción.', 'I love this song.|I really like this song.'],
        ['Me encantan los gatos.', 'I love cats.'],
        ['¿Te interesa la historia?', 'Are you interested in history? (informal)|Does history interest you? (informal)'],
        ['No me interesan los deportes.', "I'm not interested in [sports/sport].|Sports don't interest me."],
        ['Prefiero el té.', 'I prefer tea.'],
        ['¿Qué prefieres, el cine o el teatro?', '[Which/What] do you prefer, [the cinema/films/movies] or [the theatre/the theater/theatre/theater]? (informal)'],
        ['Preferimos quedarnos en casa.', 'We prefer [to stay/staying] [at home/home/in].|We would rather stay [at home/home/in].'],
      ],
      fills: [
        { s: 'A Ana le ___ las novelas.', a: 'encantan', h: 'encantar', en: 'Ana loves novels.', why: 'Encantar works like gustar: a plural thing takes encantan.' },
        { s: 'Yo ___ la playa.', a: 'prefiero', h: 'preferir', en: 'I prefer the beach.', why: 'Preferir is a normal boot verb with yo as subject: e becomes ie (prefiero).' },
      ] },
  ]
},

// ───────────────────────────────────────────── Unit 10
{
  id: 'u10', title: 'Around town', es: 'En la ciudad', blurb: 'Places, directions, getting lost',
  tips: [
    { id: 'u10t1', title: 'Hay vs está', html: `<p>Both can come out as "there is" in English, but they answer different questions.</p>
<ul><li><b>Hay</b> (there is/are) says something <b>exists</b>. Use it with un/una, numbers or no article: <span class="es">Hay un banco en la plaza</span>. It never changes: <span class="es">Hay dos bancos</span>.</li>
<li><b>Está / están</b> says <b>where</b> a specific, known thing is. Use it with el/la/los/las or names: <span class="es">El banco está en la plaza</span>.</li></ul>
<p>Rule of thumb: <b>a</b> bank → hay; <b>the</b> bank → está. So <i>hay el banco</i> is wrong, and so is <i>está un banco</i>.</p>` },
    { id: 'u10t2', title: 'Al & del', html: `<p>Spanish avoids the clash of <b>a el</b> and <b>de el</b>, so they always merge:</p>
<table class="tbl"><tr><td>a + el</td><td><b>al</b></td><td><span class="es">Voy al museo</span></td></tr>
<tr><td>de + el</td><td><b>del</b></td><td><span class="es">cerca del banco</span></td></tr></table>
<p>Only <b>el</b> merges. La, los and las stay separate: <span class="es">a la estación</span>, <span class="es">cerca de los bancos</span>.</p>
<p>This matters for directions, because so many place phrases end in <b>de</b>: <b>cerca de</b> (near), <b>lejos de</b> (far from), <b>al lado de</b> (next to), <b>enfrente de</b> (opposite). So it's <span class="es">al lado del supermercado</span> but <span class="es">al lado de la farmacia</span>.</p>` },
    { id: 'u10t3', title: 'Asking & giving directions', html: `<p>To ask the way: <span class="es">Perdone, ¿cómo llego a…?</span> (Excuse me, how do I get to…?) or simply <span class="es">¿Dónde está…?</span></p>
<p>Directions to strangers use the polite <b>usted</b> command, which swaps the vowel: gir<b>ar</b> → <b>gire</b>, tom<b>ar</b> → <b>tome</b>, segu<b>ir</b> → <b>siga</b>. That's why you hear <span class="es">Gire a la izquierda</span>.</p>
<ul><li><b>a la derecha</b> = on/to the right</li>
<li><b>a la izquierda</b> = on/to the left</li>
<li><b>todo recto</b> (Spain) / <b>derecho</b> (Latin America) = straight on</li></ul>
<p>Careful: <b>derecha</b> is right, but <b>derecho</b> is straight on!</p>` },
  ],
  lessons: [
    { title: 'Places in town', tip: 'u10t1',
      items: [
        ['la estación', '[the/] station'],
        ['el banco', '[the/] bank'],
        ['la farmacia', '[the/] [pharmacy/chemist/chemists/drugstore]'],
        ['el supermercado', '[the/] supermarket'],
        ['¿Hay un banco por aquí?|¿Hay algún banco por aquí?', 'Is there a bank [around here/near here/nearby]?'],
        ['¿Dónde está la estación de tren?', 'Where is the [train/railway] station?'],
        ['Hay dos farmacias en la plaza.', "There are two [pharmacies/chemists] in the [square/plaza]."],
        ['El museo está en el centro.', 'The museum is in the [centre/center/city centre/city center/town centre/town center].'],
      ],
      fills: [
        { s: '___ un supermercado cerca.', a: 'Hay', en: 'There is a supermarket nearby.', why: 'Use hay with un/una or numbers to say something exists.' },
        { s: '¿Dónde ___ las tiendas?', a: 'están', h: 'estar', en: 'Where are the shops?', why: 'Use está/están to locate specific things; las tiendas is plural.' },
      ] },
    { title: 'Next to, near, opposite', tip: 'u10t2',
      items: [
        ['la calle', '[the/] [street/road]'],
        ['el museo', '[the/] museum'],
        ['la plaza', '[the/] [square/plaza]'],
        ['Voy al museo.', 'I [am going/go] to the museum.'],
        ['El banco está al lado del supermercado.', 'The bank is [next to/beside] the supermarket.'],
        ['Vivo lejos del centro.', 'I live far from the [centre/center/city centre/city center/town centre/town center].'],
        ['La farmacia está enfrente del banco.', 'The [pharmacy/chemist] is [opposite/across from/in front of/facing] the bank.', 'Enfrente de = opposite, across from.'],
        ['Estamos cerca de la plaza.', 'We are [near/close to/near to] the [square/plaza].'],
      ],
      fills: [
        { s: 'Vamos ___ supermercado.', a: 'al', en: "We're going to the supermarket.", why: 'a + el always merges into al.' },
        { s: 'Está al lado ___ estación.', a: 'de la', en: "It's next to the station.", why: 'Only de + el merges (del); de + la stays as two words.' },
        { s: 'El hotel está cerca ___ museo.', a: 'del', en: 'The hotel is near the museum.', why: 'de + el always merges into del.' },
      ] },
    { title: 'Asking the way', tip: 'u10t3',
      items: [
        ['Perdone, ¿cómo llego a la estación?|Perdona, ¿cómo llego a la estación?', '[Excuse me/Sorry], how do I get to the station?', 'Perdone is polite (usted); with friends say perdona.'],
        ['Siga todo recto.|Siga [recto/derecho].', '[Go/Keep going/Carry on] straight [on/ahead]. (formal)'],
        ['Gire a la izquierda.|Doble a la izquierda.', 'Turn [left/to the left]. (formal)', 'In Latin America you will also hear "doble".'],
        ['Está a la derecha.', "It's [on/to] the right."],
        ['Tome la segunda calle a la derecha.', 'Take the second [street/road/turning] on the right. (formal)|Take the second right. (formal)'],
        ['¿Está lejos?', 'Is it far [/away]?'],
        ['Estoy perdido.|Estoy perdida.', "I'm lost.", 'A woman says "Estoy perdida".'],
        ['Un billete para Madrid, por favor.|Un boleto para Madrid, por favor.', 'A ticket [to/for] Madrid, please.', 'Billete in Spain; boleto in Latin America.'],
      ],
      fills: [
        { s: 'Gire ___ la izquierda.', a: 'a', en: 'Turn left. (formal)', why: 'Directions use a: a la izquierda, a la derecha.' },
        { s: 'Perdone, ¿cómo ___ al museo?', a: 'llego', h: 'llegar', en: 'Excuse me, how do I get to the museum?', why: '¿Cómo llego a…? (literally "how do I arrive at…?") is the standard way to ask.' },
      ] },
  ]
},

// ───────────────────────────────────────────── Unit 11
{
  id: 'u11', title: 'Daily routine', es: 'La rutina diaria', blurb: 'Get up, shower, go to bed',
  tips: [
    { id: 'u11t1', title: 'Reflexive pronouns', html: `<p>A reflexive verb is one you do to <b>yourself</b>. In the dictionary it ends in <b>-se</b>: <i>ducharse</i> = to shower (oneself). Conjugate the verb normally and put the matching pronoun in front:</p>
<table class="tbl"><tr><th></th><th>levantarse (get up)</th></tr>
<tr><td>yo</td><td><b>me</b> levanto</td></tr>
<tr><td>tú</td><td><b>te</b> levantas</td></tr>
<tr><td>él/ella/usted</td><td><b>se</b> levanta</td></tr>
<tr><td>nosotros</td><td><b>nos</b> levantamos</td></tr>
<tr><td>vosotros</td><td><b>os</b> levantáis</td></tr>
<tr><td>ellos/ustedes</td><td><b>se</b> levantan</td></tr></table>
<p>With an infinitive, the pronoun can stick onto the end: <span class="es">Voy a ducharme</span> = <span class="es">Me voy a duchar</span>. And Spanish says <span class="es">me lavo <b>los</b> dientes</span>: the me already shows whose teeth.</p>` },
    { id: 'u11t2', title: 'Boot verbs inside reflexives', html: `<p>Being reflexive doesn't stop a verb being a boot verb. Add the pronoun, then apply the usual stem change (never in nosotros/vosotros):</p>
<table class="tbl"><tr><th>infinitive</th><th>change</th><th>yo</th><th>nosotros</th></tr>
<tr><td>despertarse (wake up)</td><td>e → ie</td><td>me desp<b>ie</b>rto</td><td>nos despertamos</td></tr>
<tr><td>divertirse (have fun)</td><td>e → ie</td><td>me div<b>ie</b>rto</td><td>nos divertimos</td></tr>
<tr><td>sentirse (feel)</td><td>e → ie</td><td>me s<b>ie</b>nto</td><td>nos sentimos</td></tr>
<tr><td>acostarse (go to bed)</td><td>o → ue</td><td>me ac<b>ue</b>sto</td><td>nos acostamos</td></tr>
<tr><td>acordarse (remember)</td><td>o → ue</td><td>me ac<b>ue</b>rdo</td><td>nos acordamos</td></tr>
<tr><td>vestirse (get dressed)</td><td>e → i</td><td>me v<b>i</b>sto</td><td>nos vestimos</td></tr></table>
<p>Vestirse has its own pattern, <b>e → i</b>: me visto, te vistes, se viste.</p>` },
    { id: 'u11t3', title: 'Putting your day in order', html: `<ul><li><b>primero</b> = first</li>
<li><b>luego</b> = then, later</li>
<li><b>después</b> = afterwards (<b>después de</b> + infinitive = after: <span class="es">después de cenar</span>)</li>
<li><b>normalmente</b> = normally, usually</li>
<li><b>temprano</b> = early; <b>tarde</b> = late</li></ul>
<p>Parts of the day use <b>por</b>: <span class="es">por la mañana / por la tarde / por la noche</span> (in the morning / in the afternoon / at night). With a clock time, use <b>de</b>: <span class="es">a las ocho de la mañana</span>.</p>
<p>Careful: <b>la tarde</b> = the afternoon or early evening, but <b>tarde</b> on its own = late.</p>` },
  ],
  lessons: [
    { title: 'Mornings', tip: 'u11t1',
      items: [
        ['levantarse', 'to get up'],
        ['Me levanto a las siete.', "I get up at [seven/7].|I get up at seven o'clock."],
        ['Me ducho por la mañana.', 'I [shower/have a shower/take a shower] in the morning.'],
        ['Mi hermano se ducha por la noche.', 'My brother [showers/has a shower/takes a shower] [at night/in the evening].'],
        ['Me lavo los dientes.', 'I [brush/clean/am brushing/am cleaning] my teeth.', 'Spanish says "the teeth": me already shows whose.'],
        ['Nos levantamos temprano.', 'We get up early.'],
        ['¿A qué hora te levantas?', 'What time do you get up? (informal)|At what time do you get up? (informal)'],
        ['Voy a ducharme.|Me voy a duchar.', "I'm going to [have a shower/shower/take a shower]."],
      ],
      fills: [
        { s: 'Yo ___ levanto tarde.', a: 'me', en: 'I get up late.', why: 'Reflexive verbs need the pronoun that matches the subject: yo → me.' },
        { s: 'Ellos se ___ a las ocho.', a: 'duchan', h: 'ducharse', en: 'They shower at eight.', why: 'Conjugate it as a normal -ar verb (duchan) and keep se in front.' },
      ] },
    { title: 'Waking, sleeping, feeling', tip: 'u11t2',
      items: [
        ['Me despierto a las seis.', 'I wake up at [six/6].'],
        ['Me visto rápido.', 'I get dressed [quickly/fast].|I dress [quickly/fast].'],
        ['Me acuesto tarde.', 'I go to bed late.'],
        ['¿A qué hora te acuestas?', 'What time do you go to bed? (informal)'],
        ['¿Cómo te sientes?', 'How do you feel? (informal)|How are you feeling? (informal)'],
        ['Me siento cansado.|Me siento cansada.', 'I feel tired.', 'A woman says "cansada". Careful: me siento can also mean "I sit down" (sentarse).'],
        ['No me acuerdo.', "I don't remember.|I can't remember."],
        ['Nos divertimos mucho.', 'We [have/are having] [a lot of/lots of/great] fun.|We [have/are having] a [great/good] time.'],
      ],
      fills: [
        { s: 'Mi padre se ___ a las seis.', a: 'despierta', h: 'despertarse', en: 'My dad wakes up at six.', why: 'Despertarse is a boot verb: e → ie in él/ella (despierta).' },
        { s: 'Nosotros nos ___ a las once.', a: 'acostamos', h: 'acostarse', en: 'We go to bed at eleven.', why: 'No stem change in nosotros: acostamos, not acuestamos.' },
        { s: '¿Tú te ___ de su nombre?', a: 'acuerdas', h: 'acordarse', en: 'Do you remember her name? (informal)', why: 'Acordarse is a boot verb: o → ue in the tú form (acuerdas).' },
      ] },
    { title: 'My day in order', tip: 'u11t3',
      items: [
        ['Primero me ducho, luego desayuno.', 'First I [shower/have a shower], then I [have/eat] breakfast.'],
        ['Después voy a clase.', '[Afterwards/Then/After that/Later] I go to class.'],
        ['Normalmente me relajo por la tarde.', 'I [usually/normally] relax in the [afternoon/evening].|[Normally/Usually] I relax in the [afternoon/evening].'],
        ['Los domingos me levanto tarde.', 'On Sundays I get up late.|I get up late on Sundays.'],
        ['Me preocupo mucho.', 'I worry a lot.'],
        ['No te preocupes.', "Don't worry. (informal)"],
        ['Nos vemos mañana.', 'See you tomorrow.|We will see each other tomorrow.', 'Literally "we see each other tomorrow".'],
        ['Tengo que irme.', 'I [have to/must/have got to/need to] [go/leave].', 'Irse = to leave; the me sticks onto the infinitive.'],
      ],
      fills: [
        { s: '___ me levanto y luego me ducho.', a: 'Primero', h: 'first', en: 'First I get up and then I shower.', why: 'Primero (first) starts a sequence; luego and después follow it.' },
        { s: 'Normalmente estudio por la ___.', a: 'tarde', h: 'afternoon', en: 'I normally study in the afternoon.', why: 'por la mañana / por la tarde / por la noche = in the morning / afternoon / at night.' },
      ] },
  ]
},

// ───────────────────────────────────────────── Unit 12
{
  id: 'u12', title: 'The past: what you did', es: 'El pretérito', blurb: 'Yesterday, last night, last year',
  tips: [
    { id: 'u12t1', title: 'Preterite endings & the accent', html: `<p>The preterite (pretérito) is for finished actions: <i>I spoke, she ate</i>. Drop -ar/-er/-ir and add:</p>
<table class="tbl"><tr><th></th><th>hablar</th><th>comer / vivir</th></tr>
<tr><td>yo</td><td>habl<b>é</b></td><td>com<b>í</b> / viv<b>í</b></td></tr>
<tr><td>tú</td><td>hablaste</td><td>comiste</td></tr>
<tr><td>él/ella/usted</td><td>habl<b>ó</b></td><td>com<b>ió</b></td></tr>
<tr><td>nosotros</td><td>hablamos</td><td>comimos / vivimos</td></tr>
<tr><td>vosotros</td><td>hablasteis</td><td>comisteis</td></tr>
<tr><td>ellos/ustedes</td><td>hablaron</td><td>comieron</td></tr></table>
<p>The accent moves the stress and changes the meaning: <span class="es">hablo</span> (HA-blo) = I speak, <span class="es">habló</span> (ha-BLO) = he spoke. Also, -ar and -ir nosotros forms match the present: <span class="es">Llegamos tarde</span> = we arrive <i>or</i> we arrived late. Context decides.</p>` },
    { id: 'u12t2', title: 'Past time markers', html: `<p>These words signal a finished time in the past, so they usually go with the preterite:</p>
<ul><li><b>ayer</b> = yesterday</li>
<li><b>anoche</b> = last night</li>
<li><b>la semana pasada</b> = last week</li>
<li><b>el año pasado</b> = last year</li>
<li><b>el fin de semana</b> = at the weekend</li>
<li><b>hace dos días</b> = two days ago</li></ul>
<p><b>Pasado</b> goes after the noun and agrees with it: la semana pasad<b>a</b>, el mes pasad<b>o</b>. And "last night" is a single word, <b>anoche</b>.</p>` },
    { id: 'u12t3', title: 'Irregular all-stars', html: `<p>Four irregular verbs cover a huge amount of everyday storytelling. Notice: <b>no accents</b> on any of them.</p>
<table class="tbl"><tr><th></th><th>ir / ser</th><th>hacer</th><th>tener</th><th>estar</th></tr>
<tr><td>yo</td><td>fui</td><td>hice</td><td>tuve</td><td>estuve</td></tr>
<tr><td>tú</td><td>fuiste</td><td>hiciste</td><td>tuviste</td><td>estuviste</td></tr>
<tr><td>él/ella</td><td>fue</td><td>hizo</td><td>tuvo</td><td>estuvo</td></tr>
<tr><td>nosotros</td><td>fuimos</td><td>hicimos</td><td>tuvimos</td><td>estuvimos</td></tr>
<tr><td>vosotros</td><td>fuisteis</td><td>hicisteis</td><td>tuvisteis</td><td>estuvisteis</td></tr>
<tr><td>ellos</td><td>fueron</td><td>hicieron</td><td>tuvieron</td><td>estuvieron</td></tr></table>
<p><b>Ir</b> and <b>ser</b> share the same forms; context makes it clear: <span class="es">Fui a Roma</span> (I went) vs <span class="es">Fue increíble</span> (it was). <b>Hizo</b> has a z to keep the c sound soft.</p>` },
  ],
  lessons: [
    { title: 'What I did (-ar)', tip: 'u12t1',
      items: [
        ['Ayer trabajé mucho.', 'I worked [a lot/hard] yesterday.|Yesterday I worked [a lot/hard].'],
        ['Hablé con mi madre.', 'I [spoke/talked] [to/with] my [mum/mom/mother].'],
        ['Él habló con el profesor.', 'He [spoke/talked] [to/with] the [teacher/lecturer/professor].', 'Habló (he spoke) vs hablo (I speak): the accent changes everything.'],
        ['¿Compraste el pan?', 'Did you [buy/get] the bread? (informal)'],
        ['Llegamos tarde.', 'We [arrived/arrive/got here/got there] late.', 'Llegamos is both present and past: context decides.'],
        ['Mis amigos bailaron toda la noche.', 'My friends danced all night [/long].|My friends danced the whole night.'],
        ['Escuché música.', 'I listened to [/some] music.'],
        ['¿Visitaste a tus abuelos?', 'Did you visit your grandparents? (informal)'],
      ],
      fills: [
        { s: 'Ayer yo ___ con Marta.', a: 'hablé', h: 'hablar', en: 'Yesterday I spoke with Marta.', why: 'Preterite yo of -ar verbs ends in a stressed -é: hablé.' },
        { s: 'Ella ___ en una tienda el año pasado.', a: 'trabajó', h: 'trabajar', en: 'She worked in a shop last year.', why: 'Él/ella preterite ends in -ó; without the accent, trabajo means "I work".' },
      ] },
    { title: 'What I did (-er & -ir)', tip: 'u12t2',
      items: [
        ['Anoche comí pizza.', 'I [ate/had] pizza last night.|Last night I [ate/had] pizza.'],
        ['¿Bebiste mucho?', 'Did you drink [a lot/much]? (informal)'],
        ['Ella escribió una carta.', 'She wrote a letter.'],
        ['El año pasado vivimos en Francia.', 'Last year we lived in France.|We lived in France last year.'],
        ['¿Recibiste mi mensaje?', 'Did you [get/receive] my message? (informal)'],
        ['Ayer salí con mis amigos.', 'Yesterday I went out with my friends.|I went out with my friends yesterday.'],
        ['La semana pasada aprendieron mucho.', 'Last week they [learnt/learned] a lot.|They [learnt/learned] a lot last week.'],
        ['¿Quién abrió la puerta?', 'Who opened the door?'],
      ],
      fills: [
        { s: 'Anoche ___ en casa de Ana.', a: 'comí', h: 'comer', en: "Last night I ate at Ana's house.", why: 'Preterite yo of -er/-ir verbs ends in a stressed -í: comí.' },
        { s: 'Mi abuelo ___ un libro.', a: 'escribió', h: 'escribir', en: 'My grandad wrote a book.', why: 'Él/ella preterite of -er/-ir verbs ends in -ió, with an accent.' },
      ] },
    { title: 'Went, did, had, was', tip: 'u12t3',
      items: [
        ['Fui al cine.', 'I went to the [cinema/movies].'],
        ['¿Adónde fuiste ayer?', 'Where did you go yesterday? (informal)'],
        ['Fue increíble.', 'It was [incredible/amazing/unbelievable].', 'Fue = "was" (ser) or "went" (ir): context tells you which.'],
        ['Hice los deberes anoche.|Hice la tarea anoche.', 'I did [my/the] homework last night.', 'Los deberes in Spain; la tarea in Latin America.'],
        ['¿Qué hiciste el fin de semana?', 'What did you do [at/on/over] the weekend? (informal)'],
        ['Hizo mucho calor.', 'It was [very/really] hot.'],
        ['Tuve un examen.', 'I had an exam.'],
        ['Estuve en casa todo el día.', 'I was [at home/home/in] [all day/all day long/the whole day].'],
      ],
      fills: [
        { s: 'El verano pasado ___ a México.', a: 'fui', h: 'ir', en: 'Last summer I went to Mexico.', why: 'Ir is irregular in the preterite: fui, fuiste, fue… with no accents.' },
        { s: 'Ayer nosotros ___ en la biblioteca.', a: 'estuvimos', h: 'estar', en: 'Yesterday we were in the library.', why: 'Estar has the irregular preterite stem estuv-: estuve, estuvimos.' },
        { s: '¿Qué ___ tú anoche?', a: 'hiciste', h: 'hacer', en: 'What did you do last night? (informal)', why: 'Hacer uses the stem hic- in the preterite: hice, hiciste (but hizo).' },
      ] },
  ]
},
];
