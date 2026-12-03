import json
sh=open('src/shell.html').read();en=open('src/engine.js').read();lv=open('src/levels.js').read()
WM={'f':json.load(open('assets/walk_front.json')),'b':json.load(open('assets/walk_back.json'))}
import os
GMm=json.load(open('assets/ghoul_walk.json')) if os.path.exists('assets/ghoul_walk.json') else {'w':1,'h':1,'n':1,'ax':0.5}
GMS={n:json.load(open('assets/%s.json'%n)) for n in ['ghoul_walk','ghoul2_walk','ghoul3_walk','ghoulboss_walk'] if os.path.exists('assets/%s.json'%n)}
en=en.replace('__LEVELS__',lv).replace('__WALKMETA__',json.dumps(WM)).replace('__GHOULMETA__',json.dumps(GMm)).replace('__GHOULMETAS__',json.dumps(GMS))
for nm in ['hut_turn','cat_walk','maze0','maze1','maze2','duck_fly','lair_trees','mill_out','mill_in','dunya_idle','miller_walk','zmap','zbody','sbmap','sbmeta','hut_birch','hut_fence','vod_rise','grave_marks','cards']:
    en=en.replace('__%s__'%nm.upper(),open('assets/%s.json'%nm).read())
open('index.html','w').write(sh.replace('{{ENGINE}}',en));print('built',len(sh)+len(en))
