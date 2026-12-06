/* =====================================================================
   Journal des conversations Ton.io Voice — commun à toutes les démos.
   À la fin de chaque conversation en vraie voix (ou si la page se ferme
   pendant l'appel), la page envoie à n8n : la transcription, chaque action
   et son résultat, les erreurs, la durée, le coût estimé et la version.
   n8n range tout dans la table « Journal des conversations », que Claude
   lit pour contrôler la qualité. Aucun secret ici : le PIN vient de config.js.
   ===================================================================== */
(function () {
  'use strict';
  const URL_JOURNAL = 'https://n8n.srv2242583.hstgr.cloud/webhook/journal-conversation';
  const LIMITE = 60000; // un « beacon » ne dépasse pas 64 Ko
  const empreinte = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const ouverts = new Set();

  class Journal {
    constructor(agent, o) {
      o = o || {};
      this.agent = agent; this.mode = o.mode || ''; this.pin = o.pin || '';
      this.modele = o.modele || ''; this.voix = o.voix || '';
      this.versionConsignes = o.consignes ? empreinte(o.consignes) : '';
      this.contexte = o.contexte || {};
      this.debut = new Date(); this.t0 = 0; this.session = '';
      this.lignes = []; this.actions = []; this.erreurs = []; this.envoye = false;
      ouverts.add(this);
    }
    t() { return Math.round((Date.now() - (this.t0 || this.debut.getTime())) / 1000); }
    demarre(session) { this.session = session || ''; this.t0 = Date.now(); }
    ligne(qui, texte) {
      if (!texte) return;
      const d = this.lignes[this.lignes.length - 1];
      if (d && d.qui === qui) d.texte += texte; else this.lignes.push({ qui, t: this.t(), texte });
    }
    action(outil, args, resultat) { this.actions.push({ outil, t: this.t(), args, resultat }); }
    erreur(e) { this.erreurs.push({ t: this.t(), message: String((e && e.message) || (e && e.error && e.error.message) || e).slice(0, 500) }); }
    corps(fin, extra) {
      extra = extra || {};
      const c = {
        pin: this.pin, agent: this.agent, mode: this.mode, session: this.session,
        debut: this.debut.toISOString(), duree_s: this.t0 ? Math.round((Date.now() - this.t0) / 1000) : 0,
        version_site: (window.DEMO_CONFIG && window.DEMO_CONFIG.version) || '', version_consignes: this.versionConsignes,
        modele: this.modele, voix: this.voix, contexte: Object.assign({}, this.contexte, extra.contexte || {}),
        transcription: this.lignes, actions: this.actions, erreurs: this.erreurs,
        fin: fin || '', cout_estime_usd: extra.cout || 0, appareil: (navigator.userAgent || '').slice(0, 200)
      };
      let txt = JSON.stringify(c);
      if (txt.length > LIMITE) { // trop long : on garde le résultat court de chaque action, puis la fin de la conversation
        c.actions = this.actions.map(a => ({ outil: a.outil, t: a.t, args: a.args, ok: !(a.resultat && a.resultat.ok === false) }));
        txt = JSON.stringify(c);
        while (txt.length > LIMITE && c.transcription.length > 1) { c.transcription = c.transcription.slice(1); c.fin += ' (début coupé)'; txt = JSON.stringify(c); }
      }
      return txt;
    }
    envoyer(fin, extra) {
      if (this.envoye) return false;
      this.envoye = true; ouverts.delete(this);
      if (!this.pin) return false;
      const txt = this.corps(fin, extra);
      try { if (navigator.sendBeacon && navigator.sendBeacon(URL_JOURNAL, new Blob([txt], { type: 'text/plain' }))) return true; } catch (e) { /* on tente fetch */ }
      try { fetch(URL_JOURNAL, { method: 'POST', body: txt, headers: { 'Content-Type': 'text/plain' }, keepalive: true }).catch(() => {}); } catch (e) { /* rien à faire */ }
      return true;
    }
  }

  // Page fermée ou rechargée pendant un appel : on envoie quand même ce qu'on a.
  window.addEventListener('pagehide', () => ouverts.forEach(j => j.envoyer('page fermée pendant la conversation')));

  window.JournalVoix = { nouveau: (agent, o) => new Journal(agent, o), URL: URL_JOURNAL, empreinte };
})();
