"""Usage: python3 lexicon/prepare.py /tmp/fr.jsonl /tmp/vi.jsonl (URLs in README)."""
import json, re, sys, unicodedata
from pathlib import Path

folder = Path(__file__).parent
def clean(t):
    return ' '.join(unicodedata.normalize('NFC', t).split())
def extract(lang, filename):
    entries = {}
    for line in open(filename, encoding='utf8'):
        row = json.loads(line)
        word, pos = clean(row['word']), row['pos']
        if pos == 'character' or not re.search('[A-Za-zÀ-ỹ]', word) or len(word)>96:
            continue
        senses, examples = [], []
        for sense in row['senses']:
            for gloss in sense.get('glosses', []):
                g = clean(gloss)
                if g and g not in senses and not re.search(r'\{\{|\[\[|https?://|__|^[-.?!]+$',g):
                    senses.append(g)
            for item in sense.get('examples', []):
                src, dst = map(clean, (item.get('text',''), item.get('translation','')))
                if src and dst and max(len(src), len(dst)) < 150 and [src,dst] not in examples:
                    examples.append([src,dst])
        if not senses:
            continue
        gender = ''
        if lang == 'fr' and pos in ('noun','name'):
            gender = ''.join(g[0] for g in ('masculine','feminine') if g in row.get('tags',[]))
        ipa = next((s['ipa'].strip('/\\') for s in row.get('sounds',[]) if s.get('ipa') and lang=='fr'),'')
        key = (pos,gender)
        groups = entries.setdefault(word,{})
        entry = groups.setdefault(key,[pos,gender,ipa,[],[]])
        entry[3].extend(g for g in senses if g not in entry[3])
        entry[4].extend(examples[:2])
    data = []
    for word, groups in entries.items():
        parts = []
        for pos,gender,ipa,glosses,examples in groups.values():
            part = [pos,gender,ipa,glosses]
            if examples: part.append(examples[:2])
            parts.append(part)
        data.append([word,*parts])
    encoded=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
    # Browsers parse a JSON string much faster than an equally large array literal.
    encoded="JSON.parse('"+encoded.replace('\\','\\\\').replace("'","\\'")+"')"
    (folder / (lang+'.js')).write_text('// Wiktionary via Kaikki.org, CC BY-SA 4.0. See lexicon/README.md.\nwindow.lexData.'+lang+'='+encoded+';\n',encoding='utf8')
    print(lang,len(data),len(encoded))
for lang, filename in zip(('fr','vi'),sys.argv[1:]):
    extract(lang, filename)
