// Kategorien für den Stirnrunzler, je mindestens 100 Begriffe. Ein Eintrag je Strich, damit neue Wörter leicht dazukommen.
const l = ([s]) => s.trim().split(/\s*\|\s*/);

/** [Schlüssel, Name, Alter, Bild, Wörter] */
export const DECKS = [
  ['tiere', 'Tiere', 6, '🦁', l`
    Elefant|Pinguin|Giraffe|Känguru|Krokodil|Schmetterling|Igel|Delfin|Papagei|Schildkröte|Hase|Löwe|Affe|Biene|Schnecke|Eule|Frosch|Hai|Pferd|Kuh|Schwein|
    Ente|Tintenfisch|Fledermaus|Eichhörnchen|Zebra|Nilpferd|Kamel|Wolf|Bär|Maulwurf|Spinne|Hamster|Storch|Flamingo|Waschbär|Faultier|Qualle|Regenwurm|
    Marienkäfer|Seehund|Strauß|Dackel|Chamäleon|Tiger|Leopard|Gepard|Nashorn|Gorilla|Panda|Koala|Eisbär|Walross|Orca|Blauwal|Seepferdchen|Seestern|Krabbe|
    Hummer|Goldfisch|Piranha|Aal|Katze|Pudel|Schäferhund|Mops|Meerschweinchen|Maus|Ratte|Biber|Otter|Dachs|Fuchs|Reh|Hirsch|Elch|Wildschwein|Esel|Ziege|
    Schaf|Lama|Büffel|Hahn|Huhn|Truthahn|Gans|Schwan|Pfau|Taube|Rabe|Specht|Adler|Geier|Möwe|Kolibri|Kuckuck|Tukan|Klapperschlange|Leguan|Gecko|Kaulquappe|
    Ameise|Wespe|Hummel|Libelle|Grille|Mücke|Floh|Raupe|Glühwürmchen|Skorpion|Erdmännchen|Stinktier|Ameisenbär|Gürteltier|Hyäne|Orang-Utan`],
  ['essen', 'Essen & Trinken', 6, '🍕', l`
    Pizza|Spaghetti|Banane|Eis|Pommes|Brezel|Wassermelone|Käse|Schokolade|Döner|Pfannkuchen|Spiegelei|Popcorn|Karotte|Zwiebel|Kaugummi|Honig|Suppe|Salat|
    Bratwurst|Kaffee|Kakao|Lasagne|Sushi|Zitrone|Erdnussbutter|Kartoffelbrei|Zuckerwatte|Apfelstrudel|Currywurst|Müsli|Knoblauch|Ketchup|Gummibärchen|
    Raclette|Fischstäbchen|Ananas|Lebkuchen|Rührei|Knödel|Hamburger|Hotdog|Schnitzel|Maultaschen|Spätzle|Sauerkraut|Rotkohl|Weißwurst|Leberkäse|Frikadelle|
    Kartoffelsalat|Bratkartoffeln|Kartoffelpuffer|Kaiserschmarrn|Milchreis|Grießbrei|Schwarzwälder Kirschtorte|Käsekuchen|Donut|Muffin|Waffel|Croissant|
    Zimtschnecke|Marmelade|Nutellabrot|Butterbrot|Knäckebrot|Toast Hawaii|Gulasch|Hähnchenschenkel|Rouladen|Taco|Falafel|Gyros|Nudelsalat|Tomate|Gurke|
    Paprika|Brokkoli|Blumenkohl|Spinat|Spargel|Mais|Erbsen|Radieschen|Kürbis|Aubergine|Avocado|Champignon|Erdbeere|Kirsche|Himbeere|Weintrauben|Birne|
    Pfirsich|Kiwi|Kokosnuss|Granatapfel|Walnuss|Senf|Mayonnaise|Chili|Pfefferminztee|Limonade|Apfelschorle|Orangensaft|Milchshake|Sahne|Lakritz|Lolli|
    Marzipan`],
  ['maerchen', 'Märchen & Helden', 6, '🐉', l`
    Rotkäppchen|Schneewittchen|Dornröschen|Rapunzel|Froschkönig|Aschenputtel|Rumpelstilzchen|Hänsel und Gretel|Frau Holle|Der gestiefelte Kater|
    Pippi Langstrumpf|Pinocchio|Peter Pan|Biene Maja|Benjamin Blümchen|Bibi Blocksberg|Pumuckl|Sandmann|Micky Maus|Spider-Man|Batman|Superman|
    Eiskönigin Elsa|Meerjungfrau|Drache|Hexe|Ritter|Pirat|Einhorn|Zauberer|Riese|Prinzessin|Vampir|Gespenst|Nikolaus|Osterhase|Zahnfee|Robin Hood|Aladdin|
    Die Bremer Stadtmusikanten|Der Wolf und die sieben Geißlein|Schneeweißchen und Rosenrot|Das tapfere Schneiderlein|Hans im Glück|
    Die Prinzessin auf der Erbse|Des Kaisers neue Kleider|Das hässliche Entlein|Die kleine Meerjungfrau|Der Rattenfänger von Hameln|Baron Münchhausen|
    Max und Moritz|Der Struwwelpeter|Sterntaler|Goldmarie|Pechmarie|Tischlein deck dich|Der Hase und der Igel|Die Schöne und das Biest|Der kleine Prinz|
    Alice im Wunderland|Das Dschungelbuch|Mogli|Tarzan|Zorro|Robinson Crusoe|Die drei Musketiere|König Artus|Merlin|Herkules|Trojanisches Pferd|Medusa|
    Pegasus|Kapitän Hook|Tinkerbell|Die kleine Hexe|Räuber Hotzenplotz|Das kleine Gespenst|Das Sams|Jim Knopf|Michel aus Lönneberga|Ronja Räubertochter|
    Momo|Heidi|Der Grüffelo|Die kleine Raupe Nimmersatt|Bob der Baumeister|Feuerwehrmann Sam|Paw Patrol|Peppa Wutz|SpongeBob|Donald Duck|Goofy|Asterix|
    Obelix|Lucky Luke|Super Mario|Pikachu|Hulk|Iron Man|Wonder Woman|Kobold|Fee|Zwerg|Werwolf|Yeti|Phönix|Flaschengeist|Zauberspiegel|Fliegender Teppich|
    Christkind|Knecht Ruprecht`],
  ['machen', 'Zum Vormachen', 6, '🤸', l`
    Zähne putzen|Schlafen gehen|Purzelbaum schlagen|Handstand machen|Einen Schneeball werfen|Auf Zehenspitzen schleichen|Kuchen backen|Teig kneten|
    Auto fahren|Fahrrad flicken|Eine Kuh melken|Ein Baby füttern|Haare waschen|Haare föhnen|Schuhe zubinden|Nase putzen|Niesen|Schnarchen|Gähnen|Kitzeln|
    Winken|Klatschen|Tauziehen|Seifenblasen pusten|Luftballon aufblasen|Drachen steigen lassen|Sandburg bauen|Schneemann bauen|Fenster putzen|Boden wischen|
    Staub saugen|Wäsche aufhängen|Hemd bügeln|Betten machen|Blumen gießen|Rasen mähen|Holz hacken|Einen Nagel einschlagen|Eine Wand streichen|
    Glühbirne wechseln|Reifen wechseln|Koffer packen|Zelt aufbauen|Lagerfeuer machen|Marshmallows grillen|Einen Fisch fangen|Apfel pflücken|Spaghetti essen|
    Suppe löffeln|Heißen Tee trinken|Eis schlecken|Kaugummi kauen|Zwiebeln schneiden|Pizza belegen|Eine Flasche öffnen|Geschenk auspacken|Kerzen auspusten|
    Klavier spielen|Geige spielen|Trommeln|Trompete spielen|Ein Orchester dirigieren|Im Regen tanzen|Walzer tanzen|Hula-Hoop|Trampolin springen|Jonglieren|
    Seiltanzen|Kegeln gehen|Elfmeter schießen|Kraulschwimmen|Vom Sprungbrett springen|Ein Pferd reiten|Schlitten fahren|Schlittschuh laufen|Skilift fahren|
    Ein Selfie machen|Telefonieren|Eine Nachricht tippen|Ein Buch lesen|Brief schreiben|Ein Bild malen|Mit der Schere schneiden|Knete formen|
    Lippenstift auftragen|Rasieren|Krawatte binden|Schminken|Einparken|An der Kasse bezahlen|Einkaufswagen schieben|Aufzug fahren|Eine Leiter hochklettern|
    Über einen Zaun klettern|Durch ein Schlüsselloch gucken|Verstecken spielen|Blinde Kuh spielen|Sich im Spiegel ansehen|Eine Mücke jagen|Hund ausführen|
    Katze streicheln|Vor einer Maus erschrecken|Den Bus verpassen|Gegen den Wind laufen|Einen Zaubertrick zeigen|Kniebeugen machen`],
  ['natur', 'Natur & Wetter', 6, '🌈', l`
    Regenbogen|Gewitter|Blitz|Donner|Schneeflocke|Hagel|Nebel|Sturm|Tornado|Regentropfen|Pfütze|Eiszapfen|Glatteis|Lawine|Schneesturm|Sonnenaufgang|
    Sonnenuntergang|Vollmond|Sternschnuppe|Milchstraße|Polarlicht|Sonnenfinsternis|Wolke|Hitzewelle|Raureif|Morgentau|Frühling|Sommer|Herbst|Winter|
    Ebbe und Flut|Welle|Strand|Insel|Muschel|Koralle|Wasserfall|Fluss|Bach|See|Teich|Quelle|Moor|Sumpf|Wüste|Oase|Dschungel|Wald|Lichtung|Wiese|Feld|Berg|
    Tal|Höhle|Tropfsteinhöhle|Gletscher|Eisberg|Vulkan|Lava|Erdbeben|Felsen|Kieselstein|Sand|Matsch|Edelstein|Bernstein|Fossil|Baum|Wurzel|Baumstumpf|Rinde|
    Ast|Laub|Tannenzapfen|Kastanie|Eichel|Eiche|Birke|Tannenbaum|Palme|Trauerweide|Bambus|Kaktus|Efeu|Moos|Farn|Fliegenpilz|Steinpilz|Pusteblume|
    Gänseblümchen|Sonnenblume|Rose|Tulpe|Schneeglöckchen|Seerose|Brennnessel|Distel|Kleeblatt|Brombeerstrauch|Schilf|Seetang|Heuhaufen|Vogelnest|
    Spinnennetz|Ameisenhaufen|Bienenstock|Maulwurfshügel|Schneckenhaus|Echo|Schatten|Komposthaufen`],
  ['unterwegs', 'Fahrzeuge & Technik', 6, '🚀', l`
    Feuerwehrauto|Polizeiauto|Krankenwagen|Müllauto|Bagger|Kran|Traktor|Mähdrescher|Betonmischer|Abschleppwagen|Lastwagen|Schulbus|Doppeldeckerbus|
    Straßenbahn|U-Bahn|ICE|Dampflok|Seilbahn|Zahnradbahn|Taxi|Rennauto|Cabrio|Oldtimer|Wohnmobil|Wohnwagen|Motorrad|Motorroller|E-Scooter|Fahrrad|Tandem|
    Dreirad|Einrad|Laufrad|Lastenrad|Skateboard|Bobbycar|Kinderwagen|Rollstuhl|Kutsche|Schlitten|Pistenraupe|Schneemobil|Quad|Segway|Gabelstapler|
    Dampfwalze|Flugzeug|Hubschrauber|Heißluftballon|Zeppelin|Segelflugzeug|Fallschirm|Drohne|Rakete|Raumstation|Satellit|Mondauto|UFO|Segelboot|Ruderboot|
    Tretboot|Schlauchboot|Kanu|Floß|Fähre|Kreuzfahrtschiff|Containerschiff|U-Boot|Piratenschiff|Jetski|Surfbrett|Riesenrad|Achterbahn|Karussell|Rolltreppe|
    Autoscooter|Ampel|Tankstelle|Kreisverkehr|Zebrastreifen|Waschanlage|Bahnschranke|Leuchtturm|Windrad|Navi|Blinker|Hupe|Lenkrad|Scheibenwischer|
    Warndreieck|Sicherheitsgurt|Fahrradklingel|Fahrradhelm|Stützräder|Luftpumpe|Ersatzreifen|Handbremse|Roboter|Computer|Smartphone|Kopfhörer|Mikroskop|
    Fernrohr|Kompass|Taschenrechner|3D-Drucker`],
  ['feste', 'Feste & Feiern', 6, '🎉', l`
    Weihnachten|Ostern|Silvester|Halloween|Karneval|Geburtstag|Hochzeit|Taufe|Einschulung|Nikolausabend|Sankt Martin|Valentinstag|Muttertag|Vatertag|
    Kindergeburtstag|Straßenfest|Weihnachtsmarkt|Flohmarkt|Jahrmarkt|Abiball|Grillparty|Richtfest|Erntedankfest|Tanz in den Mai|Christbaumkugel|Lametta|
    Weihnachtsmann|Rentier Rudolf|Wunschzettel|Adventskalender|Schneekugel|Krippe|Mistelzweig|Weihnachtsgans|Plätzchen backen|Schrottwichteln|Glühwein|
    Kinderpunsch|Gebrannte Mandeln|Lebkuchenherz|Christstollen|Schokoweihnachtsmann|Stiefel vor der Tür|Bescherung|Weihnachtslied|Engel|Osterei|
    Ostereier suchen|Osterfeuer|Osterlamm|Schokohase|Eierlauf|Feuerwerk|Wunderkerze|Bleigießen|Countdown|Neujahrsvorsatz|Glücksschwein|Sektglas|Fondue|
    Böller|Konfetti|Luftschlange|Partyhut|Luftrüssel|Girlande|Kürbislaterne|Süßes oder Saures|Hexenkostüm|Skelett|Kostümparty|Karnevalsumzug|Kamelle|
    Pappnase|Clownsschminke|Cowboykostüm|Büttenrede|Rosenmontag|Krapfen|Laternenumzug|Martinsgans|Geburtstagstorte|Topfschlagen|Schatzsuche|Schnitzeljagd|
    Stopptanz|Sackhüpfen|Dosenwerfen|Piñata|Hüpfburg|Geschenkpapier|Schleife|Einladungskarte|Überraschungsparty|Schultüte|Brautkleid|Brautstrauß werfen|
    Hochzeitstorte|Ehering|Trauzeugin|Blumenmädchen|Flitterwochen|Polterabend|Tischrede|Hochzeitstanz|Maibaum|Losbude|Festzelt|Kettenkarussell`],
  ['beruf', 'Berufe', 8, '👩‍🚒', l`
    Feuerwehrmann|Bäckerin|Zahnarzt|Pilotin|Lehrer|Friseurin|Clown|Detektiv|Astronautin|Müllmann|Köchin|Polizist|Briefträger|Tierärztin|Gärtner|Kapitän|
    Richterin|Schornsteinfeger|Dirigent|Model|Taxifahrer|Bauarbeiter|Zauberkünstler|Metzger|Fotografin|Hebamme|Bestatter|Schiedsrichter|Influencerin|
    Busfahrerin|Bademeister|Imker|Tätowiererin|Kellner|Bürgermeister|Hausmeister|Stuntfrau|Torwart|Synchronsprecher|Fluglotsin|Konditorin|Kinderärztin|
    Chirurg|Krankenpflegerin|Rettungssanitäter|Apothekerin|Optiker|Physiotherapeutin|Psychologe|Anwältin|Gefängniswärter|Kommissarin|Privatdetektiv|
    Geheimagentin|Soldat|Zöllner|Förster|Jägerin|Fischer|Schäfer|Landwirtin|Winzer|Brauerin|Müller|Floristin|Schreiner|Dachdecker|Maurerin|Maler|
    Elektrikerin|Klempner|Kfz-Mechanikerin|Schweißer|Schlosser|Schmied|Uhrmacherin|Goldschmied|Schneiderin|Schuster|Architektin|Ingenieur|Programmiererin|
    Erfinder|Chemikerin|Archäologin|Lokführer|Lkw-Fahrerin|Stewardess|Matrose|Kranführerin|Fahrlehrer|Paketbotin|Kassierer|Barkeeper|Sommelière|Hotelpage|
    Rezeptionistin|Reiseleiter|Bergführerin|Tauchlehrer|Skilehrerin|Fußballtrainer|Personal Trainerin|Balletttänzerin|Opernsänger|Schauspielerin|Regisseur|
    Kameramann|Nachrichtensprecherin|Wetterfee|Journalist|Schriftstellerin|Bibliothekar|Buchhalterin|Steuerberater|Bankangestellte|Versicherungsvertreter|
    Makler|Politikerin|Bundeskanzler|Pfarrer|Nonne|Erzieher|Schulleiterin|Professorin|Dolmetscher|Kosmetikerin|Masseur|Tierpfleger|Dompteurin|Akrobat|
    Bauchredner|Museumswärter|Leuchtturmwärter`],
  ['zuhause', 'Zuhause', 8, '🛋️', l`
    Staubsauger|Zahnbürste|Kühlschrank|Regenschirm|Wecker|Toilettenpapier|Badewanne|Fernbedienung|Toaster|Bügeleisen|Kopfkissen|Waschmaschine|Korkenzieher|
    Nussknacker|Hängematte|Briefkasten|Gießkanne|Wäscheklammer|Kuckucksuhr|Schneebesen|Klobürste|Rasenmäher|Föhn|Schaukelstuhl|Mausefalle|Adventskranz|
    Türklingel|Steckdose|Sparschwein|Pfeffermühle|Luftmatratze|Taschenlampe|Büroklammer|Gartenzwerg|Duschvorhang|Teekanne|Spülmaschine|Kerze|Fußmatte|
    Spiegel|Sofa|Kleiderschrank|Bücherregal|Schreibtisch|Nachttisch|Stehlampe|Teppich|Vorhang|Kamin|Heizung|Thermostat|Fensterbank|Balkon|Dachboden|Keller|
    Treppengeländer|Garage|Gartenzaun|Gartenschlauch|Schubkarre|Vogelhäuschen|Grill|Strandkorb|Sandkasten|Schaukel|Trampolin|Hundehütte|Katzenklo|Aquarium|
    Backofen|Mikrowelle|Wasserkocher|Kaffeemaschine|Mixer|Bratpfanne|Kochtopf|Nudelsieb|Nudelholz|Käsereibe|Dosenöffner|Flaschenöffner|Kochlöffel|
    Knoblauchpresse|Eierbecher|Eierschneider|Salzstreuer|Brotkasten|Frischhaltefolie|Alufolie|Tischdecke|Serviette|Topflappen|Kochschürze|Mülleimer|Besen|
    Wischmopp|Putzlappen|Schwamm|Gummihandschuhe|Wäschekorb|Wäscheständer|Kleiderbügel|Bettdecke|Wärmflasche|Kuscheltier|Matratze|Etagenbett|Zahnpasta|
    Haarbürste|Rasierer|Nagelschere|Personenwaage|Badeente|Handtuch|Seifenspender|Pflaster|Fieberthermometer|Lichtschalter|Verlängerungskabel|Glühbirne|
    Hammer|Schraubenzieher|Zange|Bohrmaschine|Klebeband|Nähmaschine|Stecknadel|Schlüsselbund|Türspion|Bilderrahmen|Blumenvase|Fotoalbum|Feuerlöscher|
    Rauchmelder|Schuhanzieher`],
  ['sport', 'Sport & Hobby', 8, '⚽', l`
    Fußball|Skispringen|Yoga|Boxen|Reiten|Tauchen|Angeln|Kegeln|Bogenschießen|Schach|Ballett|Klettern|Surfen|Golf|Minigolf|Seilspringen|Tischtennis|Curling|
    Formel 1|Fallschirmspringen|Stricken|Töpfern|Briefmarken sammeln|Camping|Karaoke|Sauna|Marathon|Turmspringen|Gewichtheben|Eiskunstlauf|Rodeln|Judo|
    Puzzeln|Pilze sammeln|Gärtnern|Breakdance|Kanufahren|Hürdenlauf|Drachen steigen lassen|Sumo-Ringen|Basketball|Handball|Volleyball|Beachvolleyball|
    Tennis|Badminton|Squash|Eishockey|Hockey|Rugby|American Football|Baseball|Cricket|Wasserball|Polo|Darts|Billard|Bowling|Boule|Tischkicker|Karate|
    Fechten|Ringen|Kickboxen|Weitsprung|Hochsprung|Stabhochsprung|Kugelstoßen|Speerwurf|Diskuswerfen|Hammerwerfen|Staffellauf|Triathlon|Zehnkampf|
    Trampolinspringen|Bodenturnen|Schwebebalken|Reck|Ringe|Synchronschwimmen|Rudern|Segeln|Windsurfen|Wasserski|Stand-up-Paddling|Schnorcheln|Skifahren|
    Snowboarden|Langlauf|Biathlon|Bobfahren|Eisschnelllauf|Schlittschuhlaufen|Mountainbiken|Tour de France|Inlineskaten|Skateboarden|Parkour|Bungee-Jumping|
    Drachenfliegen|Wandern|Bergsteigen|Bouldern|Nordic Walking|Joggen|Zumba|Pilates|Spinning|Liegestütze|Hampelmann|Kniebeugen|Tauziehen|Tanzen|Steppen|
    Salsa|Häkeln|Nähen|Malen|Fotografieren|Zaubern|Jonglieren|Modelleisenbahn|Drohnen fliegen|Geocaching|Vögel beobachten|Kreuzworträtsel|Sudoku|Poker|Skat|
    Würfeln|Schwimmabzeichen|Elfmeter|Rote Karte|La-Ola-Welle|Siegerehrung|Eigentor`],
  ['musik', 'Musik & Tanz', 8, '🎸', l`
    Gitarre|E-Gitarre|Klavier|Schlagzeug|Geige|Cello|Kontrabass|Harfe|Trompete|Posaune|Tuba|Saxofon|Klarinette|Querflöte|Blockflöte|Panflöte|Dudelsack|
    Akkordeon|Mundharmonika|Triangel|Xylofon|Tamburin|Rassel|Bongos|Kirchenorgel|Banjo|Ukulele|Alphorn|Didgeridoo|Kuhglocke|Keyboard|Drehorgel|Mikrofon|
    Lautsprecher|Notenblatt|Notenständer|Dirigentenstab|Schallplatte|Plattenspieler|Jukebox|Spieluhr|Metronom|Stimmgabel|Rockstar|Boygroup|Straßenmusiker|
    Kirchenchor|Blaskapelle|Orchester|Alleinunterhalter|Background-Tänzerin|Opernsängerin|Jodeln|Beatboxen|Rappen|Pfeifen|Playback|Zugabe|Festival|Moshpit|
    Stagediving|Konzertkarte|Castingshow|Eurovision Song Contest|Goldene Schallplatte|Tonleiter|Refrain|Ohrwurm|Duett|Schlaflied|Nationalhymne|Hip-Hop|
    Techno|Heavy Metal|Schlager|Volksmusik|Jazz|Reggae|Punk|Oper|Musical|Wiener Walzer|Tango|Samba|Cha-Cha-Cha|Discofox|Rock ’n’ Roll|Flamenco|Bauchtanz|
    Schuhplattler|Line Dance|Squaredance|Stepptanz|Ententanz|Pogo|Macarena|Gangnam Style|Alle meine Entchen|Stille Nacht|99 Luftballons|
    Atemlos durch die Nacht|We Will Rock You|Dancing Queen|Last Christmas|Bohemian Rhapsody|YMCA|Tage wie diese`],
  ['schule', 'Schule & Kindheit', 8, '🎒', l`
    Schulranzen|Federmäppchen|Füller|Tintenkiller|Radiergummi|Anspitzer|Buntstifte|Lineal|Geodreieck|Zirkel|Tafel|Kreide|Klassenarbeit|Spickzettel|
    Hausaufgaben|Zeugnis|Sitzenbleiben|Nachsitzen|Hitzefrei|Pausenbrot|Pausenhof|Klassenfahrt|Wandertag|Klassensprecherin|Klassenclown|Streber|
    Vertretungsstunde|Elternsprechtag|Schulglocke|Stundenplan|Turnbeutel|Sportunterricht|Bundesjugendspiele|Bockspringen|Völkerball|Mathe|Kunstunterricht|
    Einmaleins|Diktat|Gedicht aufsagen|Referat|Landkarte|Globus|Sommerferien|Schullandheim|Jugendherberge|Stockbrot|Nachtwanderung|Gruselgeschichte|
    Kissenschlacht|Baumhaus|Seifenkiste|Klingelstreich|Räuber und Gendarm|Himmel und Hölle|Gummitwist|Murmeln|Kreisel|Jo-Jo|Steckenpferd|Schaukelpferd|
    Puppenhaus|Kaufladen|Bauklötze|Lego|Playmobil|Knete|Fingerfarben|Wasserpistole|Wasserbombe|Papierflieger|Malbuch|Stickeralbum|Rutsche|Wippe|
    Klettergerüst|Milchzahn|Zahnlücke|Zahnspange|Schnuller|Kinderlied|Gutenachtgeschichte|Monster unterm Bett|Seepferdchen-Abzeichen|Schwimmflügel|
    Taschengeld|Hausarrest|Erster Kuss|Beste Freundin|Geheimversteck|Geheimsprache|Fahrradprüfung|Windpocken|Läuse|Babysitter|Oma und Opa|Kindersitz|
    Matschhose|Gummistiefel|Kasperletheater|Zirkusbesuch|Schülerlotse|Abschlussball|Mensch ärgere Dich nicht|Stadt, Land, Fluss|Schere, Stein, Papier|
    Reise nach Jerusalem`],
  ['orte', 'Orte & Länder', 10, '🌍', l`
    Eiffelturm|Brandenburger Tor|Mount Everest|Australien|Ägypten|Schwarzwald|Oktoberfest|Las Vegas|Venedig|Nordpol|Mallorca|Schloss Neuschwanstein|
    Hollywood|Reeperbahn|Schweiz|Japan|Brasilien|Sahara|Niagarafälle|Kölner Dom|Freiheitsstatue|Schiefer Turm von Pisa|Kolosseum|Chinesische Mauer|
    Loch Ness|Bermudadreieck|Vatikan|Sylt|Autobahnraststätte|Freibad|Flughafen|Geisterbahn|Baumarkt|Aufzug|Campingplatz|Bahnhofstoilette|Finnland|
    Griechenland|Berliner Mauer|Reichstag|Hamburger Hafen|Elbphilharmonie|Zugspitze|Bodensee|Ostsee|Europa-Park|Berliner Fernsehturm|Loreley|Ruhrgebiet|
    Rügen|Paris|London|Rom|Barcelona|Amsterdam|Wien|New York|Rio de Janeiro|Dubai|Tokio|Istanbul|Sydney|Big Ben|Buckingham Palace|Louvre|
    Pyramiden von Gizeh|Machu Picchu|Taj Mahal|Stonehenge|Akropolis|Golden Gate Bridge|Grand Canyon|Zuckerhut|Opernhaus von Sydney|Area 51|Weißes Haus|
    Route 66|Times Square|Disneyland|Amazonas|Nil|Totes Meer|Südpol|Alpen|Vesuv|Hawaii|Island|Grönland|Italien|Spanien|Frankreich|Niederlande|Österreich|
    Polen|Schweden|Norwegen|Türkei|Russland|China|Indien|Thailand|Mexiko|Kanada|USA|Kuba|Südafrika|Madagaskar|Malediven|Mars|Krankenhaus|Bibliothek|Museum|
    Gefängnis|Friedhof|Supermarkt|Parkhaus|Tiefgarage|Bauernhof|Zoo|Kino|Wartezimmer|Biergarten|Finanzamt|Skihütte|Freizeitpark|Waschsalon|Umkleidekabine|
    Fußballstadion`],
  ['promis', 'Berühmte Leute', 10, '⭐', l`
    Albert Einstein|Angela Merkel|Taylor Swift|Helene Fischer|Elvis Presley|Michael Jackson|Thomas Gottschalk|Heidi Klum|Cristiano Ronaldo|Kleopatra|
    Leonardo da Vinci|Mozart|Napoleon|Udo Lindenberg|Lady Gaga|Charlie Chaplin|Marilyn Monroe|Barack Obama|Queen Elizabeth II.|Steffi Graf|
    Michael Schumacher|Lionel Messi|Beethoven|Vincent van Gogh|Christoph Kolumbus|Marie Curie|Julius Caesar|Goethe|Stefan Raab|Barbara Schöneberger|
    Dieter Bohlen|Günther Jauch|Nena|Falco|Loriot|Otto Waalkes|Arnold Schwarzenegger|Leonardo DiCaprio|Beyoncé|Karl Lagerfeld|William Shakespeare|
    Pablo Picasso|Frida Kahlo|Salvador Dalí|Michelangelo|Andy Warhol|Isaac Newton|Galileo Galilei|Charles Darwin|Sigmund Freud|Stephen Hawking|
    Neil Armstrong|Thomas Edison|Johannes Gutenberg|Friedrich Schiller|Astrid Lindgren|Brüder Grimm|Agatha Christie|Martin Luther|Mahatma Gandhi|
    Nelson Mandela|Mutter Teresa|Martin Luther King|Abraham Lincoln|John F. Kennedy|Jeanne d’Arc|Marie Antoinette|Kaiserin Sissi|Ludwig II.|Karl der Große|
    Dschingis Khan|Tutanchamun|Otto von Bismarck|Konrad Adenauer|Helmut Kohl|Willy Brandt|Prinzessin Diana|König Charles|Papst Franziskus|Donald Trump|
    Elon Musk|Bill Gates|Steve Jobs|Johann Sebastian Bach|John Lennon|Freddie Mercury|David Bowie|Madonna|Whitney Houston|Tina Turner|Elton John|Ed Sheeran|
    Adele|Rihanna|Justin Bieber|Shakira|Britney Spears|Herbert Grönemeyer|Peter Maffay|Roland Kaiser|Andrea Berg|Nina Hagen|Sarah Connor|Mark Forster|
    Franz Beckenbauer|Pelé|Diego Maradona|Jürgen Klopp|Manuel Neuer|Thomas Müller|Boris Becker|Muhammad Ali|Usain Bolt|Dirk Nowitzki|Serena Williams|
    Roger Federer|Sebastian Vettel|Anke Engelke|Hape Kerkeling|Mario Barth|Bastian Pastewka|Michael Bully Herbig|Til Schweiger|Matthias Schweighöfer|
    Joko Winterscheidt|Klaas Heufer-Umlauf|Jan Böhmermann|Heinz Erhardt|Audrey Hepburn|Brad Pitt|Angelina Jolie|Tom Cruise|Johnny Depp|Julia Roberts|
    Tom Hanks|Will Smith|George Clooney|Alfred Hitchcock|Walt Disney|Coco Chanel`],
  ['film', 'Film & Serie', 10, '🎬', l`
    Titanic|Star Wars|Der König der Löwen|Findet Nemo|Shrek|Jurassic Park|Der Herr der Ringe|Tatort|Traumschiff|Germany’s Next Topmodel|Wetten, dass ..?|
    Die Simpsons|James Bond|Indiana Jones|Game of Thrones|Stranger Things|Dirty Dancing|Fack ju Göhte|Das Boot|Der Schuh des Manitu|
    Ich – Einfach unverbesserlich|Matrix|E.T.|Der weiße Hai|Ghostbusters|Barbie|Avatar|Fluch der Karibik|Die Eiskönigin|Kevin – Allein zu Haus|
    Drei Haselnüsse für Aschenbrödel|Dinner for One|Breaking Bad|The Big Bang Theory|Friends|Dschungelcamp|Der Bachelor|Forrest Gump|Winnetou|
    Zurück in die Zukunft|Toy Story|Cars|Oben|Ratatouille|Die Unglaublichen|Die Monster AG|Alles steht Kopf|Vaiana|Mulan|Bambi|Dumbo|Susi und Strolch|
    Aristocats|101 Dalmatiner|Madagascar|Ice Age|Kung Fu Panda|Drachenzähmen leicht gemacht|Minions|Paddington|Die Schlümpfe|Tom und Jerry|
    Familie Feuerstein|Wickie und die starken Männer|Löwenzahn|Die Sendung mit der Maus|Sesamstraße|Schloss Einstein|Die Wilden Kerle|
    Das fliegende Klassenzimmer|Bibi und Tina|Fünf Freunde|Die drei ???|Der Hobbit|Die Tribute von Panem|Twilight|Die Chroniken von Narnia|
    Mission: Impossible|Rocky|Top Gun|Gladiator|Terminator|King Kong|Godzilla|Planet der Affen|Men in Black|Das fünfte Element|Inception|Interstellar|
    Der Marsianer|Wall-E|Black Panther|Avengers|Mamma Mia!|Grease|Sister Act|La La Land|Pretty Woman|Notting Hill|Tatsächlich … Liebe|Bridget Jones|
    Der Teufel trägt Prada|Ziemlich beste Freunde|Die fabelhafte Welt der Amélie|Good Bye, Lenin!|Lola rennt|Keinohrhasen|Honig im Kopf|
    Das Leben der Anderen|(T)Raumschiff Surprise|Otto – Der Film|Sissi|Die Feuerzangenbowle|Das Wunder von Bern|Der Clou|Casablanca|Vom Winde verweht|
    Spiel mir das Lied vom Tod|Der Pate|Raumschiff Enterprise|Knight Rider|Das A-Team|MacGyver|Baywatch|Alarm für Cobra 11|Lindenstraße|
    Gute Zeiten, schlechte Zeiten|Das Traumhotel|Der Bergdoktor|Stromberg|Haus des Geldes|Squid Game|Bridgerton|Wednesday|Dark|Sherlock|Dr. House|
    Grey’s Anatomy|How I Met Your Mother|Wer wird Millionär?|Let’s Dance|The Voice of Germany|Bauer sucht Frau|Das perfekte Dinner|Sportschau|Tagesschau|
    Der Zauberer von Oz`],
  ['sprueche', 'Sprichwörter & Redensarten', 10, '💬', l`
    Tomaten auf den Augen haben|Da steppt der Bär|Ich verstehe nur Bahnhof|Die Katze im Sack kaufen|Den Nagel auf den Kopf treffen|Schwein haben|
    Einen Vogel haben|Auf dem Schlauch stehen|Jemandem einen Bären aufbinden|Zwei Fliegen mit einer Klappe|Mit dem falschen Fuß aufstehen|
    Ins Fettnäpfchen treten|Den Kopf in den Sand stecken|Schmetterlinge im Bauch|Die Nase voll haben|Eine lange Leitung haben|Ein Brett vorm Kopf haben|
    Auf Wolke sieben schweben|Den Faden verlieren|Um den heißen Brei reden|Seinen Senf dazugeben|Die beleidigte Leberwurst spielen|
    Jemanden auf den Arm nehmen|Jemandem auf den Keks gehen|Alles in Butter|Das ist nicht mein Bier|Es zieht wie Hechtsuppe|Die Kuh vom Eis holen|
    Wie ein Elefant im Porzellanladen|Aus einer Mücke einen Elefanten machen|Perlen vor die Säue werfen|Den Bock zum Gärtner machen|
    Da liegt der Hund begraben|Mit den Hühnern schlafen gehen|Krokodilstränen weinen|Ein Hühnchen rupfen|Einen Frosch im Hals haben|
    Hummeln im Hintern haben|Wie Hund und Katze|Bärenhunger haben|Schlafen wie ein Murmeltier|Stumm wie ein Fisch|Die Flinte ins Korn werfen|
    Das Handtuch werfen|Den Löffel abgeben|Ins Gras beißen|Kalte Füße bekommen|Die Beine in die Hand nehmen|Auf großem Fuß leben|Hals über Kopf|
    Haare auf den Zähnen haben|Auf den Zahn fühlen|Die Ohren spitzen|Sich aufs Ohr hauen|Ein Auge zudrücken|Kein Blatt vor den Mund nehmen|
    Zwei linke Hände haben|Lange Finger machen|Jemanden um den Finger wickeln|Sich ins Fäustchen lachen|Sand in die Augen streuen|Öl ins Feuer gießen|
    Für jemanden durchs Feuer gehen|Auf dem Holzweg sein|Im siebten Himmel sein|Vom Regen in die Traufe|Wie bestellt und nicht abgeholt|
    Die Kirche im Dorf lassen|Über den Tisch ziehen|Alle unter einen Hut bringen|Eine weiße Weste haben|Aus dem Nähkästchen plaudern|
    Den Gürtel enger schnallen|Unter dem Pantoffel stehen|Auf Achse sein|Das fünfte Rad am Wagen|Unter die Räder kommen|Auf glühenden Kohlen sitzen|
    Eulen nach Athen tragen|Das Eis brechen|Schnee von gestern|Jacke wie Hose|Der frühe Vogel fängt den Wurm|Morgenstund hat Gold im Mund|
    Viele Köche verderben den Brei|Lügen haben kurze Beine|Wer zuletzt lacht, lacht am besten|Hunde, die bellen, beißen nicht|Übung macht den Meister|
    Stille Wasser sind tief|Der Apfel fällt nicht weit vom Stamm|Ohne Fleiß kein Preis|Liebe geht durch den Magen|Scherben bringen Glück|
    Reden ist Silber, Schweigen ist Gold|Es ist nicht alles Gold, was glänzt|Wer andern eine Grube gräbt|Einem geschenkten Gaul schaut man nicht ins Maul|
    Wenn zwei sich streiten, freut sich der Dritte|Kleider machen Leute|In der Not frisst der Teufel Fliegen|Alle Wege führen nach Rom|
    Gegensätze ziehen sich an|Aller guten Dinge sind drei|Jemandem die Daumen drücken`],
  ['achtziger', 'Früher war mehr Lametta', 12, '📼', l`
    Walkman|Zauberwürfel|Kassette|Telefonzelle|Schulterpolster|Dauerwelle|Tamagotchi|Diskette|Videorekorder|Gameboy|Schlaghose|Vokuhila|Aerobic|Wählscheibe|
    Overheadprojektor|Bravo-Starschnitt|Tupperparty|Lichthupe|Faxgerät|Lavalampe|Sofortbildkamera|Arschgeweih|Klingelton-Abo|Trabi|Bandsalat|Poesiealbum|
    Freundschaftsband|Eierlikör|Käseigel|Nierentisch|Trimm-dich-Pfad|Röhrenfernseher|Boyband|Plateauschuhe|Inlineskates|Schnurtelefon|D-Mark|
    Neue Deutsche Welle|Buffalo-Schuhe|Super Nintendo|Commodore 64|Atari|Tetris|Pac-Man|Moorhuhn|Furby|Diddl-Maus|Pogs|Monchhichi|Schlümpfe sammeln|
    Überraschungsei-Figuren|Glücksbärchis|My Little Pony|He-Man|Barbie-Traumhaus|Slinky|Knicklichter|Stickeralbum tauschen|Aufkleber auf dem Schulranzen|
    Scout-Ranzen|Mixtape|Kassette mit Bleistift aufspulen|Ghettoblaster|Discman|MP3-Player|MTV|Viva|Testbild|Sendeschluss|Videothek|VHS-Kassette|
    Zimmerantenne|Diaabend|Einwegkamera|Fotos entwickeln lassen|Telefonkarte|Telefonbuch|Anrufbeantworter|Nokia-Handy|Snake|SMS für 19 Cent|Pager|Modem|ICQ|
    Brockhaus|Schreibmaschine|Tipp-Ex|Straßenatlas|VW Käfer|Manta|Bonanzarad|Mofa|Ahoj-Brause|Dolomiti-Eis|Ed von Schleck|Mettigel|Toast Hawaii|Kalte Ente|
    Bowle|Kaugummiautomat|Zigarettenautomat|Leggings|Stulpen|Neonfarben|Stirnband|Schweißband|Karottenhose|Jogginganzug aus Ballonseide|Holzfällerhemd|
    Bauchtasche|Bauchfrei-Top|Schnauzbart|Minipli|Haarspray|Tattoo-Halsband|Batikshirt|Prilblumen|Fototapete|Schrankwand|Wasserbett|Häkeldeckchen|
    Setzkasten|Berliner Mauerfall|Rollschuhdisco|Breakdance auf Pappe|Bügelperlen|Poster an der Wand|Brieffreundschaft|Neckermann-Katalog|Intershop|
    Westpaket|Pionierhalstuch|Bundfaltenhose`],
  ['alltag', 'Alltagswahnsinn', 12, '🤯', l`
    Steuererklärung|Elternabend|Rasenmähen am Sonntag|Selbstbedienungskasse|WLAN-Passwort|Parkplatzsuche|Montagmorgen|Betriebsfeier|Schwiegermutter|
    Schienenersatzverkehr|Warteschleife|Diät|Online-Dating|Hausverwaltung|Umzugskarton|Muskelkater|Kater|Klassentreffen|Gruppenchat|Sprachnachricht|
    Knöllchen|Fitnessstudio-Vertrag|Möbel aufbauen|Zahnseide|Spam-Mail|Videokonferenz|Junggesellenabschied|Midlife-Crisis|Mittagsschlaf|Schnäppchenjäger|
    Kassenbon|Pfandflaschen|Nachbarschaftsstreit|Handtuch auf der Liege|Laubbläser|Treuepunkte|Kontaktlos bezahlen|Smalltalk|Gästeklo|
    Schlange im Supermarkt|Pfandautomat kaputt|Paket beim Nachbarn|Bahnverspätung|Verpasster Anschlusszug|Stau zum Ferienbeginn|Blitzer|Strafzettel|
    Leerer Tank|Autoschlüssel verlegt|Ausgesperrt|Rohrbruch|Heizungsausfall|Stromausfall|Kaputter Drucker|Passwort vergessen|Software-Update|
    Akkustand ein Prozent|Funkloch|Ladekabel|Falsch verbunden|Newsletter abbestellen|Cookie-Banner|Fake-Shop|Rücksendung|Bedienungsanleitung|Inbusschlüssel|
    Eine Schraube bleibt übrig|Einzelne Socke|Wäscheberg|Schimmel im Brot|Angebranntes Essen|Tupperdeckel fehlt|Einkaufszettel vergessen|Mülltrennung|
    Biotonne|Sperrmüll|Putzplan|Frühjahrsputz|Kindergeschrei im Flugzeug|Bastelabend|Elternvertreterwahl|Elterntaxi|Schulbrote schmieren|Impftermin|
    Krankschreibung|Männergrippe|Pollenallergie|Hexenschuss|Lesebrille|Erstes graues Haar|Geheimratsecken|Friseurtermin|Diätplan|Schrittzähler|
    Neujahrsvorsätze|Wecker überhört|Schlummertaste|Augenringe|Kaffeefleck|Zu spät kommen|Überstunden|Kantinenessen|Kaffeeküche|Großraumbüro|Homeoffice|
    Gehaltserhöhung|Chef hinter dir|Bewerbungsgespräch|Kündigung|Meeting ohne Ende|Feierabendverkehr|Freitagnachmittag|Bürokratie|
    Personalausweis abgelaufen|Biometrisches Passfoto|Bürgeramt|Kleingedrucktes|Abofalle|Nebenkostenabrechnung|Mieterhöhung|Wohnungsbesichtigung|
    Dünne Wände|Baustelle um sieben|Kaffeekränzchen|Familienfeier|Peinliches Kinderfoto|Falscher Name|Namen vergessen|Umarmen oder Hand geben|
    Verschickt an die falsche Person|Trinkgeld|Getrennt oder zusammen|Unterwäsche zum Geburtstag|Campingtoilette|Übergepäck|Sonnenbrand|Mückenstich`],
  ['typen', 'Diese Typen kennt jeder', 12, '🕶️', l`
    Der Besserwisser|Die Drama-Queen|Der Frühaufsteher|Der Sprücheklopfer|Die Zuspätkommerin|Der Grillmeister|Der Geizkragen|Die Kaffeesüchtige|
    Der Handyglotzer|Der Drängler|Die Pflanzenmama|Der Hobbyarzt|Der Schnarcher|Die Klatschtante|Der Angeber|Der Morgenmuffel|Die Optimistin|Der Nörgler|
    Der Fitness-Freak|Der Weinkenner|Die Selfie-Queen|Der Heimwerkerkönig|Der Tollpatsch|Der Pauschaltourist|Die Esoterikerin|Der Verschwörungsonkel|
    Der ewige Student|Die Hundeflüsterin|Der Campingprofi|Der Gamer|Die Listenschreiberin|Der Sockenträger in Sandalen|Der Partylöwe|Der Tanzmuffel|
    Die Shoppingqueen|Der Fußballtrainer auf dem Sofa|Der Hypochonder|Der Schnorrer|Die Vielrednerin|Der Klugscheißer|Der Pünktliche|Die Frostbeule|
    Der Schwarzseher|Die Tierliebhaberin|Der Sparfuchs|Die Perfektionistin|Der Chaot|Der Technik-Nerd|Die Bio-Mutti|Der Helikopter-Vater|Die Yoga-Tante|
    Der Hipster|Der Selbstdarsteller|Der Witzeerzähler|Der Gitarrist am Lagerfeuer|Die Karaokekönigin|Der Dauersingle|Die Romantikerin|Der Casanova|
    Das verliebte Pärchen|Die beste Freundin mit Ratschlägen|Der Eifersüchtige|Die Heulsuse|Der Draufgänger|Der Angsthase|Die Abergläubische|Der Rechthaber|
    Der Schleimer|Die Petze|Der strenge Chef|Der Praktikant|Die Kollegin mit dem lauten Lachen|Die coole Oma|Der peinliche Papa|Die Übermutter|
    Der kleine Bruder|Der Teenager mit Kopfhörern|Die Influencerin im Restaurant|Der Foodblogger|Die Veganerin beim Grillen|Der Fleischliebhaber|
    Der Allesesser|Der Tellerablecker|Die Naschkatze|Der Bierbauchträger|Der Warmduscher|Der Barfußläufer|Der Jogger bei Regen|Der Radfahrer in Vollmontur|
    Der Sonntagsfahrer|Der Mittelspurschleicher|Der Parkplatzdieb|Der Bahnfahrer mit Leberwurstbrot|Der Lauttelefonierer|Der Sitznachbar ohne Deo|
    Die Vordränglerin|Der Kleingeldzähler|Die Schnäppchenjägerin|Der Sammler|Die Bastelqueen|Der Vereinsmeier|Der Kegelbruder|Der Laubenpieper|
    Der Rasenkanten-Schneider|Der Nachbar hinter der Gardine|Der Falschparker-Aufschreiber|Der Bademeister mit Trillerpfeife|Der Liegenreservierer|
    Die Sonnenanbeterin|Der Wohnmobil-Rentner|Der Backpacker|Der Selfie-Stick-Tourist|Der Motivationstrainer|Der Aktienprofi|Der Autoverkäufer|
    Der Möchtegern-Rapper|Der Möchtegern-Promi|Die Diva|Die Frühaufsteherin mit Sportprogramm|Der Serienjunkie|Der Spoilerer|Der schlechte Verlierer|
    Der Schummler beim Spielen|Der Regelerklärer|Der Träumer|Der Vergessliche|Der Ja-Sager|Das Muttersöhnchen`],
  ['party', 'Partynacht', 16, '🍻', l`
    Bierpong|Türsteher|Konterbier|Filmriss|Flaschendrehen|Wodka-Energy|Polonaise|Ballermann|Dixi-Klo|Karaokebar|Walk of Shame|Aspirin|Jägermeister|Nachtbus|
    Knutschfleck|Limbo|Trinkspiel|Moonwalk|Stripper|DJ|Garderobenmarke|Sangria-Eimer|After-Hour|Dönerbude um vier Uhr|Schlangenlinien|One-Night-Stand|
    Pfefferminz-Schnaps|Cocktailschirmchen|Ex oder Jacke|Sperrstunde|Wingman|Tequila|Luftgitarre|Katerfrühstück|Discokugel|Schnapsidee|Anmachspruch|Kurzer|
    Mitternachtssnack|Rauswurf|Gästeliste|Ausweiskontrolle|Stempel auf der Hand|Bändchen am Handgelenk|Tanzfläche|Nebelmaschine|Stroboskop|Schaumparty|
    Poolparty|Kellerparty|WG-Party|Kostümball|Mottoparty|Hausparty|Küchenparty|Vorglühen|Absacker|Runde aufs Haus|Zapfhahn|Bierfass|Bierbauch|Bierdeckel|
    Kronkorken|Maßkrug|Weißbier|Radler|Aperol Spritz|Mojito|Caipirinha|Gin Tonic|Whiskey-Cola|Rum|Eierlikör|Kräuterschnaps|Berliner Luft|Glühwein|
    Sektdusche|Champagner|Rotweinfleck|Strohhalm|Eiswürfel|Zitrone und Salz|Barhocker|Barkeeper|Happy Hour|Deckel machen|Zeche prellen|Lokalverbot|
    Kneipentour|Kneipenquiz|Kicker spielen|Dartscheibe|Spielautomat|Polterabend|Bachelorette-Schärpe|Bauchladen|Partybus|Taxi teilen|Letzte Bahn verpasst|
    Mit dem Taxifahrer plaudern|Schuhe in der Hand|Heimweg barfuß|Schlüssel fallen lassen|Verlorene Jacke|Handy im Klo|Sprachnachricht um drei Uhr|
    Nachricht an den Ex|Peinliches Foto|Verschwommenes Selfie|Edding im Gesicht|Schlafen in der Badewanne|Fremdes Sofa|Kotzeimer|Nie wieder Alkohol|
    Elektrolyte|Rollmops|Kopfschmerztablette|Sonnenbrille am Morgen|Reste-Pizza|Ravioli aus der Dose|Mitgröhlen|Zugabe-Rufe|Auf dem Tisch tanzen|Twerken|
    Macarena|Robotertanz|Abklatschen|Engtanz|Augenkontakt|Flirten|Korb bekommen|Telefonnummer auf der Serviette|Drink ausgeben|Kuss auf der Tanzfläche|
    Wahrheit oder Pflicht|Ich hab noch nie|Karten-Trinkspiel|Festivalzelt|Dosenbier|Ruhestörung|Polizei vor der Tür|Letzter Gast|Aufräumen am nächsten Tag`],
  ['heiss', 'Nur für Erwachsene', 18, '🔥', l`
    Handschellen|Tangas|Sexshop|Dirty Talk|Seitensprung|Kondom|FKK-Strand|Lapdance|Schäferstündchen|Nacktbaden|Ganzkörpermassage|Vorspiel|Viagra|
    Spitzenunterwäsche|Quickie|Swingerclub|Kamasutra|Sexting|Freundschaft plus|Stöckelschuhe|Aphrodisiakum|Erotikmesse|Zungenkuss|Morgenlatte|Push-up-BH|
    Augenbinde|Erdbeeren mit Sahne|Liebeskugeln|Callboy|Reizwäsche|Peitsche|Knutschen im Auto|Whirlpool zu zweit|Aktmodell|Strip-Poker|Bettgeflüster|
    Tinder-Date|Fremdgehen|Kuscheln|Rummachen|Fummeln|Petting|Nackenküsse|Nackt schlafen|Nacktfoto|Nacktputzer|Sex im Auto|Sex am Strand|Sex im Aufzug|
    Sex unter der Dusche|Dreier|Orgasmus|Vorgetäuschter Orgasmus|Lautes Stöhnen|Quietschendes Bett|Klopfende Nachbarn|Erwischt werden|Missionarsstellung|
    Löffelchenstellung|Reiterstellung|Hündchenstellung|Neunundsechzig|Oralsex|Safer Sex|Kondomautomat|Antibabypille|Schwangerschaftstest|Frauenarzt|
    Gleitgel|Vibrator|Dildo|Sexspielzeug|Penisring|Fesselspiele|Fifty Shades of Grey|Domina|Lack und Leder|Rollenspiel|Sexy Krankenschwester|
    Feuerwehrmann-Fantasie|Latexanzug|Strapse|String-Tanga|Korsett|Dessous|Boxershorts|Feigenblatt|Playboy|Porno|Pornobalken|Erotikfilm|Telefonsex|
    Webcam-Show|Rotlichtviertel|Bordell|Stundenhotel|Striptease|Chippendales|Table Dance|Saunaclub|Darkroom|Orgie|Partnertausch|Offene Beziehung|Affäre|
    Heimliche Geliebte|Sugar Daddy|Toyboy|Booty Call|Ghosting|Dickpic|Heiße Nachricht an den Chef|Versauter Witz|Fetisch|Fußfetisch|Voyeur|Exhibitionist|
    Flitzer|Nacktwanderung|Nacktyoga|Knackpo|Sixpack|Brusthaar|Schamhaar|Intimrasur|Brazilian Waxing|Intimpiercing|Busenblitzer|Silikonbrüste|
    Knutschfleck am Hals|Liebesbiss|Erogene Zone|G-Punkt|Kopfkino|Feuchter Traum|Erstes Mal|Jungfrau|Flaute im Bett|Versöhnungssex|Morgensex|
    Zigarette danach|Frühstück im Bett|Austern|Schokosoße auf der Haut|Massageöl|Kerzenwachs|Satinbettwäsche|Spiegel über dem Bett|Champagner im Bett`],
];
