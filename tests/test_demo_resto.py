"""Démo resto : la carte, les formats de bière, les couverts, le parcours de commande et les réservations."""
import json

LIMITE_CONSIGNES = 40000  # au-delà, le nœud n8n « Vérifier et préparer » refuse la session


def test_la_page_se_charge_sans_erreur(ouvrir):
    page = ouvrir('demo-resto')
    assert page.erreurs == []
    assert page.title()
    assert page.locator('#menu .dish').count() > 0


def test_aucune_police_ni_script_chargés_chez_google(ouvrir):
    page = ouvrir('demo-resto')
    assert page.evaluate("[...document.querySelectorAll('link[href],script[src]')].filter(e=>/googleapis|gstatic/.test(e.href||e.src)).length") == 0


def test_la_carte_est_cohérente(ouvrir):
    page = ouvrir('demo-resto')
    pb = page.evaluate("""(()=>{const ids=new Set(),pb=[];
      for(const m of CARTE.articles){
        if(ids.has(m.id))pb.push('identifiant en double : '+m.id); ids.add(m.id);
        if(!CARTE.categories[m.cat])pb.push('rubrique inconnue : '+m.id);
        if(!(m.prix>0)&&!(m.formats&&m.formats.every(f=>f.prix>0)))pb.push('prix manquant : '+m.id);
      }
      for(const m of CARTE.articles)(m.accord||[]).forEach(a=>{if(!ids.has(a))pb.push('accord inconnu : '+m.id+' → '+a)});
      return pb})()""")
    assert pb == []


def test_une_bière_sans_format_est_refusée_avec_la_question_à_poser(ouvrir):
    page = ouvrir('demo-resto')
    r = page.evaluate("runTool('ajouter_article',{article_id:'blonde'})")
    assert r['ok'] is False and '25 cl' in r['erreur'] and 'pinte' in r['erreur']
    assert page.evaluate('cart().length') == 0


def test_les_formats_25_33_50_et_les_écritures_libres(ouvrir):
    page = ouvrir('demo-resto')
    for f, attendu in [('25', '25 cl'), ('33', '33 cl'), ('50 cl', '50 cl')]:
        r = page.evaluate(f"runTool('ajouter_article',{{article_id:'ipa',format:'{f}'}})")
        assert r['ok'] and attendu in r['ajoute']
    assert len({l['format'] for l in page.evaluate('cart()')}) == 3


def test_chaque_plat_va_au_bon_convive(ouvrir):
    page = ouvrir('demo-resto')
    page.select_option('#couvertsSel', '3')
    page.evaluate("runTool('ajouter_article',{article_id:'carbonade',pour:2});runTool('ajouter_article',{article_id:'nachos',pour:0});runTool('ajouter_article',{article_id:'welsh',pour:9})")
    pour = [l['pour'] for l in page.evaluate('summary()')['lignes']]
    assert pour == ['convive 2', 'à partager', 'convive 3']  # un convive hors table est ramené au dernier
    assert page.locator('#order li.convive').count() == 3


def test_les_consignes_tiennent_dans_la_limite_n8n(ouvrir):
    page = ouvrir('demo-resto')
    for mode in ('table', 'resa'):
        n = page.evaluate(f"(LIVE.{mode}()+BACK.{mode}()).length")
        assert n < LIMITE_CONSIGNES, f'{mode} : {n} caractères'
    assert '3 personnes' in page.evaluate("(S.couverts[S.table]=3, LIVE.table())")


def test_la_démo_guidée_à_table_apéritif_puis_plats(ouvrir):
    page = ouvrir('demo-resto')
    page.select_option('#couvertsSel', '3')
    res = page.evaluate("SCRIPTS.table.filter(s=>s[0]==='tool').map(s=>runTool(s[1],s[2]))")
    assert all(r['ok'] for r in res), json.dumps(res, ensure_ascii=False)
    t = page.evaluate('S.tickets')
    premier = [x for x in t if x['num'] == t[0]['num']]
    assert {x['poste'] for x in premier} == {'bar', 'cuisine'}  # l'apéritif part avant les plats
    assert [x['poste'] for x in t if x['num'] != t[0]['num']] == ['cuisine']
    assert all(l.get('pour', 0) >= 0 for x in t for l in x['lignes'])


def test_la_démo_guidée_de_réservation(ouvrir):
    page = ouvrir('demo-resto')
    res = page.evaluate("SCRIPTS.resa.filter(s=>s[0]==='tool').map(s=>runTool(s[1],s[2]))")
    assert res[0].get('disponible') is False and res[1].get('disponible') is True
    assert res[2]['ok'] and page.evaluate('S.resas.length') == 1


def test_une_ancienne_commande_enregistrée_ne_casse_pas_la_page(ouvrir):
    ancien = {"table": 12, "carts": {"12": [{"id": "brune", "q": 2}, {"id": "carbonade", "q": 1}]},
              "tickets": [{"num": 5, "poste": "bar", "table": 3, "t": 0, "lignes": [{"id": "planche_mixte", "q": 1}], "ready": False}],
              "resas": [], "calls": 0, "secondes": 0, "nextTicket": 101}
    page = ouvrir('demo-resto', avant=f"localStorage.setItem('tonio_resto_state',{json.dumps(json.dumps(ancien))})")
    assert page.erreurs == []
    assert [l['id'] for l in page.evaluate('cart()')] == ['carbonade']
    assert page.evaluate('S.tickets.length') == 0


def test_la_fiche_du_brasseur_ajoute_le_bon_format(ouvrir):
    page = ouvrir('demo-resto')
    page.evaluate("document.querySelector('.tabs').style.position='static'")
    page.click('#menuCats button:has-text("Bières pression")')
    page.click('#menu .dish >> nth=0')
    assert page.locator('#fiche[open] h3').inner_text()
    page.click('#ficheFormats button >> nth=2')
    assert page.evaluate('cart()')[0]['format'] == '50'


def test_rien_ne_déborde_sur_mobile(ouvrir):
    page = ouvrir('demo-resto')
    for onglet in ('table', 'resa', 'cuisine', 'stats'):
        page.click(f'.tabs button[data-tab={onglet}]')
        assert page.evaluate('document.documentElement.scrollWidth') <= 390, onglet
