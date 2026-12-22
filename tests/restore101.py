from pathlib import Path
import re
h=Path("dist/MaoYingZhuan-v0.10.1.html").read_text()
i=Path("index.html")
i.write_text(i.read_text().replace('0.10.0','0.10.1'))
for f,s in zip(re.findall(r'<script src="([^"]+)"',i.read_text()),re.findall(r'<script>\n(.*?)\n</script>',h,re.S),strict=True):
 if "data:image/png;base64," not in s and len(s)<400000:
  Path(f).write_text(s)
