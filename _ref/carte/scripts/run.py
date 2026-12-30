exec(open('route.py').read())
H=(16.2238,-61.3848)
dest={"bourg":("walk",16.22224,-61.38210),"village":("walk",16.22409,-61.39053),"gosier":("drive",16.20473,-61.49289),
"saintfrancois":("drive",16.25286,-61.26821),"chateaux":("drive",16.24779,-61.17699),"vigie":("drive",16.51421,-61.46453),
"malendure":("drive",16.17202,-61.77653),"ecrevisses":("drive",16.1782,-61.6815),"soufriere":("drive",16.03481,-61.66981),
"dole":("drive",15.99076,-61.6682),"matouba":("drive",16.05007,-61.67428),"sommet":("walk_from_bj",16.04324,-61.66372)}
R={}
for k,(m,la,lo) in dest.items():
    if m=="walk_from_bj": R[k]=route("walk",(16.03481,-61.66981),(la,lo))
    else: R[k]=route(m,H,(la,lo))
    r=R[k];print(k,r["km"],r["min_calc"],r["snap_depart_m"],r["snap_arrivee_m"],len(r["points"]),r["voies"])
json.dump(R,open("routes.json","w"))
