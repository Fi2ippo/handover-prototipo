"""Lingue principali e secondarie per città (19/11/2026).
Regola: principale = lingua effettivamente più usata in città; secondarie (max 2) solo se parlate abitualmente da una quota
rilevante della popolazione locale (indicativamente ≥ 10%) o lingua co-ufficiale di uso quotidiano diffuso.
Non si aggiunge l'inglese solo perché conosciuto o insegnato.
Stato: 'verified' = dato statistico consultato e citato; 'estimated' = deduzione geografico-linguistica motivata."""

IT = dict(es="spagnolo", ca="catalano", gl="galiziano", eu="basco", it="italiano", de="tedesco", fr="francese", nl="olandese",
          en="inglese", pt="portoghese", pl="polacco", cs="ceco", sk="slovacco", hu="ungherese", ro="rumeno", bg="bulgaro",
          el="greco", tr="turco", ku="curdo", zza="zazaki", ar="arabo", hr="croato", sr="serbo", bs="bosniaco", sl="sloveno",
          sq="albanese", mk="macedone", cnr="montenegrino", da="danese", sv="svedese", no="norvegese", fi="finlandese", is_="islandese",
          et="estone", lv="lettone", lt="lituano", ru="russo", mt="maltese", lb="lussemburghese", cy="gallese", co="corso",
          fur="friulano", az="azero", kk="kazako", zh="cinese mandarino", yue="cantonese", wuu="wu (shanghainese)", nan="hokkien taiwanese",
          ja="giapponese", ko="coreano", th="thailandese", vi="vietnamita", id="indonesiano", su="sundanese", ms="malese",
          tl="filippino (tagalog)", hi="hindi", mr="marathi", kn="kannada", ta="tamil", te="telugu", pa="punjabi", ur="urdu",
          ay="aymara", qu="quechua", af="afrikaans", xh="xhosa", nso="sepedi", tn="setswana", wo="wolof", ewo="ewondo",
          ak="akan (twi)", gaa="ga", ary="arabo marocchino (darija)", aeb="arabo tunisino", arz="arabo egiziano")

DED = "deduzione geografico-linguistica"
# Paese -> (principale, [secondarie], nota)
PAESE = {
 "AE": ("ar", ["en"], "Arabo lingua ufficiale; l'inglese è la lingua franca di una popolazione in gran parte straniera."),
 "AL": ("sq", [], None), "AR": ("es", [], None), "AT": ("de", [], None), "AU": ("en", [], None), "AZ": ("az", ["ru"], None),
 "BA": ("bs", ["sr"], "Bosniaco, serbo e croato sono reciprocamente comprensibili; la prevalenza dipende dall'entità."),
 "BE": ("nl", [], None), "BG": ("bg", [], None), "BH": ("ar", ["en"], None), "BO": ("es", [], None), "BR": ("pt", [], None),
 "CA": ("en", [], None), "CH": ("de", [], None), "CL": ("es", [], None), "CM": ("fr", ["ewo"], None),
 "CN": ("zh", [], None), "CO": ("es", [], None), "CR": ("es", [], None), "CY": ("el", [], None), "CZ": ("cs", [], None),
 "DE": ("de", [], None), "DK": ("da", [], None), "DO": ("es", [], None), "EC": ("es", [], None), "EE": ("et", [], None),
 "EG": ("arz", [], None), "ES": ("es", [], None), "FI": ("fi", [], None), "FR": ("fr", [], None), "GB": ("en", [], None),
 "GH": ("ak", ["en", "gaa"], "L'inglese è la lingua ufficiale; nella vita quotidiana di Accra prevalgono twi e ga."),
 "GR": ("el", [], None), "HK": ("yue", ["en"], None), "HR": ("hr", [], None), "HU": ("hu", [], None), "ID": ("id", [], None),
 "IE": ("en", [], "L'irlandese è lingua ufficiale ma è usato ogni giorno da una piccola minoranza."), "IN": ("hi", ["en"], None),
 "IS": ("is_", [], None), "IT": ("it", [], None), "JP": ("ja", [], None), "KR": ("ko", [], None), "KZ": ("ru", ["kk"], None),
 "LI": ("de", [], None), "LT": ("lt", [], None), "LU": ("fr", ["lb"], None), "LV": ("lv", ["ru"], None), "MA": ("ary", ["fr"], None),
 "ME": ("sr", ["cnr"], "Nel censimento 2023 serbo e montenegrino sono le lingue materne più dichiarate; sono reciprocamente comprensibili."),
 "MK": ("mk", [], None), "MT": ("mt", ["en"], "Maltese e inglese sono entrambe lingue ufficiali e di uso quotidiano."),
 "MX": ("es", [], None), "MY": ("ms", ["en"], None), "NL": ("nl", [], None), "NO": ("no", [], None), "NZ": ("en", [], None),
 "PE": ("es", [], None), "PH": ("tl", ["en"], None), "PL": ("pl", [], None), "PT": ("pt", [], None), "RO": ("ro", [], None),
 "RS": ("sr", [], None), "SE": ("sv", [], None), "SG": ("en", ["zh"], None), "SI": ("sl", [], None), "SK": ("sk", [], None),
 "SN": ("wo", ["fr"], "Il francese è la lingua ufficiale; il wolof è la lingua più parlata a Dakar."), "TH": ("th", [], None),
 "TN": ("aeb", ["fr"], None), "TR": ("tr", [], None), "TW": ("zh", ["nan"], None), "US": ("en", [], None), "UY": ("es", [], None),
 "VN": ("vi", [], None), "XK": ("sq", [], None), "ZA": ("en", ["af"], None),
}

# Eccezioni per città: id -> (principale, [secondarie], stato, fonte_id o None, nota)
CITTA = {
 # Spagna – Catalogna, Comunità Valenciana, Baleari, Paesi Baschi, Navarra, Galizia
 "es-barcelona": ("es", ["ca"], "verified", "barcellona_esm_2023", "Lingua abituale: castigliano 55,9%, catalano 36,5% (Enquesta de Serveis Municipals 2023)."),
 "es-girona": ("ca", ["es"], "estimated", "idescat_eulp_2023", "Nelle comarche di Girona il catalano è lingua abituale unica del 45,1% (EULP 2023, dato territoriale, non comunale)."),
 "es-lleida": ("ca", ["es"], "estimated", "idescat_eulp_2023", "A Ponent il catalano è lingua abituale unica del 51,1% (EULP 2023, dato territoriale)."),
 "es-vic": ("ca", ["es"], "estimated", "idescat_eulp_2023", "Comarche centrali con alta presenza del catalano (EULP 2023, dato territoriale)."),
 "es-manresa": ("ca", ["es"], "estimated", "idescat_eulp_2023", "Comarche centrali con alta presenza del catalano (EULP 2023, dato territoriale)."),
 "es-tarragona": ("es", ["ca"], "estimated", "idescat_eulp_2023", "Camp de Tarragona: catalano lingua abituale del 37,9% (EULP 2023, dato territoriale)."),
 "es-valencia": ("es", ["ca"], "estimated", None, "Il valenciano (catalano) è co-ufficiale; in città l'uso abituale è minoritario."),
 "es-alicante": ("es", [], "estimated", None, "Il valenciano è co-ufficiale ma poco usato in città."),
 "es-elche": ("es", ["ca"], "estimated", None, "Il valenciano è co-ufficiale."),
 "es-castellon-de-la-plana": ("es", ["ca"], "estimated", None, "Il valenciano è co-ufficiale e più diffuso che nel sud della regione."),
 "es-palma": ("es", ["ca"], "estimated", None, "Il catalano è co-ufficiale nelle Baleari."),
 "es-bilbao": ("es", ["eu"], "estimated", None, "Il basco è co-ufficiale; in città l'uso quotidiano è minoritario."),
 "es-san-sebastian": ("es", ["eu"], "estimated", None, "Il basco è co-ufficiale e diffuso più che a Bilbao."),
 "es-elizondo": ("eu", ["es"], "estimated", None, "Valle del Baztan, zona bascofona della Navarra."),
 "es-santiago-de-compostela": ("gl", ["es"], "estimated", None, "Il galiziano è co-ufficiale e molto usato in città."),
 "es-a-coruna": ("es", ["gl"], "estimated", None, "Il galiziano è co-ufficiale."),
 "es-vigo": ("es", ["gl"], "estimated", None, "Il galiziano è co-ufficiale."),
 "es-marin": ("gl", ["es"], "estimated", None, "Il galiziano è co-ufficiale e prevalente nei centri minori."),
 # Belgio
 "be-brussels": ("fr", ["nl"], "verified", "brio_tb5_2024", "Il francese è la lingua più parlata, seguito da inglese e olandese (BRIO Taalbarometer 5, 2024). L'olandese è lingua ufficiale."),
 "be-liege": ("fr", [], "estimated", None, None), "be-mons": ("fr", [], "estimated", None, None), "be-namur": ("fr", [], "estimated", None, None),
 "be-louvain-la-neuve": ("fr", [], "estimated", None, None),
 # Svizzera
 "ch-geneva": ("fr", [], "estimated", None, None), "ch-lausanne": ("fr", [], "estimated", None, None), "ch-neuchatel": ("fr", [], "estimated", None, None),
 "ch-fribourg": ("fr", ["de"], "estimated", None, "Città bilingue con maggioranza francofona."), "ch-lugano": ("it", [], "estimated", None, None),
 # Italia
 "it-bolzano": ("it", ["de"], "estimated", "astat_2024", "Città bilingue con maggioranza di lingua italiana; in provincia prevale il gruppo tedesco (68,61%, censimento linguistico 2024)."),
 "it-udine": ("it", ["fur"], "estimated", None, "Il friulano è lingua minoritaria riconosciuta e diffusa in Friuli."),
 # Francia
 "fr-corte": ("fr", ["co"], "estimated", None, "Il corso è diffuso soprattutto nell'interno della Corsica."),
 # Finlandia
 "fi-helsinki": ("fi", [], "estimated", None, "Città ufficialmente bilingue: lo svedese è lingua madre di circa il 5,5–5,9% dei residenti."),
 "fi-vaasa": ("fi", ["sv"], "estimated", None, "Lo svedese è lingua madre di circa il 22% dei residenti."),
 "fi-turku": ("fi", [], "estimated", None, "Città bilingue con circa il 5% di svedesofoni."),
 # Paesi baltici
 "lv-riga": ("lv", ["ru"], "estimated", "csb_lv_2011", "Nel censimento 2011 il russo era la lingua usata in casa dal 55,8% a Riga; dati comunali più recenti non disponibili. Il lettone è la lingua della vita pubblica."),
 "lv-daugavpils": ("ru", ["lv"], "estimated", "csb_lv_2011", "In Latgale il russo è la lingua più usata in casa (60,3% nel 2011)."),
 "lv-jurmala": ("lv", ["ru"], "estimated", "csb_lv_2011", None), "lv-jelgava": ("lv", ["ru"], "estimated", None, None),
 "lv-liepaja": ("lv", ["ru"], "estimated", None, None),
 "ee-tallinn": ("et", ["ru"], "estimated", "stat_ee_2021", "Il russo è la seconda lingua più parlata, soprattutto a Tallinn e nell'Ida-Viru."),
 "ee-tartu": ("et", [], "estimated", None, None),
 "lt-vilnius": ("lt", ["pl", "ru"], "estimated", None, "Polacchi e russi sono le principali minoranze della città."),
 "lt-klaipeda": ("lt", ["ru"], "estimated", None, None), "lt-kaunas": ("lt", [], "estimated", None, None),
 # Europa centrale e orientale
 "sk-komarno": ("hu", ["sk"], "estimated", None, "Città con maggioranza di lingua ungherese."),
 "ro-targu-mures": ("ro", ["hu"], "estimated", None, "Forte minoranza ungherese."),
 "ro-cluj-napoca": ("ro", ["hu"], "estimated", None, "Minoranza ungherese consistente."),
 "ro-oradea": ("ro", ["hu"], "estimated", None, "Minoranza ungherese consistente."),
 "gr-komotini": ("el", ["tr"], "estimated", None, "Sede di una consistente minoranza musulmana turcofona."),
 # Balcani
 "mk-skopje": ("mk", ["sq"], "estimated", None, "L'albanese è co-ufficiale e parlato da una minoranza consistente."),
 "mk-tetovo": ("sq", ["mk"], "estimated", None, "Città a maggioranza albanese."), "mk-gostivar": ("sq", ["mk"], "estimated", None, "Città a maggioranza albanese."),
 "mk-struga": ("sq", ["mk"], "estimated", None, "Comune a maggioranza albanese."),
 "ba-banja-luka": ("sr", [], "estimated", None, "Republika Srpska."), "ba-bijeljina": ("sr", [], "estimated", None, "Republika Srpska."),
 "ba-mostar": ("hr", ["bs"], "estimated", None, None), "ba-sarajevo": ("bs", [], "estimated", None, None),
 "ba-tuzla": ("bs", [], "estimated", None, None), "ba-zenica": ("bs", [], "estimated", None, None), "ba-travnik": ("bs", ["hr"], "estimated", None, None),
 "rs-novi-pazar": ("bs", ["sr"], "estimated", None, "Regione del Sangiaccato a maggioranza bosgnacca."),
 "xk-mitrovice": ("sq", ["sr"], "estimated", None, "Il nord della città è a maggioranza serba."),
 # Regno Unito – Galles
 "gb-bangor": ("en", ["cy"], "estimated", None, "Il gallese è molto diffuso nel Gwynedd."),
 "gb-aberystwyth": ("en", ["cy"], "estimated", None, "Il gallese è diffuso nel Ceredigion."),
 "gb-carmarthen": ("en", ["cy"], "estimated", None, "Il gallese è diffuso nel Carmarthenshire."),
 "gb-cardiff-wales": ("en", [], "estimated", None, "Il gallese è lingua ufficiale ma parlato da una minoranza in città."),
 # Turchia – province a forte presenza curda o zaza (nessun censimento linguistico ufficiale dal 1965)
 **{f"tr-{x}": ("tr", ["ku"], "estimated", None, "Il curdo è molto diffuso nella provincia; mancano statistiche linguistiche ufficiali recenti.")
    for x in ("diyarbakr", "van", "batman", "srnak", "hakkari", "siirt", "bitlis", "mus", "agr", "sanlurfa", "adyaman")},
 "tr-mardin": ("tr", ["ku", "ar"], "estimated", None, "Curdo e arabo diffusi; mancano statistiche linguistiche ufficiali recenti."),
 "tr-bingol": ("tr", ["zza", "ku"], "estimated", None, "Zazaki e curdo diffusi; mancano statistiche ufficiali recenti."),
 "tr-tunceli": ("tr", ["zza"], "estimated", None, "Lo zazaki è diffuso; mancano statistiche ufficiali recenti."),
 "tr-igdr": ("tr", ["az", "ku"], "estimated", None, "Azero e curdo diffusi; mancano statistiche ufficiali recenti."),
 # Lussemburgo
 "lu-esch-sur-alzette": ("fr", ["lb", "pt"], "estimated", None, "Forte comunità portoghese; il francese è la lingua franca."),
 # Fuori Europa
 "ca-montreal": ("fr", ["en"], "verified", "statcan_2021", "Il francese è la prima lingua ufficiale parlata dalla maggioranza; l'inglese da circa un quinto (censimento 2021)."),
 "ca-qu-bec-city": ("fr", [], "estimated", "statcan_2021", None),
 "ca-ottawa": ("en", ["fr"], "estimated", "statcan_2021", "Capitale bilingue con una minoranza francofona consistente."),
 "hk-hong-kong": ("yue", ["en"], "verified", "hk_census_2021", "Cantonese lingua abituale dell'88,2%; inglese 4,6% come lingua abituale ma lingua ufficiale e diffusa (censimento 2021)."),
 "cn-macau": ("yue", ["zh"], "estimated", None, None),
 "cn-guangzhou": ("zh", ["yue"], "estimated", None, "Il cantonese è la lingua locale tradizionale."),
 "cn-shenzhen": ("zh", ["yue"], "estimated", None, None), "cn-zhuhai": ("zh", ["yue"], "estimated", None, None),
 "cn-shanghai": ("zh", ["wuu"], "estimated", None, "Lo shanghainese (wu) è la lingua locale tradizionale."),
 "cn-suzhou": ("zh", ["wuu"], "estimated", None, None), "cn-hangzhou": ("zh", ["wuu"], "estimated", None, None),
 "sg-singapore": ("en", ["zh"], "verified", "singstat_2020", "Lingua più usata in casa: inglese 48,3%, mandarino 29,9% (censimento 2020)."),
 "us-miami": ("es", ["en"], "verified", "census_quickfacts", "Il 77,4% dei residenti parla in casa una lingua diversa dall'inglese, soprattutto spagnolo (ACS 2019–2023)."),
 "us-el-paso-tx": ("en", ["es"], "estimated", None, "Città di confine con forte uso dello spagnolo."),
 "us-los-angeles": ("en", ["es"], "estimated", None, None), "us-new-york": ("en", ["es"], "estimated", None, None),
 "us-orlando": ("en", ["es"], "estimated", None, None),
 "in-mumbai": ("mr", ["hi"], "estimated", None, None), "in-pune": ("mr", ["hi"], "estimated", None, None),
 "in-bangalore": ("kn", ["ta", "te"], "estimated", None, None), "in-chennai": ("ta", ["en"], "estimated", None, None),
 "in-new-delhi": ("hi", ["pa", "ur"], "estimated", None, None),
 "id-bandung": ("id", ["su"], "estimated", None, "Il sundanese è la lingua locale della Giava occidentale."),
 "my-kuala-lumpur": ("ms", ["en", "zh"], "estimated", None, "Città multilingue: inglese e cinese (cantonese/mandarino) molto diffusi."),
 "bo-la-paz": ("es", ["ay"], "estimated", None, None), "bo-cochabamba": ("es", ["qu"], "estimated", None, None),
 "bo-sucre": ("es", ["qu"], "estimated", None, None),
 "za-cape-town": ("en", ["af", "xh"], "estimated", None, "Afrikaans, xhosa e inglese hanno quote simili; ordine non verificato."),
 "za-pretoria": ("en", ["af", "nso"], "estimated", None, "Città molto multilingue; ordine non verificato."),
 "kz-astana": ("kk", ["ru"], "estimated", None, None),
 "tw-kaohsiung": ("zh", ["nan"], "estimated", None, None),
}

FONTI_LINGUE = [
 ("barcellona_esm_2023", "Ajuntament de Barcelona – Enquesta de Serveis Municipals 2023 (lingua abituale)", "Ajuntament de Barcelona", "ente_pubblico",
  "https://naciodigital.cat/societat/catala-nomes-supera-castella-en-districte-barcelona.html", "Dato riportato da Nació Digital; il rapporto è nel Repositori Obert de Coneixement del Comune."),
 ("idescat_eulp_2023", "Idescat – Enquesta d'usos lingüístics de la població 2023, risultati territoriali", "Idescat / Generalitat de Catalunya", "istituzionale",
  "https://idescat.cat/novetats/?id=5382", None),
 ("brio_tb5_2024", "BRIO – Taalbarometer 5 (2024), factsheet", "BRIO / Vrije Universiteit Brussel", "ricerca_mercato",
  "https://assets.vlaanderen.be/image/upload/v1715862008/TB5_Factsheet_qmso8a.pdf", "Indagine rappresentativa sui residenti della Regione di Bruxelles-Capitale."),
 ("csb_lv_2011", "CSB Lettonia – censimento 2011, lingua usata in casa", "Centrālā statistikas pārvalde", "istituzionale",
  "https://stat.gov.lv/en/statistics-themes/education/level-education/press-releases/4645-home-latvian-spoken-62-latvian", "Dato del 2011: ultimo disponibile per comune."),
 ("stat_ee_2021", "Statistics Estonia – censimento 2021, lingue", "Statistikaamet", "istituzionale",
  "https://www.stat.ee/en/news/population-census-76-estonias-population-speak-foreign-language", None),
 ("astat_2024", "ASTAT – Censimento linguistico 2024 (dato provinciale)", "Provincia autonoma di Bolzano", "istituzionale",
  "https://works.eurac.edu/Rapporto-autonomia-Alto-Adige-2025.pdf", "Percentuale provinciale riportata nel Rapporto autonomia 2025; il dato comunale non è stato consultato."),
 ("statcan_2021", "Statistics Canada – censimento 2021, lingue", "Statistics Canada", "istituzionale",
  "https://www.cbc.ca/lite/story/1.6553939", "Dato per Montréal riportato da CBC sulla base del censimento 2021."),
 ("hk_census_2021", "Hong Kong 2021 Population Census – lingua abituale", "Census and Statistics Department", "istituzionale",
  "https://en.wikipedia.org/wiki/Languages_of_Hong_Kong", "Percentuali del censimento riportate da Wikipedia (con rimando alla fonte ufficiale)."),
 ("singstat_2020", "Singapore Census of Population 2020 – lingua più usata in casa", "Singapore Department of Statistics", "istituzionale",
  "https://www.singstat.gov.sg/modules/infographics/-/media/Files/visualising_data/infographics/c2020/census2020.pdf", None),
 ("census_quickfacts", "U.S. Census Bureau – QuickFacts, Miami city", "U.S. Census Bureau", "istituzionale",
  "https://census.gov/quickfacts/fact/table/miamicityflorida,miamidadecountyflorida/PST045221", None),
]
