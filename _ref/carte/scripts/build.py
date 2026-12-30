import json,math,pyarrow.parquet as pq,numpy as np
from PIL import Image
exec(open('g.py').read())
OUT="/home/user/pde/_ref/carte/"
M=json.load(open(OUT+"relief.json"));E=M["emprise"]
G=np.asarray(Image.open(OUT+"relief.png")).astype(float)-32768
def alt(la,lo):
    r=int((E["nord"]-la)/(E["nord"]-E["sud"])*512);c=int((lo-E["ouest"])/(E["est"]-E["ouest"])*512)
    return int(round(G[r,c]))
T={f:pq.read_table(f+".parquet").to_pylist() for f in ["places","land","water","div"]}
OV="Overture Maps 2026-12-16.0 (s3://overturemaps-us-west-2/release/2026-12-16.0/)"
def src(file,name,la,lo,note=None):
    best=None
    for r in T[file]:
        if (r.get("names") or {}).get("primary")!=name: continue
        P=pts(r["geometry"]);y=sum(p[1] for p in P)/len(P);x=sum(p[0] for p in P)/len(P)
        d=math.hypot((y-la)*110700,(x-lo)*106900)
        if best is None or d<best[0]: best=(d,r,y,x)
    d,r,y,x=best
    ds=sorted({s["dataset"] for s in r["sources"]})
    rec=next((s.get("record_id") for s in r["sources"] if s.get("record_id")),None)
    o={"source":f"{OV}, thème {file}","donnee_d_origine":ds,"nom_dans_la_source":name,"lat":round(y,5),"lon":round(x,5),"id":r["id"],"record_id":rec}
    if rec and "OpenStreetMap" in ds and rec[0] in "nwr":
        o["url"]="https://www.openstreetmap.org/"+{"n":"node","w":"way","r":"relation"}[rec[0]]+"/"+rec[1:].split("@")[0]
    return o
def web(url,la,lo): return {"source":"web","url":url,"lat":la,"lon":lo}
R=json.load(open("routes.json"))
loc=[((r.get("names") or {}).get("primary"),pts(r["geometry"])[0]) for r in T["div"] if r["subtype"]=="locality"]
def traverse(P):
    out=[]
    for la,lo in P:
        best=min(loc,key=lambda l:math.hypot((l[1][1]-la)*110700,(l[1][0]-lo)*106900))
        if math.hypot((best[1][1]-la)*110700,(best[1][0]-lo)*106900)<600 and best[0] not in [o["nom"] for o in out]:
            out.append({"nom":best[0],"lat":round(best[1][1],5),"lon":round(best[1][0],5)})
    return out
def itin(k,type_="route"):
    r=R[k]
    return {"type":type_,"points":r["points"],"points_total":len(r["points"]),"distance_calculee_km":r["km"],
      "duree_modele_min":r["min_calc"],"voies_principales":r["voies"],"localites_a_moins_de_600_m":traverse(r["points"]),
      "altitude_min_max_le_long_m":[min(alt(*p) for p in r["points"]),max(alt(*p) for p in r["points"])],
      "ecart_arrivee_m":r["snap_arrivee_m"],
      "origine":"calculé (plus court temps) sur le réseau routier Overture/OpenStreetMap ; vitesses supposées par type de voie, sans trafic"}
def F(t,*u): return {"fait":t,"sources":list(u),"source_unique":len(u)<2}

PNG="https://www.guadeloupe-parcnational.fr"
GT="https://geotrek.guadeloupe-parcnational.fr/api/fr/treks"
L=[]
def lieu(id,nom,lat,lon,mode,minutes,coords,faits,itineraire=None,**kw):
    d={"id":id,"nom":nom,"lat":lat,"lon":lon,"altitude_grille_m":alt(lat,lon),"sources_coordonnees":coords,"mode":mode,"minutes_proprietaire":minutes}
    d.update(kw)
    if itineraire: d["itineraire"]=itineraire
    d["faits"]=faits;L.append(d)

lieu("plage","La plage (plage du bourg de Sainte-Anne)",16.22328,-61.38461,"door",0,
 [src("land","Plage du Bourg",16.2225,-61.3824),src("places","ANASA Base nautique",16.22343,-61.38425)],
 [F("Plage située en plein centre du bourg, entre la plage de la Caravelle à l'ouest et celle de Bois-Jolan à l'est.","https://mapstr.com/place/RL9eaR3DGcg"),
  F("Eau peu profonde et calme, adaptée aux enfants ; sports nautiques et pique-nique sur place.","https://en.wikivoyage.org/wiki/Sainte-Anne_(Guadeloupe)"),
  F("La commune de Sainte-Anne couvre environ 80 km².","https://en.wikipedia.org/wiki/Sainte-Anne,_Guadeloupe","https://www.ville-sainteanne.fr/IMG/pdf/abc_sa.pdf")],
 note="Point au bord sud du polygone « plage » devant la maison ; la base nautique est à une quarantaine de mètres.")
lieu("bourg","Le bourg de Sainte-Anne (village artisanal, marché)",16.22409,-61.39053,"walk",5,
 [src("places","Le Village Artisanal",16.22409,-61.39053)],
 [F("Le marché se tient le long de la plage du bourg.","https://mapstr.com/place/G0jcLZKcDvg"),
  F("Marché nocturne le jeudi soir (à confirmer sur place).","https://mapstr.com/place/G0jcLZKcDvg"),
  F("Village artisanal d'une quinzaine de boutiques de produits locaux, à moins de cinq minutes à pied de la plage.","https://www.bouger-voyager.com/sainte-anne-guadeloupe-faire-voir/")],
 itin("village","à pied"),alerte="Une seule source de coordonnées (Meta). Le « bourg » est une zone, pas un point ; le point choisi est le village artisanal.")
lieu("gosier","L'îlet du Gosier",16.19894,-61.49113,"drive",20,
 [src("land","Îlet du Gosier",16.19894,-61.49113),web("https://www.wikipedia.org/wiki/List_of_lighthouses_in_Guadeloupe",16.198389,-61.49075)],
 [F("Phare de 21 m ; des phares s'y succèdent depuis 1852, la structure actuelle date de 1928.","https://www.pss-archi.eu/immeubles/FR-97113-45018.html","https://www.wikipedia.org/wiki/List_of_lighthouses_in_Guadeloupe"),
  F("Feu actuel : deux éclats rouges toutes les 10 secondes.","https://www.wikipedia.org/wiki/List_of_lighthouses_in_Guadeloupe","https://www.ibiblio.org/lighthouse/glp.htm"),
  F("Environ 600 m du rivage ; traversée en barque depuis un petit embarcadère au bout de la rue Félix-Éboué (tarif et horaires à vérifier).","https://www.lonelyplanet.fr/poi/ilet-du-gosier"),
  F("Accessible en kayak depuis la plage de la Datcha.","https://lesdeuxpiedsdehors.com/ilet-du-gosier-guadeloupe/")],
 itin("gosier"),embarquement={"lat":16.20473,"lon":-61.49289,"source":"extrémité sud de la rue Félix-Éboué (réseau routier Overture/OSM)"},
 note="L'itinéraire routier s'arrête à l'embarcadère. La traversée n'est pas tracée : relier embarquement et îlet en pointillé, comme liaison maritime schématique.")
lieu("saint_francois","La marina de Saint-François",16.25286,-61.26821,"drive",None,
 [src("places","Marina Saint-François",16.25286,-61.26821),src("places","Base Nautique De Saint François",16.25297,-61.26923),src("div","Saint-François",16.2532,-61.27507)],
 [F("Marina d'environ 220 places.","https://sailingclick.com/marina/marina-saint-francois"),
  F("Présentée comme la plus grande marina de Guadeloupe.","https://www.lonelyplanet.com/points-of-interest/marina-de-st-francois/1395710"),
  F("Départ de navettes pour La Désirade (environ 45 min).","https://www.guadeloupe.developpement-durable.gouv.fr/IMG/pdf/guadeloupe_navettes_maritimes_rapport_ph1_vdef_19.07.2021_-1.pdf","https://ca.directferries.com/saint_francois_ferry.htm")],
 itin("saintfrancois"),note="Étape citée dans le texte de la Pointe des Châteaux, sans durée propre.",alerte="Coordonnées : deux fiches Meta (même jeu de données) ; le point OSM « Saint-François » est le bourg, à 700 m. Pas de source indépendante de la marina elle-même.")
lieu("pointe_chateaux","La Pointe des Châteaux",16.24779,-61.17699,"drive",40,
 [src("water","Pointe des Chateaux",16.24485,-61.17372),src("places","Pointe des Châteaux",16.24779,-61.17699)],
 [F("Une croix domine le site depuis le Morne Pavillon depuis 1951.",GT+"/9097/sentier-de-la-pointe-des-chateaux.pdf","https://rci.fm/guadeloupe/infos/Societe/TRANCHES-DHISTOIRES-une-croix-la-pointe-des-chateaux"),
  F("Croix monumentale de 10 m, 9 tonnes (date de pose discordante selon les sources).","https://www.visorando.com/de/wanderung-la-pointe-des-chateaux/"),
  F("Depuis la croix : vue sur La Désirade, Petite-Terre et Marie-Galante ; par temps clair, la Basse-Terre et Les Saintes.",GT+"/9097/sentier-de-la-pointe-des-chateaux.pdf"),
  F("Extrémité est de la Grande-Terre.","https://lesilesdeguadeloupe.com/tourism/en-us/nature/pointe-des-chateaux","https://worldatlas.com/articles/pointe-des-chateaux-guadeloupe-unique-places-around-the-world.html")],
 itin("chateaux"),note="Le point est le parking / la plage en bout de route ; le cap OSM est à 450 m à l'est.")
lieu("grande_vigie","La Pointe de la Grande Vigie",16.51421,-61.46453,"drive",40,
 [src("water","Pointe de la Grande Vigie",16.51421,-61.46453),src("places","Pointe De La Grande Vigie",16.51278,-61.465),web("https://en.wikipedia.org/wiki/Pointe_de_la_Grande_Vigie",16.51278,-61.465)],
 [F("Point le plus au nord de la Grande-Terre, commune d'Anse-Bertrand.","https://en.wikipedia.org/wiki/Pointe_de_la_Grande_Vigie","https://www.routard.com/fr/guide/ameriques/guadeloupe/grande-terre/pointe-de-la-grande-vigie"),
  F("Par temps clair : Antigua à environ 70 km au nord, Montserrat à environ 80 km au nord-ouest, et La Désirade.","https://en.wikipedia.org/wiki/Pointe_de_la_Grande_Vigie"),
  F("Falaises calcaires d'environ 80 à 90 m (les sources diffèrent).","https://www.komoot.com/highlight/3951016")],
 itin("vigie"),note="La route s'arrête au parking ; la fin se fait à pied.")
lieu("malendure","Malendure (tortues, îlets Pigeon)",16.17202,-61.77653,"drive",50,
 [src("land","Plage de Malendure",16.17202,-61.77653),src("places","Plage de Malendure Guadeloupe",16.17235,-61.77656)],
 [F("Plage de sable noir de la commune de Bouillante, face aux îlets Pigeon, à un peu plus d'1 km.","https://www.routard.com/fr/guide/ameriques/guadeloupe/basse-terre/ilets-pigeon","https://www.bouger-voyager.com/reserve-cousteau-trois-facons-decouvrir-lagon-guadeloupe/"),
  F("Tortues vertes observables en palmes, masque et tuba (animaux sauvages, observation non garantie).","https://www.tropicalement-votre.com/articles/nagez-avec-les-tortues-en-guadeloupe-8140.php","https://mapstr.com/place/JUumjdqzBdg"),
  F("Le nom officiel de la « Réserve Cousteau » est le cœur marin de Pigeon (Parc national).",PNG+"/sites/guadeloupe-parcnational.fr/files/atoms/files/depliant_ilets-pigeon_6_volets_png.pdf"),
  F("En 1974, le commandant Cousteau a soutenu le classement du site.",PNG+"/sites/guadeloupe-parcnational.fr/files/atoms/files/depliant_ilets-pigeon_6_volets_png.pdf")],
 itin("malendure"),groupe="basse_terre")
lieu("ecrevisses","La cascade aux Écrevisses",16.17820,-61.68150,"drive",50,
 [src("water","Cascade aux Écrevisses",16.1782,-61.6815),src("places","La Cascade Aux Écrevisses",16.17886,-61.68096)],
 [F("Chute de 8 à 10 m qui se jette dans la rivière Corossol (8 m selon le Parc national, 10 m selon des guides).",GT+"/2752/cascade-aux-ecrevisses.pdf","https://mapstr.com/place/PDLwQnAAU6g"),
  F("Sur la route de la Traversée (D23), Petit-Bourg ; sentier d'environ 400 m aller-retour depuis le parking.",PNG+"/fr/actualites/cascade-aux-ecrevisses-une-nouvelle-phase-de-travaux-pour-un-sentier-plus-sur-et",GT+"/2752/cascade-aux-ecrevisses.pdf"),
  F("Baignade et aire de pique-nique : statut variable (travaux, arrêté temporaire en 2026) ; consulter le panneau sur place.","https://helloguadeloupe.fr/petit-bourg/",PNG+"/fr/actualites/travaux-sur-les-sites-emblematiques-du-parc-national")],
 itin("ecrevisses"),groupe="basse_terre",alerte="Le propriétaire évoque un pique-nique : vérifier que l'aire a rouvert.")
lieu("soufriere","La Soufrière",16.04324,-61.66372,"drive",50,
 [src("land","La Soufrière",16.04324,-61.66372),src("places","Soufrière de la guadeloupe",16.04383,-61.66341)],
 [F("Volcan actif, 1467 m, sommet appelé La Découverte.",GT+"/2506/la-soufriere.pdf","https://helloguadeloupe.fr/que-faire/randonnees/randonnee-de-la-soufriere/"),
  F("Éruption phréatique de 1976 : plus de 70 000 personnes évacuées.","https://rci.fm/guadeloupe/infos/Societe/TRANCHES-DHISTOIRES-leruption-volcanique-de-1976","https://volcano.si.edu/volcano.cfm?vn=360060"),
  F("Randonnée depuis les Bains Jaunes : environ 6 km aller-retour, 510 m de dénivelé, environ 4 h 30.",GT+"/2506/la-soufriere.pdf"),
  F("Accès au sommet encadré par arrêté préfectoral (dernier cité : n° 2026-0013 du 22 juillet 2026) ; cratères seulement avec un guide habilité.","https://helloguadeloupe.fr/que-faire/randonnees/randonnee-de-la-soufriere/")],
 itin("soufriere"),sentier=dict(itin("sommet","sentier à pied, depuis les Bains Jaunes"),duree_modele_min=None),groupe="basse_terre",
 alerte="La voiture s'arrête aux Bains Jaunes ; le sommet se fait à pied. Règles d'accès à vérifier avant publication.")
lieu("bains_jaunes","Les Bains Jaunes (bains chauds de Saint-Claude)",16.03481,-61.66981,"drive",50,
 [src("water","Les Bains Jaunes",16.03481,-61.66981)],
 [F("Bassin d'eau chaude soufrée à environ 950 m d'altitude, au départ du sentier de la Soufrière.","https://fr.guadeloupe-tourisme.com/649/bains-jaunes-saintclaude/","https://fr.wikipedia.org/wiki/Source_thermale_de_Guadeloupe"),
  F("Température tiède, entre 26 et 33 °C selon les mesures (moyenne ARS 2020 : 31,2 °C).","https://guadeloupe.ars.sante.fr/media/146468/download?inline=","https://fr.wikipedia.org/wiki/Source_thermale_de_Guadeloupe"),
  F("Risque signalé d'amibes dans les eaux chaudes : ne pas mettre la tête sous l'eau.","https://guadeloupe.ars.sante.fr/media/146468/download?inline=")],
 itin("soufriere"),groupe="basse_terre",ambigu="« Les bains chauds vers Saint-Claude » : Bains Jaunes (retenu, commune de Saint-Claude), bains chauds de Matouba (Saint-Claude, à pied en forêt) ou bassin de Dolé (Gourbeyre, en voiture). À demander au propriétaire.",
 alternatives=[{"nom":"Source chaude de Matouba","lat":16.05007,"lon":-61.67428,"coords":src("water","Source chaude de Matouba",16.05007,-61.67428),"itineraire_routier":itin("matouba")},
               {"nom":"Bassin public de Dolé (Gourbeyre)","lat":15.99076,"lon":-61.6682,"coords":src("water","Bassin public de Dolé",15.99076,-61.6682),"itineraire_routier":itin("dole")}])
lieu("basse_terre","La Basse-Terre (l'île de l'ouest)",16.1596,-61.6797,"drive",50,
 [src("land","Basse-Terre",16.1596,-61.6797)],
 [F("Île d'environ 848 km², séparée de la Grande-Terre par un étroit bras de mer, la Rivière Salée.","https://en.wikipedia.org/wiki/Geography_of_Guadeloupe"),
  F("Parc national créé le 20 février 1989, environ 17 300 ha.",PNG+"/sites/guadeloupe-parcnational.fr/files/atoms/files/livret_presentation_du_png_fr.pdf","https://en.wikipedia.org/wiki/Guadeloupe_National_Park"),
  F("Point culminant : la Soufrière, 1467 m.",GT+"/2506/la-soufriere.pdf","https://en.wikipedia.org/wiki/La_Grande_Soufri%C3%A8re")],
 ambigu="Désigne l'île (retenu : le texte cite Malendure, Écrevisses, Soufrière, Saint-Claude), pas la ville de Basse-Terre. Pas d'itinéraire propre : voir les quatre lieux du groupe.",
 membres=["malendure","ecrevisses","soufriere","bains_jaunes"])
# Lieux vus depuis la plage (textes de la page), sans itinéraire
lieu("marie_galante","Marie-Galante",15.946,-61.2583,"vue",None,[src("land","Marie-Galante",15.946,-61.2583)],
 [F("Environ 158 km², point culminant au Morne Constant, 204 m.","https://en.wikipedia.org/wiki/Marie-Galante")])
lieu("saintes","Les Saintes (Terre-de-Haut)",15.8651,-61.583,"vue",None,[src("land","Terre-de-Haut",15.8651,-61.583)],
 [F("Deux îles principales (Terre-de-Haut et Terre-de-Bas) à environ 12 km au sud-sud-est de la Basse-Terre.","https://wikiwand.com/en/Îles_des_Saintes")])
def D(url,km,mn,note): return {"url":url,"km":km,"minutes":mn,"note":note}
FV="https://www.france-voyage.com/tourism/sainte-anne-commune-36592.htm"
VA="https://vacances-aux-antilles.com/guadeloupe/organiser-son-voyage/sainte-anne-ou-saint-francois/"
DS={"gosier":[D(FV,15.7,22,"commune à commune")],
"saint_francois":[D(VA,16,None,"commune à commune ; attribution à cette page déduite d'un résumé de recherche")],
"pointe_chateaux":[D("https://www.rome2rio.com/s/Sainte-Anne-Guadeloupe/Pointe-des-Chateaux",25,26,"15,7 miles"),D(VA,26,30,"attribution à cette page déduite d'un résumé de recherche")],
"grande_vigie":[D(FV,38,None,"pas de durée trouvée")],
"malendure":[D("https://www.distancede.com/gp/distance-entre-sainteanne-et-plage-de-malendure-malendure-97125/HistoiredeDistance/2196080.aspx",59,63,"site de calcul automatique")],
"soufriere":[D("https://www.distancede.com/gp/temps-de-trajet-sainteanne-a-la-grande-soufriere/TempsHistorie/2272795.aspx",84,96,"site de calcul automatique ; point d'arrivée non précisé")]}
for d in L:
    d["distance_duree_sourcees"]=DS.get(d["id"],[])
    fam={("OSM" if "OpenStreetMap" in s.get("donnee_d_origine",[]) else "web" if s["source"]=="web" else "Meta") for s in d["sources_coordonnees"]}
    d["coords_deux_sources_independantes"]=len(fam)>1 and d["id"]!="saint_francois"
doc={
 "emprise":E,"grille":M,
 "iles":{"inclure":["Grande-Terre","Basse-Terre","Marie-Galante","Les Saintes","La Désirade"],"pourquoi":"Marie-Galante et Les Saintes sont citées dans les textes ; La Désirade apparaît dans les vues depuis la Pointe des Châteaux et la Grande Vigie."},
 "hors_emprise":[{"nom":"La Dominique","raison":"citée sur la ligne d'horizon de la page ; située au sud de l'emprise (et la grille ne la couvre pas)."}],
 "depart":{"nom":"Les Pieds dans l'eau, Résidence Les Eaux Bleues","lat":16.2235,"lon":-61.3845,"bord_de_l_eau":[16.22328,-61.38461],"point_route":R["chateaux"]["points"][0],
   "altitude_grille_m":alt(16.2235,-61.3845),"fiabilite":"ESTIMATION à confirmer par le propriétaire. 16.2238,-61.3848 tombe sur le boulevard Hégésippe Ibéné, à environ 55 m au nord du bord de plage. Aucune source de coordonnées de la résidence n'a été trouvée ; l'adresse « Bd Georges Mandel » n'apparaît pas dans le réseau Overture."},
 "attributions":["© OpenStreetMap contributors (ODbL), via Overture Maps Foundation","Terrain Tiles, AWS Open Data"],
 "faits_avertissement":"Les faits proviennent d'extraits renvoyés par la recherche web ; les pages n'ont pas été ouvertes. source_unique=true : une seule source.",
 "lieux":L}
json.dump(doc,open(OUT+"lieux.json","w"),ensure_ascii=False,separators=(",",":"))
for d in L:
    i=d.get("itineraire")
    c=[s for s in d["sources_coordonnees"] if s.get("lat")]
    sp=max([math.hypot((s["lat"]-d["lat"])*110700,(s["lon"]-d["lon"])*106900) for s in c])
    print(d["id"],d["altitude_grille_m"],round(sp),[",".join(s.get("donnee_d_origine",["web"])) for s in d["sources_coordonnees"]],
      i and (i["distance_calculee_km"],i["duree_modele_min"],i["points_total"],i["altitude_min_max_le_long_m"],max(math.hypot((a[0]-b[0])*110700,(a[1]-b[1])*106900) for a,b in zip(i["points"],i["points"][1:])).__round__(),[x["nom"] for x in i["localites_a_moins_de_600_m"]]))
print(alt(16.2235,-61.3845),sum(not f["source_unique"] for d in L for f in d["faits"]),sum(f["source_unique"] for d in L for f in d["faits"]))
