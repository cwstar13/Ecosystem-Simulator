s=open('shell.html').read()
for k,f in [('DATA','data.js'),('CORE','core.js'),('SPRITES','sprites.js'),('UI','ui.js')]:
    s=s.replace('/*'+k+'*/',open(f).read())
open('index.html','w').write(s)
print(len(s))
