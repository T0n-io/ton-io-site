"""Journal des conversations : chaque appel en vraie voix doit laisser une trace complète que Claude peut relire.

On simule tout ce qui touche au réseau (micro, WebRTC, n8n) : aucun crédit n'est consommé.
"""
import json

SIMULATION = """
window.DEMO_CONFIG = {pin: 'pin-test', version: 'abc1234'};
window.__envois = [];
navigator.sendBeacon = (url, blob) => { blob.text().then(t => window.__envois.push({url, corps: JSON.parse(t)})); return true; };
Object.defineProperty(navigator, 'mediaDevices', {value: {getUserMedia: async () => ({getTracks: () => []})}, configurable: true});
window.RTCPeerConnection = class {
  constructor() { this.iceGatheringState = 'complete'; }
  createDataChannel() { this.dc = {readyState: 'open', send() {}, close() {}}; return this.dc; }
  addTrack() {} addEventListener() {} removeEventListener() {} close() {}
  async createOffer() { return {type: 'offer', sdp: 'v=0 offre'}; }
  async setLocalDescription(d) { this.localDescription = d; }
  async setRemoteDescription() {}
};
window.fetch = async (url) => new Response(JSON.stringify({transport: {sdp: 'v=0 réponse'}, session: {id: 'sess_test'}}), {status: 200});
window.__ui = {state() {}, status() {}, hint() {}, meter() {}, sys() {}, scroll() {}, onEnd() {}, bubble() { return {append() {}}; }};
window.__evt = (appel, ev) => appel.dc.onmessage({data: JSON.stringify(ev)});
"""


def _envois(page):
    page.wait_for_function('window.__envois.length > 0', timeout=3000)
    return page.evaluate('window.__envois')


def test_un_appel_à_table_est_journalisé_en_entier(ouvrir):
    page = ouvrir('demo-resto', avant=SIMULATION)
    page.select_option('#couvertsSel', '3')
    page.evaluate("""async () => {
      const a = window.__appel = new LiveCall(window.__ui, 'table');
      await a.start();
      __evt(a, {type: 'session.input_transcript.delta', delta: 'Une blonde, '});
      __evt(a, {type: 'session.input_transcript.delta', delta: "s'il vous plaît"});
      __evt(a, {type: 'response.event', event: {type: 'response.output_item.done', item: {type: 'function_call', name: 'ajouter_article', call_id: 'c1', arguments: '{"article_id":"blonde","pour":1}'}}});
      __evt(a, {type: 'session.output_transcript.delta', delta: 'En demi ou en pinte ?'});
      __evt(a, {type: 'error', error: {message: 'erreur simulée'}});
      a.cleanup();
    }""")
    envois = _envois(page)
    assert len(envois) == 1
    e = envois[0]
    assert e['url'].endswith('/webhook/journal-conversation')
    c = e['corps']
    assert c['agent'] == 'demo-resto' and c['mode'] == 'table' and c['pin'] == 'pin-test'
    assert c['session'] == 'sess_test' and c['version_site'] == 'abc1234' and c['version_consignes']
    assert c['modele'] == 'gpt-live-1.1' and c['voix']
    assert c['contexte']['couverts'] == 3
    assert [(l['qui'], l['texte']) for l in c['transcription']] == [('client', "Une blonde, s'il vous plaît"), ('ia', 'En demi ou en pinte ?')]
    assert c['actions'][0]['outil'] == 'ajouter_article' and c['actions'][0]['resultat']['ok'] is False
    assert c['erreurs'][0]['message'] == 'erreur simulée'
    assert c['fin'] == 'fin de la conversation'


def test_une_connexion_refusée_est_aussi_journalisée(ouvrir):
    page = ouvrir('demo-resto', avant=SIMULATION + "window.fetch = async () => new Response('{\"error\":{\"message\":\"Code de démo invalide\"}}', {status: 403});")
    page.evaluate("async () => { await new LiveCall(window.__ui, 'resa').start(); }")
    c = _envois(page)[0]['corps']
    assert c['fin'] == 'échec de la connexion' and 'Code de démo invalide' in c['erreurs'][0]['message']


def test_la_démo_guidée_ne_remplit_pas_le_journal(ouvrir):
    page = ouvrir('demo-resto', avant=SIMULATION)
    page.evaluate("SCRIPTS.table.filter(s=>s[0]==='tool').forEach(s=>runTool(s[1],s[2]))")
    page.wait_for_timeout(300)
    assert page.evaluate('window.__envois.length') == 0


def test_rien_n_est_envoyé_sans_code(ouvrir):
    page = ouvrir('demo-resto', avant=SIMULATION)
    assert page.evaluate("JournalVoix.nouveau('demo-resto', {pin: ''}).envoyer('test')") is False


def test_une_très_longue_conversation_tient_dans_un_envoi(ouvrir):
    page = ouvrir('demo-resto', avant=SIMULATION)
    taille = page.evaluate("""() => {
      const j = JournalVoix.nouveau('demo-resto', {pin: 'pin-test'});
      for (let i = 0; i < 400; i++) { j.ligne(i % 2 ? 'ia' : 'client', 'phrase assez longue numéro ' + i + ' '.repeat(200)); j.action('voir_commande', {}, {lignes: 'x'.repeat(300)}); }
      return j.corps('test').length;
    }""")
    assert taille <= 60000


def test_un_appel_de_la_démo_vente_est_journalisé(ouvrir):
    page = ouvrir('demo-vente', avant=SIMULATION)
    page.evaluate("""async () => {
      const a = new LiveCall(window.__ui);
      await a.start();
      __evt(a, {type: 'session.output_transcript.delta', delta: 'Bonjour, je suis l\\'assistant de Ton.io.'});
      a.cleanup();
    }""")
    c = _envois(page)[0]['corps']
    assert c['agent'] == 'demo-vente' and c['transcription'][0]['qui'] == 'ia'
    assert 'phase' in c['contexte']
