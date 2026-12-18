from pathlib import Path
import re
html=Path('index.html').read_text().replace('<link rel="stylesheet" href="style.css">','<style>'+Path('style.css').read_text()+'</style>')
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+Path(m[1]).read_text()+'\n</script>',html)
Path('猫影传-八门-'+re.search(r'v0\.\d+\.\d+(?:\.\d+)?(?:-ink)?',html)[0]+'.html').write_text(html)
