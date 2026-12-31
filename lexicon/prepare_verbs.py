"""Usage: python3 lexicon/prepare_verbs.py path/to/package/dist/conjugations.json"""
from pathlib import Path
import json, sys, os, datetime
data=json.loads(Path(sys.argv[1]).read_text())
# Teach the common form before the formal/inverted puis-je.
data['pouvoir']['P'][0]='peux'
data['résoudre']['K']=['résolu','résolus','résolue','résolues']
models=[]
verbs={}
for verb,forms in sorted(data.items()):
    if not forms.get('W') or not forms.get('P'): continue
    rows={k:[v if v and v!='NA' else None for v in values] for k,values in forms.items() if k!='W'}
    prefix=os.path.commonprefix([verb]+[w for row in rows.values() for w in row if w])
    model=[len(verb)-len(prefix),{k:[w[len(prefix):] if w else None for w in row] for k,row in sorted(rows.items())}]
    if model not in models: models.append(model)
    verbs[verb]=models.index(model)
print(len(verbs),len(models))
header=f"""// Lefff © Benoît Sagot, INRIA and contributors via french-verbs-lefff 3.4.0. LGPL-LR, no warranty.
// Modified for Inspire on {datetime.date.today()}: grouped forms by stem, removed incomplete records, revised pouvoir and résoudre.
// Licence and modification script: assets/LICENSE-Lefff.txt and lexicon/prepare_verbs.py
window.lexData.verbs="""
out=json.dumps([models,verbs],ensure_ascii=False,separators=(',',':'))
Path(__file__).with_name('verbs.js').write_text(header+out+';\n')
