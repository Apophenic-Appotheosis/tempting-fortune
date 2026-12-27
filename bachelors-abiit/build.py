"""Build the prototype: python3 build.py [output.html]   (default: ./out/tempting-fortune-prototype.html)
With --new-player: a test copy whose first save starts with no inversions, wallet or Coffin card. It keeps its own save.
With --alpha: the alpha (handoff/alpha/): the same start, the normal title, "Alpha" in About and its own fixed save name.
Everything it reads is in src/ beside this file. No other paths, no packages. Node is used only for a syntax check.
The rules are src/abiit.js (the same file as handoff/abiit-core/abiit.js). src/game.js joins them to the coins and the board."""
import base64,json,os,re,subprocess,sys,tempfile
R=os.path.dirname(os.path.abspath(__file__))
def read(n): return open(os.path.join(R,'src',n),encoding='utf8',newline='').read()
def art():
    A=json.loads(read('art/index.json')); rows=[]
    for k,f in A['images'].items():
        d=base64.b64encode(open(os.path.join(R,'src','art',f),'rb').read()).decode()
        rows.append('    '+json.dumps(k)+': '+json.dumps(('data:font/' if f.endswith(('.ttf','.woff2')) else 'data:image/')+f.rsplit('.',1)[1]+';base64,'+d))
    return '\n'.join(A['head'])+'\n'+',\n'.join(rows)
NEW='--new-player' in sys.argv; ALPHA='--alpha' in sys.argv; sys.argv=[a for a in sys.argv if a not in ('--new-player','--alpha')]
page=read('page.html')
parts={'__CSS__':read('styles.css')+read('look.css')+read('abiit.css')+read('setting.css'),'__ENGINE__':'\n'+read('abiit.js')+'\n'+read('game.js')+'\n','__SOUND__':'\n'+read('tf-sound.js').strip('\n')+'\n\n','__UI__':read('ui.js').replace('__ART__',art(),1)}
if NEW:
    ui=parts['__UI__']; assert ui.count('var NEW_PLAYER = false;')==1; parts['__UI__']=ui.replace('var NEW_PLAYER = false;','var NEW_PLAYER = true;')
    page=page.replace('<title>','<title>NEW PLAYER TEST - ')
if ALPHA:
    ui=parts['__UI__']; assert ui.count('var ALPHA = false;')==1; parts['__UI__']=ui.replace('var ALPHA = false;','var ALPHA = true;')
s=re.sub('__(CSS|ENGINE|SOUND|UI)__',lambda m:parts[m.group(0)],page)
for n,b in enumerate(re.findall(r'<script>(.*?)</script>',s,re.S)):
    with tempfile.NamedTemporaryFile('w',suffix='.js',encoding='utf8') as t:
        t.write(b); t.flush(); r=subprocess.run(['node','--check',t.name],capture_output=True,text=True)
        if r.returncode: sys.exit('syntax error in script block %d\n%s'%(n,r.stderr[:600]))
o=sys.argv[1] if len(sys.argv)>1 else os.path.join(R,'out','tempting-fortune-prototype.html')
os.makedirs(os.path.dirname(os.path.abspath(o)),exist_ok=True); open(o,'w',encoding='utf8',newline='').write(s); print(o,len(s.encode()),'bytes')
