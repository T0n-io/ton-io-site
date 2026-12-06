"""Démo vente : la page se charge et ses consignes restent dans la limite acceptée par n8n."""


def test_la_page_se_charge_sans_erreur(ouvrir):
    page = ouvrir('demo-vente')
    assert page.erreurs == []
    assert page.title()


def test_les_consignes_tiennent_dans_la_limite_n8n(ouvrir):
    page = ouvrir('demo-vente')
    assert page.evaluate('(LIVE()+BACK()).length') < 40000


def test_rien_ne_déborde_sur_mobile(ouvrir):
    page = ouvrir('demo-vente')
    assert page.evaluate('document.documentElement.scrollWidth') <= 390
