"""Banc d'essai des démos : chaque page est ouverte dans un vrai Chrome, sans réseau et sans crédit IA."""
import os, pathlib, pytest
from playwright.sync_api import sync_playwright

RACINE = pathlib.Path(__file__).resolve().parent.parent / 'site'
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')


@pytest.fixture(scope='session')
def navigateur():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        yield b
        b.close()


@pytest.fixture
def ouvrir(navigateur):
    """ouvrir('demo-resto') → page chargée ; page.erreurs liste les erreurs JavaScript."""
    pages = []

    def _ouvrir(demo, mobile=True, avant=None):
        ctx = navigateur.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1440, 'height': 900},
                                     is_mobile=mobile)
        page = ctx.new_page()
        page.erreurs = []
        page.on('pageerror', lambda e: page.erreurs.append(str(e)))
        # Aucun appel extérieur pendant les tests (ni n8n, ni OpenAI, ni photos) : rien n'est consommé.
        page.route(lambda url: not url.startswith('file:'), lambda r: r.abort())
        if avant:
            page.add_init_script(avant)
        page.goto((RACINE / demo / 'index.html').as_uri())
        page.wait_for_timeout(400)
        pages.append(ctx)
        return page

    yield _ouvrir
    for c in pages:
        c.close()
