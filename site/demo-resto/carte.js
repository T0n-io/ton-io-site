/* =====================================================================
   Carte de la démo — 3 Brasseurs Valenciennes – Petite-Forêt
   Plats, ingrédients, accords et bières : gazette Automne-Hiver 2026-2027
   de Petite-Forêt et fiches bières de 3brasseurs.com (décembre 2026).
   ⚠️ PRIX ET FORMATS INDICATIFS : la gazette en ligne n'a pas de prix.
   À remplacer par la carte réelle du restaurant (futur back-office).
   Photos : 3brasseurs.com, affichées pour la démo privée uniquement.
   ===================================================================== */
window.CARTE = (function () {
  const IMG = 'https://www.3brasseurs.com/wp-content/uploads/';
  const P = (p25, p33, p50) => [
    { id: '25', label: '25 cl', prix: p25 },
    { id: '33', label: '33 cl', prix: p33 },
    { id: '50', label: '50 cl', prix: p50 }
  ];
  const STD = P(4.2, 5.4, 7.5), FORT = P(4.6, 5.9, 8.2);

  const categories = {
    apero: 'À grignoter & à partager',
    flam: 'Flammekueches',
    signature: 'Plats signatures',
    brasserie: 'Plats brasserie',
    viande: 'Viandes & poissons',
    burger: 'Burgers',
    poutine: 'Poutines',
    salade: 'Salades',
    dessert: 'Desserts & glaces',
    gourmand: 'Gourmands',
    biere: 'Bières pression',
    canette: 'Canettes 33 cl',
    boisson: 'Softs & boissons chaudes'
  };
  // Postes qui reçoivent le ticket : tout le reste part en cuisine
  const bar = ['biere', 'canette', 'boisson'];

  /* ---------------- Bières (fiches du brasseur) ---------------- */
  const bieres = [
    { id: 'blonde', nom: 'La Blonde', cat: 'biere', formats: STD, img: IMG + '2025/09/Biere-Blonde-3-Brasseurs-1.png',
      fiche: { style: 'Blonde Ale, haute fermentation, gamme Origine', degre: 5.2, ibu: 24, couleur: 'dorée',
        malts: 'malt Pilsen, aux arômes de céréales', houblons: 'houblons nobles, herbacés',
        levure: 'la levure historique de la maison, fruitée et épicée',
        aromes: 'fleurs, brioche, pain de mie, fruits jaunes', bouche: 'sèche, très pétillante, désaltérante, amertume délicate qui reste en bouche',
        histoire: "Brassée sur place depuis la création de l'enseigne à Lille en 1986. « Blonde » désigne une couleur, pas un style.",
        accords: 'choucroute, fish and chips' } },
    { id: 'ipa', nom: "L'IPA", cat: 'biere', formats: FORT,
      fiche: { style: 'American India Pale Ale, gamme Origine', degre: 6, ibu: 40,
        malts: "malts d'orge, volontairement discrets", houblons: 'Simcoe et Talus, recette conçue avec le houblonnier américain Yakima Chief',
        aromes: 'pamplemousse rose, fruit de la passion, litchi, une touche résineuse de pin', bouche: 'le houblon est roi, amertume longue en finale',
        histoire: "Née en Angleterre au XVIIIe siècle : on forçait sur le houblon, conservateur naturel, pour que la bière tienne la longue traversée jusqu'aux Indes.",
        accords: 'flammekueche, salade Caesar' } },
    { id: 'blanche_lille', nom: 'La Blanche de Lille', cat: 'biere', formats: STD, img: IMG + '2025/09/Biere-Blanche-3-Brasseurs-1.png',
      fiche: { style: 'Blanche des Flandres (bière de blé)', degre: 5.6, ibu: 17,
        malts: "malt d'orge et une bonne part de blé", levure: 'levure de blanche, qui développe naturellement les arômes',
        aromes: 'banane, poire, une pointe de clou de girofle, zeste de citron', bouche: 'tendre, rafraîchissante, finement pétillante',
        histoire: "La blanche belge est née au XIVe siècle autour de Louvain et Hoegaarden. Disparue en 1957, elle renaît en 1965 grâce à Pierre Celis. Le mot « blanche » viendrait d'une confusion entre les mots allemands Weizen (blé) et Weiss (blanc).",
        accords: 'salade de chèvre chaud, saumon, fish and chips' } },
    { id: 'ambree', nom: "L'Ambrée", cat: 'biere', formats: STD, img: IMG + '2025/09/Biere-Ambree-3-Brasseurs-1.png',
      fiche: { style: 'Amber Ale, gamme Origine', degre: 6.2, ibu: 26, couleur: 'ambrée aux reflets cuivrés',
        malts: "malts d'orge caramélisés au maltage, une pointe de malts plus foncés pour la couleur",
        aromes: 'caramel, croûte de pain grillé, brioche, noisette torréfiée', bouche: 'ronde et gourmande, amertume délicate',
        histoire: "Le malt ambré est torréfié plus longtemps qu'un malt pâle, moins qu'un malt brun : c'est ce dosage qui donne la robe cuivrée.",
        accords: 'carbonade flamande, rib\'s, jarret' } },
    { id: 'neipa', nom: 'La NEIPA', cat: 'biere', formats: FORT,
      fiche: { style: 'New England IPA, trouble et onctueuse', degre: 5.7, ibu: 38,
        houblons: 'Citra et Sabro', aromes: 'noix de coco, ananas, litchi, fruit de la passion, agrumes',
        bouche: 'onctueuse, voyage tropical, amertume adoucie',
        histoire: "Le style naît au Vermont en 2011 avec la Heady Topper de la brasserie The Alchemist, volontairement trouble, puis fait école chez Tree House et Trillium.",
        accords: 'tartare de bœuf, fish and chips' } },
    { id: 'rouge', nom: 'La Rouge', cat: 'biere', formats: STD, img: IMG + '2025/09/Biere-Rouge-3-Brasseurs-1.png',
      fiche: { style: 'bière fruitée à la cerise griotte', degre: 4.9, ibu: 24,
        aromes: 'cerise griotte', bouche: 'fruitée, légère, une belle acidité de fruit rouge',
        accords: 'desserts au chocolat, en apéritif' } },
    { id: 'triple_foresienne', nom: 'La Triple Forésienne', cat: 'biere', formats: FORT, img: IMG + '2025/09/Biere-Triple-3-Brasseurs-1.png',
      fiche: { style: "Triple d'inspiration belge, la bière mise en avant à Petite-Forêt", degre: 8.5, ibu: 20, couleur: 'dorée',
        malts: "malts d'orge légèrement toastés", aromes: 'fruits confits et épices apportés par la levure belge',
        bouche: 'chaleureuse mais sèche et pétillante, l\'alcool est bien équilibré',
        histoire: "La triple moderne est lancée par l'abbaye de Westmalle en 1934. Le nom viendrait des croix X, XX, XXX marquées sur les fûts pour indiquer la force de la bière.",
        accords: 'welsh, poulet au Maroilles, cheddar fondu' } },
    { id: 'shaman', nom: 'La Shaman', cat: 'biere', formats: FORT,
      fiche: { style: 'Double IPA', degre: 8, ibu: 60, aromes: 'houblon très intense, agrumes et résine', bouche: 'puissante, amertume franche',
        accords: 'pain aillé, parmentier de canard' } },
    { id: 'mirage', nom: 'La Mirage', cat: 'biere', formats: STD,
      fiche: { style: 'India Pale Lager : fermentation basse, houblonnée comme une IPA', degre: 5, ibu: 40, bouche: 'nette et fraîche comme une lager, avec le parfum du houblon',
        accords: 'nachos cheddar, flammekueche cancoillotte' } },
    { id: 'noel', nom: 'La Bière de Noël (bière du mois)', cat: 'biere', formats: FORT, img: IMG + '2026/02/Biere-Cuivree-3-Brasseus-1.png',
      fiche: { style: 'bière de Noël ambrée, sortie le 5 novembre 2026', degre: 6.6, ibu: 27, couleur: 'cuivrée',
        malts: 'malts caramélisés et un malt délicatement grillé', aromes: "pain d'épices, écorce d'orange, gingembre, biscuit de Noël tout juste sorti du four",
        bouche: 'ronde et caramélisée, épices dosées avec finesse, houblon léger',
        accords: 'welsh, poutine, tout ce qui a du fromage fondu' } },
    { id: 'palette', nom: 'Palette de dégustation', cat: 'biere', prix: 9.9,
      desc: 'plusieurs petits verres pour goûter la gamme' },
    // Canettes « Gamme Exploration »
    { id: 'flora', nom: 'Flora', cat: 'canette', prix: 6.5, fiche: { style: 'NEIPA double houblonnage (DDH)', degre: 6, ibu: 30 } },
    { id: 'tonka_road', nom: 'Tonka Road', cat: 'canette', prix: 6.5, fiche: { style: 'Berliner Weisse à la poire et à la fève tonka', degre: 4.5, ibu: 12,
        histoire: "La Berliner Weisse, bière de blé acidulée, était surnommée « le champagne du Nord » par les soldats de Napoléon à Berlin." } },
    { id: 'memory', nom: 'Memory', cat: 'canette', prix: 7.5, fiche: { style: 'Barley wine au sucre rapadura, élevé sur chêne français', degre: 10, ibu: 23 } },
    { id: 'griffes', nom: 'Griffes', cat: 'canette', prix: 7.5, fiche: { style: 'Russian Imperial Stout à la vanille', degre: 9, ibu: 45 } },
    { id: 'mystique', nom: 'Mystique (sans alcool)', cat: 'canette', prix: 4.9, fiche: { style: 'Pale Ale sans alcool, brassée à Lochristi (Belgique)' } },
    { id: 'sous_bois', nom: 'Sous-Bois (sans alcool)', cat: 'canette', prix: 4.9, fiche: { style: 'Sour à la framboise, sans alcool' } },
    { id: 'odyssee', nom: 'Odyssée (sans alcool)', cat: 'canette', prix: 4.9, fiche: { style: 'IPA sans alcool' } }
  ];

  /* ---------------- Plats ---------------- */
  const plats = [
    // À grignoter & à partager
    { id: 'cornet_frites', cat: 'apero', nom: 'Cornet de frites', desc: 'sauce au choix', prix: 4.5, accord: ['blonde', 'mystique'] },
    { id: 'pain_aille', cat: 'apero', nom: 'Pain aillé', desc: 'beurre aillé, cheddar, mozzarella', prix: 7.9, accord: ['ipa', 'shaman'], img: IMG + '2025/09/Pain-aille.jpg' },
    { id: 'cheese_fries', cat: 'apero', nom: 'Cheese fries', desc: 'frites ondulées, sauce Morbier AOP, oignons frits, pickles', prix: 8.9, accord: ['ipa', 'blanche_lille'] },
    { id: 'nachos', cat: 'apero', nom: 'Nachos cheddar', desc: 'tortilla chips, sauce cheddar, chorizo', prix: 9.5, accord: ['blonde', 'mirage'] },
    { id: 'saucisson', cat: 'apero', nom: 'Saucisson sec 200 g', desc: 'nature, au Beaufort ou aux myrtilles', prix: 9.9, accord: ['palette'] },
    { id: 'flam_apero', cat: 'apero', nom: 'Flam apéro', desc: 'chorizo, cheddar, crème, fromage blanc, oignons', prix: 9.9, accord: ['ipa', 'odyssee'] },
    { id: 'panier_aperitif', cat: 'apero', nom: 'Panier apéritif', desc: 'ribs de maïs, onion rings, frites, donuts au Gouda', prix: 13.9, accord: ['blonde', 'mystique'], img: IMG + '2025/09/Planche-Apero.jpg' },
    { id: 'mini_welsh', cat: 'apero', nom: 'Mini Welsh', prix: 9.9, accord: ['blonde', 'ambree'] },
    { id: 'assiette_charcuterie', cat: 'apero', nom: 'Assiette de charcuterie', desc: 'coppa, spianata, porchetta, speck, pickles, pain, beurre', prix: 14.9, accord: ['ambree', 'flora'], img: IMG + '2025/09/Planche-apero-charcuterie.jpg' },
    { id: 'assiette_saumon', cat: 'apero', nom: 'Assiette de saumon fumé', desc: 'crème de ciboulette, toasts', prix: 13.9, accord: ['ipa', 'shaman'] },
    { id: 'os_moelle', cat: 'apero', nom: 'Os à moelle au sel de Guérande', desc: 'avec mouillettes', prix: 9.9, accord: ['blonde', 'mystique'], img: IMG + '2025/09/Os-a-moelle-1.jpg' },
    { id: 'chtites_croquettes', cat: 'apero', nom: "Cornet de ch'tites croquettes", desc: 'Carré du Brasseur en pâte à pain', prix: 8.5, accord: ['ipa', 'shaman'] },
    // Flammekueches
    { id: 'flam_poulet', cat: 'flam', nom: 'Flam poulet', desc: 'aiguillettes panées, cheddar épicé, mozzarella, sauce signature, oignons frits', prix: 15.9, accord: ['ipa', 'flora'] },
    { id: 'flam_cancoillotte', cat: 'flam', nom: 'Flam cancoillotte', desc: 'champignons, cancoillotte IGP, grenailles, Morbier AOP', prix: 15.9, accord: ['ambree', 'mirage'] },
    { id: 'flam_montagnarde', cat: 'flam', nom: 'Flam montagnarde', desc: 'saucisse à la bière, Carré du Brasseur, grenailles, mozzarella', prix: 16.5, accord: ['ambree', 'triple_foresienne'] },
    { id: 'flam_saumon', cat: 'flam', nom: 'Flam saumon', desc: 'saumon fumé, mozzarella, crème de ciboulette, citron', prix: 16.5, accord: ['blonde', 'mystique'] },
    { id: 'flam_genereuse', cat: 'flam', nom: 'Flam généreuse', desc: 'champignons, lardons, chorizo, cheddar, œuf au plat', prix: 16.5, accord: ['ipa', 'triple_foresienne'], img: IMG + '2025/09/Flam-Genereuse.jpg' },
    // Plats signatures
    { id: 'carbonade', cat: 'signature', nom: 'Carbonade flamande', desc: "bœuf mijoté à la bière et au pain d'épices", prix: 19.9, accord: ['ambree', 'blanche_lille'], img: IMG + '2025/09/Carbonade-Flamande.jpg' },
    { id: 'welsh', cat: 'signature', nom: 'Welsh 3 Brasseurs', desc: 'pain, moutarde, jambon, cheddar fondu à la Triple Forésienne, œuf au plat', prix: 18.9, accord: ['blonde', 'ambree'], img: IMG + '2025/09/Welsh.jpg' },
    { id: 'welsh_gros', cat: 'signature', nom: 'Welsh « Gros »', desc: 'le welsh avec saucisse à la bière et poitrine fumée', prix: 21.9, accord: ['blonde', 'triple_foresienne'], img: IMG + '2025/09/Welshbourgeois.jpg' },
    { id: 'choucroute', cat: 'signature', nom: 'Choucroute 3 Brasseurs', desc: 'saucisse fumée, knack, échine, poitrine, saucisson à l\'ail, pommes de terre', prix: 21.9, accord: ['blonde', 'blanche_lille'], img: IMG + '2025/09/Choucroute.jpg' },
    { id: 'choucroute_royale', cat: 'signature', nom: 'Choucroute royale', desc: 'avec jambonneau à la bière', prix: 25.9, accord: ['ambree', 'ipa'] },
    { id: 'cassoulet', cat: 'signature', nom: 'Cassoulet 3 Brasseurs', desc: 'haricots blancs, saucisse à la bière, poitrine, jambonneau', prix: 21.9, accord: ['ambree', 'ipa'] },
    { id: 'assiette_gourmande', cat: 'signature', nom: 'Assiette gourmande', desc: 'carbonade, welsh, poulet au Maroilles, os à moelle en petits formats', prix: 24.9, accord: ['palette'] },
    { id: 'jarret', cat: 'signature', nom: 'Jarret de porc 1 kg', desc: 'à la bière 3 Brasseurs', prix: 24.9, accord: ['ambree', 'griffes'], img: IMG + '2025/09/Jarret-de-Porc.jpg' },
    // Plats brasserie
    { id: 'baguette_monsieur', cat: 'brasserie', nom: 'Baguette Monsieur', desc: 'béchamel, jambon, emmental ; frites ou salade', prix: 15.9, accord: ['ipa', 'odyssee'] },
    { id: 'poulet_maroilles', cat: 'brasserie', nom: 'Poulet au Maroilles', desc: 'filet gratiné, sauce Maroilles AOP, frites', prix: 19.9, accord: ['ambree', 'triple_foresienne'] },
    { id: 'parmentier_canard', cat: 'brasserie', nom: 'Parmentier de canard', desc: 'effiloché de canard, purée, jus corsé ; salade', prix: 19.9, accord: ['ambree', 'shaman'] },
    { id: 'tartare', cat: 'brasserie', nom: 'Tartare de bœuf 180 g', desc: 'frites, salade', prix: 19.9, accord: ['ipa', 'flora'] },
    { id: 'chaud_cancoillotte', cat: 'brasserie', nom: 'Chaud la cancoillotte', desc: 'bun brioché, champignons, cancoillotte, charcuterie italienne', prix: 18.9, accord: ['ambree', 'ipa'] },
    // Viandes & poissons
    { id: 'steak_cheval', cat: 'viande', nom: 'Steak haché à cheval', desc: 'confit d\'oignon rouge, œuf au plat', prix: 15.9, accord: ['blonde', 'mystique'] },
    { id: 'andouillette', cat: 'viande', nom: 'Andouillette de Troyes 5A', desc: 'sauce au choix', prix: 19.9, accord: ['ambree', 'griffes'] },
    { id: 'bavette', cat: 'viande', nom: 'Bavette 180 g', desc: 'sauce au choix', prix: 21.9, accord: ['ambree', 'ipa'] },
    { id: 'saucisse_biere', cat: 'viande', nom: 'Grande saucisse à la bière', desc: 'jus corsé, purée', prix: 17.9, accord: ['blanche_lille', 'neipa'] },
    { id: 'ribs', cat: 'viande', nom: "Rib's 550 g", desc: 'sauce barbecue', prix: 22.9, accord: ['ipa', 'memory'], img: IMG + '2025/09/Ribs-3-Brasseurs.jpg' },
    { id: 'emince_boeuf', cat: 'viande', nom: 'Émincé de filet de bœuf 200 g', desc: 'sauce béarnaise', prix: 25.9, accord: ['ipa', 'memory'] },
    { id: 'entrecote', cat: 'viande', nom: 'Entrecôte 350 g', desc: 'sauce au choix', prix: 29.9, accord: ['ipa', 'memory'] },
    { id: 'supp_os_moelle', cat: 'viande', nom: 'Supplément os à moelle', desc: 'avec la bavette, l\'émincé ou l\'entrecôte', prix: 5.5 },
    { id: 'fish_chips', cat: 'viande', nom: 'Fish & chips', desc: 'frites, sauce tartare', prix: 18.9, accord: ['blonde', 'blanche_lille'] },
    { id: 'saumon_mi_cuit', cat: 'viande', nom: 'Saumon mi-cuit mi-fumé', desc: 'sauce beurre blanc', prix: 22.9, accord: ['blonde', 'blanche_lille'] },
    // Burgers (buns à la farine de drêche)
    { id: 'burger_sainte_catherine', cat: 'burger', nom: 'Burger Sainte-Catherine', desc: 'cheddar, sauce barbecue, confit d\'oignon rouge', prix: 17.9, accord: ['ipa', 'blonde'] },
    { id: 'burger_poulet', cat: 'burger', nom: 'Burger Poulet Crousti', desc: 'poulet pané, cheddar épicé, sauce signature', prix: 17.9, accord: ['ipa', 'flora'] },
    { id: 'burger_chtimi', cat: 'burger', nom: "Burger Ch'ti mi", desc: 'Maroilles AOP et sauce Maroilles', prix: 18.9, accord: ['blonde', 'triple_foresienne'], img: IMG + '2025/09/Burger-Chtimi.jpg' },
    { id: 'burger_biloute', cat: 'burger', nom: 'Burger Biloute', desc: 'cheddar, poitrine fumée, oignons frits', prix: 18.9, accord: ['ipa', 'blonde'] },
    { id: 'burger_country', cat: 'burger', nom: 'Burger Country', desc: 'galettes de pommes de terre, échine fumée, cheddar à la bière, œuf', prix: 19.9, accord: ['ambree', 'ipa'], img: IMG + '2025/09/Burger-Country.jpg' },
    { id: 'burger_portobello', cat: 'burger', nom: 'Burger Portobello (végétarien)', desc: 'pain faluche, champignon Portobello, sauce poivre à la bière', prix: 17.9, accord: ['blonde', 'blanche_lille'] },
    { id: 'burger_dip_cheddar', cat: 'burger', nom: 'Burger Dip Cheddar', desc: 'smash steak, cheddar fondu à la Triple Forésienne, chorizo', prix: 19.9, accord: ['ipa', 'shaman'] },
    // Poutines
    { id: 'poutine', cat: 'poutine', nom: 'Poutine 3 Brasseurs', desc: 'effiloché de bœuf à la bière, sauce cheddar, fromage à poutine', prix: 16.9, accord: ['blonde', 'ipa'], img: IMG + '2025/09/Poutine.jpg' },
    { id: 'poutine_jurassienne', cat: 'poutine', nom: 'Poutine jurassienne', desc: 'saucisse à la bière, Morbier AOP', prix: 16.9, accord: ['ipa', 'blanche_lille'] },
    { id: 'poutine_forestiere', cat: 'poutine', nom: 'Poutine forestière', desc: 'champignons, cancoillotte, Morbier', prix: 15.9, accord: ['ambree', 'odyssee'] },
    { id: 'poutine_canardine', cat: 'poutine', nom: 'Poutine canardine', desc: 'effiloché de canard, sauce poivre à la bière', prix: 17.9, accord: ['ambree', 'shaman'] },
    // Salades
    { id: 'salade_chevre', cat: 'salade', nom: 'Salade de chèvre chaud', desc: 'toasts de chèvre, poitrine fumée, smashed potatoes, miel', prix: 16.9, accord: ['blonde', 'blanche_lille'], img: IMG + '2025/09/Salade-de-Chevre.jpg' },
    { id: 'salade_caesar', cat: 'salade', nom: 'Salade Caesar', desc: 'poulet pané (ou version végétale), Grana Padano, œuf, croûtons', prix: 16.9, accord: ['ipa', 'tonka_road'], img: IMG + '2025/09/Salade-Cesar.jpg' },
    { id: 'salade_chef', cat: 'salade', nom: 'Salade du Chef', desc: 'cheddar à la bière, jambon, poitrine fumée, œuf au plat', prix: 16.9, accord: ['ipa', 'ambree'] },
    { id: 'salade_grand_large', cat: 'salade', nom: 'Salade Grand Large', desc: 'saumon fumé, œuf, crème de ciboulette', prix: 17.9, accord: ['blonde', 'blanche_lille'] },
    { id: 'salade_brasseur', cat: 'salade', nom: 'Salade du Brasseur', desc: 'fromage pané à la bière, poitrine fumée', prix: 16.9, accord: ['ambree', 'griffes'] },
    // Desserts & glaces
    { id: 'fromage_blanc', cat: 'dessert', nom: 'Fromage blanc', desc: 'nature, sucre, caramel beurre salé ou coulis de fraise', prix: 5.9, accord: ['ambree', 'blanche_lille'] },
    { id: 'tarte_sucre', cat: 'dessert', nom: 'Tarte au sucre', desc: 'glace crème d\'Isigny', prix: 7.5, accord: ['ambree', 'blanche_lille'] },
    { id: 'creme_brulee', cat: 'dessert', nom: 'Crème brûlée à la vanille Bourbon', prix: 7.5, accord: ['sous_bois', 'blonde'] },
    { id: 'cheesecake', cat: 'dessert', nom: 'Cheesecake', desc: 'chocolat, fraise, Nutella ou caramel beurre salé', prix: 7.9, accord: ['ambree', 'sous_bois'] },
    { id: 'chtiramisu', cat: 'dessert', nom: "Ch'tiramisu spéculoos", prix: 7.9, accord: ['blonde', 'neipa'], img: IMG + '2025/09/Tiramisu-Speculoos.jpg' },
    { id: 'mi_cuit', cat: 'dessert', nom: 'Mi-cuit au chocolat', prix: 7.9, accord: ['ipa', 'neipa'] },
    { id: 'ile_flottante', cat: 'dessert', nom: 'Méga île flottante', prix: 7.9, accord: ['blanche_lille', 'sous_bois'], img: IMG + '2025/09/Ile-Flottante.jpg' },
    { id: 'gaufre_tentation', cat: 'dessert', nom: 'Gaufre Tentation', desc: 'glace nougat, caramel beurre salé, amandes, crème', prix: 8.9, accord: ['blanche_lille', 'blonde'] },
    { id: 'bigfiterole', cat: 'dessert', nom: "Big'fiterole", desc: 'gros chou crumble, glace vanille, sauce chocolat', prix: 8.9, accord: ['blonde', 'neipa'], img: IMG + '2025/09/Profiterole.jpg' },
    { id: 'dame_blanche', cat: 'dessert', nom: 'Dame blanche', desc: 'sauce chocolat ou Nutella', prix: 7.5 },
    { id: 'colonel', cat: 'dessert', nom: 'Colonel 3 Brasseurs', desc: 'sorbet citron vert et liqueur de houblon', prix: 8.5 },
    // Gourmands
    { id: 'cafe_gourmand', cat: 'gourmand', nom: 'Café ou thé gourmand', desc: '4 mini-douceurs', prix: 8.5 },
    { id: 'biere_gourmande', cat: 'gourmand', nom: 'Bière gourmande', desc: 'une bière 12 cl et 4 mini-douceurs', prix: 9.5 },
    { id: 'bistouille', cat: 'gourmand', nom: 'Bistouille gourmande', desc: 'café, 2 cl de digestif et 4 mini-douceurs', prix: 9.9 },
    { id: 'irish_gourmand', cat: 'gourmand', nom: 'Irish coffee gourmand', prix: 11.5 },
    // Softs & boissons chaudes
    { id: 'soda', cat: 'boisson', nom: 'Soda 33 cl', prix: 4.5 },
    { id: 'eau_50', cat: 'boisson', nom: 'Eau minérale 50 cl', prix: 3.9 },
    { id: 'eau_1l', cat: 'boisson', nom: 'Eau minérale 1 L', prix: 5.9 },
    { id: 'cafe', cat: 'boisson', nom: 'Café', prix: 2.5 },
    { id: 'the', cat: 'boisson', nom: 'Thé ou infusion', prix: 3.5 }
  ];

  const infos = [
    'Happy hour tous les jours de 16 h à 19 h : 1 flam apéro + 4 pintes.',
    'Le mardi soir, un menu enfant (moins de 10 ans) offert pour un repas adulte.',
    'Tous les burgers au bœuf existent en version galette de légumes et fromage ; buns à la farine de drêche (le grain restant après le brassage).'
  ];

  return { categories, bar, articles: [...plats, ...bieres], infos, prixIndicatifs: true };
})();
