"""Reduce CBS PC4 data to non-personal, area-level context."""
import json,subprocess
url='https://api.pdok.nl/cbs/postcode4/ogc/v1/collections/postcode4/items?f=json&limit=250&jaarcode=2024'
items={}
while url:
    assert url.startswith('https://api.pdok.nl/cbs/postcode4/')
    page=json.loads(subprocess.check_output(['curl','-fsSL','--retry','2',url]))
    for feature in page['features']:
        p=feature['properties']
        assert p['jaarcode']==2024
        if p['omgevingsadressendichtheid']>=0 and p['aantal_woningen']>=0:
            items[str(p['postcode'])]=[p['omgevingsadressendichtheid'],p['aantal_woningen']]
    url=next((l['href'] for l in page['links'] if l['rel']=='next'),None)
    print(len(items),flush=True)
assert len(items)>3000
with open('src/areas.json','w') as f:
    json.dump(items,f,separators=(',',':'))
