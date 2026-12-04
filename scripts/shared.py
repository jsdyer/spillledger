"""Marine records for the two independent place lookups."""
import json

CODES={'British Columbia':'BC','Newfoundland and Labrador':'NL','New Brunswick':'NB',
       'Nova Scotia':'NS','Quebec':'QC','Ontario':'ON','Nunavut':'NU'}


def publish(stage,edition,year,summary,write):
    incidents=[]
    for r in edition['records']:
        incidents.append(dict(region=CODES[r['province']],place=r['place'],key=r['key'],name=r['name'],
                              date=r['date'],description=' · '.join(r['description'][1:]),page=r['page'],
                              claims=len(r['claims']),summary=summary(r),profile=r['has_profile']))
    data=dict(retrieved=edition['retrieved'],report=year,source=edition['source'],incidents=incidents)
    (stage/'data/places.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
    body="""<section class="feature">
<h2>Start in Lunenburg</h2>
<p>The Fund describes the 2021 <a href="../?incident=primo-2021-02-08-lunenburg-nova-scotia#detail">Primo incident</a> as “No spill”. The <a href="/toxic-ground/?region=NS&amp;id=00012632#detail">Railway Wharf inventory record</a> already has a fiscal entry in 2005–06. These records share a place name. Neither identifies the vessel as the cause of the site conditions.</p>
<p class="actions"><a href="?region=NS&amp;place=Lunenburg">Lunenburg</a> · <a href="?region=NS&amp;place=Shelburne">Shelburne claims</a> · <a href="?region=NL&amp;place=Main+Brook">Main Brook wharf</a> · <a href="?region=BC&amp;place=Vancouver">Vancouver and English Bay</a> · <a href="?region=ON&amp;place=Toronto">Toronto parks</a></p></section>
<section><h2>Find a shared place</h2><p id="availability" role="status">Reading both public indexes…</p>
<div class="shared-controls"><label>Province or territory<select id="region"></select></label>
<label>Places in both collections<select id="place"></select></label></div>
<p id="match-note"></p><p id="editions"></p></section>
<div class="shared-grid">
<section><h2>Marine incidents</h2><p>Each entry describes one incident. A case can involve several claimants, preventive work or no reported spill.</p><div id="marine"></div></section>
<section><h2>Federal inventory sites</h2><p>Each site has its own status, recorded substances and fiscal history. Suspected and closed sites can appear here.</p>
<p id="map-link"></p><label>Search site names, substances or media<input type="search" id="search-sites" placeholder="Try wharf, petroleum or sediment"></label>
<label>Inventory status<select id="site-status"></select></label><p id="site-count" role="status"></p><div id="sites"></div><button id="more-sites" hidden>Show more sites</button></section></div>
<section><h2>How the place comparison works</h2>
<p>We require the same province or territory. A full label match ignores case, accents, curly apostrophes and extra spaces. We separately flag a location that ends with the inventory place after a comma, such as English Bay, Vancouver. No distance calculation or boundary check is possible from the Fund’s place labels. Even identical names can describe different areas.</p>
<p>The collections share no incident-to-site identifier. A missing match can reflect different spelling, geography or coverage. The Fund table covers general-process cases. The federal inventory excludes many provincial and private properties. An inventory reporting year can be long after contamination began. Claims, offers, recoveries and site expenditures measure different things and should stay separate.</p>
<p><a href="/toxic-ground/">Open Toxic Ground</a> · <a href="https://open.canada.ca/data/en/dataset/1d42f7b9-1549-40aa-8ac6-0e0302ff2902">Federal Contaminated Sites Inventory</a> · <a href="https://open.canada.ca/en/open-government-licence-canada">Open Government Licence – Canada</a></p></section>
<script type="module" src="../shared.mjs"></script>"""
    write('shared-places/','Marine pollution claims and federal contaminated sites by place',
          'Where the two records overlap',
          'Compare Spill Ledger compensation cases with Toxic Ground inventory sites. Open the original records to check dates, substances and financial entries separately.',body)
