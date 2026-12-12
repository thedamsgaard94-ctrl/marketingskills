#!/usr/bin/env python3
"""Genererer templates/page.freelance-autolakerer.json med alt indhold (kun egne, dokumenterede medier)."""
import json, os
I = lambda f: 'shopify://shop_images/' + f
V = lambda f: 'shopify://files/videos/' + f

def blocks(kind, items):
    b, order = {}, []
    for i, it in enumerate(items, 1):
        k = f'{kind}_{i:02d}'
        b[k] = {'type': kind, 'settings': it}
        order.append(k)
    return b, order

chain = [
    dict(title='Forarbejde', text='Afrensning, nedslibning og rens', state='ok'),
    dict(title='Spartel og slibning', text='Spartling og profilslibning', state='ok'),
    dict(title='Grunder og fylder', text='Grunding, fylder og mellemslibning', state='gap', flag='Mangler folk'),
    dict(title='Afdækning', text='Maskering af bil og løsdele', state='wait'),
    dict(title='Kabine', text='Basislak og klarlak', state='wait'),
    dict(title='Montering', text='Samling og aflevering', state='wait'),
]
needs = [
    dict(key='forarbejde', label='Forarbejde', icon='forarbejde', text='Afrensning, nedslibning, affedtning og klargøring, så bilerne er klar, når der er plads i kabinen.', image=I('pdparts-fla-datsun-nedslibning.webp'), caption='Datsun Z · nedslibning ved tankåbningen'),
    dict(key='spartling', label='Spartling og slibning', icon='spartel', text='Spartling, profilslibning og opretning af reparationsfelter – det arbejde, der bestemmer, hvordan fladen ser ud bagefter.', image=I('pdparts-fla-mustang-efter.webp'), caption='Ford Mustang · spartel til profilslibning'),
    dict(key='grunding', label='Grunding og fylder', icon='grunder', text='Epoxygrunder, fylder og mellemslibning efter jeres laksystem og procedurer.', image=I('pdparts-fla-jetski-grunder.webp'), caption='Sea-Doo jetski · nedslibning og grå grunder'),
    dict(key='afdaekning', label='Afdækning', icon='afdaekning', text='Afdækning af karrosseri, false og tilstødende dele samt klargøring af løsdele på stativ.', image=I('pdparts-fla-udl-vw-afdaekket.webp'), caption='Udlejningsopgave · VW afdækket til bagdør og bagskærm'),
    dict(key='kabine', label='Kabinearbejde', icon='kabine', text='Basislak og klarlak i jeres kabine – også 3-lagsfarver og perlemor.', image=I('pdparts-fla-udl-46v-faerdig.webp'), caption='Udlejningsopgave · forskærm i 3-lag 46V'),
    dict(key='skadeslakering', label='Skadeslakering', icon='skadeslak', text='Skadesager fra afsluttet pladearbejde til færdig lak, eller overtagelse af en igangværende sag efter gennemgang.', image=I('pdparts-fla-udl-vw-farve.webp'), caption='Udlejningsopgave · VW bagskærm efter farve og klarlak'),
    dict(key='komplet', label='Komplette lakopgaver', icon='komplet', text='Hele forløbet fra forarbejde til færdig lak – på karrosserier og løsdele.', image=I('pdparts-fla-datsun-groen.webp'), caption='Datsun Z · mørkegrøn efter lakering'),
    dict(key='ferie', label='Ferieafløsning', icon='ferie', text='Bemanding i ferieperioden, aftalt ud fra de bookede skader og planlagte afleveringer.', image=I('pdparts-fla-udl-stationcar.webp'), caption='Udlejningsopgave · hvid stationcar i kabinen'),
    dict(key='akut', label='Akut personalemangel', icon='akut', text='Ved sygdom eller pludseligt fravær: ring med startdato og arbejdssted, så afklarer vi hurtigt, om vi kan træde til.', image=I('pdparts-fla-udl-metalramme.webp'), caption='Udlejningsopgave · lakeret metalramme'),
    dict(key='langvarig', label='Længerevarende udlejning', icon='langvarig', text='Faste ugedage, flere uger eller en løbende aftale, når produktionen har brug for mere kapacitet over tid.', image=I('pdparts-fla-gm-perlemor.webp'), caption='GM · hvid 3-lags perlemor'),
]
projects = [
    dict(key='udlejning', title='Udlejningsopgaver', sub='4 opgaver · i kundens lakafdeling', steps='Skadeslakering, Afdækning, 3-lag 46V, Løsdele',
         note='Fire opgaver som indlejet autolakerer: grå VW (højre bagdør og bagskærm), hvid stationcar, metalramme samt forskærm og forkofanger i Soul Red Crystal Metallic 46V.',
         link='/pages/freelance-udlejningsopgaver', cover=I('pdparts-fla-udl-46v-kofanger.webp'), video=V('pdparts-udlejning-46v-16x9.mp4'),
         image1=I('pdparts-fla-udl-vw-afdaekket.webp'), image2=I('pdparts-fla-udl-vw-farve.webp'), image3=I('pdparts-fla-udl-stationcar.webp'),
         image4=I('pdparts-fla-udl-metalramme.webp'), image5=I('pdparts-fla-udl-46v-klargjort.webp'), image6=I('pdparts-fla-udl-46v-faerdig.webp')),
    dict(key='porsche-911', title='Porsche 911', sub='Turbo-bagskærme · gul højglans', steps='Svejsning, Fuldspartling, Grunder, Lakering ind- og udvendigt',
         note='Påsvejsede brede Turbo-bagskærme, fuldspartling af karrosseriet og lakering indvendigt og udvendigt i gul højglans.',
         link='/pages/freelance-gul-hoejglanslakering', cover=I('af4e0033a116_pdparts-porsche-911-cover.jpg'), video=V('pdparts-freelance-porsche-911.mp4'),
         image1=I('pdparts-freelance-911-01.webp'), image2=I('pdparts-freelance-911-05.webp'), image3=I('pdparts-freelance-911-07.webp'),
         image4=I('pdparts-freelance-911-10.webp'), image5=I('pdparts-freelance-911-13.webp'), image6=I('pdparts-freelance-911-14.webp')),
    dict(key='ford-mustang', title='Ford Mustang', sub='Afrensning · rød højglans', steps='Afrensning til bart stål, Epoxygrunder, Spartel, Lakering',
         note='Den gamle lakopbygning blev fjernet på hele karrosseriet. Derefter epoxygrunder, spartel og profilslibning, fornyet epoxygrunder, rød baselak og klarlak.',
         link='/pages/freelance-ford-mustang', cover=I('e8a03a3219b7_1000014269.webp'), video=V('pdparts-freelance-ford-mustang.mp4'),
         image1=I('pdparts-fla-afrensning.webp'), image2=I('pdparts-fla-mustang-foer.webp'), image3=I('pdparts-fla-mustang-efter.webp'), image4=I('pdparts-fla-mustang-roed.webp')),
    dict(key='datsun-z', title='Datsun Z', sub='To biler · mørkegrøn', steps='Nedslibning, Epoxygrunder, Spartel, Fylder, Lakering',
         note='Begge biler blev slebet ned og epoxygrundet før og efter spartling, derefter fylder, baselak og klarlak. Filmen viser forarbejdet.',
         link='/pages/freelance-datsun-z', cover=I('8ff3b90f7538_pdparts-datsun-z-cover.jpg'), video=V('pdparts-freelance-datsun-z.mp4'),
         image1=I('pdparts-fla-datsun-nedslibning.webp'), image2=I('pdparts-fla-datsun-groen.webp')),
    dict(key='toyota-mr2', title='Toyota MR2', sub='Tofarvet · rød og sort', steps='Afdækning, Spartel, Fylder, Tofarvet lakering',
         note='Karrosseri og løsdele klargjort til tofarvet lakering: spartling, fylder, rød og sort baselak samt klarlak.',
         link='/pages/freelance-toyota-mr2', cover=I('2b50470bbb31_pdparts-toyota-mr2-cover.jpg'), video=V('pdparts-freelance-toyota-mr2.mp4'),
         image1=I('pdparts-freelance-mr2-01.webp'), image2=I('pdparts-freelance-mr2-03.webp'), image3=I('pdparts-freelance-mr2-05.webp'),
         image4=I('pdparts-freelance-mr2-07.webp'), image5=I('pdparts-freelance-mr2-09.webp')),
    dict(key='gm-perlemor', title='GM', sub='Hvid 3-lags perlemor', steps='Rustreparation, Epoxygrunder, Spartel, 3-lag perlemor',
         note='Rustskader udbedret og epoxygrundet. Efter spartel og fylder: grundfarve, effektlag og klarlak i hvid perlemor.',
         link='/pages/freelance-store-hvide-lakflader', cover=I('pdparts-fla-gm-perlemor.webp'), video=V('pdparts-freelance-gm-hvid-perlemor.mp4')),
    dict(key='bmw', title='BMW', sub='Rød højglans', steps='Slibning, Spartel, Baselak, Klarlak',
         note='Slibning af den eksisterende lak, spartling og lakering med rød baselak og klarlak. Fotograferet inden slutmontering.',
         link='/pages/freelance-bmw-roed-hoejglans', cover=I('36e56450388f_1000017415.webp'), image1=I('pdparts-fla-bmw-side.webp')),
    dict(key='veteranbil', title='Klassisk veteranbil', sub='Sort uni', steps='Spartel, Fylder, Sort unilak',
         note='Karrosseriet var grundet i sort ved modtagelsen. Opgaven omfattede spartling, slibning, fylder og lakering i sort uni.',
         link='/pages/freelance-veteranbil', cover=I('e5ee9e8d3d4e_1000005302.webp'), video=V('pdparts-freelance-veteranbil.mp4'),
         image1=I('pdparts-fla-veteran-grundet.webp'), image2=I('pdparts-fla-veteran-sort.webp')),
    dict(key='jetski', title='Sea-Doo jetski', sub='Nedslibning · grå grunder', steps='Nedslibning, Grunder',
         note='Billeder og film viser nedslibning og grå grunder – ikke den færdige lakering.',
         link='/pages/freelance-jetski', cover=I('pdparts-fla-jetski-grunder.webp'), video=V('pdparts-jetski-grunder.mp4')),
]
seq = [
    dict(image=I('pdparts-freelance-911-01.webp'), phase='Udgangspunkt', title='Adskilt karrosseri på drejestativ', text='Karrosseriet monteres på drejestativ, så alle flader – også bund og vanger – kan bearbejdes.', stamp='911 · drejestativ'),
    dict(image=I('pdparts-freelance-911-05.webp'), phase='Karrosseri', title='Påsvejset Turbo-bagskærm', text='De brede Turbo-bagskærme tilpasses og svejses på, før forarbejdet går i gang.', stamp='911 · Turbo-bagskærm'),
    dict(image=I('pdparts-freelance-911-06.webp'), phase='Forarbejde', title='Spartel og profilslibning', text='Overgangen fra døråbning til bagskærm spartles og slibes til en ren linje. Slibemarkeringerne viser, hvor der skal arbejdes videre.', stamp='911 · slibning'),
    dict(image=I('pdparts-freelance-911-07.webp'), phase='Underlag', title='Grundet karrosseri i kabinen', text='Hele karrosseriet grundet og sat i sprøjtekabinen.', stamp='911 · grunder'),
    dict(image=I('pdparts-freelance-911-10.webp'), phase='Kabine · indvendig', title='Bund og midtertunnel lakeret', text='Den indvendige lakering først: bund, tunnel og false i gul.', stamp='911 · indvendig lak'),
    dict(image=I('pdparts-freelance-911-12.webp'), phase='Afdækning', title='Kabinen afdækket', text='Det færdige interiør dækkes af, før den udvendige lakering.', stamp='911 · afdækning'),
    dict(image=I('pdparts-freelance-911-14.webp'), phase='Kabine · udvendig', title='Gul højglans på Turbo-bagskærmen', text='Profilen på bagskærmen efter lakering – i kabinens lys.', stamp='911 · færdig flade'),
]
faq = [
    ('Kan I indgå i vores daglige produktion?', 'Ja. Arbejdet foregår i jeres lakafdeling efter den plan, værkføreren lægger. Inden opstart aftaler vi, hvilke biler og arbejdstrin der skal prioriteres.'),
    ('Kan I overtage en igangværende skadesag?', 'Ja, efter en gennemgang af underlaget, det udførte arbejde og den resterende lakopbygning sammen med jer.'),
    ('Kan I arbejde med vores eksisterende laksystem?', 'Vi arbejder med jeres materialer og jeres laksystem og følger værkstedets procedurer. Skriv laksystemet i forespørgslen, så det er afklaret inden opstart.'),
    ('Kan vi kun leje en autolakerer til forarbejde?', 'Ja. Vi kan fx overtage biler efter pladearbejde og stå for slibning, spartling, grunding og fylder frem til lakering.'),
    ('Kan I også stå i kabinen?', 'Ja. Lakering i kabinen – basislak og klarlak – er en del af opgaverne, også 3-lagsfarver som Soul Red Crystal Metallic 46V og hvid perlemor. Se eksemplerne under projekter.'),
    ('Kan vi leje en autolakerer i en hel uge eller længere?', 'Ja, perioden aftales efter behov: enkelte dage, en eller flere uger eller en løbende aftale. Om en bestemt periode kan lade sig gøre, afklarer vi, når vi kender startdato og arbejdssted.'),
    ('Hvordan aftales pris og arbejdssted?', 'Arbejdet foregår som udgangspunkt i jeres lakafdeling. Prisen afhænger af arbejdssted, periode og opgavens omfang og aftales med jer inden opstart.'),
    ('Hvad er den hurtigste måde at få kontakt på?', 'Ring på +45 52 90 73 67. Hvis vi ikke når telefonen, så send forespørgslen her på siden med startdato og arbejdssted – så ringer vi tilbage.'),
]
steps = [
    dict(title='Ring eller skriv', text='Startdato, arbejdssted og hvad der skal laves.'),
    dict(title='Vi afklarer opgaven', text='Arbejdstrin, laksystem, tidsplan og om perioden kan lade sig gøre.'),
    dict(title='Aftal vilkår', text='Arbejdstid, pris og ansvar for de enkelte opgaver – inden opstart.'),
    dict(title='Opstart hos jer', text='Første sager gennemgås med værkføreren, derefter følges jeres plan.'),
]

S = {}
S['header'] = {'type': 'fla-header', 'settings': {}}
S['hero'] = {'type': 'fla-hero', 'settings': {'variant': 'a', 'poster': I('pdparts-fla-hero-poster.webp'), 'video': V('pdparts-fla-hero-4x5.mp4')}}
b, o = blocks('step', chain); S['chain'] = {'type': 'fla-chain', 'blocks': b, 'block_order': o, 'settings': {}}
b, o = blocks('need', needs); S['needs'] = {'type': 'fla-needs', 'blocks': b, 'block_order': o, 'settings': {}}
S['signature'] = {'type': 'fla-signature', 'settings': {'image': I('pdparts-fla-udl-46v-faerdig.webp'), 'thumb1': I('pdparts-fla-udl-46v-klargjort.webp'), 'thumb2': I('pdparts-fla-udl-46v-kofanger.webp')}}
b, o = blocks('project', projects); S['projects'] = {'type': 'fla-projects', 'blocks': b, 'block_order': o, 'settings': {'all_link': '/pages/freelance'}}
b, o = blocks('stage', seq); S['sequence'] = {'type': 'fla-sequence', 'blocks': b, 'block_order': o, 'settings': {'link': '/pages/freelance-gul-hoejglanslakering'}}
S['compare'] = {'type': 'fla-compare', 'settings': {'before': I('pdparts-fla-mustang-foer.webp'), 'after': I('pdparts-fla-mustang-efter.webp'), 'pair1': I('pdparts-fla-udl-vw-afdaekket.webp'), 'pair2': I('pdparts-fla-udl-vw-farve.webp')}}
S['about'] = {'type': 'fla-about', 'settings': {
    'image': I('pdparts-fla-patrick.jpg'),
    'text': ('<p>Jeg er udlært autolakerer og har ti års erfaring fra faget. Når I lejer en autolakerer gennem PDParts, er det mig, der møder op i jeres lakafdeling.</p>'
             '<p>Jeg valgte at blive freelancer, fordi jeg trives med nye udfordringer, nye mennesker og et godt samarbejde. Jeg kommer godt ud af det med alle – uanset personlighed og nationalitet. '
             'Har I lærlinge eller nye kolleger, forklarer jeg gerne, hvordan og hvorfor jeg gør, som jeg gør. Tålmodigheden er i orden.</p>'
             '<p>Ingen værksteder gør tingene helt ens – og netop det sætter jeg pris på. Hos hver ny kunde lærer jeg noget, og jeg tager gerne de erfaringer med ind i jeres hverdag, så vi sammen kan finde de steder, hvor arbejdet kan gøres smartere.</p>'
             '<p><strong>Jeg arbejder efter jeres procedurer og jeres laksystem – og siger det højt, hvis jeg ser noget, der kan optimeres.</strong></p>'),
    'fact1_text': 'Udlært autolakerer med 10 års erfaring',
    'fact2_text': 'Erfaring med PPG og Spies Hecker',
    'fact3_text': 'Kører ud fra Randers. Opgaver over 70 km væk aftales med overnatning',
    'fact4_text': 'Dansk og engelsk',
}}
b, o = blocks('qa', [dict(question=q, answer=f'<p>{a}</p>') for q, a in faq]); S['faq'] = {'type': 'fla-faq', 'blocks': b, 'block_order': o, 'settings': {}}
b, o = blocks('step', steps); S['contact'] = {'type': 'fla-contact', 'blocks': b, 'block_order': o, 'settings': {}}
S['footer'] = {'type': 'fla-footer', 'settings': {}}
tpl = {'layout': 'pdparts-kampagne', 'sections': S, 'order': list(S.keys())}
out = os.path.join(os.path.dirname(__file__), '..', 'shopify', 'templates', 'page.freelance-autolakerer.json')
hdr = '/*\n * Kampagneside: /pages/freelance-autolakerer\n * Genereret af tools/build-template.py – redigér indholdet i Theme Editor.\n */\n'
open(out, 'w').write(hdr + json.dumps(tpl, ensure_ascii=False, indent=2) + '\n')
print('ok', out)
