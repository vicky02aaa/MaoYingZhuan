from pathlib import Path
import re
html=Path('index.html').read_text(encoding='utf-8').replace('<link rel="stylesheet" href="style.css">','<style>'+Path('style.css').read_text(encoding='utf-8')+'</style>')
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+Path(m[1]).read_text(encoding='utf-8')+'\n</script>',html)
import base64
html=html.replace("assets/pixel658.png","data:image/png;base64,"+base64.b64encode(Path("assets/pixel658.png").read_bytes()).decode())
html=html.replace("assets/pixel659.png","data:image/png;base64,"+base64.b64encode(Path("assets/pixel659.png").read_bytes()).decode())
html=html.replace("assets/pixel6510.png","data:image/png;base64,"+base64.b64encode(Path("assets/pixel6510.png").read_bytes()).decode())
html=html.replace("assets/pixelfx-hit-spark.png","data:image/png;base64,"+base64.b64encode(Path("assets/pixelfx-hit-spark.png").read_bytes()).decode())
html=html.replace("</head>","<!-- PixelFX\n"+Path("assets/PixelFX-LICENSE.txt").read_text(encoding='utf-8')+"\n-->\n</head>")
Path('猫影传-八门-'+re.search(r'v\d+\.\d+\.\d+(?:\.\d+)?(?:-[a-z0-9.]+)?',html)[0]+'.html').write_text(html,encoding='utf-8')
