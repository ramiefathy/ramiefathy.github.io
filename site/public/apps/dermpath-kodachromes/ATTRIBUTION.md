# Image attribution and license inventory

The [asset manifest](asset-manifest.json) inventories 423 distributed files, including 276 study fields, 80 comparison fields and 67 board review fields. The deck references 422 of them. The comparison file `cmp-pv` ships with the app but has no current lesson. The entries below preserve contributor credits, license records and reported alterations. Check the linked source and its terms before reusing any individual panel.

## Reading the inventory

The manifest keys match the deck’s field IDs. The SHA-256 values on the source records below are historical digests (`recordedSha256`). The manifest also stores the bytes of each distributed file as a separate digest (`servedSha256`). The appendix lists the 205 files whose distributed and recorded digests differ. Re-encoding or cropping can change a digest. A mismatch alone does not identify the cause.

The deck records an `originalSha256` for 276 study fields. In 240 cases this agrees with the recorded digest. Nine identify a documented crop source. For 27 replacements the link to the current source remains unresolved. The comparison and review records lack separate original hashes, so their `originalSha256` values are null. Do not treat a recorded digest as verification of the publisher’s original bytes.

A null DOI, figure, panel or source diagnosis denotes missing or unverified information. `figureBasis` distinguishes caption checks against the paper, identifiers in the deck caption and filenames that match the cited article. `panel` preserves the deck’s panel description where available. The deck topic records the lesson’s subject. Only the source diagnosis field reports what was checked against a publication. The 67 review images require dermatopathologist review before use as diagnostic test items.

## Documented discrepancies and reuse

- [Section 1, case 1](https://doi.org/10.3390/dermatopathology9030032) uses Figure 2 from a report of genital folliculosebaceous cystic hamartoma. This is a mismatch for a question keyed to fibrofolliculoma or trichodiscoma. The field is unsuitable as a diagnostic example of that key.
- [Section 1, case 2](https://doi.org/10.7759/cureus.107284) and study case 083, plate 098 share the x20 caption and closely matching pixels from Figure 2. The paper’s figure number takes precedence over the old stain label.
- [Section 14, case 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC11290594/) and final review case 18 share the H&E caption for Figure 4 and closely matching pixels. Treat the final item as review.

The generator compares all 89,253 file pairs by SHA-256 and Pearson correlation of 128 × 128 grayscale thumbnails. All served hashes differ. Eight pairs exceed the 0.97 correlation threshold and are flagged as near duplicates. Another six pairs share an article and caption across sets or between review items. A shared caption can cover different panels. Crops, changes in orientation and annotations can evade this screen, so an unflagged pair does not establish independence.

Run `python3 scripts/generate_kodachrome_manifest.py --check` from the repository root with NumPy and Pillow installed. After reviewing an asset change, omit `--check` to refresh the inventory and appendix.

## app-plate-001 — Normal follicular microanatomy
Creator/authors: ['Oscar Tellechea', 'José Carlos Cardoso', 'José Pedro Reis', 'Leonor Ramos', 'Ana Rita Gameiro', 'Inês Coutinho', 'António Poiares Baptista']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4689065/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an Open Access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep complete A-D for normal-segment teaching.
SHA-256: 481562dc16d221ae76284d4cc0fcaf92c2901eb6fc44feaaadf1d59456ca068a

## app-plate-002 — Vacuolar interface dermatitis
Creator/authors: Brandon T. Beal, Taryn Blaha, David D. Xiong, Sarah H. Schneider, Steven D. Billings, Anthony P. Fernandez, Shilpi Khetarpal
Source: https://commons.wikimedia.org/wiki/File:Vacuolar_interface_dermatitis,_original.jpg
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0
 Creative Commons Attribution 4.0
Changes: Keep as vacuolar interface reaction pattern.
SHA-256: 35496973b358ea58f38abed98f027131b194a802011d10ad597aa67f4b4d2786

## prior-002 — Vacuolar interface dermatitis
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Vacuolar_interface_dermatitis_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep interface reaction pattern.
SHA-256: 9440684e4ed8fe9117b509bdfc341464c40fd85041055134ab2e18b3d26bfdb7

## app-plate-003 — Confluent epidermal necrosis
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Confluent_epidermal_necrosis_-_low_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep overview paired with app-plate-004.
SHA-256: 90c1ad4b4adacd5710a8dc931cd37bc006c4acea32fff97f439adb029eac556c

## app-plate-004 — Confluent epidermal necrosis
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Confluent_epidermal_necrosis_-_high_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep as necrosis detail.
SHA-256: 46b9c6bba2ebd874373f8fdca4c300d0e4220446223725a87afaacc7c1c331f4

## prior-003 — Confluent epidermal necrosis
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Confluent_epidermal_necrosis_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep as additional source field if source verified.
SHA-256: d33d38577066076f92413c2c99f2e2e1cd7ee1faa266b19ef43ae62642c88ab9

## app-plate-005 — Spongiotic dermatitis with eosinophils
Creator/authors: Katerina Patsatsi; Dedee F. Murrell
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8539012/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep source F4, label source-confirmed allergic contact dermatitis after diphencyprone.
SHA-256: 17bc2dc0e7f829e954751126e7f791475d4e13b7f7ab34d63ba0f72de3b3f6d8

## app-plate-006 — Pityriasis rubra pilaris
Creator/authors: Rajalakshmi Tirumalae
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10480444/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by-nc-sa/3.0/ This is an open-access article distributed under the terms of the Creative Commons Attribution-Noncommercial-Share Alike 3.0 Unported, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep crop a only as source-reported PRP checkerboard cornification. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: 969029db7fbf49b3480d358c3f1e90594e0eae31349427fb481143f3a7ab416b

## prior-005 — Pityriasis rubra pilaris
Creator/authors: Jianlan Zhang, Yuyue Zuo, Ruili Jiang, Yun Xia, Jinbo Chen
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10589495/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ This is an open-access article distributed under the terms of the Creative Commons Attribution License (CC BY) . The use, distribution or reproduction in other forums is permitted, provided the original author(s) and the copyright owner(s) are credited and that the original publication in this journal is cited, in accordance with accepted academic practice. No use, distribution or reproduction is permitted which does not comply with these terms.
Changes: Keep source PRP as overview, supplement with app-plate-006 cornification detail.
SHA-256: 8fa6c2ed7879cba60524b6cfdc683c840070d384f7f813cfa03100dddb036f8f

## app-plate-007 — Psoriasis: cornification pattern
Creator/authors: Alexander Muacevic; John R Adler; Gaeda K Alkaltham; Amnah N Almulhim; Lenah Y Shaikh; Musaed Alsebayel
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13192298/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep crop b for tiered eruptive psoriasis cornification. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: cff4999d2b192372eefedd08e05b0a89c4b738f9d200a9e5d030ebc191d783f2

## app-plate-008 — Necrolytic nutritional dermatitis
Creator/authors: Luis E. Santaliz-Ruiz; Angélica C. Marrero-Pérez; Julio Sánchez-Pont; Oscar Nevárez-Pomales
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10847671/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep crop c with source diagnosis acrodermatitis enteropathica. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: d00d250bec3178d13134b8f52cbea0cb115e20e935362be5701055c7c6bfba46

## v03-007-pmc9156669-fig2 — Necrolytic nutritional dermatitis
Creator/authors: Li W, Yang X, Deng Y, Jiang Y, Xu G, Li E, Wu Y, Ren J, Ma Z, Dong S, Han L, Ma Q, Wu Z, Wang Z.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9156669/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Open Access This article is licensed under a Creative Commons Attribution 4.0 International License, which permits use, sharing, adaptation, distribution and reproduction in any medium or format, as long as you give appropriate credit to the original author(s) and the source, provide a link to the Creative Commons licence, and indicate if changes were made. The images or other third party material in this article are included in the article's Creative Commons licence, unless indicated otherwise in a credit line to the material. If material is not included in the article's Creative Commons licence and your intended use is not permitted by statutory regulation or exceeds the permitted use, you will need to obtain permission directly from the copyright holder. To view a copy of this licence, visit http://creativecommons.org/licenses/by/4.0/ .
Changes: Keep with exact source 'NME in glucagonoma'; reaction-pattern case may include this separately.
SHA-256: 65837b39f361afe4a8fc3d7f422b6fe2b737cf95fb12bed4b022017e77cd56a0

## app-plate-009 — Lichen simplex chronicus
Creator/authors: Open-Access Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11342992/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep crop d for source-reported LSC hairy palm sign. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: 542c0788dc088b1eac4e0f434eb7eb673b25baf55952cb6eefe4abae4a0b1016

## app-plate-010 — Granuloma annulare
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Granuloma_annulare_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep overview paired with app-plate-011.
SHA-256: 47ce5b03c1554409a25a0c8aa8eb7203e0391d7f8e72b6f523e19026a35a6f72

## app-plate-011 — Granuloma annulare
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Granuloma_annulare_-_add_-_high_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep detail.
SHA-256: 6dc75ab8e213d6ddae7c2d5a90a3b0f73772c5f7dc130df488973831d71b74dd

## prior-009 — Granuloma annulare
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Granuloma_annulare_-_high_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep if current source matches.
SHA-256: f77b3d751f040072c79d8f4988c3f75a8bb9677a9b261bf39a84f1aad7ed3af7

## app-plate-012 — Necrobiosis lipoidica
Creator/authors: Alexander Muacevic; John R Adler; Kylee Arthurs; Brianna M Tischner; Nathalie Ruiz; Michael Higginbotham; Juan Socas
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13560897/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep A-B as source-reported necrobiosis lipoidica.
SHA-256: e8509588cddd441db9302bcaa2ac735d51ae7d824e25d7ab74d5e2d469eee921

## prior-010 — Necrobiosis lipoidica
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Necrobiosis_lipoidica_-_low_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep NL overview with app-plate-012 detail.
SHA-256: b38fb99d65ba41ed6788cf4f99d3b4733a0bc0b8da396fc4383cb3cc069e0a5d

## app-plate-013 — Cutaneous sarcoidosis
Creator/authors: JAAD Case Reports Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13396612/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep A-B; allow source caption qualifier occasional fibrinoid necrosis.
SHA-256: 495034049f301172e3824040c6cd9bbcc31fa3fd23a876df92d8f72c0a4f0a24

## prior-011 — Cutaneous sarcoidosis
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12208277/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep source micropapular sarcoidosis variant, not as example of uniformly naked granulomas.
SHA-256: 531480042fb4134e53437a7139d9ab8525eb12b9ef9f2e532fad79b564669270

## app-plate-014 — Interstitial granulomatous dermatitis
Creator/authors: Alexander Muacevic; John R Adler; Madeena Mahmood; Kumayl Bhalloo
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13535797/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep source F13.
SHA-256: b7b1360fb05cee352468da22a6d650e44be114722c65e8bbbbb93a6f22c75d8f

## prior-012 — Interstitial granulomatous dermatitis
Creator/authors: Ahmad Rimawi, Michael Neinast, Abrahim Rimawi
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10442851/
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0/
https://creativecommons.org/licenses/by/3.0/ This is an open access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep if primary source confirms IGD.
SHA-256: 2cb696f2f3380d9999bc1f37b7ae94b02af0e9a22076ea8e57401b2bd3b19fbb

## app-plate-015 — Granulomatous rosacea
Creator/authors: Anais Brasileiros de Dermatologia Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12731922/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep source F10; label inset source-reported Demodex fragments.
SHA-256: ec3592c0b6e7c87d8b571cfa1e5312a95e484405728cabedaec3feaa95647db2

## prior-013 — Granulomatous rosacea
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10505268/
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep source granulomatous rosacea overview.
SHA-256: 1b5bd97d23711c061d1b4f2cfac4c1284ba94f302bb818ceb46ab8fb9163cda9

## app-plate-016 — Lichen sclerosus
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Lichen_sclerosus_-_low_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep overview with detail app-plate-017.
SHA-256: bc01b7c5b72833a852d50f221eda4a6142940676756248d55ea2e015620815fb

## app-plate-017 — Lichen sclerosus
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Lichen_sclerosus_-_high_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep detail.
SHA-256: dea4445bf48f0d741fe715d96091c460f2412c0275782b63ff0b3cfb9849db85

## prior-014 — Lichen sclerosus
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Lichen_sclerosus_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep cleaner LSc architecture companion.
SHA-256: c153965a7ab5f271e47dad26cba85f89f4d3242c40c89e0225c9a2a48ce856f3

## app-plate-018 — Morphea / dermal sclerosis
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Morphea_--_low_mag.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
 Creative Commons Attribution-Share Alike 4.0
Changes: Keep overview plus app-plate-019.
SHA-256: 8f5b1eee4cd3457f073a22b6beae91e6cc90746f595e80dae30994e0d5e06edc

## app-plate-019 — Morphea / dermal sclerosis
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Morphea_--_high_mag.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
 Creative Commons Attribution-Share Alike 4.0
Changes: Keep detail.
SHA-256: d7e3da45a372b2adf3bcecaf25132fc10fda8c456c92b2c87c72509698029f06

## prior-015 — Morphea / dermal sclerosis
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13392509/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article under the terms of the https://creativecommons.org/licenses/by/4.0/ License, which permits use, distribution and reproduction in any medium, provided the original work is properly cited.
Changes: Keep as source-induced morphea example; rotate 180 degrees for viewer orientation, declared as orientation-only change.
SHA-256: 194ff78340568b51428773dcedc9e81f97cd5532809915c0f57ebef28e24cc12

## app-plate-020 — Cutaneous dermatomyositis: interface pattern
Creator/authors: ['Isabella I Sanchez', 'Henry O Herrera', 'Ashley Elsensohn', 'Bonnie A Lee', 'Christina N Kraus']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10742320/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep source panel B only as cutaneous dermatomyositis interface pattern.
SHA-256: 73323fe1cc4cec78e11cbd7afb911d35171b8005b231fc2bd425bc7ba656d084

## v03-016-pmc12723279-fig2 — Cutaneous dermatomyositis: interface pattern
Creator/authors: Jobe AM, Ng AT, Ruggiero J, Young KE, Wilson B, Akinshemoyin Vaughn OL.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12723279/
License: CC BY 4.0 — http://creativecommons.org/licenses/by/4.0/
This is an open access article under the CC BY license (http://creativecommons.org/licenses/by/4.0/).
Changes: Keep as source cutaneous dermatomyositis forearm patch; label H&E. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: a62ba183415455f5aea3d6023ff0420269da87d73eaaf5f550380757fdb3710f

## app-plate-021 — Sweet syndrome
Creator/authors: Ed Uthman  from Houston, TX, USA
Source: https://commons.wikimedia.org/wiki/File:Sweet_Syndrome_(neutrophilic_dermatosis)_(4703669338).jpg
License: CC BY 2.0 — https://creativecommons.org/licenses/by/2.0
 Creative Commons Attribution 2.0
Changes: Keep source-labelled Sweet syndrome overview.
SHA-256: b7c180ac908f5260db38034c5110781a6bbb90e6596864990b569c1b30900577

## app-plate-022 — Sweet syndrome
Creator/authors: Ed Uthman  from Houston, TX, USA
Source: https://commons.wikimedia.org/wiki/File:Sweet_Syndrome_(neutrophilic_dermatosis)_(4703671002).jpg
License: CC BY 2.0 — https://creativecommons.org/licenses/by/2.0
 Creative Commons Attribution 2.0
Changes: Keep source-labelled Sweet detail; add higher detail if testing neutrophil identification.
SHA-256: 0ec488931452c1cd2771f0f7ffed69e644292e0ffe6adccdf2cd46beb99fbad2

## prior-017 — Sweet syndrome
Creator/authors: Nadia M Mustafa, Mark Lavizzo.
Source: https://commons.wikimedia.org/wiki/File:Sweet%27s_syndrome_pathology.jpg
License: CC BY 2.0 — https://creativecommons.org/licenses/by/2.0
 Creative Commons Attribution 2.0
Changes: Keep source-confirmed Sweet pattern if source resolved.
SHA-256: 54d6fa801d0968ce132ce38b93dfd70036fe8066ffd65cb256c29217b958f6f9

## app-plate-023 — Pyoderma gangrenosum: limits of histology
Creator/authors: Amun Georg Hofmann, Julia Deinsberger, André Oszwald, Benedikt Weber
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10885126/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep PG limits-of-histology wording; source caption calls secondary vasculitis.
SHA-256: 2a6097d63f5f7da02cf60018489e58b88bd656a28bfd361e97572e5c552090d4

## app-plate-135 — Pyoderma gangrenosum: limits of histology
Creator/authors: Amun Georg Hofmann, Julia Deinsberger, André Oszwald, Benedikt Weber
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10885126/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep as same-source detail, not independent patient.
SHA-256: 34a973fe11149ff6363faa83a3827ab19a285251bc88688e0802d883eec5b692

## v03-018-pmc12479053-fig2 — Pyoderma gangrenosum: limits of histology
Creator/authors: Li DX, Jarrett TR, Sarantopoulos GP, Garcia JF.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12479053/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep as source-reported PG and histologic limits.
SHA-256: 1d8b256fa54d3f3ee8254e1e793f597b398ec35e2c86f61d0a22de62a0b9d103

## app-plate-024 — Leukocytoclastic vasculitis
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Leukocytoclastic_vasculitis_--_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep as LCV detail.
SHA-256: f03793a04fdddf8649f8ca6e01293c66caba924bf690bcbf9b40a96507401f2b

## prior-019 — Leukocytoclastic vasculitis
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Leukocytoclastic_vasculitis_--_very_low_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep overview only, pair app-plate-024 detail.
SHA-256: 785aeca0255c444a8e5f6bbcd6aea2ed2754b7f8c837bad2972706319456603f

## app-plate-025 — Calciphylaxis
Creator/authors: Amun Georg Hofmann, Julia Deinsberger, André Oszwald, Benedikt Weber
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10885126/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep full overview/detail as source-reported calciphylaxis.
SHA-256: e1e92914af1179aa0bcffb649fb8c75dc840b858317be886c6ee87d54e3638b9

## app-plate-136 — Calciphylaxis
Creator/authors: Amun Georg Hofmann, Julia Deinsberger, André Oszwald, Benedikt Weber
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10885126/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep source B and exact deposit wording.
SHA-256: eed3cf90d1d2d7aa5f556b3e7e4df7df7d753a3e33b9fd23ad462452b5961ebd

## v03-020-pmc13547796-fig3-2050313x261479200 — Calciphylaxis
Creator/authors: Riddhi D. Patel; Simran Chadha; Karishma Daftary; Lida Zheng
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12423719/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Label 'von Kossa A; H&E B-C'; noncommercial-only display.
SHA-256: cec85d1f03eab0c8bbed205d9a5177fb2a627f081ec21fcb58ecb3793df5217d

## app-plate-026 — Arteriolosclerotic ulcer of Martorell
Creator/authors: Amun Georg Hofmann, Julia Deinsberger, André Oszwald, Benedikt Weber
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10885126/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep for source-reported Martorell ulcer, explicitly source/clinical attribution.
SHA-256: ea7cdc24b7ffb998bddb1bfd8d18093afede8742675e65315288d609cdf5d934

## app-plate-137 — Arteriolosclerotic ulcer of Martorell
Creator/authors: Amun Georg Hofmann, Julia Deinsberger, André Oszwald, Benedikt Weber
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10885126/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep same-source arteriolar detail.
SHA-256: 7dd50e044280df1a5bb440571e2c6cc16997f2274772d59c44b43d49ba9daf8e

## v03-021-pmc9367032-f0002 — Arteriolosclerotic ulcer of Martorell
Creator/authors: Priscila Neri Lacerda; Lucas Campos Garcia; Izabelle Ferreira da Silva Mazeto; Hélio Amante Miot; Luciana Patricia Fernandes Abbade
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11963012/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep source Martorell diagnosis with panel c diagnostic support, noncommercial-only.
SHA-256: 2ac5d5f3059731748dfe80f80e090046c861e17889273b46134e2bb940502b86

## app-plate-027 — Erythema nodosum
Creator/authors: Isabelle Moulonguet, Sylvie Fraitag
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8395775/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep source B, pair source D/app-plate-138.
SHA-256: f3be3cb8b7a8936d976dd86427be108ba5ab560f39883cb40c2c2aa9b98e631e

## app-plate-028 — Erythema nodosum
Creator/authors: Isabelle Moulonguet, Sylvie Fraitag
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8395775/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep C-D with separate per-panel descriptions.
SHA-256: 0df6623c9caff421f3cf1fb5ecb711ab8993060976aae5e2af0d640e91f75d11

## app-plate-138 — Erythema nodosum
Creator/authors: Isabelle Moulonguet, Sylvie Fraitag
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8395775/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep as source-reported Miescher granuloma.
SHA-256: a67f126ab96a1811ff5105c0fd1cf2f5b6338b4852787f88e9c3bdc918e052f1

## app-plate-029 — Lupus panniculitis
Creator/authors: Isabelle Moulonguet, Sylvie Fraitag
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8395775/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep A-D with exact source mapping.
SHA-256: 6f792208f7ce73ca0577fee9185e32fef3a053500eac38f1ddd852fb18cd42bc

## app-plate-139 — Lupus panniculitis
Creator/authors: Isabelle Moulonguet, Sylvie Fraitag
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8395775/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep C as lymphoid architecture detail.
SHA-256: b355699dcc4e65aca6207b90643cdeaff0add6f2a256d86e549c600f6c322280

## app-plate-140 — Lupus panniculitis
Creator/authors: Isabelle Moulonguet, Sylvie Fraitag
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8395775/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep D as source-reported fat injury.
SHA-256: cd9eeb7203c664b1682f95ca77b14f9d16dc6d3d173ddfb459d9eb54bea4cf31

## prior-023 — Lupus panniculitis
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13081429/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep source lupus profundus overview only; app-plate-029 is clearer for follicles/fat injury.
SHA-256: b971cf45184ff2fc8e8f309c67c6bb21082e59ae6f6239a9755637e5b62077c9

## app-plate-030 — Subcutaneous fat necrosis of the newborn
Creator/authors: Isabelle Moulonguet, Sylvie Fraitag
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8395775/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep histology-only C-E; no clinical A-B.
SHA-256: 60c93e1ea1290671d8308b1f6c4967b55396c5b420439cf40e461b1f0b4a2667

## app-plate-141 — Subcutaneous fat necrosis of the newborn
Creator/authors: Isabelle Moulonguet, Sylvie Fraitag
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8395775/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep source D with C/E companion fields.
SHA-256: 844deb69fb481747dd9165634cbecc178f439b20cae1a74b96668de7fadd3017

## app-plate-142 — Subcutaneous fat necrosis of the newborn
Creator/authors: Isabelle Moulonguet, Sylvie Fraitag
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8395775/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep E as source-reported crystalline clefts.
SHA-256: 1719b551ad08aea6de2fe508e1f114251af18493424cf5f7daac22d7b6ccb89b

## prior-024 — Subcutaneous fat necrosis of the newborn
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12426293/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep source SCFN crystal detail.
SHA-256: 29708627c7376209e32eb15c38413a0d2016064581f5df7a7d8c62dd78909b2f

## app-plate-031 — Post-steroid panniculitis
Creator/authors: Isabelle Moulonguet, Sylvie Fraitag
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8395775/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep histology B-C, label post-steroid diagnosis source reported.
SHA-256: 96d9d89b811b32550d1b65086fe5bfb7444f457903d020087487362a5c1b3452

## app-plate-032 — Aluminum-associated injection-site granuloma
Creator/authors: Isabelle Moulonguet, Sylvie Fraitag
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8395775/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Label 'H&E A-C; source-reported aluminum fluorescence D'. Preserve source caption's conflicting aluminon/Morin terminology rather than asserting reagent independently.
SHA-256: fe1906f014f31924487ff32cc7dbe90c6f85ca7af80e1aee81280039a62ac187

## app-plate-033 — Subcutaneous panniculitis-like T-cell lymphoma
Creator/authors: ['Seyed Mohamad Kazem Nourbakhsh', 'Mohammad Bahadoram', 'Farid Kosari', 'Mehrdad Jafari', 'Nahid Aslani', 'Shakiba Hassanzadeh']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8841027/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article under the terms of the http://creativecommons.org/licenses/by/4.0/ License, which permits use, distribution and reproduction in any medium, provided the original work is properly cited.
Changes: Keep as source-reported SPTCL overview/detail. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: a884286768a8e56c458fa05d6bed1b36d31365aa5201c4231df8b1bfd4998406

## app-plate-034 — Pemphigus vulgaris: H&E and immunofluorescence
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Pemphigus_vulgaris_-_low_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep overview with app-plate-035.
SHA-256: 31aca8ee798628c5749de50a42bbae43b6bbb00b5f4c39cdd4285f7c39291670

## app-plate-035 — Pemphigus vulgaris: H&E and immunofluorescence
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Pemphigus_vulgaris_-_very_high_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep detail.
SHA-256: 3612e910c91f8ff5383794d14e7a0477a2d8c05073449f3ad0d13c5efb0d2e55

## app-plate-036 — Pemphigus vulgaris: H&E and immunofluorescence
Creator/authors: Emmanuelm  ( talk )
Source: https://commons.wikimedia.org/wiki/File:Pemphigus_immunofluorescence.jpg
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0
 Creative Commons Attribution 3.0
Changes: Keep IF with explicit separate-source warning.
SHA-256: 973e65e5633bc8fa50c3373a553483f328ed8f0aea97d99291d35282dd61b7c8

## prior-028 — Pemphigus vulgaris: H&E and immunofluorescence
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Pemphigus_vulgaris_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep PV overview if source matched.
SHA-256: c7e730551768cf70d8f5e013f010ff5b190ca496a0647550741d3795dfa6c495

## app-plate-037 — Bullous pemphigoid: subepidermal pattern
Creator/authors: Sarahkayb
Source: https://commons.wikimedia.org/wiki/File:Skin_Pemphigoid_Medium_Magnification.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
 Creative Commons Attribution-Share Alike 4.0
Changes: Keep BP pattern image.
SHA-256: 99568fbd3e129c15e77f3064fffadd33cd2b3a09b416d2655ee0ba73b4248db7

## prior-029 — Bullous pemphigoid: subepidermal pattern
Creator/authors: Jenny Giang, Marc A. J. Seelen, Martijn B. A. van Doorn, Robert Rissmann,Errol P. Prens and Jeffrey Damman
Source: https://commons.wikimedia.org/wiki/File:Micrograph_of_bullous_pemphigoid.jpg
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0
 Creative Commons Attribution 4.0
Changes: Keep BP pattern composite.
SHA-256: 42f8dfd96279c57c2d3621ec7881dde2bfb28a5c63318784a24cc9d81f164902

## app-plate-038 — Dermatitis herpetiformis: papillary neutrophils
Creator/authors: Beatriz Di Martino Ortiz, Hugo Macchi, Celeste Valiente Rebull, María Lorena Re Dominguez, Guadalupe Barboza
Source: https://commons.wikimedia.org/wiki/File:Micrograph_of_dermatitis_herpetiformis.jpg
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0
 Creative Commons Attribution 4.0
Changes: Keep as DH papillary neutrophil pattern.
SHA-256: 0ec904cfc7508601e7c055ff12c27214b0907b049c27723789bd4c8adf5a44ba

## prior-030 — Dermatitis herpetiformis: papillary neutrophils
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12606443/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article under the terms of the http://creativecommons.org/licenses/by/4.0/ License, which permits use, distribution and reproduction in any medium, provided the original work is properly cited.
Changes: Label 'H&E A; source-reported granular IgA DIF B'; use A for papillary-neutrophil question. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: b07d26651945e491e354d62c7c7b0ce90e4038f380d7d53647adc460ac9ca582

## app-plate-039 — Linear IgA bullous dermatosis
Creator/authors: Maryam Saleem, Hassaan Iftikhar
Source: https://commons.wikimedia.org/wiki/File:Micrograph_of_linear_IgA_bullous_dermatosis.jpg
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0
 Creative Commons Attribution 3.0
Changes: Keep as source-reported linear IgA H&E reaction, not confirmatory diagnostic image.
SHA-256: 16ba412564534d4f1cc0f89301c978b0464374668d4c4d5c1abef50863ad55f3

## prior-031 — Linear IgA bullous dermatosis
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11924383/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an Open Access article distributed under the terms of the Creative Commons Attribution License ( https://creativecommons.org/licenses/by/4.0/ ), which permits unrestricted reuse, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Label 'H&E A; IgA DIF B', preserve source-reported linear deposition.
SHA-256: 3f1e6466310c42e16db7b2b204a3bdd49ad6db675375402848bafb0b455f4a2c

## app-plate-040 — Molluscum contagiosum
Creator/authors: Alexander Muacevic; John R Adler; Marina Yunoki; Kensuke Fukuchi; Toshiharu Fujiyama; Taisuke Ito; Tetsuya Honda
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11415223/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep F17, source eyelid skin.
SHA-256: 212c6a9e1262ab66ce67fcc2dc33ef4ce4aa6574228eb9603d6f0a3e70216edf

## prior-032 — Molluscum contagiosum
Creator/authors: Department of Pathology, Calicut Medical College
Source: https://commons.wikimedia.org/wiki/File:Histopathology_of_molluscum_contagiosum.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
.mw-parser-output .messagebox{margin:4px 0;width:auto;border-collapse:collapse;border:2px solid var(--border-color-progressive,#6485d1);background-color:var(--background-color-neutral-subtle,#fbfcff);color:var(--color-base,#202122);box-sizing:border-box;border-inline-start-width:8px}.mw-parser-output .messagebox.mbox-small{font-size:88%;line-height:1.25em}.mw-parser-output .mbox-warning,.mw-parser-output .mbox-speedy{border:2px solid var(--border-color-error,#b22222);background:var(--background-color-error-subtle,#ffdbdb);border-inline-start-width:8px}.mw-parser-output .mbox-serious,.mw-parser-output .mbox-delete,.mw-parser-output .mbox-stop{border:2px solid var(--border-color-error,#b22222);border-inline-start-width:8px}.mw-parser-output .mbox-issue,.mw-parser-output .mbox-content{border:2px solid #f28500;background:var(--background-color-warning-subtle,#ffe);border-inline-start-width:8px}.mw-parser-output .mbox-query,.mw-parser-output .mbox-style{border:2px solid #f4c430;background:var(--background-color-warning-subtle,#ffe);border-inline-start-width:8px}.mw-parser-output .mbox-shit{border:2px solid #960;border-inline-start-width:8px}.mw-parser-output .mbox-license{border:2px solid #88a;border-inline-start-width:initial}.mw-parser-output .mbox-legal{border:2px solid var(--border-color-notice,#666);background:var(--background-color-base,#fff);border-inline-start-width:8px}.mw-parser-output .mbox-honor{border:2px solid #ca3;background:var(--background-color-warning-subtle,#fcf4db);border-inline-start-width:8px}.mw-parser-output .mbox-growth{border:2px solid #8d4;background:var(--background-color-success-subtle,#d5fdf4);border-inline-start-width:8px}.mw-parser-output .mbox-move{border:2px solid #93c;border-inline-start-width:8px}.mw-parser-output .mbox-protection,.mw-parser-output .mbox-message{border:2px solid var(--border-color-base,#aaa);border-inline-start-width:8px}.mw-parser-output .messagebox .mbox-text{border:none;padding:0.25em 0.9em;width:100%}.mw-parser-output .messagebox .mbox-image{border:none;padding-top:2px;padding-bottom:2px;padding-inline-start:0.9em;padding-inline-end:0;text-align:center}.mw-parser-output .messagebox .mbox-imageright{border:none;padding-top:2px;padding-bottom:2px;padding-inline-start:0;padding-inline-end:0.9em;text-align:center}.mw-parser-output .messagebox .mbox-empty-cell{border:none;padding:0;width:1px}.mw-parser-output .messagebox .mbox-invalid-type{text-align:center}@media(min-width:720px){.mw-parser-output .messagebox{margin:4px 10%}.mw-parser-output .messagebox.mbox-small{clear:right;float:right;margin:4px 0 4px 1em;width:238px}}body.skin--responsive .mw-parser-output table.messagebox img{max-width:none!important}            This work is  free  and may be used by anyone for any purpose. If you wish to   use this content  , you do not need to request permission as long as you follow any licensing requirements mentioned on this page.
 The Wikimedia Foundation has received an e-mail confirming that the copyright holder has approved publication under the terms mentioned on this page. This correspondence has been   reviewed   by a  Volunteer Response Team (VRT) member  and stored in our  permission archive . The correspondence is available to trusted volunteers as   ticket #2014102010001497  .
   If you have questions about the archived correspondence, please use the  VRT noticeboard . 
 Ticket link:  https://ticket.wikimedia.org/otrs/index.pl?Action=AgentTicketZoom&amp;TicketNumber=2014102010001497  
  Find other files from the same ticket: Creative Commons Attribution-Share Alike 4.0
Changes: Keep molluscum overview.
SHA-256: 54526595c0563d8986882b362d77da6ad9a79b1964b7931277cd0356e93f7473

## app-plate-041 — Secondary syphilis: H&E and organism stain
Creator/authors: Cruz AR, Ramirez LG, Zuluaga AV, Pillay A, Abreu C, et al.
Source: https://commons.wikimedia.org/wiki/File:Micrograph_of_secondary_syphilis.jpg
License: CC0 — http://creativecommons.org/publicdomain/zero/1.0/deed.en
 Creative Commons Zero, Public Domain Dedication
Changes: Label whole figure 'H&E A-B; T. pallidum immunostain C-D', not H&E only.
SHA-256: 50cc5afaf1bb3763696c02e1f397f5bd176c5cedfee8e3f43b5c6461cf89ce51

## app-plate-042 — Secondary syphilis: H&E and organism stain
Creator/authors: Jerad M. Gardner, MD
Source: https://commons.wikimedia.org/wiki/File:Secondary_syphilis_spirochete_eccrine_ducts_high_power.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
 Creative Commons Attribution-Share Alike 4.0
Changes: Keep source-reported treponemal IHC with separate-source attribution.
SHA-256: a6d85123665cca8e8b9c9a667b7219a087b221774ac4c3cd6d60ce729ec14033

## prior-033 — Secondary syphilis: H&E and organism stain
Creator/authors: Jerad M. Gardner, MD
Source: https://commons.wikimedia.org/wiki/File:Secondary_syphilis_spirochete_epidermis.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
 Creative Commons Attribution-Share Alike 4.0
Changes: Label 'T. pallidum IHC' and pair distinct H&E source separately.
SHA-256: 52aee8dd5d0b6d13661abd6b909dc7424e3f0e5282506af081fd7befe8883aa1

## app-plate-043 — Lepromatous leprosy
Creator/authors: Department of Pathology, Calicut Medical College
Source: https://commons.wikimedia.org/wiki/File:Leprosy_-_Lepromatous_leprosy_(LL)_10x.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
.mw-parser-output .messagebox{margin:4px 0;width:auto;border-collapse:collapse;border:2px solid var(--border-color-progressive,#6485d1);background-color:var(--background-color-neutral-subtle,#fbfcff);color:var(--color-base,#202122);box-sizing:border-box;border-inline-start-width:8px}.mw-parser-output .messagebox.mbox-small{font-size:88%;line-height:1.25em}.mw-parser-output .mbox-warning,.mw-parser-output .mbox-speedy{border:2px solid var(--border-color-error,#b22222);background:var(--background-color-error-subtle,#ffdbdb);border-inline-start-width:8px}.mw-parser-output .mbox-serious,.mw-parser-output .mbox-delete,.mw-parser-output .mbox-stop{border:2px solid var(--border-color-error,#b22222);border-inline-start-width:8px}.mw-parser-output .mbox-issue,.mw-parser-output .mbox-content{border:2px solid #f28500;background:var(--background-color-warning-subtle,#ffe);border-inline-start-width:8px}.mw-parser-output .mbox-query,.mw-parser-output .mbox-style{border:2px solid #f4c430;background:var(--background-color-warning-subtle,#ffe);border-inline-start-width:8px}.mw-parser-output .mbox-shit{border:2px solid #960;border-inline-start-width:8px}.mw-parser-output .mbox-license{border:2px solid #88a;border-inline-start-width:initial}.mw-parser-output .mbox-legal{border:2px solid var(--border-color-notice,#666);background:var(--background-color-base,#fff);border-inline-start-width:8px}.mw-parser-output .mbox-honor{border:2px solid #ca3;background:var(--background-color-warning-subtle,#fcf4db);border-inline-start-width:8px}.mw-parser-output .mbox-growth{border:2px solid #8d4;background:var(--background-color-success-subtle,#d5fdf4);border-inline-start-width:8px}.mw-parser-output .mbox-move{border:2px solid #93c;border-inline-start-width:8px}.mw-parser-output .mbox-protection,.mw-parser-output .mbox-message{border:2px solid var(--border-color-base,#aaa);border-inline-start-width:8px}.mw-parser-output .messagebox .mbox-text{border:none;padding:0.25em 0.9em;width:100%}.mw-parser-output .messagebox .mbox-image{border:none;padding-top:2px;padding-bottom:2px;padding-inline-start:0.9em;padding-inline-end:0;text-align:center}.mw-parser-output .messagebox .mbox-imageright{border:none;padding-top:2px;padding-bottom:2px;padding-inline-start:0;padding-inline-end:0.9em;text-align:center}.mw-parser-output .messagebox .mbox-empty-cell{border:none;padding:0;width:1px}.mw-parser-output .messagebox .mbox-invalid-type{text-align:center}@media(min-width:720px){.mw-parser-output .messagebox{margin:4px 10%}.mw-parser-output .messagebox.mbox-small{clear:right;float:right;margin:4px 0 4px 1em;width:238px}}body.skin--responsive .mw-parser-output table.messagebox img{max-width:none!important}            This work is  free  and may be used by anyone for any purpose. If you wish to   use this content  , you do not need to request permission as long as you follow any licensing requirements mentioned on this page.
 The Wikimedia Foundation has received an e-mail confirming that the copyright holder has approved publication under the terms mentioned on this page. This correspondence has been   reviewed   by a  Volunteer Response Team (VRT) member  and stored in our  permission archive . The correspondence is available to trusted volunteers as   ticket #2014102010001497  .
   If you have questions about the archived correspondence, please use the  VRT noticeboard . 
 Ticket link:  https://ticket.wikimedia.org/otrs/index.pl?Action=AgentTicketZoom&amp;TicketNumber=2014102010001497  
  Find other files from the same ticket: Creative Commons Attribution-Share Alike 4.0
Changes: Keep overview as source-reported lepromatous leprosy.
SHA-256: 14d5185bce71bea7b04205396f5358677a63de32fb4d13bdfe8b5a484c3397f3

## app-plate-044 — Lepromatous leprosy
Creator/authors: Department of Pathology, Calicut Medical College
Source: https://commons.wikimedia.org/wiki/File:Leprosy_-_Lepromatous_leprosy_(LL)_40x.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
.mw-parser-output .messagebox{margin:4px 0;width:auto;border-collapse:collapse;border:2px solid var(--border-color-progressive,#6485d1);background-color:var(--background-color-neutral-subtle,#fbfcff);color:var(--color-base,#202122);box-sizing:border-box;border-inline-start-width:8px}.mw-parser-output .messagebox.mbox-small{font-size:88%;line-height:1.25em}.mw-parser-output .mbox-warning,.mw-parser-output .mbox-speedy{border:2px solid var(--border-color-error,#b22222);background:var(--background-color-error-subtle,#ffdbdb);border-inline-start-width:8px}.mw-parser-output .mbox-serious,.mw-parser-output .mbox-delete,.mw-parser-output .mbox-stop{border:2px solid var(--border-color-error,#b22222);border-inline-start-width:8px}.mw-parser-output .mbox-issue,.mw-parser-output .mbox-content{border:2px solid #f28500;background:var(--background-color-warning-subtle,#ffe);border-inline-start-width:8px}.mw-parser-output .mbox-query,.mw-parser-output .mbox-style{border:2px solid #f4c430;background:var(--background-color-warning-subtle,#ffe);border-inline-start-width:8px}.mw-parser-output .mbox-shit{border:2px solid #960;border-inline-start-width:8px}.mw-parser-output .mbox-license{border:2px solid #88a;border-inline-start-width:initial}.mw-parser-output .mbox-legal{border:2px solid var(--border-color-notice,#666);background:var(--background-color-base,#fff);border-inline-start-width:8px}.mw-parser-output .mbox-honor{border:2px solid #ca3;background:var(--background-color-warning-subtle,#fcf4db);border-inline-start-width:8px}.mw-parser-output .mbox-growth{border:2px solid #8d4;background:var(--background-color-success-subtle,#d5fdf4);border-inline-start-width:8px}.mw-parser-output .mbox-move{border:2px solid #93c;border-inline-start-width:8px}.mw-parser-output .mbox-protection,.mw-parser-output .mbox-message{border:2px solid var(--border-color-base,#aaa);border-inline-start-width:8px}.mw-parser-output .messagebox .mbox-text{border:none;padding:0.25em 0.9em;width:100%}.mw-parser-output .messagebox .mbox-image{border:none;padding-top:2px;padding-bottom:2px;padding-inline-start:0.9em;padding-inline-end:0;text-align:center}.mw-parser-output .messagebox .mbox-imageright{border:none;padding-top:2px;padding-bottom:2px;padding-inline-start:0;padding-inline-end:0.9em;text-align:center}.mw-parser-output .messagebox .mbox-empty-cell{border:none;padding:0;width:1px}.mw-parser-output .messagebox .mbox-invalid-type{text-align:center}@media(min-width:720px){.mw-parser-output .messagebox{margin:4px 10%}.mw-parser-output .messagebox.mbox-small{clear:right;float:right;margin:4px 0 4px 1em;width:238px}}body.skin--responsive .mw-parser-output table.messagebox img{max-width:none!important}            This work is  free  and may be used by anyone for any purpose. If you wish to   use this content  , you do not need to request permission as long as you follow any licensing requirements mentioned on this page.
 The Wikimedia Foundation has received an e-mail confirming that the copyright holder has approved publication under the terms mentioned on this page. This correspondence has been   reviewed   by a  Volunteer Response Team (VRT) member  and stored in our  permission archive . The correspondence is available to trusted volunteers as   ticket #2014102010001497  .
   If you have questions about the archived correspondence, please use the  VRT noticeboard . 
 Ticket link:  https://ticket.wikimedia.org/otrs/index.pl?Action=AgentTicketZoom&amp;TicketNumber=2014102010001497  
  Find other files from the same ticket: Creative Commons Attribution-Share Alike 4.0
Changes: Keep detail paired with overview.
SHA-256: 081bf04e3d70b73f810f7c0dcfc155612f65b2635f2de39f33b2af7b15629424

## app-plate-045 — Tuberculoid leprosy
Creator/authors: Department of Pathology, Calicut Medical College
Source: https://commons.wikimedia.org/wiki/File:Leprosy_-_Tuberculoid_(TT)_-_1.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
.mw-parser-output .messagebox{margin:4px 0;width:auto;border-collapse:collapse;border:2px solid var(--border-color-progressive,#6485d1);background-color:var(--background-color-neutral-subtle,#fbfcff);color:var(--color-base,#202122);box-sizing:border-box;border-inline-start-width:8px}.mw-parser-output .messagebox.mbox-small{font-size:88%;line-height:1.25em}.mw-parser-output .mbox-warning,.mw-parser-output .mbox-speedy{border:2px solid var(--border-color-error,#b22222);background:var(--background-color-error-subtle,#ffdbdb);border-inline-start-width:8px}.mw-parser-output .mbox-serious,.mw-parser-output .mbox-delete,.mw-parser-output .mbox-stop{border:2px solid var(--border-color-error,#b22222);border-inline-start-width:8px}.mw-parser-output .mbox-issue,.mw-parser-output .mbox-content{border:2px solid #f28500;background:var(--background-color-warning-subtle,#ffe);border-inline-start-width:8px}.mw-parser-output .mbox-query,.mw-parser-output .mbox-style{border:2px solid #f4c430;background:var(--background-color-warning-subtle,#ffe);border-inline-start-width:8px}.mw-parser-output .mbox-shit{border:2px solid #960;border-inline-start-width:8px}.mw-parser-output .mbox-license{border:2px solid #88a;border-inline-start-width:initial}.mw-parser-output .mbox-legal{border:2px solid var(--border-color-notice,#666);background:var(--background-color-base,#fff);border-inline-start-width:8px}.mw-parser-output .mbox-honor{border:2px solid #ca3;background:var(--background-color-warning-subtle,#fcf4db);border-inline-start-width:8px}.mw-parser-output .mbox-growth{border:2px solid #8d4;background:var(--background-color-success-subtle,#d5fdf4);border-inline-start-width:8px}.mw-parser-output .mbox-move{border:2px solid #93c;border-inline-start-width:8px}.mw-parser-output .mbox-protection,.mw-parser-output .mbox-message{border:2px solid var(--border-color-base,#aaa);border-inline-start-width:8px}.mw-parser-output .messagebox .mbox-text{border:none;padding:0.25em 0.9em;width:100%}.mw-parser-output .messagebox .mbox-image{border:none;padding-top:2px;padding-bottom:2px;padding-inline-start:0.9em;padding-inline-end:0;text-align:center}.mw-parser-output .messagebox .mbox-imageright{border:none;padding-top:2px;padding-bottom:2px;padding-inline-start:0;padding-inline-end:0.9em;text-align:center}.mw-parser-output .messagebox .mbox-empty-cell{border:none;padding:0;width:1px}.mw-parser-output .messagebox .mbox-invalid-type{text-align:center}@media(min-width:720px){.mw-parser-output .messagebox{margin:4px 10%}.mw-parser-output .messagebox.mbox-small{clear:right;float:right;margin:4px 0 4px 1em;width:238px}}body.skin--responsive .mw-parser-output table.messagebox img{max-width:none!important}            This work is  free  and may be used by anyone for any purpose. If you wish to   use this content  , you do not need to request permission as long as you follow any licensing requirements mentioned on this page.
 The Wikimedia Foundation has received an e-mail confirming that the copyright holder has approved publication under the terms mentioned on this page. This correspondence has been   reviewed   by a  Volunteer Response Team (VRT) member  and stored in our  permission archive . The correspondence is available to trusted volunteers as   ticket #2014102010001497  .
   If you have questions about the archived correspondence, please use the  VRT noticeboard . 
 Ticket link:  https://ticket.wikimedia.org/otrs/index.pl?Action=AgentTicketZoom&amp;TicketNumber=2014102010001497  
  Find other files from the same ticket: Creative Commons Attribution-Share Alike 4.0
Changes: Keep only as secondary overview; prefer prior-035 for cleaner subtype-labelled image.
SHA-256: 9b44a72031160a2b607f77ddfd7928b28bfdb932c1a4ae1f6ffbca2ada4f6b18

## prior-035 — Tuberculoid leprosy
Creator/authors: Department of Pathology, Calicut Medical College
Source: https://commons.wikimedia.org/wiki/File:Leprosy_-_Borderline_Tuberculoid_(BT)_-_1.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
.mw-parser-output .messagebox{margin:4px 0;width:auto;border-collapse:collapse;border:2px solid var(--border-color-progressive,#6485d1);background-color:var(--background-color-neutral-subtle,#fbfcff);color:var(--color-base,#202122);box-sizing:border-box;border-inline-start-width:8px}.mw-parser-output .messagebox.mbox-small{font-size:88%;line-height:1.25em}.mw-parser-output .mbox-warning,.mw-parser-output .mbox-speedy{border:2px solid var(--border-color-error,#b22222);background:var(--background-color-error-subtle,#ffdbdb);border-inline-start-width:8px}.mw-parser-output .mbox-serious,.mw-parser-output .mbox-delete,.mw-parser-output .mbox-stop{border:2px solid var(--border-color-error,#b22222);border-inline-start-width:8px}.mw-parser-output .mbox-issue,.mw-parser-output .mbox-content{border:2px solid #f28500;background:var(--background-color-warning-subtle,#ffe);border-inline-start-width:8px}.mw-parser-output .mbox-query,.mw-parser-output .mbox-style{border:2px solid #f4c430;background:var(--background-color-warning-subtle,#ffe);border-inline-start-width:8px}.mw-parser-output .mbox-shit{border:2px solid #960;border-inline-start-width:8px}.mw-parser-output .mbox-license{border:2px solid #88a;border-inline-start-width:initial}.mw-parser-output .mbox-legal{border:2px solid var(--border-color-notice,#666);background:var(--background-color-base,#fff);border-inline-start-width:8px}.mw-parser-output .mbox-honor{border:2px solid #ca3;background:var(--background-color-warning-subtle,#fcf4db);border-inline-start-width:8px}.mw-parser-output .mbox-growth{border:2px solid #8d4;background:var(--background-color-success-subtle,#d5fdf4);border-inline-start-width:8px}.mw-parser-output .mbox-move{border:2px solid #93c;border-inline-start-width:8px}.mw-parser-output .mbox-protection,.mw-parser-output .mbox-message{border:2px solid var(--border-color-base,#aaa);border-inline-start-width:8px}.mw-parser-output .messagebox .mbox-text{border:none;padding:0.25em 0.9em;width:100%}.mw-parser-output .messagebox .mbox-image{border:none;padding-top:2px;padding-bottom:2px;padding-inline-start:0.9em;padding-inline-end:0;text-align:center}.mw-parser-output .messagebox .mbox-imageright{border:none;padding-top:2px;padding-bottom:2px;padding-inline-start:0;padding-inline-end:0.9em;text-align:center}.mw-parser-output .messagebox .mbox-empty-cell{border:none;padding:0;width:1px}.mw-parser-output .messagebox .mbox-invalid-type{text-align:center}@media(min-width:720px){.mw-parser-output .messagebox{margin:4px 10%}.mw-parser-output .messagebox.mbox-small{clear:right;float:right;margin:4px 0 4px 1em;width:238px}}body.skin--responsive .mw-parser-output table.messagebox img{max-width:none!important}            This work is  free  and may be used by anyone for any purpose. If you wish to   use this content  , you do not need to request permission as long as you follow any licensing requirements mentioned on this page.
 The Wikimedia Foundation has received an e-mail confirming that the copyright holder has approved publication under the terms mentioned on this page. This correspondence has been   reviewed   by a  Volunteer Response Team (VRT) member  and stored in our  permission archive . The correspondence is available to trusted volunteers as   ticket #2014102010001497  .
   If you have questions about the archived correspondence, please use the  VRT noticeboard . 
 Ticket link:  https://ticket.wikimedia.org/otrs/index.pl?Action=AgentTicketZoom&amp;TicketNumber=2014102010001497  
  Find other files from the same ticket: Creative Commons Attribution-Share Alike 4.0
Changes: Relabel 'Borderline tuberculoid leprosy, H&E' exactly as source object title.
SHA-256: 7aa34e1411b8ef2296fe2370d7dc067fdf812dff4b2dd11981c346deb4f889e2

## app-plate-046 — Necrotizing soft-tissue infection pattern
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Necrotizing_fasciitis_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep source-reported necrotizing fasciitis pattern.
SHA-256: 940d833ebdc317aae4d189494800b8c531f7a7858b2cb17e6a813754fa79116e

## app-plate-047 — Necrotizing soft-tissue infection pattern
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Necrotizing_fasciitis_-_high_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep additional field with same-specimen disclosure.
SHA-256: 325c81e164ecd3e0802c2bd5b473eff7b21a876dac62f078b942fdd574ef2991

## v03-037-cdc-phil-12537 — Hair-shaft fungal preparations
Creator/authors: CDC / Dr. Lucille K. Georg
Source: https://phil.cdc.gov/Details.aspx?pid=12537
License: Public domain — https://phil.cdc.gov/Details.aspx?pid=12537
None - This image is in the public domain and thus free of any copyright restrictions.
Changes: Keep as CDC source-reported T. tonsurans endothrix preparation.
SHA-256: e454cd91df382e9964a3272addcf8c1d7c43cd847d137c97cf1fa5cb514bf06f

## v03-037-pmc12804606-fig2 — Hair-shaft fungal preparations
Creator/authors: Shah MM, Cheema KS, Feng AS, Rieger KE, Bae GH.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12804606/
License: CC BY 4.0 — http://creativecommons.org/licenses/by/4.0/
This is an open access article under the CC BY license (http://creativecommons.org/licenses/by/4.0/).
Changes: {'source_sha256': 'f64ed606c2f2a0669f568c55fec9982988cb1d7ae86c91df6e7788e5712c6d93', 'source_dimensions': [719, 376], 'crop_box_pixels': [236, 0, 719, 376], 'derivative_sha256': '15e082fdec6ed4042b4a5b70fc8e4f7cc8e5fbbc69b6701071bc1cf26af4ab5b', 'derivative_dimensions': [483, 376], 'changes': 'Rectangular panel crop only; no resampling, synthetic detail, recoloring or tissue-pixel changes.'}
SHA-256: 15e082fdec6ed4042b4a5b70fc8e4f7cc8e5fbbc69b6701071bc1cf26af4ab5b

## v03-038-pmc9391514-fig2 — Hyphae, Candida and Malassezia
Creator/authors: Cortez JL, Tan SY, Abelman R, Chin-Hong P, McCalmont TH, Fox L, Haemel A.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9391514/
License: CC BY 4.0 — http://creativecommons.org/licenses/by/4.0/
This is an open access article under the CC BY license (http://creativecommons.org/licenses/by/4.0/).
Changes: Label 'Deep cutaneous candidiasis: H&E A, PASd B' as a supplemental Candida tissue example. For direct hyphae/Candida/Malassezia preparations retain app-plate-049.
SHA-256: 38bb16e2042ce79e0056127c6c456670e8438fc3acc732549c78422a42d1c066

## v03-039-pmc12496546-ccr371147-fig-0002 — Deep fungal morphology: grains, muriform cells and hyphae
Creator/authors: Elisha Shrestha, Anupa Sharma, Manisha Gartaula, Aniket Basnet
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12496546/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ This is an open access article under the terms of the http://creativecommons.org/licenses/by/4.0/ License, which permits use, distribution and reproduction in any medium, provided the original work is properly cited.
Changes: Label chromoblastomycosis sclerotic bodies, a subset of deep fungal morphology.
SHA-256: 90fbb1018e4217adf1301f76c784918a8f2c48cde436917ce0939a3b3fdd5197

## v03-040-pmc11179679-fig2 — Systemic fungal yeasts: a morphology practical
Creator/authors: Cortez-Vila JA, Figueroa-Basurto CI, Lacy-Niebla RM, Arenas R, Vega-Memije ME.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11179679/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep specific histoplasmosis panel assignment; do not call encapsulated cryptococci or broad-based budding fungi.
SHA-256: 5546cc0cc5749f63dd27a8d83afd1d2b5f3992b8913491c4efd6846ab3d61625

## v03-040-pmc11179679-fig3 — Systemic fungal yeasts: a morphology practical
Creator/authors: Cortez-Vila JA, Figueroa-Basurto CI, Lacy-Niebla RM, Arenas R, Vega-Memije ME.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11179679/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Label histoplasmosis GMS; no species confirmation solely from this field.
SHA-256: 98135770cf837347ef00a6712697871548abe2a7346c02ab666f6d68ba1e1015

## app-plate-052 — Androgenetic alopecia
Creator/authors: ['Fernando Pinedo-Moraleda', 'Belén Tristán-Martín', 'Giulia Greta Dradi']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep as androgenetic miniaturization comparison; preserve vertical/horizontal panel identities.
SHA-256: 2515fdbb1404159a82854c914340da53d6c9e77ccc54e36fa644d9904c83e366

## app-plate-143 — Androgenetic alopecia
Creator/authors: Anais Brasileiros de Dermatologia Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11962920/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Retain for permitted noncommercial comparison; CC BY alternative is app-plate-052.
SHA-256: 532d0ee15de325a3d1108c8ec410b15b131c7306dbeb824c21b216ea09d548b6

## v03-041-pmc11962920-fig0025 — Androgenetic alopecia
Creator/authors: Cortez GL, Hassun K, Linhares LRP, Florenço V, Pinheiro MVB, Nascimento MMD.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11962920/
License: CC BY 4.0 — http://creativecommons.org/licenses/by/4.0/
This is an open access article under the CC BY license (http://creativecommons.org/licenses/by/4.0/).
Changes: Keep male androgenetic miniaturization and preserve exact source quantitative description as source-reported only.
SHA-256: 81b8d758afd7b6083478ca3707e7137b42bcc986b441e54c70bdd90f77097016

## app-plate-053 — Telogen effluvium
Creator/authors: ['Fernando Pinedo-Moraleda', 'Belén Tristán-Martín', 'Giulia Greta Dradi']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Use source-reported telogen effluvium; state the inference requires quantified follicles and clinical context.
SHA-256: fca16c30023ec7567fd24543902a3609fc5717dc603601d82cfb27b586d6853c

## app-plate-054 — Alopecia areata
Creator/authors: ['Fernando Pinedo-Moraleda', 'Belén Tristán-Martín', 'Giulia Greta Dradi']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep panels labeled and allow full-resolution zoom; do not imply every stage has dense peribulbar inflammation.
SHA-256: 83c85a4a48fd95af61db01d1dd201274b576f5aebe48b866d2210e9e660f7ce5

## app-plate-144 — Alopecia areata
Creator/authors: Cosimo Misciali et al. (IRCCS Azienda Ospedaliero-Universitaria di Bologna)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13605222/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Label miniaturization/catagen shift with mild inflammation; prefer app-plate-054 for demonstrating bulb inflammation.
SHA-256: 12c5f97e2c41f4562baf587a1d62a53ce9bde56f4c6e9a06751c0ff0c8ea8f1c

## v03-043-pmc4124686-f2 — Alopecia areata
Creator/authors: Meshi Paz et al. (JAAD Case Reports, CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13251494/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep source-reported AA with miniaturization/inflammation, not claimed dense classic swarm. Prefer app-plate-054 for larger detail.
SHA-256: 3d28af6feca14e7bcc596f9813cc0b9afb6e9fe4d93bb090f4d969e3bdd71b11

## app-plate-055 — Trichotillomania
Creator/authors: ['Fernando Pinedo-Moraleda', 'Belén Tristán-Martín', 'Giulia Greta Dradi']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep for source-reported trichotillomania morphology, with shaft distortion/trichomalacia labels.
SHA-256: 17487a60c718cf4221fbec72aa948f9973b95148e172f019aed121a8f547a8c9

## app-plate-145 — Trichotillomania
Creator/authors: Fernando Pinedo-Moraleda; Belén Tristán-Martín; Giulia Greta Dradi; Stamatis Gregoriou
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Label catagen predominance rather than claim visible classic trichomalacia; use app-plate-055 for damaged shafts.
SHA-256: 40d6c03c2dfda41cdffd76819dadd2e17bdee31ad09f3322e96b583567403253

## v03-044-pmc6743397-f4 — Trichotillomania
Creator/authors: Fernando Pinedo-Moraleda; Belén Tristán-Martín; Giulia Greta Dradi; Stamatis Gregoriou
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep source-reported trichotillomania within permitted personal educational use; app-plate-055 is CC BY alternative.
SHA-256: 4cd49aa0571ab152b6c48864c574c3d72cc54acbf5faa00ca2f3d2eb50b4ca6e

## app-plate-056 — Discoid lupus erythematosus of the scalp
Creator/authors: ['Fernando Pinedo-Moraleda', 'Belén Tristán-Martín', 'Giulia Greta Dradi']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep lupus/DLE-associated scalp morphology with qualifier that c/d lack fibrosis; do not infer DIF, mucin stain or scarring not actually shown.
SHA-256: 7931dcb1b8aa9e643e08e2f25cba74e18ed2c8359856ccbac3ebc87cdc018b17

## app-plate-146 — Discoid lupus erythematosus of the scalp
Creator/authors: Alexander Muacevic; John R Adler; María Paula Muñoz; Cindy Lorena Caceres; Camilo Morales
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13157288/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep for DLE scalp morphology within noncommercial rights; do not claim DIF or mucin stain.
SHA-256: 8331bca1cb4feed37190334ec83b69825fa0ecb7ceca89dfa04c723889a3d0cc

## app-plate-057 — Lichen planopilaris / frontal fibrosing alopecia pattern
Creator/authors: ['Fernando Pinedo-Moraleda', 'Belén Tristán-Martín', 'Giulia Greta Dradi']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Label LPP morphology, noting FFA shares the pattern and needs clinical distribution.
SHA-256: a2092d37352781ffb4332b9323199fa3e1f46a56aadc2b2b922868d50101624b

## app-plate-147 — Lichen planopilaris / frontal fibrosing alopecia pattern
Creator/authors: Donna M. Cummins; Iskander H. Chaudhry; Matthew Harries; Michal Tomcik
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8698437/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep as LPP-pattern histology; do not make an image-only FFA diagnosis.
SHA-256: 20254aba3ebc7762e510ea20d320842cdd95a0614b9a054faaa6ae5a42ed3832

## v03-046-pmc13520623-fig1 — Lichen planopilaris / frontal fibrosing alopecia pattern
Creator/authors: Farah M, Zarabian N, Ali M, Zahn J, Friedman A.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13520623/
License: CC BY 4.0 — http://creativecommons.org/licenses/by/4.0/
This is an open access article under the CC BY license (http://creativecommons.org/licenses/by/4.0/).
Changes: Label early LPP source-reported, avoid strengthening findings to dense fibrosis or FFA.
SHA-256: 9d4ebd22c5059641ab1999a5f25a2fed651c5445a35f1393e9c1c7fd6c08714e

## app-plate-058 — Central centrifugal cicatricial alopecia
Creator/authors: ['Fernando Pinedo-Moraleda', 'Belén Tristán-Martín', 'Giulia Greta Dradi']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep as source-reported CCCA, identifying fibroplasia and eccentric wall change.
SHA-256: d24679eeca79c227d20f5b52ccd3d3dc3b955a85be27a1100f19454134df4e3d

## prior-047 — Central centrifugal cicatricial alopecia
Creator/authors: Christina Tolete, Adam Friedman, Joaquin Calderon, Leonardo Tjahjono
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12887729/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ This is an open access article under the CC BY license (http://creativecommons.org/licenses/by/4.0/).
Changes: Keep scalp CCCA diagnosis with exact caption; provide zoom to distinguish fibrosis/inner-root-sheath changes.
SHA-256: ebde81eae5d2cc7598eca730fa1f24aea1458ad894bddc9428e8ddb5eb2c3dd0

## app-plate-059 — Follicular mucinosis
Creator/authors: ['Fernando Pinedo-Moraleda', 'Belén Tristán-Martín', 'Giulia Greta Dradi']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Use follicular mucinosis pattern only; reserve etiologic diagnosis for clinicopathologic workup.
SHA-256: e1ec5136d0db6ac65482233072d3173816be36da68396d527ecb9c36153c239d

## app-plate-060 — Folliculitis decalvans
Creator/authors: ['Fernando Pinedo-Moraleda', 'Belén Tristán-Martín', 'Giulia Greta Dradi']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep labeled vertical FD histology; do not infer organism identity.
SHA-256: ebed2cea469246a60834e10abbf0a7ccb38f4c9dc9772c0f23ad7f53068a3fca

## app-plate-148 — Folliculitis decalvans
Creator/authors: Cosimo Misciali et al.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13605222/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep with source-reported diagnosis and morphology-specific explanation.
SHA-256: 585a79295eda0fe7a6301be79acf731acb76210a4cb51bcb9b09190d944a2afb

## v03-049-pmc12830022-ijd.ijd-1064-23-f005 — Folliculitis decalvans
Creator/authors: Anna Carolina Miola; Paulo Muller Ramos; Hélio Amante Miot
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10334357/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Label FD-LPP overlap; for classic FD slot use app-plate-060 rather than this overlap case.
SHA-256: c2f7d6562c02e3e5a2111af55fe5f63a126d647879dae16239c4698c841097d5

## v03-049-pmc12830022-ijd.ijd-1064-23-f006 — Folliculitis decalvans
Creator/authors: Donna M. Cummins; Iskander H. Chaudhry; Matthew Harries; Michal Tomcik
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8698437/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Label FD-LPP overlap chronic scarring phase; prefer source-verified pure FD for core case.
SHA-256: 7bd6c8bf8b3d942020444f9f5c2d3a21e514103306bf499e60fe128be842f988

## v03-049-pmc12830022-ijd.ijd-1064-23-f008 — Folliculitis decalvans
Creator/authors: Donna M. Cummins; Iskander H. Chaudhry; Matthew Harries; Michal Tomcik
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8698437/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Label scarred follicular units in FD-LPP overlap; not standalone classic FD diagnosis.
SHA-256: a70e259e2414d865123bac0b959819645cffff9c94a571df9dbd1160f2ed5288

## app-plate-149 — Squamous cell carcinoma in situ
Creator/authors: ['Darlene Diep', 'Antoanella Calame', 'Philip R Cohen']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8575325/
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep as a morphologic pitfall and preserve source caption; avoid asserting every panel independently shows classic full-thickness atypia.
SHA-256: d3e7aaac0cd5805e92033d3a166df24e5e18098458f672061491790af7455436

## app-plate-061 — Squamous cell carcinoma in situ
Creator/authors: ['Peter J Kobalka', 'Jean-Paul Abboud', 'Xiaoyan Liao', 'Karra Jones', 'Bradford W Lee', 'Bobby S Korn', 'Don O Kikkawa', 'Jonathan H Lin']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4581440/
License: CC0 — http://creativecommons.org/licenses/by/4.0/
Open Access This article is distributed under the terms of the Creative Commons Attribution 4.0 International License ( http://creativecommons.org/licenses/by/4.0/ ), which permits unrestricted use, distribution, and reproduction in any medium, provided you give appropriate credit to the original author(s) and the source, provide a link to the Creative Commons license, and indicate if changes were made. The Creative Commons Public Domain Dedication waiver ( http://creativecommons.org/publicdomain/zero/1.0/ ) applies to the data made available in this article, unless otherwise stated.
Changes: {'source_sha256': '3b06fa00c93c8355647ea25dbcfe89e6d4ed3b9b01807a7f26f176e53b3976dc', 'source_dimensions': [567, 436], 'crop_box_pixels': [0, 0, 282, 436], 'derivative_sha256': '702f04ca7731f44e5d80f42385035c121b9adf8f7f798e06694e5e40678c7c3a', 'derivative_dimensions': [282, 436], 'changes': 'Rectangular panel crop only; no resampling, synthetic detail, recoloring or tissue-pixel changes.'}
SHA-256: 702f04ca7731f44e5d80f42385035c121b9adf8f7f798e06694e5e40678c7c3a

## prior-050 — Squamous cell carcinoma in situ
Creator/authors: Mikael Häggström ,  M.D.   Author info   -  Reusing images  - Conflicts of interest:   None  
 Mikael Häggström ,  M.D.   Consent note : Consent from the patient or patient's relatives is regarded as redundant, because of absence of identifiable features ( List of HIPAA identifiers ) in the media and case information ( See also HIPAA case reports guidance ).
Source: https://commons.wikimedia.org/wiki/File:Micrograph_of_squamous_cell_carcinoma_in_situ_(original).jpg
License: CC0 — http://creativecommons.org/publicdomain/zero/1.0/deed.en
 Creative Commons Zero, Public Domain Dedication
Changes: Keep with tissue-only border crop/zoom; no source-pixel comparison available.
SHA-256: 1b0c53ad812c5ec9b861c7bfb3ec9b2e5fb0b842455cf408bf146c3da0a875e7

## app-plate-062 — Crateriform squamous carcinoma
Creator/authors: ['Kong-Bing Tan', 'Sze-Hwa Tan', 'Derrick Chen-Wee Aw', 'Huma Jaffar', 'Thiam-Chye Lim', 'Shu-Jin Lee', 'Yoke-Sun Lee']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC3708441/
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0/
This is an open access article distributed under the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep precise crateriform SCC label; do not relabel benign keratoacanthoma.
SHA-256: cdabf28669643bce42e0649678eb8754fa2ee5999272a3a78cc8176231ac810a

## app-plate-063 — Nodular basal cell carcinoma
Creator/authors: Biomedicines Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC5744095/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep nodular/solid BCC morphology and state eyelid origin.
SHA-256: e416c1e79eda021cb1b1388b10e0cf79ed96e37fb8160b83438c2de72650e825

## prior-052 — Nodular basal cell carcinoma
Creator/authors: Mikael Häggström ,  M.D.   Author info   -  Reusing images  - Conflicts of interest:   None  
 Mikael Häggström ,  M.D.   Consent note : Consent from the patient or patient's relatives is regarded as redundant, because of absence of identifiable features ( List of HIPAA identifiers ) in the media and case information ( See also HIPAA case reports guidance ).
Source: https://commons.wikimedia.org/wiki/File:Nodular_basal_cell_cancer_with_cleft_(original).jpg
License: CC0 — http://creativecommons.org/publicdomain/zero/1.0/deed.en
 Creative Commons Zero, Public Domain Dedication
Changes: Keep with zoom or border crop; independent dermatopathology review pending.
SHA-256: e222a3da5128517bf8633bd53afb05f9f77173d619de0a39e0ef33041a6e7e0c

## app-plate-064 — Fibroepithelioma of Pinkus
Creator/authors: JAAD Case Reports Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10589474/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep with source-matched figure 3, and zoom for cytology.
SHA-256: 04f06fb301af9f890c5564d108ee6cdabb837733b34e041d14597df3ee63157f

## app-plate-150 — Fibroepithelioma of Pinkus
Creator/authors: Nicole Baldin; Gabriela Galvão Santos; Paulo Ricardo Martins Souza; Laura Luzzatto
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9263628/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep as explicitly Pinkus component/detail, not whole-lesion pure Pinkus assertion.
SHA-256: cc57724140dbb8c30b9b2e6d6249d82d99cbbb181c37ac782843ed54460eeb54

## prior-053 — Fibroepithelioma of Pinkus
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13274434/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: {'source_sha256': '4780132ab6bc5ee3ecab18629cf1a6093fb5ac65771625bd3a6d0a7be8518d7a', 'source_dimensions': [750, 362], 'crop_box_pixels': [489, 0, 750, 362], 'derivative_sha256': 'c837f413f7027807cf2ff6297fef2acd9b8676d1f3176d614dd32a93823ca832', 'derivative_dimensions': [261, 362], 'changes': 'Rectangular panel crop only; no resampling, synthetic detail, recoloring or tissue-pixel changes.'}
SHA-256: c837f413f7027807cf2ff6297fef2acd9b8676d1f3176d614dd32a93823ca832

## app-plate-065 — Squamous papilloma
Creator/authors: Open-Access Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12293905/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep eyelid papilloma label; do not infer HPV genotype.
SHA-256: bec6d513426013a600a484704e23e9c99a5a6e3d5a9391a66c1a50e46ce34a97

## app-plate-066 — Inverted follicular keratosis
Creator/authors: ['Kong-Bing Tan', 'Sze-Hwa Tan', 'Derrick Chen-Wee Aw', 'Huma Jaffar', 'Thiam-Chye Lim', 'Shu-Jin Lee', 'Yoke-Sun Lee']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC3708441/
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0/
This is an open access article distributed under the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep as squamous-eddy detail; pair with source-verified overview if needed.
SHA-256: c6bd0403a1542284c6473d08827083c56c8840442c97ac96ddfc5ab04cb9c61d

## app-plate-151 — Inverted follicular keratosis
Creator/authors: Alexander Muacevic; John R Adler; Haifa A Alfalah; Halah O Alamawi; Hamad J Aldhafiri; Alanood M Alharthi
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11848229/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep IFK overview paired with app-plate-066 squamous-eddy detail.
SHA-256: 04da75ccc0c4c35719a9a7e119f85ea7da32ddd81de308f496cd658e31b33992

## prior-055 — Inverted follicular keratosis
Creator/authors: Ed Uthman  from Houston, TX, USA
Source: https://commons.wikimedia.org/wiki/File:Inverted_follicular_keratosis_-_Low_and_high_magnification.jpg
License: CC BY 2.0 — https://creativecommons.org/licenses/by/2.0
 Creative Commons Attribution 2.0
Changes: Keep morphology comparison; source-pixel download unavailable.
SHA-256: 422d1ebb534da3873570a7ef35d490e53d35acfcaa47dac783827ea1dc1aa56b

## app-plate-067 — Porokeratosis
Creator/authors: ['Abdullah Alakeel', 'Sakhr Dawari', 'Ahmed Alhumidi', 'Khalid Alekrish']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10257344/
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep source-reported porokeratosis; avoid subtype inference.
SHA-256: 4580780c9c71f55166772bc6ad3639d1404592fed49da06fd7bffd11e5f7eca2

## prior-056 — Porokeratosis
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Porokeratosis_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep porokeratosis pattern label with clinical-subtype caveat.
SHA-256: 95167f9e84bf5752de6d80e860aa2b32441f0e6adbbe9dde23ca9f0c7e4f9cb0

## app-plate-068 — Epidermolytic hyperkeratosis pattern
Creator/authors: Erich M. Gaertner
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC3135235/
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0/
https://creativecommons.org/licenses/by/3.0/ This is an open access article distributed under the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep pattern label; do not infer genetic epidermolytic ichthyosis.
SHA-256: 61106656df13a3b8d0d7e371b4d13bff1ca67c01293e0aa9ad4794a8de5b21d5

## app-plate-152 — Epidermolytic hyperkeratosis pattern
Creator/authors: ['Marcos Takeyoshi Hayashida', 'Grasiela Lissa Mitsui', 'Natalia Ivanoff dos Reis', 'Giovana Fantinato', 'Domingos Jordão Neto', 'Ana Maria da Cunha Mercante']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4689080/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an Open Access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep as epidermolytic pattern and identify detail panel B. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: aabcedb6d1f1aada9c2e4285f287c27519710477ce86325c018d6ef78aa2d83f

## app-plate-069 — Epidermal inclusion cyst
Creator/authors: ['Mihaela Pertea', 'Oxana Madalina Grosu', 'Alexandru Filip', 'Dan Cristian Moraru', 'Stefana Luca', 'Madalina-Cristina Fotea', 'Sorinel Lunca', 'Doinita Olinici', 'Vladimir Poroch', 'Claudiu Carp', 'Bogdan Veliceasa']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10046979/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep existing panel identity and stain label; restrict observed claims to the included panel. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: 2b0ee3ddb5c979ba7960cab7f7fb585a74a05ba29862c5600021133a1b2c3e9f

## app-plate-153 — Epidermal inclusion cyst
Creator/authors: ['Andres F Correa', 'Bishoy A Gayed', 'Mitchell E Tublin', 'Anil V Parwani', 'Jeffrey R Gingrich']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC3474240/
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0/
This is an open access article distributed under the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep as lining detail alongside overview; avoid claiming malignancy exclusion beyond selected field.
SHA-256: 2912bde84abe2a988be8c7182a1486ad444dbce45f8430069b5d60b8439a51a7

## prior-058 — Epidermal inclusion cyst
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Epidermal_inclusion_cyst_--_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep detail alongside overview, with source-reported diagnosis.
SHA-256: 03d8c09f7fa8f1741742954fe879203e1cc64a4e0e676706833d444a5acf4dde

## app-plate-070 — Trichilemmal (pilar) cyst
Creator/authors: Srinidhi Kasthurirengan, Senthil Murugan Pandurangan, Mahathi Neralla, Murugesan Krishnan, Bala J Gupta
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10238167/
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0/
https://creativecommons.org/licenses/by/3.0/ This is an open access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep trichilemmal cyst pattern; no malignant/proliferating inference.
SHA-256: 99c32ac429ce75bab3960b0f7aa1b77298dfcfe8f8de19120e962816e2de0f80

## prior-059 — Trichilemmal (pilar) cyst
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Trichilemmal_cyst_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep wall detail; not a proliferating tumor claim.
SHA-256: 4ecca83391d32cb9dd0fa4bb161e8c959568a7f2a799f31567dcd049e5e4a9d0

## app-plate-071 — Steatocystoma
Creator/authors: Dermatopathology (MDPI) Authors
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11587095/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep source-reported steatocystoma; avoid calling multiplex from one section.
SHA-256: 267706b1d1c22b7e1b6cf555771d659b7234956d09476c29a5f94d2315023364

## app-plate-154 — Steatocystoma
Creator/authors: Sean Lider; Chanel Mandap; Pavandeep Gill; Gürkan Kaya
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12551105/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep source-reported steatocystoma histology; no syndrome inference.
SHA-256: 80d8d8a07e518be50c7e6ee2c088e01177028e7931f626284a903d362345c94a

## prior-060 — Steatocystoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Steatocystoma_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep histology pattern; single field cannot establish multiplex.
SHA-256: f884473e005e0389e89d5889d84abdf748606323c20bfb663c9c1ab6e58ed83a

## app-plate-072 — Warty dyskeratoma
Creator/authors: Open-Access Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9140982/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep as warty dyskeratoma overview; require high-power detail to teach corps ronds/grains.
SHA-256: 578ad24defd5f742ccd5b218e70560239451f1bb0ae196e82e2bb5040bcec64e

## prior-061 — Warty dyskeratoma
Creator/authors: Ed Uthman  from Houston, TX, USA
Source: https://commons.wikimedia.org/wiki/File:Skin_Warty_Dyskeratoma_(4165783535).jpg
License: CC BY 2.0 — https://creativecommons.org/licenses/by/2.0
 Creative Commons Attribution 2.0
Changes: Keep after optional border crop, with no new morphological edits.
SHA-256: b607347ce27db3e6e5aefc3b82c459069cbf56b67bc890656a1edc045264edbb

## app-plate-073 — Pilomatricoma
Creator/authors: Mikael Häggström ,  M.D.   Author info   -  Reusing images  - Conflicts of interest:   None  
 Mikael Häggström ,  M.D.   Consent note : Consent from the patient or patient's relatives is regarded as redundant, because of absence of identifiable features ( List of HIPAA identifiers ) in the media and case information ( See also HIPAA case reports guidance ).
Source: https://commons.wikimedia.org/wiki/File:Histopathology_of_pilomatricoma,_low_magnification.jpg
License: CC0 — http://creativecommons.org/publicdomain/zero/1.0/deed.en
 Creative Commons Zero, Public Domain Dedication
Changes: Describe observed low-power overview rather than copy erroneous shared magnification text.
SHA-256: 78d52ab213f88d08affcafdc4126de5ceeb156b7e936d0bf23a676bd33fd4aa0

## app-plate-074 — Pilomatricoma
Creator/authors: Mikael Häggström ,  M.D.   Author info   -  Reusing images  - Conflicts of interest:   None  
 Mikael Häggström ,  M.D.   Consent note : Consent from the patient or patient's relatives is regarded as redundant, because of absence of identifiable features ( List of HIPAA identifiers ) in the media and case information ( See also HIPAA case reports guidance ).
Source: https://commons.wikimedia.org/wiki/File:Histopathology_of_pilomatricoma,_high_magnification.jpg
License: CC0 — http://creativecommons.org/publicdomain/zero/1.0/deed.en
 Creative Commons Zero, Public Domain Dedication
Changes: Keep unannotated detail; same-case independence not established.
SHA-256: e0c34f988721be4c2d3ec425453c7b59321082517e594cc54ab21dde55078816

## app-plate-155 — Pilomatricoma
Creator/authors: Y. Rosen, MD
Source: https://commons.wikimedia.org/wiki/File:Keratin_-_Pilomatricoma.jpg
License: CC BY-SA 2.0 — https://creativecommons.org/licenses/by-sa/2.0
 Creative Commons Attribution-Share Alike 2.0
Changes: Use as reaction detail, paired with app-plate-073/074; not standalone tumor architecture.
SHA-256: 7121e408054b40d359bac01926b6ae0e9c0f2f2f8f428b4d5d3437a5765bc3a4

## app-plate-075 — Trichilemmoma
Creator/authors: ['Oscar Tellechea', 'José Carlos Cardoso', 'José Pedro Reis', 'Leonor Ramos', 'Ana Rita Gameiro', 'Inês Coutinho', 'António Poiares Baptista']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4689065/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an Open Access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: {'source_sha256': '1946b68b52351840d680740bff5745593a26cd0ddcf92819db039ca1b06f499d', 'source_dimensions': [771, 577], 'crop_box_pixels': [0, 0, 771, 288], 'derivative_sha256': 'aca92631b6a263294b340f9c58af0c8172375ed8568558a69d0bbaa6e4dff3db', 'derivative_dimensions': [771, 288], 'changes': 'Rectangular panel crop only; no resampling, synthetic detail, recoloring or tissue-pixel changes.'}
SHA-256: aca92631b6a263294b340f9c58af0c8172375ed8568558a69d0bbaa6e4dff3db

## prior-063 — Trichilemmoma
Creator/authors: Daniela Tiemi Sano
Source: https://commons.wikimedia.org/wiki/File:Trichilemmoma.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
 Creative Commons Attribution-Share Alike 4.0
Changes: Keep source-reported diagnosis and zoom; no independent genetic syndrome inference.
SHA-256: b9aede5fcd11ac587f7e26cc50f5767d075095cdb01a5a505af998df9564a4f7

## app-plate-076 — Pilar sheath acanthoma
Creator/authors: ['Oscar Tellechea', 'José Carlos Cardoso', 'José Pedro Reis', 'Leonor Ramos', 'Ana Rita Gameiro', 'Inês Coutinho', 'António Poiares Baptista']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4689065/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an Open Access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep with large/solid example qualifier; pair with source-confirmed prior-064 pore architecture. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: 53640b063a220d352b378990c7968f5088a0f1b14483cf8c7244d825bc2bd064

## prior-064 — Pilar sheath acanthoma
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11246760/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep with body evidence and cheek specimen identity; do not infer separate patient count from serial fragments.
SHA-256: 726ce548f0d27e06e91e0e4c2ed748e94b22d994f1941fe412458e8eb7cd985d

## app-plate-077 — Tumor of the follicular infundibulum
Creator/authors: ['Oscar Tellechea', 'José Carlos Cardoso', 'José Pedro Reis', 'Leonor Ramos', 'Ana Rita Gameiro', 'Inês Coutinho', 'António Poiares Baptista']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4689065/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an Open Access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep existing panel identity and stain label; restrict observed claims to the included panel. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: 4dbf1c8658a806766f7667daf406863456098382f801c9fdcda0f1b2de5962f7

## app-plate-078 — Proliferating trichilemmal tumor
Creator/authors: ['Oscar Tellechea', 'José Carlos Cardoso', 'José Pedro Reis', 'Leonor Ramos', 'Ana Rita Gameiro', 'Inês Coutinho', 'António Poiares Baptista']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4689065/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an Open Access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep as proliferating trichilemmal tumor pattern; do not classify benign/malignant from selected field.
SHA-256: 0ac40abc0de49392036d957f5d74237e73533ca2a7e207d19b0f35dcb167410c

## prior-066 — Proliferating trichilemmal tumor
Creator/authors: Ahmad N Boeisa, Abdullah M Alkhars, Alreem A Albaqshi, Mohammed S Al-Arbash, Mahfood A Alqatari, Issa A Mohammad Mousa
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11329944/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep source-reported PTT; do not upgrade to malignant tumor.
SHA-256: 14ce760961c2b2daac06a01d8e68b9d3a133f03a7c92366e3d4a7692ed46dc12

## app-plate-079 — Trichoblastoma
Creator/authors: ['Oscar Tellechea', 'José Carlos Cardoso', 'José Pedro Reis', 'Leonor Ramos', 'Ana Rita Gameiro', 'Inês Coutinho', 'António Poiares Baptista']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4689065/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an Open Access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep with papillary mesenchymal body/stromal-condensation explanation. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: de0313a05cbe010d64492436723b09df0ec238828ea1cced513fe935ba47a7f5

## prior-067 — Trichoblastoma
Creator/authors: Article authors: John P. Sundberg, Timothy M. Stearns., Joongho Joh., Mary Proctor, Arvind Ingle, Kathleen A. Silva, Soheil S. Dadras, A. Bennett Jenson, Shin-je Ghim
Source: https://commons.wikimedia.org/wiki/File:Micrographs_of_trichoblastoma.jpg
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0
 Creative Commons Attribution 4.0
Changes: Keep as human specimen; identify relevant panels and provide zoom. Do not reject as animal solely from article context.
SHA-256: 8cfbdc68a224177ef5a8177bcd09913d2c3d8f5ab426368448f5c7996eaaca18

## app-plate-080 — Trichoepithelioma
Creator/authors: ['Oscar Tellechea', 'José Carlos Cardoso', 'José Pedro Reis', 'Leonor Ramos', 'Ana Rita Gameiro', 'Inês Coutinho', 'António Poiares Baptista']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4689065/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an Open Access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep existing panel identity and stain label; restrict observed claims to the included panel. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: f3aea4d092beeae93e7f3744604a57977484c8983173b069d6a52609a42f4c75

## prior-068 — Trichoepithelioma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Trichoepithelioma_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep source-reported TE; no whole-slide differential exclusion.
SHA-256: 797d28d2f29f3fb0a426aea4bf7cbbb69c9d05a171f0786246b008f29bd7a45d

## app-plate-081 — Desmoplastic trichoepithelioma
Creator/authors: ['Oscar Tellechea', 'José Carlos Cardoso', 'José Pedro Reis', 'Leonor Ramos', 'Ana Rita Gameiro', 'Inês Coutinho', 'António Poiares Baptista']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4689065/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an Open Access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep existing panel identity and stain label; restrict observed claims to the included panel. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: a6a7cccd6ef6e531672e8fe8d0f1eedaac0c5451b5e65b68b5d6fcd537ac87e9

## v03-069-commons-11962896 — Desmoplastic trichoepithelioma
Creator/authors: LWozniak&amp;KWZielinski
Source: https://commons.wikimedia.org/wiki/File:SkinTumors-P7080411.JPG
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep source-reported DTE with zoom and CC BY-SA conditions.
SHA-256: c5d952cfb44527d4edaa783e428be5647ddae6606b79537d8c3d635e215e2372

## v03-069-commons-11963555 — Desmoplastic trichoepithelioma
Creator/authors: LWozniak&amp;KWZielinski
Source: https://commons.wikimedia.org/wiki/File:SkinTumors-P7080417.JPG
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep source-reported DTE detail paired with overview.
SHA-256: 1038222e48d4f420eef7843e2f115b3ccf9dd0ff022515f3c685eaaf07f15c22

## v03-069-pmc3657267-f2 — Desmoplastic trichoepithelioma
Creator/authors: Biomedicines Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC5744095/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep desmoplastic TE with ossification qualifier within permitted use; app-plate-081 B is simpler conventional example.
SHA-256: 0d239def2afa3e7e7d487ac8ec713e62e5aa08ac90f00ac70b002d662435f3a7

## app-plate-082 — Fibrofolliculoma
Creator/authors: ['Oscar Tellechea', 'José Carlos Cardoso', 'José Pedro Reis', 'Leonor Ramos', 'Ana Rita Gameiro', 'Inês Coutinho', 'António Poiares Baptista']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4689065/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an Open Access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep existing panel identity and stain label; restrict observed claims to the included panel.
SHA-256: 512abbf6fac78a0724a14f7a5030fe3c78033f08b354e1bba05d3ecbb4bb4dad

## prior-070 — Fibrofolliculoma
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13570421/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article under the terms of the http://creativecommons.org/licenses/by/4.0/ License, which permits use, distribution and reproduction in any medium, provided the original work is properly cited.
Changes: {'source_sha256': '7a4d5d3721882be01f4e93a5065d436caf89574be579becbb08536741c5cdd62', 'source_dimensions': [840, 490], 'crop_box_pixels': [0, 174, 840, 490], 'derivative_sha256': 'bad035bcb893049180c3c629f662648314ad11250b0b98d86790eb836176bd8b', 'derivative_dimensions': [840, 316], 'changes': 'Rectangular panel crop only; no resampling, synthetic detail, recoloring or tissue-pixel changes.'}
SHA-256: bad035bcb893049180c3c629f662648314ad11250b0b98d86790eb836176bd8b

## app-plate-083 — Trichofolliculoma
Creator/authors: ['Oscar Tellechea', 'José Carlos Cardoso', 'José Pedro Reis', 'Leonor Ramos', 'Ana Rita Gameiro', 'Inês Coutinho', 'António Poiares Baptista']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4689065/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an Open Access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Keep trichofolliculoma morphology; source specifically supports radiating vellus follicles.
SHA-256: 0178b8971ed5f485840c109ed179cab6c150181f37cd15e2fefc34b22924c394

## v03-071-commons-11799055 — Trichofolliculoma
Creator/authors: LWozniak&amp;KWZielinski
Source: https://commons.wikimedia.org/wiki/File:SkinTumors-P6190338.JPG
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep source-reported trichofolliculoma only with captured CC BY-SA obligations and local-pixel caveat.
SHA-256: b43e8c4b177827ddd30c2c704742506945bd2b3b77959d56a5100e6fe9e45717

## v03-071-commons-11799080 — Trichofolliculoma
Creator/authors: LWozniak&amp;KWZielinski
Source: https://commons.wikimedia.org/wiki/File:SkinTumors-P6190340.JPG
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep detail companion and avoid claiming independent patient.
SHA-256: 8a65863bdfc040f83678e2156bfc0611e843c68dc038c04a735ee72ac79556e2

## app-plate-084 — Sebaceous adenoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Sebaceous_adenoma_-_low_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep adenoma overview with CC BY-SA conditions.
SHA-256: 57e1d3d81e5d49100f1520c3035dd99fccc69e47406cdddf189fa7545d2a82ce

## app-plate-085 — Sebaceous adenoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Sebaceous_adenoma_-_high_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep adenoma detail; no syndrome or MMR inference.
SHA-256: b2f7781dd8b7f6b9e753102b45401215c6fe8e361adedec5bbe9f4b4d5be25ad

## prior-072 — Sebaceous adenoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Sebaceous_adenoma_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep with CC BY-SA conditions; no syndrome inference.
SHA-256: fd01e103295ef825f10f5f4fda59a0fc5480fc01ec6f4a3818bd3f6542cb40c8

## app-plate-086 — Sebaceous hyperplasia
Creator/authors: ['Kambiz Kamyab-Hesari', 'Vahidehsadat Azhari', 'Ali Ahmadzade', 'Fahimeh Asadi Amoli', 'Anahita Najafi', 'Alireza Hasanzadeh', 'Alireza Beikmarzehei']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10405381/
License: CC0 — https://creativecommons.org/licenses/by/4.0/
Open Access This article is licensed under a Creative Commons Attribution 4.0 International License, which permits use, sharing, adaptation, distribution and reproduction in any medium or format, as long as you give appropriate credit to the original author(s) and the source, provide a link to the Creative Commons licence, and indicate if changes were made. The images or other third party material in this article are included in the article’s Creative Commons licence, unless indicated otherwise in a credit line to the material. If material is not included in the article’s Creative Commons licence and your intended use is not permitted by statutory regulation or exceeds the permitted use, you will need to obtain permission directly from the copyright holder. To view a copy of this licence, visit http://creativecommons.org/licenses/by/4.0/ . The Creative Commons Public Domain Dedication waiver ( http://creativecommons.org/publicdomain/zero/1.0/ ) applies to the data made available in this article, unless otherwise stated in a credit line to the data.
Changes: Keep sebaceous hyperplasia and avoid syndrome inference. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: 9a111cd76c3db0bc07fef957e9b3cc622a5f3b07b08b0237444abadc59dadf49

## app-plate-156 — Sebaceous hyperplasia
Creator/authors: Cynthia Reyes Barron, Bruce R. Smoller
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8293182/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain exact panel a and do not claim visible GLUT1 staining. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: e83afc41523239fc5ad36022b9cd566934fc16313d5379778e0965143397e6cc

## prior-073 — Sebaceous hyperplasia
Creator/authors: Toshitsugu Sato, Masaru Tanaka
Source: https://commons.wikimedia.org/wiki/File:Histopathology_of_sebaceous_hyperplasia.jpg
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0
 Creative Commons Attribution 4.0
Changes: Keep source-reported hyperplasia with CC BY credit.
SHA-256: d1db14eeda9adc10d86bdadcdd3eb5f6a566241a843156a1fb05c725f3c49fdb

## v03-074-pmc12358640-fig2 — Sebaceous carcinoma
Creator/authors: Dhamale SS, Baghel A, Kanak K, Sardesai V.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12358640/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep source-reported sebaceous carcinoma with squamous differentiation; do not infer a separate SCC from keratin alone.
SHA-256: 721b5815a3939907bc91b7dc816e58256ac126781ae57efe80c58cbb99e5da98

## v03-074-pmc12358640-fig3 — Sebaceous carcinoma
Creator/authors: Dhamale SS, Baghel A, Kanak K, Sardesai V.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12358640/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Keep companion detail to same-case FIG2; don't count as independent patient.
SHA-256: 28b01bb77ccf70574b8c330468d56af6f9e52c0b2d83fe67821659393ca04bd7

## app-plate-088 — Sebaceous carcinoma
Creator/authors: Kaoru Kaseda; Takashi Ohtsuka; Yuichiro Hayashi; Katsura Emoto; Keisuke Asakura; Ikuo Kamiyama
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC3999735/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Keep explicitly Oil Red O ancillary from separate eyelid source; do not use alone for diagnosing carcinoma.
SHA-256: e2a574dad959b5c0425d47e472cc367395f7205d94853b37ad43ebf0d61be75e

## app-plate-158 — Sebaceous carcinoma
Creator/authors: Aliki Vaia Rompou; Andreas Nikolaos Dafnis; Evangelia Boti; Georgios Kitsakis; Dimitris P Korkolis
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13180259/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Label EMA IHC in source-reported sebaceous carcinoma; do not claim an independently diagnostic sebaceous marker.
SHA-256: 23922c1fd36ade042cd5c196daa41a62a476d2c020e3e4d0bc6fc582cb01164e

## v03-074-commons-11578910 — Sebaceous carcinoma
Creator/authors: LWozniak&amp;KWZielinski
Source: https://commons.wikimedia.org/wiki/File:SkinTumors-P7070403.JPG
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Label desmoplastic variant and pair with appropriate sebaceous cytology; avoid presenting as conventional sebaceous carcinoma overview.
SHA-256: b68c5a4af0d1ea826afe2d07ec7057e8d2abdd5e9984526f5c1f96103437e836

## v03-074-commons-16509707 — Sebaceous carcinoma
Creator/authors: LWozniak&amp;KWZielinski
Source: https://commons.wikimedia.org/wiki/File:Skin_Tumors-P9081289.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep source-reported sebaceous differentiation detail with source licensing and patient-independence caveat.
SHA-256: 656b631b960167520290d2e77df7fd7adf007a84f8099650623d65bd985b31de

## v03-074-commons-16509708 — Sebaceous carcinoma
Creator/authors: LWozniak&amp;KWZielinski
Source: https://commons.wikimedia.org/wiki/File:Skin_Tumors-P9081288.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Keep only as source-reported sebaceous carcinoma with necrosis; pair with clear detail and avoid subtype inference.
SHA-256: 4791284236378dc41d52efbc1b48ca837dd693e2f45389eba05b6665b2a5bc96

## app-plate-089 — Syringoma
Creator/authors: ['Hussein M M Hassab-El-Naby', 'Ahmed H Nouh']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10338572/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Open Access This article is licensed under a Creative Commons Attribution 4.0 International License, which permits use, sharing, adaptation, distribution and reproduction in any medium or format, as long as you give appropriate credit to the original author(s) and the source, provide a link to the Creative Commons licence, and indicate if changes were made. The images or other third party material in this article are included in the article's Creative Commons licence, unless indicated otherwise in a credit line to the material. If material is not included in the article's Creative Commons licence and your intended use is not permitted by statutory regulation or exceeds the permitted use, you will need to obtain permission directly from the copyright holder. To view a copy of this licence, visit - http://creativecommons.org/licenses/by/4.0/ .
Changes: Keep syringoma morphology; preserve source-reported label.
SHA-256: 2e6bb6b711165a2c1e2d8876f022c5fb5d04511b3c93cc743b138faff1c46292

## prior-075 — Syringoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Syringoma_--_intermed_mag.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
 Creative Commons Attribution-Share Alike 4.0
Changes: Keep morphology and CC BY-SA conditions; no subtype inference.
SHA-256: 5c452ab716d3219c006d258d1f8631ba59ab6f373f3339080c83bc423cc8b91b

## app-plate-090 — Poroma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep existing panel identity and stain label; restrict observed claims to the included panel.
SHA-256: 5ae386fb3904af55d2b395dc84828040991d6bf6d1f62fd6c74e63381721f9e9

## app-plate-159 — Poroma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Keep existing panel identity and stain label; restrict observed claims to the included panel.
SHA-256: 3edec627dec70c97ee3383d364848c6df4095726b18858547555081376e0b1f9

## app-plate-160 — Poroma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain panel C; specify YAP1 C-terminal antibody in display label. Loss is suggestive of YAP1 fusion, not molecular confirmation.
SHA-256: 6189cfb3971b2c018dde65539286a9ec123556414b843eece8704dad37d174cd

## prior-076 — Poroma
Creator/authors: Marco A. Chessa ; Annalisa Patrizi ; Carlotta Baraldi ; Pier Alessandro Fanti ; Alessia Barisani ; Sabina Vaccari
Source: https://commons.wikimedia.org/wiki/File:Dermoscopy_and_histopathology_of_eccrine_poroma.jpg
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0
 Creative Commons Attribution 4.0
Changes: {'source_sha256': '7dd0a829d37b0948bd457c7cc3a8f228e499cf92623b68394b9dda6a1a378599', 'source_dimensions': [1003, 687], 'crop_box_pixels': [0, 320, 1003, 687], 'derivative_sha256': 'f90127189b08c53da1f9adb94102181751b60a497f4f26c9bacf7553fa4af18c', 'derivative_dimensions': [1003, 367], 'changes': 'Rectangular panel crop only; no resampling, synthetic detail, recoloring or tissue-pixel changes.'}
SHA-256: f90127189b08c53da1f9adb94102181751b60a497f4f26c9bacf7553fa4af18c

## app-plate-092 — Hidradenoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Relabel composite H&E A–B / p63 C / MAML2 FISH D, or use app-plate-161 for H&E only.
SHA-256: 1afd15e1036cbe2a8882aa98343e63ac7bf7215eca484b1ea9c4e3df5bdfbf2d

## app-plate-161 — Hidradenoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain clear-cell detail; pair with overview.
SHA-256: 3aa073e33f991f9f1d6b215f314efdaf78bb111c65856e50b81d10bcec1d8b13

## app-plate-162 — Hidradenoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain as source-supported p63 adjunct; do not make p63 independently diagnostic.
SHA-256: fd7a08e40a3fdfa7c2e88f7cbb3204cecdf8eeee500c54c7ce216003defe1303

## prior-077 — Hidradenoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Nodular_hidradenoma_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain source nodular hidradenoma additional example.
SHA-256: 20d96398818e834a53c3617a1a40021a9a14e3db4db3d41dc14fde2fb2fa6d2c

## app-plate-093 — Spiradenoma and malignant transformation
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Relabel mixed composite explicitly; use app-plate-164 for transition H&E.
SHA-256: c9b37446e7a5414fe78bf9913a0f7d683ab8ea39d004c9802e6231776ceae760

## app-plate-163 — Spiradenoma and malignant transformation
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain as benign spiradenoma field; this panel alone does not show malignant transformation.
SHA-256: d0cd964dd833aef9732320e967e3e5ded16a420023c4c76acb632def64745d2a

## app-plate-164 — Spiradenoma and malignant transformation
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain transition comparison with source-designated left malignant/right benign distinction.
SHA-256: 4cafa2d6f302cae9da29a032c031224b6a0471b3e65214897c1755946f5a5c2e

## app-plate-165 — Spiradenoma and malignant transformation
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain ancillary transition comparison; do not infer a numeric labeling index.
SHA-256: 4bcd115419254f8266950c9d8f8acb63d04a4947ad2a751e32dbe819b7f013fe

## prior-078 — Spiradenoma and malignant transformation
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Eccrine_spiradenoma_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain benign spiradenoma only; this added image does not show malignant transformation.
SHA-256: 6a8e670fce95dd15c92bf5ee32490488772d07c0081c3e358a559341c788f0a8

## prior-079 — Cylindroma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Dermal_cylindroma_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain additional cylindroma.
SHA-256: 2b78ca98231a35ee35b0aa12819acb91a0f8f43fd51e2cf0599c58d58213031d

## app-plate-166 — Syringocystadenoma papilliferum
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain papillary/plasma-cell context.
SHA-256: a3300c0bd1359ce3a5cd08126ea189cdb0d4d8d59e19dafb2f50b568cb53a9e4

## app-plate-095 — Syringocystadenoma papilliferum
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: State hybrid SCAP/tubular adenoma arising in nevus sebaceous; prefer app-plate-166 B for SCAP alone.
SHA-256: 06db30dfab0b6bbe0249221f82328885f5148dee5c1ae318cc07d7cd607e3f68

## prior-080 — Syringocystadenoma papilliferum
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13507918/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: {'source_sha256': '18a304eb0ca6bbfe28fdf5753ef28b9245cef3c6b3dea7a46e876686f19e9897', 'source_dimensions': [1600, 587], 'crop_box_pixels': [1070, 0, 1600, 587], 'derivative_sha256': '1c1c4531e4b69c8b68c68be041b1eca4962abb55a940b9146fc67c8ab4890fd3', 'derivative_dimensions': [530, 587], 'changes': 'Rectangular panel crop only; no resampling, synthetic detail, recoloring or tissue-pixel changes.'}
SHA-256: 1c1c4531e4b69c8b68c68be041b1eca4962abb55a940b9146fc67c8ab4890fd3

## app-plate-096 — Cutaneous mixed tumor / chondroid syringoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Relabel H&E A–B / PLAG1 C / PLAG1 FISH D; prior-081 provides separate H&E comparison.
SHA-256: 2f8222dee2394c9d69670c891349b555a7491972b357becc57145dd8ae29e185

## prior-081 — Cutaneous mixed tumor / chondroid syringoma
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13332482/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Retain additional chondroid syringoma comparison. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: f24648a097c1e99e91b457a398774ebf1d12ac40fbc0d2447ca7d16d182443b4

## app-plate-097 — Microcystic adnexal carcinoma
Creator/authors: ['Sasis Sirikanjanapong', 'Andrew W Seymour', 'Bijal Amin']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC3051340/
License: CC BY 2.0 — https://creativecommons.org/licenses/by/2.0/
This is an open-access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Relabel H&E A–C / AE1/AE3 D; perineural invasion is source-designated C.
SHA-256: 091f0911ccf4f38d7dc64f78cdb9af4bb955fb9fbf713d85f50a3085addb8a36

## app-plate-167 — Microcystic adnexal carcinoma
Creator/authors: ['Shiwei Huang', 'Yang Xia', 'Yueyang Zhu', 'Zhiyuan Ren', 'Yaru Dong']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419370/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article distributed under the Creative Commons Attribution License 4.0 (CCBY) , which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Retain; panels small in composite, open individual fields for duct or perineural questions.
SHA-256: f53d0d8657620ad96994b4d0cbed707d33d89e810b293b0f638b87d61c8fcfcd

## prior-082 — Microcystic adnexal carcinoma
Creator/authors: Mike Inskip, Jill Magee
Source: https://commons.wikimedia.org/wiki/File:Micrograph_of_microcystic_adnexal_carcinoma_-_infiltrative_aggregates.jpg
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0
 Creative Commons Attribution 4.0
Changes: Retain source cheek MAC detail; does not independently demonstrate full depth/perineural invasion.
SHA-256: 5df04971230ccff17d63498ff3a5edc8561e4a29038dac8dcd977f5593fb169c

## app-plate-098 — Apocrine hidrocystoma
Creator/authors: Alexander Muacevic; John R Adler; Lin Aung Han; Laura Potter; Mallikarjun Bardapure
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13092328/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Retain apocrine cyst lining detail.
SHA-256: 4f144e14d9f2dd926634834444e542a373e5b787d21bdfcd430c60834757ce64

## prior-083 — Apocrine hidrocystoma
Creator/authors: Moe Wada, Isao Nagata, Ayumi Matsumoto, Toshihito Mitsui, Natsuko Kakudo
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13571835/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Retain as named mixed comparison, or use H&E B alone; printed stain labels are acceptable only when stains are given in quiz.
SHA-256: 204afa98d5bf858a160710c83c33ac7baf4c051c5391d093eff1db19557fd50f

## app-plate-099 — Eccrine hidrocystoma
Creator/authors: JAAD Case Reports Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13450562/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Retain source eccrine hidrocystoma; two-cell lining requires higher power than this static overview.
SHA-256: ea11d190c9b36a97efb1dd9a234b154b2c699f4cbe3503e97b670636856f2cd6

## prior-084 — Eccrine hidrocystoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Eccrine_hidrocystoma_--_intermed_mag.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
 Creative Commons Attribution-Share Alike 4.0
Changes: Retain source EH; shape is collapsed and contents/artifact should not be interpreted as keratin diagnostic of epidermoid cyst.
SHA-256: 0517eac02884dbfb1cfdf0642d60a6b4981779b08349413518150dffa53f4c55

## app-plate-100 — Hidradenoma papilliferum
Creator/authors: Journal of Surgical Case Reports Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13540739/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Retain; high-power panel is soft and color saturated, avoid single-cell morphology claims.
SHA-256: 5d8026b2dfb2a0eabf400af24dce8fd59d9e321ea04176bb21bd962ecb894324

## app-plate-168 — Hidradenoma papilliferum
Creator/authors: Andreea Cătălina Tinca; Martin Manole; Raluca-Diana Hagău; Alexandru-Constantin Ioniță; Diana Maria Chiorean; Vicențiu Popa; Adrian-Horațiu Sabău; Sofia Muntean; Iuliu Gabriel Cocuz; Ovidiu Simion Cotoi; Rita Rezzani
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13564801/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Retain overview/detail pairing. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: d2d7948bf11fa79f1cdcea267730ebc999f5f075bfa97a93302c0b613593454e

## prior-085 — Hidradenoma papilliferum
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Papillary_hidradenoma_-_high_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain additional hidradenoma papilliferum.
SHA-256: 3b3c467e360405941f60e2f582488624bf538083b741845ce679c4558e6b1670

## app-plate-101 — Spitz nevus
Creator/authors: ['Tiffany W Cheng', 'Madeline C Ahern', 'Alessio Giubellino']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9209745/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open-access article distributed under the terms of the Creative Commons Attribution License (CC BY). The use, distribution or reproduction in other forums is permitted, provided the original author(s) and the copyright owner(s) are credited and that the original publication in this journal is cited, in accordance with accepted academic practice. No use, distribution or reproduction is permitted which does not comply with these terms.
Changes: Retain Spitz architecture and source-marked Kamino bodies.
SHA-256: 1d059b094407fe2c826cfa555938a6c694dab049fcdd8eda921b5db2b6f027ae

## prior-086 — Spitz nevus
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Spitz_nevus_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain source Spitz nevus; limited overall symmetry assessment.
SHA-256: 09577b8dd156545031e32479469067792500fb632d0e76ad4e54d807a49638ad

## app-plate-102 — Pigmented spindle cell nevus of Reed
Creator/authors: ['Tiffany W Cheng', 'Madeline C Ahern', 'Alessio Giubellino']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9209745/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open-access article distributed under the terms of the Creative Commons Attribution License (CC BY). The use, distribution or reproduction in other forums is permitted, provided the original author(s) and the copyright owner(s) are credited and that the original publication in this journal is cited, in accordance with accepted academic practice. No use, distribution or reproduction is permitted which does not comply with these terms.
Changes: Retain Reed nevus field.
SHA-256: 4026548795b09426ae6bbc1d1a853260137c121254b5bc110e6cdc1ac8ba0809

## prior-087 — Pigmented spindle cell nevus of Reed
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Pigmented_spindle_cell_nevus_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain Reed nevus additional field.
SHA-256: f8b01226a331fb8b2ac61f3d27126f29896794e87af5ba61753d6fae2211150b

## app-plate-103 — Atypical Spitz tumor / Spitz melanocytoma
Creator/authors: ['Tiffany W Cheng', 'Madeline C Ahern', 'Alessio Giubellino']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9209745/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open-access article distributed under the terms of the Creative Commons Attribution License (CC BY). The use, distribution or reproduction in other forums is permitted, provided the original author(s) and the copyright owner(s) are credited and that the original publication in this journal is cited, in accordance with accepted academic practice. No use, distribution or reproduction is permitted which does not comply with these terms.
Changes: Retain as source AST; static fields cannot settle biological behavior or molecular class.
SHA-256: b24c570abb1a9940cc989cf1ad496f1469fce5158689a27036e293ce69d5fde0

## v03-088-pmc11988030-cancers-17-01227-f003 — Atypical Spitz tumor / Spitz melanocytoma
Creator/authors: Teufer M, Theiler M, Lanz J, Weibel L, Wagner U, Levesque MP, Kamarachev J, Dummer R, Ramelyte E.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11988030/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: {'source_sha256': 'c923393a5c9adb7ee56145074acf78db9280431cc487bc2a52b66fa6f48f0f08', 'source_dimensions': [673, 895], 'crop_box_pixels': [0, 218, 673, 895], 'derivative_sha256': 'eba3344747ae9137cc65585da31d9c060c70b844b9abaf86ec809eb8b960abbf', 'derivative_dimensions': [673, 677], 'changes': 'Rectangular panel crop only; no resampling, synthetic detail, recoloring or tissue-pixel changes.'}
SHA-256: eba3344747ae9137cc65585da31d9c060c70b844b9abaf86ec809eb8b960abbf

## app-plate-104 — Spitzoid melanoma versus Spitz melanoma
Creator/authors: ['Tiffany W Cheng', 'Madeline C Ahern', 'Alessio Giubellino']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9209745/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open-access article distributed under the terms of the Creative Commons Attribution License (CC BY). The use, distribution or reproduction in other forums is permitted, provided the original author(s) and the copyright owner(s) are credited and that the original publication in this journal is cited, in accordance with accepted academic practice. No use, distribution or reproduction is permitted which does not comply with these terms.
Changes: Retain as source spitzoid melanoma; BRAF-based distinction from Spitz melanoma is molecular/source-reported.
SHA-256: 7fe866982c5091c86418d47e448d4d02f1319298147a68887277b48e9a622a1e

## app-plate-105 — Acral lentiginous melanoma in situ
Creator/authors: Xavier-Júnior, José &amp; Munhoz, Tania &amp; Souza, Vinicius &amp; Campos, Eloísa &amp; Stolf, Hamilton &amp; Marques, Mariângela.
Source: https://commons.wikimedia.org/wiki/File:Histopathology_of_acral_lentiginous_melanoma_in_situ,_low_magnification.jpg
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0
 Creative Commons Attribution 4.0
Changes: Retain source-confirmed acral melanoma in situ overview.
SHA-256: 3fe89c3e0fca26b487bf040a3e0883e55afa203663b503340a5d6f53c7e713ec

## app-plate-106 — Acral lentiginous melanoma in situ
Creator/authors: Xavier-Júnior, José &amp; Munhoz, Tania &amp; Souza, Vinicius &amp; Campos, Eloísa &amp; Stolf, Hamilton &amp; Marques, Mariângela.
Source: https://commons.wikimedia.org/wiki/File:Histopathology_of_acral_lentiginous_melanoma_in_situ,_intermediate_magnification.jpg
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0
 Creative Commons Attribution 4.0
Changes: Retain source-confirmed in situ detail.
SHA-256: a65e296ffdc8ccf2fb6efc6bc6b9c5be6fe2603d63a36185033383bd9d0b9484

## app-plate-107 — Invasive acral melanoma
Creator/authors: Xavier-Júnior, José &amp; Munhoz, Tania &amp; Souza, Vinicius &amp; Campos, Eloísa &amp; Stolf, Hamilton &amp; Marques, Mariângela.
Source: https://commons.wikimedia.org/wiki/File:Histopathology_of_invasive_acral_lentiginous_melanoma.jpg
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0
 Creative Commons Attribution 4.0
Changes: Retain invasive acral melanoma architecture.
SHA-256: 71b96feadb545cc3d29b05c9b7572b79f48298b8f6f82f46996d5fa56bf36f74

## v03-091-pmc10781889-srt13570-fig-0001 — Invasive acral melanoma
Creator/authors: Zou Y, Zhu X, Xia R.
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10781889/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open access article under the terms of the http://creativecommons.org/licenses/by/4.0/ License, which permits use, distribution and reproduction in any medium, provided the original work is properly cited.
Changes: {'source_sha256': '8c3d9a05e3a12bb78066bb770bd9a427b972adbf0d507c828655663a972977d4', 'source_dimensions': [600, 423], 'crop_box_pixels': [300, 0, 600, 423], 'derivative_sha256': '76b57f1d491209577485bfb66305f0c9d103eb0d8fe160ddeefb373cf6370f0f', 'derivative_dimensions': [300, 423], 'changes': 'Rectangular panel crop only; no resampling, synthetic detail, recoloring or tissue-pixel changes.'}
SHA-256: 76b57f1d491209577485bfb66305f0c9d103eb0d8fe160ddeefb373cf6370f0f

## app-plate-108 — Dysplastic nevus: architecture and grading limits
Creator/authors: ['Paula Regina Martins Costa', 'Gislaine Vieira-Damiani', 'Rafael Fantelli Stelini', 'Leonardo Ávila Ferreira', 'Maria Letícia Cintra', 'Fernanda Teixeira']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9837641/
License: CC BY 4.0 — http://creativecommons.org/licenses/by/4.0/
This is an open access article under the CC BY license (http://creativecommons.org/licenses/by/4.0/).
Changes: Retain classical dysplastic nevus panel A; avoid grading from this field alone. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: 35c74bcf4050b80c5677d2ebeb39a992adc24517f2e67eeafd755564c9bed815

## prior-092 — Dysplastic nevus: architecture and grading limits
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Dysplastic_nevus_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain dysplastic nevus architecture, no independent grade from one field.
SHA-256: 52aced3621df0c8fef6371585434c0e214f7b1c585143a57450935bf11e89736

## prior-093 — Congenital melanocytic nevus
Creator/authors: Salgado, C.M., Tomás-Velázquez, A. &amp; Reyes-Múgica, M.
Source: https://commons.wikimedia.org/wiki/File:Histologic_appearance_of_congenital_melanocytic_nevus_with_a_dermal_(A)_or_compound_(B)_histologic_architecture_and_prominent_band-like_pattern.webp
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0
 Creative Commons Attribution 4.0
Changes: Retain as source-identified CMN dermal/compound architecture; useful replacement for lipoma-containing app-plate-109.
SHA-256: e3bef1112b26a5a924f1fe7e6e4f90d524b3ef576b9004f444d87dc1571d6352

## app-plate-169 — Congenital melanocytic nevus
Creator/authors: Virchows Archiv Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11782411/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Label proliferative nodule within giant CMN and mixed H&E/IHC; prefer prior-093 for ordinary CMN morphology.
SHA-256: 5c86209135b3e855b3a98943b05bedd3412a16bbd374eaa5c9c3c87c964d43db

## app-plate-110 — Dermatofibroma
Creator/authors: Lamia Alakrash; Renad AlKanaan; Rema Aldihan; Alanoud Alsuhibani; Salman Almalki
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12452420/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Retain architecture and collagen-entrapment comparison.
SHA-256: b0ff03fbea719781752c514a05b3aba699109ba14fb328beee42c102bcf3f5c1

## prior-094 — Dermatofibroma
Creator/authors: Mikael Häggström ,  M.D.   Author info   -  Reusing images  - Conflicts of interest:   None  
 Mikael Häggström ,  M.D.   Consent note : Consent from the patient or patient's relatives is regarded as redundant, because of absence of identifiable features ( List of HIPAA identifiers ) in the media and case information ( See also HIPAA case reports guidance ).
Source: https://commons.wikimedia.org/wiki/File:Histopathology_of_dermatofibroma.jpg
License: CC0 — http://creativecommons.org/publicdomain/zero/1.0/deed.en
 Creative Commons Zero, Public Domain Dedication
Changes: Retain source dermatofibroma; insets add clinically useful detail.
SHA-256: a991d9ab6ec6e83f4e49a452e123309f40f8ba753766541f06089d3b5632090d

## app-plate-112 — Dermatofibrosarcoma protuberans
Creator/authors: No machine-readable author provided.  KGH  assumed (based on copyright claims).
Source: https://commons.wikimedia.org/wiki/File:Dermatofibrosarcoma_protuberans_(2)_recurrence.JPG
License: CC BY-SA 3.0 — http://creativecommons.org/licenses/by-sa/3.0/
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain storiform detail.
SHA-256: c9e874c4eedb5caee6a15da636162193f9b5ef5ebbce15b3480d99f5a3c14529

## app-plate-111 — Dermatofibrosarcoma protuberans
Creator/authors: No machine-readable author provided.  KGH  assumed (based on copyright claims).
Source: https://commons.wikimedia.org/wiki/File:Dermatofibrosarcoma_protuberans_(1)_recurrence.JPG
License: CC BY-SA 3.0 — http://creativecommons.org/licenses/by-sa/3.0/
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain source recurrent DFSP; do not claim demonstrated honeycomb fat invasion in this field.
SHA-256: b1a2760ce9fbd311d347cd426b30e7f1c4be6547d2ea46ab54e6a4545ad21af3

## app-plate-113 — Dermatofibrosarcoma protuberans
Creator/authors: No machine-readable author provided.  KGH  assumed (based on copyright claims).
Source: https://commons.wikimedia.org/wiki/File:Dermatofibrosarcoma_protuberans_(5)_CD34.JPG
License: CC BY-SA 3.0 — http://creativecommons.org/licenses/by-sa/3.0/
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain same-source recurrent DFSP ancillary CD34; staining is not independent specificity proof.
SHA-256: df6e6f0d4da4c61326e2175a555dbe51e446872a0488263d2e7cbcd958a3b60f

## prior-096 — Neurofibroma
Creator/authors: Ed Uthman  from Houston, TX, USA
Source: https://commons.wikimedia.org/wiki/File:Neurofibroma,_H%26E_(20161716919).jpg
License: CC BY 2.0 — https://creativecommons.org/licenses/by/2.0
 Creative Commons Attribution 2.0
Changes: Retain source Neurofibroma H&E as cutaneous-appearing overview; source description minimal, do not infer subtype or use as S100 companion to another patient.
SHA-256: 5091ca0cc8247eac14e8a3199ce3703aeaefd7f3dfb96af8a438682226e4d469

## app-plate-117 — Plexiform neurofibroma
Creator/authors: Sean Lider; Chanel Mandap; Pavandeep Gill; Gürkan Kaya
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12551105/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Retain source plexiform involving skin; rights NC restriction handled separately. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: 0dcf7af18d8cca2fe308cbd1d72a442d9517f949a71737b0fbf353440f09ccbf

## app-plate-118 — Palisaded encapsulated neuroma
Creator/authors: Bryce Beutler, Philip R Cohen
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC5016044/
License: CC BY 3.0 — http://creativecommons.org/licenses/by/3.0/
https://creativecommons.org/licenses/by/3.0/ This is an open access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Retain source skin left-flank PEN.
SHA-256: 2544c8f8d319b46c24fc9aa958c37023d01707f3d69d122e49a51d1c9fd05544

## app-plate-170 — Palisaded encapsulated neuroma
Creator/authors: Kawaiola Cael Aoki; Joseph Gofman; Merrick D Elias
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11512661/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Relabel mixed H&E A–C / S100 D; positive stain is red, not brown. Source scale labels are micrometre bars, not objective magnifications.
SHA-256: 8f699af94442af9cc5f12822695930fc0c5dfed25da630f2dd288fd3092d7bf0

## prior-098 — Palisaded encapsulated neuroma
Creator/authors: Ed Uthman  from Houston, TX, USA
Source: https://commons.wikimedia.org/wiki/File:Palisaded_and_Encapsulated_Neuroma,_S-100_Immunostain_(3953412396).jpg
License: CC BY 2.0 — https://creativecommons.org/licenses/by/2.0
 Creative Commons Attribution 2.0
Changes: Explicitly label S100 IHC, not H&E; source title identifies PEN. Pair app-plate-118 for H&E.
SHA-256: d3a5f9c0415da43f32cd6c121ab7eccdc7a1b41261fc144045e2647da22d86a0

## app-plate-119 — Granular cell tumor: epithelial mimicry
Creator/authors: Hermann Kneitz, Verena Frings, Stefan Kircher, Matthias Goebeler
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10296831/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain for epithelial mimicry; source B exact fit. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: 45a2da695ba3831233a713bffe9b0a4e54fcce3ac4db7fdfcdcbe3b5baa3797f

## app-plate-171 — Granular cell tumor: epithelial mimicry
Creator/authors: Cureus & Dermatopathology (MDPI) Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12450238/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Relabel mixed H&E and IHC; source CD68-negative case is not a universal GCT rule. Use app-plate-119 for pseudoepitheliomatous hyperplasia.
SHA-256: 2813bc20297155d813907f3cc9f30136e8d0d817328f430e9eaeda353ac84f2f

## prior-099 — Granular cell tumor: epithelial mimicry
Creator/authors: No machine-readable author provided.  KGH  assumed (based on copyright claims).
Source: https://commons.wikimedia.org/wiki/File:Granular_cell_tumor_(4)_S-100.JPG
License: CC BY-SA 3.0 — http://creativecommons.org/licenses/by-sa/3.0/
 Creative Commons Attribution-Share Alike 3.0
Changes: Label S100 ancillary; no reactive epithelium present, so not evidence of epithelial mimicry. Use app-plate-119 for that feature.
SHA-256: f4351e6eced6b860e2852087d486ee1f0268abf7b4e0542d664749201a70fa8c

## app-plate-120 — Glomus tumor
Creator/authors: ['Mihaela Pertea', 'Oxana Madalina Grosu', 'Alexandru Filip', 'Dan Cristian Moraru', 'Stefana Luca', 'Madalina-Cristina Fotea', 'Sorinel Lunca', 'Doinita Olinici', 'Vladimir Poroch', 'Claudiu Carp', 'Bogdan Veliceasa']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10046979/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Relabel H&E A–B / SMA C / S100 D. Preserve source's wording error as quotation but interpret D as source-reported negative, not positive.
SHA-256: 4ff95308239f8a17705392e46fcd916a48139c7bcbd98d6ba0fcded384eca4c2

## app-plate-172 — Glomus tumor
Creator/authors: Roberto Martínez-Mejorada; Gabriel García-González; Alejandro Curiel-Rivas; David A de la Garza-Kalife; Rodolfo Franco Márquez; Melissa F Ochoa-Cortez; Yanko Castro-Govea; Mauricio M García-Pérez
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12255482/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Label H&E C / SMA D; current IHC-only label misclassifies C. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: 6156a367714a0c17be7fd1c41bd3000e3656e5302c3737adb1d90a918ec55bc6

## prior-100 — Glomus tumor
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Glomus_tumour_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain additional glomus tumor field.
SHA-256: 28b2ff0be2a5e0fe297ccf51a399920ef659cb9f0d9b478311fe84ee073fc69f

## app-plate-121 — Kaposi sarcoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Kaposi_sarcoma_low_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain Kaposi spindle/vascular pattern.
SHA-256: f0d06a436636987f82efa2cd62cdac3ca09e25f81343c36ee2728d10061de529

## app-plate-122 — Kaposi sarcoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Kaposi_sarcoma_high_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain Kaposi detail; HHV8 status not shown.
SHA-256: 594b6a42a69849bc36d2d31ec07895e1dea9654a0a216c7be077ac67c7039294

## prior-101 — Kaposi sarcoma
Creator/authors: SB Lucas
Source: https://commons.wikimedia.org/wiki/File:Skin_Kaposi_s_sarcoma_Wellcome_W0047317.jpg
License: CC0 — http://creativecommons.org/publicdomain/zero/1.0/deed.en
 Creative Commons Zero, Public Domain Dedication
Changes: Retain source macular/early Kaposi example; contrast with tumor-stage spindle fields, do not call established nodular stage.
SHA-256: 4ff89a8d0134a08a2b13b9f9b2ebc6831b4bb1046b33ac1896b9479a9172d404

## app-plate-123 — Cutaneous angiosarcoma
Creator/authors: KGH (uploader; the source author field is not supplied)
Source: https://commons.wikimedia.org/wiki/File:Cutaneous_angiosarcoma_(1).jpg
License: CC BY-SA 3.0 — http://creativecommons.org/licenses/by-sa/3.0/
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain source cutaneous angiosarcoma; high-power field lacks overall infiltrative architecture.
SHA-256: a7a37a8ce586bd3c46b78fb249bcc2017497a24eed2d469dbf0213efc51e26a1

## app-plate-124 — Cutaneous angiosarcoma
Creator/authors: No machine-readable author provided.  KGH  assumed (based on copyright claims).
Source: https://commons.wikimedia.org/wiki/File:Cutaneous_angiosarcoma_(4)_CD31.jpg
License: CC BY-SA 3.0 — http://creativecommons.org/licenses/by-sa/3.0/
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain same-source angiosarcoma CD31 ancillary.
SHA-256: 960e52d680a215a36038eb3042cb76af78a2be210c9aa6fe3f0389d7f40f6047

## prior-102 — Cutaneous angiosarcoma
Creator/authors: No machine-readable author provided.  KGH  assumed (based on copyright claims).
Source: https://commons.wikimedia.org/wiki/File:Cutaneous_angiosarcoma_(2).jpg
License: CC BY-SA 3.0 — http://creativecommons.org/licenses/by-sa/3.0/
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain same-source cutaneous angiosarcoma; not independent patient from original app source set.
SHA-256: c3c4f3be1a8284893ad6941cc4b5bdd7e8a3d8f10a3832a803c86963185a47a1

## app-plate-125 — Infantile hemangioma
Creator/authors: Monika Kujdowicz
Source: https://commons.wikimedia.org/wiki/File:HE_infantile_hemangioma.jpg
License: CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0
 Creative Commons Attribution-Share Alike 4.0
Changes: Commons source Polish text describes blood-filled capillaries and source GLUT1/CD34 positivity; those stains are not shown here. Retain capillary morphology, age/phase not inferable.
SHA-256: dd92f9ca7fbf82159a728f244cbc9310ae9b362745e073939f2b830169827354

## app-plate-173 — Infantile hemangioma
Creator/authors: IJMS (MDPI) Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11432178/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Source says capillary hemangioma, without independent infantile/GLUT1 confirmation in figure. Label capillary hemangioma morphology; do not infer infantile age or GLUT1.
SHA-256: 54afd38579ef8c68ed31a1e3b892055fd231aca3917cce9dd1fffac98d2e4226

## app-plate-126 — Angiokeratoma
Creator/authors: Alexander Muacevic; John R Adler; Anannya S; Sharada RG; Afthab Jameela Wahab
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11033828/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Retain angiokeratoma architecture.
SHA-256: e69305de7d0ea96f98ec729a64c03aca0690491a24f7bb75338297640f449912

## prior-104 — Angiokeratoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Angiokeratoma_-_high_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain angiokeratoma field.
SHA-256: 9efbee7ba2f462d205b932fb4f69443a112df900f4ea6161043b4514dff111ff

## app-plate-127 — Glomeruloid hemangioma
Creator/authors: Lucio Díaz-Flores; Ricardo Gutiérrez; Miriam González-Gómez; Maria del Pino García; Jose-Luis Carrasco-Juan; Pablo Martín-Vasallo
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10887293/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Relabel H&E A–B / PAS C; PAS is not H&E.
SHA-256: 91cc5fcfe331e3f8aa861a9f236f8c50456dfed72d42ea390686f4162b69521b

## app-plate-174 — Glomeruloid hemangioma
Creator/authors: Sofia Elhaitamy; Sara Elloudi; Salma Kozmane; Layla Tahiri Elousrouti; Fatima Zahra Mernissi
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13651583/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Retain source glomeruloid overview; high-power vascular-globule diagnosis requires app-plate-127.
SHA-256: 085dce6c1d191a84b0997b47e7958da5afa511611d71dedb87810b44530a0c2d

## app-plate-128 — Mycosis fungoides
Creator/authors: ['Denis Miyashiro', 'José Antonio Sanches']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10140754/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open-access article distributed under the terms of the Creative Commons Attribution License (CC BY). The use, distribution or reproduction in other forums is permitted, provided the original author(s) and the copyright owner(s) are credited and that the original publication in this journal is cited, in accordance with accepted academic practice. No use, distribution or reproduction is permitted which does not comply with these terms.
Changes: Retain source MF pattern comparison.
SHA-256: af4b624ecae2379bc3b8ecb31cfcbf530c86bab9195ae9d834eccfa60f7c6cec

## app-plate-129 — Mycosis fungoides
Creator/authors: ['Denis Miyashiro', 'José Antonio Sanches']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10140754/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
This is an open-access article distributed under the terms of the Creative Commons Attribution License (CC BY). The use, distribution or reproduction in other forums is permitted, provided the original author(s) and the copyright owner(s) are credited and that the original publication in this journal is cited, in accordance with accepted academic practice. No use, distribution or reproduction is permitted which does not comply with these terms.
Changes: Retain; replace generic IHC wording with named panels. Loss of CD7 is source-reported, no quantitative scoring here.
SHA-256: 722460a73493713cb883570d75b05e31d3e542bf59a6d2c968d000c0b57e7beb

## prior-106 — Mycosis fungoides
Creator/authors: Casandra Monserrat Dominguez Sánchez, Liz Soralla Hernandez Ramirez
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13357012/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Retain source MF epidermotropism; static single field does not demonstrate full dermal pattern or immunophenotype.
SHA-256: d5be94a65c180012d95d97e0ed2387ac265c0437865387cf7cfaa2bc67fd4566

## app-plate-130 — Primary cutaneous anaplastic large cell lymphoma
Creator/authors: Alexander Muacevic; John R Adler; FNU Monika; Shuai Li; Emily Ambler; David Cantu; Andrew Siref
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11366282/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Relabel H&E A,C,D / CD30 B,E; do not label all as H&E.
SHA-256: 73471a12b9a34cf92e87e5ba09827e895777b5d3d56d4885a8b2971c57c4c246

## app-plate-175 — Primary cutaneous anaplastic large cell lymphoma
Creator/authors: ['Aneesh Basheer', 'Somanath Padhi', 'Ramesh Nagarajan', 'Vinoth Boopathy', 'Sudhagar Mookkappan', 'Nayyar Iqbal']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4227362/
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0/
This is an open access article distributed under the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original work is properly cited.
Changes: Retain as LCA/CD3/CD30/Ki67 comparison; avoid reading 70% index from raster alone.
SHA-256: e38363fa09411f5c0f4642b724c9033c96a2523c24b727b557286f832a41bd1a

## prior-107 — Primary cutaneous anaplastic large cell lymphoma
Creator/authors: Mossaab El Mousadik, Tahar Tazi, Monsif Fadi, Najat Lamalmi, Nouama Bouanani
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13222085/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ This is an open access article distributed under the terms of the Creative Commons Attribution License CC-BY 4.0., which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Retain as source PCALCL mimicking PG; label atypical inflammatory presentation, not canonical monomorphic large-cell H&E.
SHA-256: 14fce10335349d8914379930fab29e8e7971c78c5c30901cb2663afec8ce867d

## app-plate-131 — Cutaneous B-cell lymphoma: pattern approach
Creator/authors: JAAD Case Reports Authors (CC BY 4.0)
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10494308/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Creative Commons Attribution 4.0 International (CC BY 4.0)
Changes: Retain source PCBCL pattern example; phenotype/subtype requires clinical/IHC context.
SHA-256: 5be2777fe913482e43d1fb545e90384ba981b07b54cf533ab4fd5e41fe7f2839

## prior-108 — Cutaneous B-cell lymphoma: pattern approach
Creator/authors: Maria Markowska, Łukasz Chętko, Natalia Bień, Maria Rajczak, Magdalena Ciążyńska, Joanna Narbutt, Aleksandra Lesiak
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12898250/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license .
Changes: Label source anaplastic diffuse large B-cell lymphoma, diffuse pattern; not follicular/nodular-pattern example. Use app-plate-131 for follicular architecture. | Limited native resolution; use for the source-supported pattern, not fine-detail claims.
SHA-256: ca8a2540d6c475ad57695259851aa456f09bbd3756adf67a1c213ceb94e48e5a

## app-plate-132 — Extramammary Paget disease
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Extramammary_Pagets_disease_low.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
You may select the license of your choice. Creative Commons Attribution-Share Alike 3.0
Changes: Retain source EMPD; morphology alone cannot distinguish mammary Paget or all pale-cell mimics, source explicitly states need for IHC.
SHA-256: c4a9913d9a7a13dd1b1202ab46a21d28b0672aac079567dd9df354e236357cfc

## prior-109 — Extramammary Paget disease
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Extramammary_Paget_disease_-_low_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain source EMPD/vulvar biopsy; no IHC supplied, diagnosis not unique from pale cells alone.
SHA-256: 9bae4cdde8086b37a3e29597c023214df1382847e37f30d8d4020fd9c2681b49

## app-plate-133 — Merkel cell carcinoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Merkel_cell_carcinoma_-_intermed_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain source MCC overview; no CK20/neuroendocrine stains shown.
SHA-256: 4a85b1449b7853612c4d4a60d3d60c2c224621e03c63f98cb7c9ffdf51734f7e

## app-plate-134 — Merkel cell carcinoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Merkel_cell_carcinoma_-_cropped_-_very_high_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain source MCC detail; precise chromatin description needs closer field, not inference of stain results.
SHA-256: cfc92546a2f2c2b9092c8ba29cb9aed3d76ef4cc93159463dbb6f03b63d1a835

## prior-110 — Merkel cell carcinoma
Creator/authors: Nephron
Source: https://commons.wikimedia.org/wiki/File:Merkel_cell_carcinoma_-_very_high_mag.jpg
License: CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0
 Creative Commons Attribution-Share Alike 3.0
Changes: Retain source MCC; duplicate/source companion to app-plate-134, not an independent patient.
SHA-256: bf20be2d990e2b3aed8c2d1a68e339f64220235094a674dd12355ab6d533536a

## app-plate-176 — Cutaneous adenoid cystic carcinoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain correctly labeled HPS architecture.
SHA-256: cc3c4c4955146e7649e8bb0f8d85336cbba62b4926ba27fed2ea2fe5fc05e966

## app-plate-177 — Cutaneous adenoid cystic carcinoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain PAS panel; source caption also contains parenthetical HPS inconsistency, quote exact source and rely on explicit PAS reaction identity.
SHA-256: b367a65d1353c44d10f0b0366c75bd681c533e03f4551bedd850d10e9d890d04

## app-plate-178 — Cutaneous adenoid cystic carcinoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain compartment comparison; do not call p63 uniformly continuous since source says discontinuous.
SHA-256: b8cc87292745ebe484fa58a7cdfd52338126ffdac4070665df90e6fce52b6a24

## app-plate-179 — Cutaneous adenoid cystic carcinoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain as source-reported SOX10/MYB FISH; rearrangement interpretation requires laboratory evidence beyond screenshot.
SHA-256: 5dee86c885dad29eb32b9b6bf0a76e17e9fbf09dc79ec29902215fc74b2ab0a9

## prior-111 — Cutaneous adenoid cystic carcinoma
Creator/authors: Si Li, Xue Cheng, Ronggui Xing, Zhenyin Peng, Tianyou Xiong, Yanan Jiang, Xianbiao Zou
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13314509/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
https://creativecommons.org/licenses/by/4.0/ This is an open-access article distributed under the terms of the Creative Commons Attribution License (CC BY) . The use, distribution or reproduction in other forums is permitted, provided the original author(s) and the copyright owner(s) are credited and that the original publication in this journal is cited, in accordance with accepted academic practice. No use, distribution or reproduction is permitted which does not comply with these terms.
Changes: Retain named H&E/IHC comparison; source correction swaps Figs1–2 only, Fig3 is unaffected. S100 is source-reported negative, focal brown background not positivity.
SHA-256: 9f435aeb19a0772412ee57ca5f7e36c765b379188f73f9832ae5f4c36c31a308

## app-plate-180 — Cutaneous syncytial myoepithelioma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain syncytial myoepithelioma architecture.
SHA-256: 5347b7b50e14aeaa3542c1c8d43d4e8990fc096f288cc25fe05c223f8c2cf9d1

## app-plate-181 — Cutaneous syncytial myoepithelioma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain source cellular detail.
SHA-256: 3b3ab76ca37de3e839287220fefb0801af55a472d7da4f2be64c4a0ebad3525b

## app-plate-182 — Cutaneous syncytial myoepithelioma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain named panels; FISH and specific stain identities are source-reported.
SHA-256: d2fa144019c1ff827751cea18b034d312426ef5d2b1fe7ff2463423b71012843

## prior-112 — Cutaneous syncytial myoepithelioma
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10366857/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain source syncytial myoepithelioma; sixth panel is source adipocytic metaplasia/follicular cyst and requires explicit panel label.
SHA-256: 570862f0603b33d784d6e7b390ee7a244d8b4071c7554405a8c7ccbb261ff241

## app-plate-183 — Cutaneous secretory carcinoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain source secretory carcinoma overview; not specific without B and source workup.
SHA-256: da60ca892e8e8bbc915ee635844690331c7019df641dbeb89af6c9ed8943a5ed

## app-plate-184 — Cutaneous secretory carcinoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain secretory detail.
SHA-256: 33e2dd5cfbbbae4e759009ba73aac45271959d8d05d0aa113a3a1e1aac2fc6ff

## app-plate-185 — Cutaneous secretory carcinoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain source ancillary panels; nuclear panTRK suggests fusion, FISH source-reported, not independent molecular proof.
SHA-256: 95598e5f1fea96dd17c487c49f1141b7f2a5bde21f6d44fbabfc53e75b1a2245

## prior-113 — Cutaneous secretory carcinoma
Creator/authors: See source
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9957600/
License: CC BY 3.0 — https://creativecommons.org/licenses/by/3.0/
This is an open access article distributed under the terms of the Creative Commons Attribution License, which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited.
Changes: Label IHC-only ancillary figure; use app-plate-184 for H&E secretory morphology. Do not present this as H&E.
SHA-256: 4eb34fa49185369264d92789dc624bfc98b97348d7e293b6746172a30469f90b

## app-plate-186 — Endocrine mucin-producing sweat gland carcinoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain EMPSGC architecture.
SHA-256: eea65a3354969bd41f9f418d9776b217d1cc759f6c970205b2802872a1d3de06

## app-plate-187 — Endocrine mucin-producing sweat gland carcinoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain source-described intra/extracellular mucin; no mucin special stain shown.
SHA-256: 32434b284a6ebb596c32e33c4def45b5158b53484dab6cb2d634491219230a52

## app-plate-188 — Endocrine mucin-producing sweat gland carcinoma
Creator/authors: ['Nicolas Macagno', 'Pierre Sohier', 'Thibault Kervarrec', 'Daniel Pissaloux', 'Marie-Laure Jullie', 'Bernard Cribier', 'Maxime Battistella']
Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8833812/
License: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license ( https://creativecommons.org/licenses/by/4.0/ ).
Changes: Retain named neuroendocrine comparison; patchy extent is visible, numeric positivity not inferred.
SHA-256: 5223597acb786a970ad1c014307314b2883210d3b3d26c78b2d45dbf6516b9fd


## Study image replacements recorded under CC BY 4.0

All 49 formerly Non-Commercial (`CC BY-NC` / `CC BY-NC-SA` / `CC BY-NC-ND`) study images across 39 cases have been replaced with high-resolution `CC BY 4.0` open-access histopathology figures.

- **app-plate-005** (`assets/app-plate-005.jpg`, Case 004 — *Spongiotic dermatitis with eosinophils*) — *Bullous Pemphigoid and Other Pemphigoid Dermatoses* (PMC8539012, DOI: `10.3390/medicina57101061`). Creator: Katerina Patsatsi; Dedee F. Murrell. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8539012/. SHA-256: `17bc2dc0e7f829e954751126e7f791475d4e13b7f7ab34d63ba0f72de3b3f6d8`.
- **app-plate-007** (`assets/app-plate-007.jpg`, Case 006 — *Psoriasis: cornification pattern*) — *Plaque-Type Psoriasis Induced by Non-Steroidal Aromatase Inhibitor (Letrozole): A Case Series* (PMC13192298, DOI: `10.7759/cureus.107454`). Creator: Alexander Muacevic; John R Adler; Gaeda K Alkaltham; Amnah N Almulhim; Lenah Y Shaikh; Musaed Alsebayel. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13192298/. SHA-256: `cff4999d2b192372eefedd08e05b0a89c4b738f9d200a9e5d030ebc191d783f2`.
- **app-plate-008** (`assets/app-plate-008.jpg`, Case 007 — *Necrolytic nutritional dermatitis*) — *Acrodermatitis dysmetabolica with concomitant acquired acrodermatitis enteropathica in a patient with maple syrup urine disease* (PMC10847671, DOI: `10.1016/j.jdcr.2023.12.009`). Creator: Luis E. Santaliz-Ruiz; Angélica C. Marrero-Pérez; Julio Sánchez-Pont; Oscar Nevárez-Pomales. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10847671/. SHA-256: `d00d250bec3178d13134b8f52cbea0cb115e20e935362be5701055c7c6bfba46`.
- **app-plate-009** (`assets/app-plate-009.jpg`, Case 008 — *Lichen simplex chronicus*) — *Prurigo: review of its pathogenesis, diagnosis, and treatment ☆* (PMC11342992, DOI: `10.1016/j.abd.2023.11.003`). Creator: Open-Access Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11342992/. SHA-256: `542c0788dc088b1eac4e0f434eb7eb673b25baf55952cb6eefe4abae4a0b1016`.
- **app-plate-012** (`assets/app-plate-012.jpg`, Case 010 — *Necrobiosis lipoidica*) — *Necrobiosis Lipoidica Mimicking Chronic Infectious Ulceration: A Case Report and Literature Review* (PMC13560897, DOI: `10.7759/cureus.114306`). Creator: Alexander Muacevic; John R Adler; Kylee Arthurs; Brianna M Tischner; Nathalie Ruiz; Michael Higginbotham; Juan Socas. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13560897/. SHA-256: `e8509588cddd441db9302bcaa2ac735d51ae7d824e25d7ab74d5e2d469eee921`.
- **app-plate-013** (`assets/app-plate-013.jpg`, Case 011 — *Cutaneous sarcoidosis*) — *Hemifacial cutaneous sarcoidosis* (PMC13396612, DOI: `10.1016/j.jdcr.2026.05.063`). Creator: JAAD Case Reports Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13396612/. SHA-256: `495034049f301172e3824040c6cd9bbcc31fa3fd23a876df92d8f72c0a4f0a24`.
- **app-plate-014** (`assets/app-plate-014.jpg`, Case 012 — *Interstitial granulomatous dermatitis*) — *Interstitial Granulomatous Dermatitis Associated With Ulcerative Colitis: A Rare Cutaneous Manifestation* (PMC13535797, DOI: `10.7759/cureus.113843`). Creator: Alexander Muacevic; John R Adler; Madeena Mahmood; Kumayl Bhalloo. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13535797/. SHA-256: `b7b1360fb05cee352468da22a6d650e44be114722c65e8bbbbb93a6f22c75d8f`.
- **app-plate-015** (`assets/app-plate-015.jpg`, Case 013 — *Granulomatous rosacea*) — *Dramatic clearance of periorbital lupus miliaris disseminatus faciei with tapinarof 1% cream* (PMC12731922, DOI: `10.1016/j.jdcr.2025.10.054`). Creator: Anais Brasileiros de Dermatologia Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12731922/. SHA-256: `ec3592c0b6e7c87d8b571cfa1e5312a95e484405728cabedaec3feaa95647db2`.
- **v03-020-pmc13547796-fig3-2050313x261479200** (`assets/v03-020-pmc13547796-fig3-2050313x261479200.webp`, Case 020 — *Calciphylaxis*) — *Nonuremic penile calciphylaxis treated with pentoxifylline* (PMC12423719, DOI: `10.1016/j.jdcr.2025.06.044`). Creator: Riddhi D. Patel; Simran Chadha; Karishma Daftary; Lida Zheng. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12423719/. SHA-256: `cec85d1f03eab0c8bbed205d9a5177fb2a627f081ec21fcb58ecb3793df5217d`.
- **v03-021-pmc9367032-f0002** (`assets/v03-021-pmc9367032-f0002.jpg`, Case 021 — *Arteriolosclerotic ulcer of Martorell*) — *Livedoid vasculopathy, calciphylaxis, and Martorell’s hypertensive ulcer: update on ischemic ulcers due to impaired microcirculation of the lower limbs ☆* (PMC11963012, DOI: `10.1016/j.abd.2024.09.004`). Creator: Priscila Neri Lacerda; Lucas Campos Garcia; Izabelle Ferreira da Silva Mazeto; Hélio Amante Miot; Luciana Patricia Fernandes Abbade. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11963012/. SHA-256: `2ac5d5f3059731748dfe80f80e090046c861e17889273b46134e2bb940502b86`.
- **app-plate-040** (`assets/app-plate-040.jpg`, Case 032 — *Molluscum contagiosum*) — *Resolution of Molluscum Contagiosum After Discontinuation of Topical Corticosteroids During Dupilumab Therapy for Atopic Dermatitis: A Case Report* (PMC11415223, DOI: `10.7759/cureus.67391`). Creator: Alexander Muacevic; John R Adler; Marina Yunoki; Kensuke Fukuchi; Toshiharu Fujiyama; Taisuke Ito; Tetsuya Honda. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11415223/. SHA-256: `212c6a9e1262ab66ce67fcc2dc33ef4ce4aa6574228eb9603d6f0a3e70216edf`.
- **app-plate-143** (`assets/app-plate-143.jpg`, Case 041 — *Androgenetic alopecia*) — *Male androgenetic alopecia ☆* (PMC11962920, DOI: `10.1016/j.abd.2024.08.004`). Creator: Anais Brasileiros de Dermatologia Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11962920/. SHA-256: `532d0ee15de325a3d1108c8ec410b15b131c7306dbeb824c21b216ea09d548b6`.
- **app-plate-144** (`assets/app-plate-144.jpg`, Case 043 — *Alopecia areata*) — *Scalp Biopsies for Alopecia* (PMC13605222, DOI: `10.3390/dermatopathology13030044`). Creator: Cosimo Misciali et al. (IRCCS Azienda Ospedaliero-Universitaria di Bologna). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13605222/. SHA-256: `12c5f97e2c41f4562baf587a1d62a53ce9bde56f4c6e9a06751c0ff0c8ea8f1c`.
- **v03-043-pmc4124686-f2** (`assets/v03-043-pmc4124686-f2.jpg`, Case 043 — *Alopecia areata*) — *Coexistence of cicatricial alopecia and alopecia areata: A case series* (PMC13251494, DOI: `10.1016/j.jdcr.2026.04.061`). Creator: Meshi Paz et al. (JAAD Case Reports, CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13251494/. SHA-256: `3d28af6feca14e7bcc596f9813cc0b9afb6e9fe4d93bb090f4d969e3bdd71b11`.
- **app-plate-145** (`assets/app-plate-145.jpg`, Case 044 — *Trichotillomania*) — *Alopecias: Practical Tips for the Management of Biopsies and Main Diagnostic Clues for General Pathologists and Dermatopathologists* (PMC10419566, DOI: `10.3390/jcm12155004`). Creator: Fernando Pinedo-Moraleda; Belén Tristán-Martín; Giulia Greta Dradi; Stamatis Gregoriou. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/. SHA-256: `40d6c03c2dfda41cdffd76819dadd2e17bdee31ad09f3322e96b583567403253`.
- **v03-044-pmc6743397-f4** (`assets/v03-044-pmc6743397-f4.jpg`, Case 044 — *Trichotillomania*) — *Alopecias: Practical Tips for the Management of Biopsies and Main Diagnostic Clues for General Pathologists and Dermatopathologists* (PMC10419566, DOI: `10.3390/jcm12155004`). Creator: Fernando Pinedo-Moraleda; Belén Tristán-Martín; Giulia Greta Dradi; Stamatis Gregoriou. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10419566/. SHA-256: `4cd49aa0571ab152b6c48864c574c3d72cc54acbf5faa00ca2f3d2eb50b4ca6e`.
- **app-plate-146** (`assets/app-plate-146.jpg`, Case 045 — *Discoid lupus erythematosus of the scalp*) — *Localized Discoid Lupus Erythematosus of the Auricular Concha: A Case Report Highlighting the Diagnostic Relevance of the Carpet Tack Sign* (PMC13157288, DOI: `10.7759/cureus.106742`). Creator: Alexander Muacevic; John R Adler; María Paula Muñoz; Cindy Lorena Caceres; Camilo Morales. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13157288/. SHA-256: `8331bca1cb4feed37190334ec83b69825fa0ecb7ceca89dfa04c723889a3d0cc`.
- **app-plate-147** (`assets/app-plate-147.jpg`, Case 046 — *Lichen planopilaris / frontal fibrosing alopecia pattern*) — *Scarring Alopecias: Pathology and an Update on Digital Developments* (PMC8698437, DOI: `10.3390/biomedicines9121755`). Creator: Donna M. Cummins; Iskander H. Chaudhry; Matthew Harries; Michal Tomcik. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8698437/. SHA-256: `20254aba3ebc7762e510ea20d320842cdd95a0614b9a054faaa6ae5a42ed3832`.
- **app-plate-148** (`assets/app-plate-148.jpg`, Case 049 — *Folliculitis decalvans*) — *Scalp Biopsies for Alopecia* (PMC13605222, DOI: `10.3390/dermatopathology13030044`). Creator: Cosimo Misciali et al.. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13605222/. SHA-256: `585a79295eda0fe7a6301be79acf731acb76210a4cb51bcb9b09190d944a2afb`.
- **v03-049-pmc12830022-ijd.ijd-1064-23-f005** (`assets/v03-049-pmc12830022-ijd.ijd-1064-23-f005.jpg`, Case 049 — *Folliculitis decalvans*) — *Case for diagnosis. Cicatricial alopecia on the vertex - Folliculitis decalvans and lichen planopilaris phenotypic spectrum ☆* (PMC10334357, DOI: `10.1016/j.abd.2021.11.013`). Creator: Anna Carolina Miola; Paulo Muller Ramos; Hélio Amante Miot. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10334357/. SHA-256: `c2f7d6562c02e3e5a2111af55fe5f63a126d647879dae16239c4698c841097d5`.
- **v03-049-pmc12830022-ijd.ijd-1064-23-f006** (`assets/v03-049-pmc12830022-ijd.ijd-1064-23-f006.jpg`, Case 049 — *Folliculitis decalvans*) — *Scarring Alopecias: Pathology and an Update on Digital Developments* (PMC8698437, DOI: `10.3390/biomedicines9121755`). Creator: Donna M. Cummins; Iskander H. Chaudhry; Matthew Harries; Michal Tomcik. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8698437/. SHA-256: `7bd6c8bf8b3d942020444f9f5c2d3a21e514103306bf499e60fe128be842f988`.
- **v03-049-pmc12830022-ijd.ijd-1064-23-f008** (`assets/v03-049-pmc12830022-ijd.ijd-1064-23-f008.jpg`, Case 049 — *Folliculitis decalvans*) — *Scarring Alopecias: Pathology and an Update on Digital Developments* (PMC8698437, DOI: `10.3390/biomedicines9121755`). Creator: Donna M. Cummins; Iskander H. Chaudhry; Matthew Harries; Michal Tomcik. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8698437/. SHA-256: `a70e259e2414d865123bac0b959819645cffff9c94a571df9dbd1160f2ed5288`.
- **app-plate-063** (`assets/app-plate-063.jpg`, Case 052 — *Nodular basal cell carcinoma*) — *Histology of Non-Melanoma Skin Cancers: An Update* (PMC5744095, DOI: `10.3390/biomedicines5040071`). Creator: Biomedicines Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC5744095/. SHA-256: `e416c1e79eda021cb1b1388b10e0cf79ed96e37fb8160b83438c2de72650e825`.
- **app-plate-064** (`assets/app-plate-064.jpg`, Case 053 — *Fibroepithelioma of Pinkus*) — *Fibroepithelioma of Pinkus* (PMC10589474, DOI: `10.1016/j.jdcr.2023.08.027`). Creator: JAAD Case Reports Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10589474/. SHA-256: `04f06fb301af9f890c5564d108ee6cdabb837733b34e041d14597df3ee63157f`.
- **app-plate-150** (`assets/app-plate-150.jpg`, Case 053 — *Fibroepithelioma of Pinkus*) — *Case for diagnosis. Fibroepithelioma of Pinkus in a 76-year-old patient ⋆* (PMC9263628, DOI: `10.1016/j.abd.2021.08.009`). Creator: Nicole Baldin; Gabriela Galvão Santos; Paulo Ricardo Martins Souza; Laura Luzzatto. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9263628/. SHA-256: `cc57724140dbb8c30b9b2e6d6249d82d99cbbb181c37ac782843ed54460eeb54`.
- **app-plate-065** (`assets/app-plate-065.jpg`, Case 054 — *Squamous papilloma*) — *Esophageal Squamous Papilloma and Papillomatosis: Current Evidence of HPV Involvement and Malignant Potential* (PMC12293905, DOI: `10.3390/cancers17142404`). Creator: Open-Access Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12293905/. SHA-256: `bec6d513426013a600a484704e23e9c99a5a6e3d5a9391a66c1a50e46ce34a97`.
- **app-plate-151** (`assets/app-plate-151.jpg`, Case 055 — *Inverted follicular keratosis*) — *Inverted Follicular Keratosis in a Young Female Patient: A Case Report of a Rare Occurrence* (PMC11848229, DOI: `10.7759/cureus.77907`). Creator: Alexander Muacevic; John R Adler; Haifa A Alfalah; Halah O Alamawi; Hamad J Aldhafiri; Alanood M Alharthi. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11848229/. SHA-256: `04da75ccc0c4c35719a9a7e119f85ea7da32ddd81de308f496cd658e31b33992`.
- **app-plate-071** (`assets/app-plate-071.jpg`, Case 060 — *Steatocystoma*) — *Steatocystoma Multiplex Teaching Case* (PMC11587095, DOI: `10.3390/dermatopathology11040032`). Creator: Dermatopathology (MDPI) Authors. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11587095/. SHA-256: `267706b1d1c22b7e1b6cf555771d659b7234956d09476c29a5f94d2315023364`.
- **app-plate-154** (`assets/app-plate-154.jpg`, Case 060 — *Steatocystoma*) — *Benign Cutaneous Neoplasms with Syndromic Associations* (PMC12551105, DOI: `10.3390/dermatopathology12040034`). Creator: Sean Lider; Chanel Mandap; Pavandeep Gill; Gürkan Kaya. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12551105/. SHA-256: `80d8d8a07e518be50c7e6ee2c088e01177028e7931f626284a903d362345c94a`.
- **app-plate-072** (`assets/app-plate-072.jpg`, Case 061 — *Warty dyskeratoma*) — *Oral Warty Dyskeratoma—A Systematic Review of the Literature* (PMC9140982, DOI: `10.3390/diagnostics12051273`). Creator: Open-Access Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9140982/. SHA-256: `578ad24defd5f742ccd5b218e70560239451f1bb0ae196e82e2bb5040bcec64e`.
- **v03-069-pmc3657267-f2** (`assets/v03-069-pmc3657267-f2.jpg`, Case 069 — *Desmoplastic trichoepithelioma*) — *Histology of Non-Melanoma Skin Cancers: An Update* (PMC5744095, DOI: `10.3390/biomedicines5040071`). Creator: Biomedicines Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC5744095/. SHA-256: `0d239def2afa3e7e7d487ac8ec713e62e5aa08ac90f00ac70b002d662435f3a7`.
- **app-plate-088** (`assets/app-plate-088.jpg`, Case 074 — *Sebaceous carcinoma*) — *Surgical treatment of a solitary pulmonary metastasis from eyelid sebaceous carcinoma: report of a case* (PMC3999735, DOI: `10.1186/1477-7819-12-108`). Creator: Kaoru Kaseda; Takashi Ohtsuka; Yuichiro Hayashi; Katsura Emoto; Keisuke Asakura; Ikuo Kamiyama. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC3999735/. SHA-256: `e2a574dad959b5c0425d47e472cc367395f7205d94853b37ad43ebf0d61be75e`.
- **app-plate-158** (`assets/app-plate-158.jpg`, Case 074 — *Sebaceous carcinoma*) — *Extraocular Sebaceous Carcinoma of the Scalp in an Elderly Patient* (PMC13180259, DOI: `10.7759/cureus.107209`). Creator: Aliki Vaia Rompou; Andreas Nikolaos Dafnis; Evangelia Boti; Georgios Kitsakis; Dimitris P Korkolis. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13180259/. SHA-256: `23922c1fd36ade042cd5c196daa41a62a476d2c020e3e4d0bc6fc582cb01164e`.
- **app-plate-098** (`assets/app-plate-098.jpg`, Case 083 — *Apocrine hidrocystoma*) — *Apocrine Hidrocystoma of Foreskin: A Rare Benign Cystic Lesion* (PMC13092328, DOI: `10.7759/cureus.107284`). Creator: Alexander Muacevic; John R Adler; Lin Aung Han; Laura Potter; Mallikarjun Bardapure. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13092328/. SHA-256: `4f144e14d9f2dd926634834444e542a373e5b787d21bdfcd430c60834757ce64`.
- **app-plate-099** (`assets/app-plate-099.jpg`, Case 084 — *Eccrine hidrocystoma*) — *Hidrocystoma* (PMC13450562, DOI: `10.1016/j.jdcr.2026.06.031`). Creator: JAAD Case Reports Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13450562/. SHA-256: `ea11d190c9b36a97efb1dd9a234b154b2c699f4cbe3503e97b670636856f2cd6`.
- **app-plate-100** (`assets/app-plate-100.jpg`, Case 085 — *Hidradenoma papilliferum*) — *Hidradenoma papilliferum* (PMC13540739, DOI: `10.1093/jscr/rjag284`). Creator: Journal of Surgical Case Reports Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13540739/. SHA-256: `5d8026b2dfb2a0eabf400af24dce8fd59d9e321ea04176bb21bd962ecb894324`.
- **app-plate-168** (`assets/app-plate-168.jpg`, Case 085 — *Hidradenoma papilliferum*) — *Cutaneous Adnexal Tumours in an Eastern European Cohort: Clinicopathological Spectrum and Rare Malignant Lesions* (PMC13564801, DOI: `10.3390/cancers18172822`). Creator: Andreea Cătălina Tinca; Martin Manole; Raluca-Diana Hagău; Alexandru-Constantin Ioniță; Diana Maria Chiorean; Vicențiu Popa; Adrian-Horațiu Sabău; Sofia Muntean; Iuliu Gabriel Cocuz; Ovidiu Simion Cotoi; Rita Rezzani. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13564801/. SHA-256: `d2d7948bf11fa79f1cdcea267730ebc999f5f075bfa97a93302c0b613593454e`.
- **app-plate-169** (`assets/app-plate-169.jpg`, Case 093 — *Congenital melanocytic nevus*) — *Congenital melanocytic nevi histopathologic spectrum* (PMC11782411, DOI: `10.1007/s00428-024-04011-3`). Creator: Virchows Archiv Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11782411/. SHA-256: `5c86209135b3e855b3a98943b05bedd3412a16bbd374eaa5c9c3c87c964d43db`.
- **app-plate-110** (`assets/app-plate-110.jpg`, Case 094 — *Dermatofibroma*) — *An Unusual Presentation of Dermatofibroma with Ulcer: A Case Report* (PMC12452420, DOI: `10.3390/dermatopathology12030028`). Creator: Lamia Alakrash; Renad AlKanaan; Rema Aldihan; Alanoud Alsuhibani; Salman Almalki. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12452420/. SHA-256: `b0ff03fbea719781752c514a05b3aba699109ba14fb328beee42c102bcf3f5c1`.
- **app-plate-117** (`assets/app-plate-117.jpg`, Case 097 — *Plexiform neurofibroma*) — *Benign Cutaneous Neoplasms with Syndromic Associations* (PMC12551105, DOI: `10.3390/dermatopathology12040034`). Creator: Sean Lider; Chanel Mandap; Pavandeep Gill; Gürkan Kaya. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12551105/. SHA-256: `0dcf7af18d8cca2fe308cbd1d72a442d9517f949a71737b0fbf353440f09ccbf`.
- **app-plate-170** (`assets/app-plate-170.jpg`, Case 098 — *Palisaded encapsulated neuroma*) — *Unraveling Palisaded Encapsulated Neuroma: A Case Report and Diagnostic Challenges* (PMC11512661, DOI: `10.7759/cureus.70256`). Creator: Kawaiola Cael Aoki; Joseph Gofman; Merrick D Elias. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11512661/. SHA-256: `8f699af94442af9cc5f12822695930fc0c5dfed25da630f2dd288fd3092d7bf0`.
- **app-plate-171** (`assets/app-plate-171.jpg`, Case 099 — *Granular cell tumor: epithelial mimicry*) — *Cutaneous Granular Cell Tumor With Pseudoepitheliomatous Hyperplasia* (PMC12450238, DOI: `10.7759/cureus.90112`). Creator: Cureus & Dermatopathology (MDPI) Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12450238/. SHA-256: `2813bc20297155d813907f3cc9f30136e8d0d817328f430e9eaeda353ac84f2f`.
- **app-plate-172** (`assets/app-plate-172.jpg`, Case 100 — *Glomus tumor*) — *Lateral Surgical Approach for Subungual Glomus Tumors With Low Recurrence Rates: A Single-Center Case Series* (PMC12255482, DOI: `10.7759/cureus.85869`). Creator: Roberto Martínez-Mejorada; Gabriel García-González; Alejandro Curiel-Rivas; David A de la Garza-Kalife; Rodolfo Franco Márquez; Melissa F Ochoa-Cortez; Yanko Castro-Govea; Mauricio M García-Pérez. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12255482/. SHA-256: `6156a367714a0c17be7fd1c41bd3000e3656e5302c3737adb1d90a918ec55bc6`.
- **app-plate-173** (`assets/app-plate-173.jpg`, Case 103 — *Infantile hemangioma*) — *Infantile Hemangioma Histopathology and GLUT-1 Expression* (PMC11432178, DOI: `10.3390/ijms25179760`). Creator: IJMS (MDPI) Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11432178/. SHA-256: `54afd38579ef8c68ed31a1e3b892055fd231aca3917cce9dd1fffac98d2e4226`.
- **app-plate-126** (`assets/app-plate-126.jpg`, Case 104 — *Angiokeratoma*) — *Unusual Genital Wart Lesions: A Case Series on Angiokeratoma of Fordyce* (PMC11033828, DOI: `10.7759/cureus.56757`). Creator: Alexander Muacevic; John R Adler; Anannya S; Sharada RG; Afthab Jameela Wahab. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11033828/. SHA-256: `e69305de7d0ea96f98ec729a64c03aca0690491a24f7bb75338297640f449912`.
- **app-plate-127** (`assets/app-plate-127.jpg`, Case 105 — *Glomeruloid hemangioma*) — *Phenomena of Intussusceptive Angiogenesis and Intussusceptive Lymphangiogenesis in Blood and Lymphatic Vessel Tumors* (PMC10887293, DOI: `10.3390/biomedicines12020258`). Creator: Lucio Díaz-Flores; Ricardo Gutiérrez; Miriam González-Gómez; Maria del Pino García; Jose-Luis Carrasco-Juan; Pablo Martín-Vasallo. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10887293/. SHA-256: `91cc5fcfe331e3f8aa861a9f236f8c50456dfed72d42ea390686f4162b69521b`.
- **app-plate-174** (`assets/app-plate-174.jpg`, Case 105 — *Glomeruloid hemangioma*) — *Dermoscopic Features of a Solitary Glomeruloid Hemangioma: A Rare Nonsyndromic Presentation* (PMC13651583, DOI: `10.7759/cureus.115994`). Creator: Sofia Elhaitamy; Sara Elloudi; Salma Kozmane; Layla Tahiri Elousrouti; Fatima Zahra Mernissi. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13651583/. SHA-256: `085dce6c1d191a84b0997b47e7958da5afa511611d71dedb87810b44530a0c2d`.
- **app-plate-130** (`assets/app-plate-130.jpg`, Case 107 — *Primary cutaneous anaplastic large cell lymphoma*) — *Lymphomatoid Papulosis With DUSP22 Rearrangement in a Patient With a Historical Diagnosis of Primary Cutaneous Anaplastic Large Cell Lymphoma* (PMC11366282, DOI: `10.7759/cureus.66022`). Creator: Alexander Muacevic; John R Adler; FNU Monika; Shuai Li; Emily Ambler; David Cantu; Andrew Siref. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11366282/. SHA-256: `73471a12b9a34cf92e87e5ba09827e895777b5d3d56d4885a8b2971c57c4c246`.
- **app-plate-131** (`assets/app-plate-131.jpg`, Case 108 — *Cutaneous B-cell lymphoma: pattern approach*) — *Primary cutaneous follicle center lymphoma* (PMC10494308, DOI: `10.1016/j.jdcr.2023.07.028`). Creator: JAAD Case Reports Authors (CC BY 4.0). License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10494308/. SHA-256: `5be2777fe913482e43d1fb545e90384ba981b07b54cf533ab4fd5e41fe7f2839`.

## Differential comparison images (`assets/cmp/*`)

These comparison fields illustrate alternative patterns. Some closely match study fields. See the manifest for the linked field IDs.

- **cmp-aa** (`assets/cmp/cmp-aa.jpg`) — *Coexistence of cicatricial alopecia and alopecia areata: A case series*. Creator: Meshi Paz; Caroline Kreytak; Aubrey Martin; Raymond Z. Ezzat; Divya Sharma; Artur Zembowicz; Jamie MacKelfresh; Maryanne M. Senna. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13251494/. Framing: Cropped to single H&E histology panel [0.00, 0.00, 0.48, 1.00]. SHA-256: `767bd43fcf3dc26345c3797b85c1d9f79401dd87130d3774de82a57bab667b65`.
- **cmp-acral_invasive** (`assets/cmp/cmp-acral_invasive.jpg`) — *File:Histopathology of invasive acral lentiginous melanoma.jpg*. Creator: Xavier-Júnior, José & Munhoz, Tania & Souza, Vinicius & Campos, Eloísa & Stolf, Hamilton & Marques, Mariângela.. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0). Source: https://commons.wikimedia.org/wiki/File:Histopathology_of_invasive_acral_lentiginous_melanoma.jpg. Framing: Full frame (unmodified histology figure). SHA-256: `ce9b7923a1c09756ba71c6ddf6f5b589251fcb8eeae781197987b0577df12765`.
- **cmp-acral_mis** (`assets/cmp/cmp-acral_mis.jpg`) — *File:Histopathology of acral lentiginous melanoma in situ, intermediate magnification.jpg*. Creator: Xavier-Júnior, José & Munhoz, Tania & Souza, Vinicius & Campos, Eloísa & Stolf, Hamilton & Marques, Mariângela.. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0). Source: https://commons.wikimedia.org/wiki/File:Histopathology_of_acral_lentiginous_melanoma_in_situ,_intermediate_magnification.jpg. Framing: Full frame (unmodified histology figure). SHA-256: `871fe6421dd11edbdc1c9b278658f57b8c3ad79665977248df175b5879959ba5`.
- **cmp-aga** (`assets/cmp/cmp-aga.jpg`) — *Scalp Biopsies for Alopecia*. Creator: See PMC13605222 authors. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13605222/. Framing: Cropped to high-power H&E histology panel d [0.50, 0.48, 1.00, 1.00]. SHA-256: `e17cf2e1668e35f16c6e5af1a5d0a11651a8105cc70d94fef599419e39e4cbfe`.
- **cmp-angiokeratoma** (`assets/cmp/cmp-angiokeratoma.jpg`) — *Benign Cutaneous Neoplasms with Syndromic Associations*. Creator: Sean Lider; Chanel Mandap; Pavandeep Gill; Gürkan Kaya. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12551105/. Framing: Full frame (unmodified histology figure). SHA-256: `47b9cb20abd4bdb333f07aca6196305ed5159b23dda1d4e8e19ce9aa36893864`.
- **cmp-angiosarcoma** (`assets/cmp/cmp-angiosarcoma.jpg`) — *Cutaneous Angiosarcoma Mimicking Masson’s Tumor in an Elderly Male: A Diagnostic Challenge and Treatment Failure*. Creator: Alexander Muacevic; John R Adler; Maryam Alzaabi; Ali Alroumi; Humoud Al-Sabah. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12579539/. Framing: Full frame (unmodified histology figure). SHA-256: `2e65d5d5d3e1e62ad6299bc42b0673a98575c2327d349d24f636fe031056f538`.
- **cmp-apocrine_hidrocystoma** (`assets/cmp/cmp-apocrine_hidrocystoma.jpg`) — *Unusual location of apocrine hidrocystoma in children: Case series*. Creator: Carmine Noviello; Mercedes Romano; Letizia Trotta; Roberto Alfano; Andrea Ronchi; Alfonso Papparella. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10382773/. Framing: Full frame (unmodified histology figure). SHA-256: `4705d3fa0eca573e21e9ea2270894080fa2e70d02f8c31e20a73d215fc02530d`.
- **cmp-bcc** (`assets/cmp/cmp-bcc.jpg`) — *Basal cell carcinoma overlying a dermatofibroma in an African American patient*. Creator: Simone Botts; Constance Ediale; Valerie D. Callender. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11437263/. Framing: Full frame (unmodified histology figure). SHA-256: `c9a76b47c302c2894bd90f5dce086f3b71ed48bcd9524b70ee4149fca0120310`.
- **cmp-bp** (`assets/cmp/cmp-bp.jpg`) — *File:Micrograph of bullous pemphigoid.jpg*. Creator: Jenny Giang, Marc A. J. Seelen, Martijn B. A. van Doorn, Robert Rissmann,Errol P. Prens and Jeffrey Damman. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0). Source: https://commons.wikimedia.org/wiki/File:Micrograph_of_bullous_pemphigoid.jpg. Framing: Full frame (unmodified histology figure). SHA-256: `96906bc58e7dcdf150a0fe9727321e2cf526857afff631dc53d02f1aad1704dd`.
- **cmp-ccca** (`assets/cmp/cmp-ccca.jpg`) — *Secondary Cicatricial Scalp Alopecia Caused by Brunsting-Perry Pemphigoid: A Case Report*. Creator: Alexander Muacevic; John R Adler; Ihor Kohut; Antonina Kalmykova; Halyna Bezkorovayna. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12147191/. Framing: Full frame (unmodified histology figure). SHA-256: `74a3ab422e9624ccac6c5abf991ce0dacb8fa0d36ad1ebb09e2fb5362ba77ef2`.
- **cmp-chondroid_syringoma** (`assets/cmp/cmp-chondroid_syringoma.jpg`) — *Large Cutaneous Mixed Tumor of Apocrine Type Formerly Known As Chondroid Syringoma: A Case Report*. Creator: Alexander Muacevic; John R Adler; Eva Bernstein; John J Fowler; Morteza Khodaee. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13311362/. Framing: Full frame (unmodified H&E histology figure). SHA-256: `3986eff523a0296236d6456a50721e1d0243ee68842aadccf1a12fb465bd5dbd`.
- **cmp-crateriform_scc** (`assets/cmp/cmp-crateriform_scc.jpg`) — *Pembrolizumab-Induced Eruptive Keratoacanthomas Managed With Intralesional Corticosteroids: A Case Report*. Creator: Alexander Muacevic; John R Adler; Kevin Varghese; Develyn Vetos; Jason Woods; Jesalyn Tate; Ting Wang-Weinman. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13228192/. Framing: Full frame (unmodified histology figure). SHA-256: `79e3fae26b6e494927e72a1969523e1b825c000168266f386e2b846423ec496c`.
- **cmp-cutaneous_bcell** (`assets/cmp/cmp-cutaneous_bcell.jpg`) — *Unveiling Primary Cutaneous B-Cell Lymphomas: New Insights into Diagnosis and Treatment Strategies*. Creator: Zachary R. Barbati; Yann Charli-Joseph; Alessandro Pileri. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11987940/. Framing: Full frame (unmodified histology figure). SHA-256: `22ca875a6ee4a38660d854478a4958b321ea89bcfb48b0c389a8e4de6f17671c`.
- **cmp-cylindroma** (`assets/cmp/cmp-cylindroma.jpg`) — *Benign Cutaneous Neoplasms with Syndromic Associations*. Creator: Sean Lider; Chanel Mandap; Pavandeep Gill; Gürkan Kaya. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12551105/. Framing: Cropped to single H&E histology panel A [0.00, 0.00, 0.50, 1.00]. SHA-256: `cf0068384a54ddded7e82195461c13137ae51b70a0b83543864ae0f092c89025`.
- **cmp-deep_fungi** (`assets/cmp/cmp-deep_fungi.jpg`) — *Chromoblastomycosis Caused by Fonsecaea monophora Mimicking Lichen Planus*. Creator: Yasmine Oprea; Thomas Stringer; Daiva Mattis; Bijal Amin; Ranon Mann. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10924668/. Framing: Full frame (unmodified histology figure). SHA-256: `77d917c60a25fb6dc192b218b19c7935e3c31c6f567fe5840fa1a72a91ec3fa0`.
- **cmp-dermatofibroma** (`assets/cmp/cmp-dermatofibroma.jpg`) — *Multiple Eruptive Dermatofibromas in a Patient With HIV Infection: A Case Report*. Creator: Alexander Muacevic; John R Adler; Lisa Tchifdjian; Ewa Hainaut; Rodolphe Riviere. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13048361/. Framing: Full frame (unmodified histology figure). SHA-256: `6e57044223a17ecd2b36594d432ee0a294dcd7f458e0691db0bca417fa35b43a`.
- **cmp-desmoplastic_te** (`assets/cmp/cmp-desmoplastic_te.jpg`) — *Infiltrative Basal Cell Carcinoma (iBCC) Adjacent to a Desmoplastic Trichoepithelioma (DTE): A Case Report and Literature Review of iBCCs and DTEs*. Creator: Alexander Muacevic; John R Adler; Hannah Khan; Lydiah Mpyisi; Martin J Azzam; Kara Braudis. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11227850/. Framing: Full frame (unmodified histology figure). SHA-256: `ac11da113756e9803291a073a396b4fd4f240cd803210fac1baad74281846fa2`.
- **cmp-dfsp** (`assets/cmp/cmp-dfsp.jpg`) — *File:Histopathology of cartwheel pattern in dermatofibrosarcoma protuberans, original.jpg *. Creator: Mikael Häggström ,  M.D.   Author info   -  Reusing images  - Conflicts of interest:   None  
 Mikael Häggström ,  M.D.   Consent note : Consent from the patient or patient's relatives is regarded as redundant, because of absence of identifiable features ( List of HIPAA identifiers ) in the media and case information ( See also HIPAA case reports guidance ).. License: CC0 (http://creativecommons.org/publicdomain/zero/1.0/deed.en). Source: https://commons.wikimedia.org/wiki/File:Histopathology_of_cartwheel_pattern_in_dermatofibrosarcoma_protuberans,_original.jpg. Framing: Cropped to single H&E histology panel [0.50, 0.00, 1.00, 1.00]. SHA-256: `59224a3b44703ce0f99bc8a2af1c033eb4dfc8a8ddd9a9450bc920134a7e6a64`.
- **cmp-dh** (`assets/cmp/cmp-dh.jpg`) — *Dermatitis Herpetiformis Revealing Acute Lymphoblastic Leukemia in a Child: A Case Report*. Creator: Alexander Muacevic; John R Adler; Mariam Lagrine; Rabiy Elqadiry; Houda Nassih; Aicha Abourrahouat; Imane Aitsab. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13157266/. Framing: Full frame (unmodified histology figure). SHA-256: `2b35d4df73edcd38576141a1ab4c7641bab533abc3f5f39eaa5be6d64fa48b02`.
- **cmp-eccrine_hidrocystoma** (`assets/cmp/cmp-eccrine_hidrocystoma.jpg`) — *External Auditory Canal Eccrine Hidrocystoma and Equivocal Actinic Keratosis: A Rare Combination and Review of the Literature*. Creator: Alexander Muacevic; John R Adler; Ved P Narang; Harshita Pai; Avneesh Kumar; Firas Al Hakim. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13089983/. Framing: Full frame (unmodified histology figure). SHA-256: `b2bea583fc83b7d0b6eb9a6d4dbf4773d346bfb9bd810df2743e1b42cf1752b4`.
- **cmp-en** (`assets/cmp/cmp-en.jpg`) — *Leprosy masquerading as systemic lupus erythematosus: a case report and systematic review of the literature*. Creator: Miguel Marcelo Freire de Melo; Lara Ponte Amadei; João Macedo Coelho Neto; Rejane Maria Rodrigues de Abreu Vieira; Niedja Bezerra Frota; Fábio Távora; Lysiane Maria Adeodato Ramos; Carlos Ewerton Maia Rodrigues. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13528093/. Framing: Cropped to single H&E histology panel [0.00, 0.00, 0.49, 0.49]. SHA-256: `e0449b3b617dbac0cc2800d1d4a131d0f0e4995e6a38b3979a72018e311e8e6a`.
- **cmp-epidermal_cyst** (`assets/cmp/cmp-epidermal_cyst.jpg`) — *Intraoral Epidermoid Cyst: Case Report and Literature Review*. Creator: Ana Andabak Rogulj; Danica Vidović Juras; Božana Lončar Brzak; Ivana Škrinjar; Bruno Špiljak; Sven Seiwerth; Alfonso Varela-López. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12651162/. Framing: Full frame (unmodified histology figure). SHA-256: `6038f4e3ff7f4e2ad93d01c789d5fe23a7e5ce835edb5ee0f97811f8b8f6ffdc`.
- **cmp-epidermal_necrosis** (`assets/cmp/cmp-epidermal_necrosis.jpg`) — *Stevens–Johnson Syndrome and Toxic Epidermal Necrolysis: A Review of Diagnosis and Management*. Creator: Robert Frantz; Simo Huang; Abhirup Are; Kiran Motaparthi; Mauro Salvatore Alessandro Alaibac. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8472007/. Framing: Full frame (unmodified histology figure). SHA-256: `bc266f345266e93b76f11e23a62f0ee3dc976a39b1458d6d6bbb7f18f88343a6`.
- **cmp-epidermolytic** (`assets/cmp/cmp-epidermolytic.jpg`) — *Nevus Unius Lateris With Epidermolytic Hyperkeratosis Managed With Radiofrequency Ablation: A Case Report*. Creator: Alexander Muacevic; John R Adler; Joel Jack; Divya Raviprakash; Leena Joseph; Murugan Sundaram. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13528184/. Framing: Full frame (unmodified histology figure). SHA-256: `9344bf955bd36fde4ed680da0b9c16b71a49a8e96072300ede08837d7959cea6`.
- **cmp-fibrofolliculoma** (`assets/cmp/cmp-fibrofolliculoma.jpg`) — *Benign Cutaneous Neoplasms with Syndromic Associations*. Creator: Sean Lider; Chanel Mandap; Pavandeep Gill; Gürkan Kaya. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12551105/. Framing: Cropped to single H&E histology panel A [0.00, 0.00, 0.50, 1.00]. SHA-256: `1adfe57698b23fba1f68ebef262e410b165118ed195da747cb9b5659991f0871`.
- **cmp-ga** (`assets/cmp/cmp-ga.jpg`) — *File:Granuloma annulare - very high mag.jpg *. Creator: Nephron. License: CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0). Source: https://commons.wikimedia.org/wiki/File:Granuloma_annulare_-_very_high_mag.jpg. Framing: Full frame (unmodified histology figure). SHA-256: `070d433f014d9420350725759276df03294c6942cd185bbded00e22b92735c62`.
- **cmp-gran_rosacea** (`assets/cmp/cmp-gran_rosacea.jpg`) — *Efficacy of ruxolitinib cream in a patient with lupus miliaris disseminatus faciei*. Creator: See PMC13188104 authors. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13188104/. Framing: Full frame (unmodified H&E histology figure). SHA-256: `66267878467adcbbf11eab9d45120d8edf64a5a60e4431477b787e627cd37ba2`.
- **cmp-hair_fungi** (`assets/cmp/cmp-hair_fungi.jpg`) — *Majocchi's granuloma of the scalp caused by Trichophyton tonsurans in an immunosuppressed adolescent with Crohn's disease: a case report*. Creator: Gaja Turk; Jakub Hurych; Daniela Lzicarova; Eliska Onderkova; Miroslav Koblizek; Lydia Paroulkova; Tereza Lerchova; Ivana Copova; Ondrej Hradsky; Pavel Drevinek. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13582395/. Framing: Full frame (unmodified histology figure). SHA-256: `ebecc23dbfb679d13440c68ea18ff269cc33632e591f73b4ae8c90f078c4fc99`.
- **cmp-hidra_papilliferum** (`assets/cmp/cmp-hidra_papilliferum.jpg`) — *A Rare Case of Ectopic Hidradenoma Papilliferum of the External Auditory Canal*. Creator: Alexander Muacevic; John R Adler; Stephanie V Shimon; Sarah M Alenezi; Elisa Camela; Andrea D Maderal; Paolo Romanelli. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11210438/. Framing: Full frame (unmodified H&E histology figure). SHA-256: `bf2451b0de3109998e8fbce363965a38f015dc3159590cd5691596b799ae30f2`.
- **cmp-hidradenoma** (`assets/cmp/cmp-hidradenoma.jpg`) — *Atypical Nodular Hidradenoma of the Postauricular Region: A Report of a Rare Case With Radiological, Histopathological, and Immunohistochemical Correlation*. Creator: Alexander Muacevic; John R Adler; Raj P Chaudhary; Ajeet K Khilnani; Mahalaxmi Pillai; Shweta Sardhara; Pragati Bharai. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13570558/. Framing: Full frame (unmodified histology figure). SHA-256: `9e0dc799790bebf599d759214b741b365e74a3a5da514650dbf86c8d846f9930`.
- **cmp-infantile_hemangioma** (`assets/cmp/cmp-infantile_hemangioma.jpg`) — *Uncommon Localization of Pyogenic Granuloma: A Case Report of Eyebrow Involvement*. Creator: Alexander Muacevic; John R Adler; Abdulrahman Saleh Aldairi; Faris Alsaedi; Rana Al-Zaidi; Ibrahim Allihibi; Mohammad Hakim; Homaid Alotaibi. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12634483/. Framing: Full frame (unmodified histology figure). SHA-256: `6d7c3c34d7d472cc6b26acc54c9802d3588d3d97c57075b02f66dce4a6462484`.
- **cmp-kaposi** (`assets/cmp/cmp-kaposi.jpg`) — *File:Kaposi sarcoma high mag.jpg*. Creator: Nephron. License: CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0). Source: https://commons.wikimedia.org/wiki/File:Kaposi_sarcoma_high_mag.jpg. Framing: Full frame (unmodified histology figure). SHA-256: `c4712c4c4af439a1b1aeaa44696d7523ccc1dd09be055f1516075414f1caafff`.
- **cmp-lcv** (`assets/cmp/cmp-lcv.jpg`) — *Pembrolizumab and Nivolumab-Induced Late Drug Reaction With Eosinophilia and Systemic Symptoms (DRESS): A Case Report*. Creator: Alexander Muacevic; John R Adler; Ahmed Alqefari; Abdulelah A Aldossari; Mohammed Y Almohaimeed; Khalid A Aldossari; Ayoub Almohaimeed; Naif Aldossari; Hala Elsaka. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13036578/. Framing: Full frame (unmodified histology figure). SHA-256: `aaa5de87f659bc9c847b721eae87ab30fb8adc283435eede0f991df1abc4087d`.
- **cmp-lepromatous** (`assets/cmp/cmp-lepromatous.jpg`) — *Lepromatous Leprosy Presenting With Preserved Sensation: A Case Report*. Creator: Alexander Muacevic; John R Adler; Akinlolu C Shiyanbola; Paulinus C Emezie; Olanrewaju Saheed; Olagoke Erinomo; Oladipo Omoseebi. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13294642/. Framing: Full frame (unmodified histology figure). SHA-256: `e12ee453b59447aff9af4d8d1fd2c0a9489fd653e6cafd154b27cb5a098df4ba`.
- **cmp-linear_iga** (`assets/cmp/cmp-linear_iga.jpg`) — *Azithromycin as a Possible Cause of Linear IgA Bullous Dermatosis*. Creator: Cailin O’Connell; Nicole N Dacy; Shannon C Brown; Lisa Lopez. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10241994/. Framing: Full frame (unmodified histology figure). SHA-256: `33b3d1c32f98e5160123ec28efadfbe6e0c7ab9c24b5ec0dedbaaa29748ecb4d`.
- **cmp-lpp** (`assets/cmp/cmp-lpp.jpg`) — *Scarring Alopecias: Pathology and an Update on Digital Developments*. Creator: Donna M. Cummins; Iskander H. Chaudhry; Matthew Harries; Michal Tomcik. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8698437/. Framing: Full frame (unmodified histology figure). SHA-256: `ed9ae6d08e3687f21fff21d9dc4fc9a9d99a7cf14fd7c027911f73cebb333cb3`.
- **cmp-ls** (`assets/cmp/cmp-ls.jpg`) — *File:Lichen sclerosus - very high mag.jpg *. Creator: Nephron. License: CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0). Source: https://commons.wikimedia.org/wiki/File:Lichen_sclerosus_-_very_high_mag.jpg. Framing: Full frame (unmodified histology figure). SHA-256: `3224446e7f227b59ca890bcb7d7359ae01300d79aac53cb4df1f778707df2096`.
- **cmp-lupus_panniculitis** (`assets/cmp/cmp-lupus_panniculitis.jpg`) — *Cytophagic Histiocytic Panniculitis and Kikuchi-Fujimoto-Like Lymphadenitis in a Patient With Systemic Lupus Erythematosus*. Creator: Aref Moshayedi; Sofia Shea; Abhishek Nandan; Sarah Ford. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9547667/. Framing: Full frame (unmodified histology figure). SHA-256: `fa9bfb0fb3cec2a855adba2c160cdc9d4f655b0e99738e89a0e5929b5c68a03c`.
- **cmp-mac** (`assets/cmp/cmp-mac.jpg`) — *Microcystic Adnexal Carcinoma: A Rare and Locally Aggressive Adnexal Neoplasm*. Creator: Alexander Muacevic; John R Adler; Diana Maria Ibarra Tostado; Teresa Jannete Ortega Valls; Renata Monserrat Espejo Nuño; Alexia Maria Lemus Núñez; José Alfredo Soto-Ortiz. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13521589/. Framing: Cropped to single H&E histology panel [0.00, 0.00, 0.33, 1.00]. SHA-256: `31c3f0186f1bac19bee344ebf0004d2b849be3b796a952c40074bd63ed495fd5`.
- **cmp-martorell** (`assets/cmp/cmp-martorell.jpg`) — *Livedoid vasculopathy, calciphylaxis, and Martorell’s hypertensive ulcer: update on ischemic ulcers due to impaired microcirculation of the lower limbs ☆*. Creator: Priscila Neri Lacerda; Lucas Campos Garcia; Izabelle Ferreira da Silva Mazeto; Hélio Amante Miot; Luciana Patricia Fernandes Abbade. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11963012/. Framing: Full frame (unmodified histology figure). SHA-256: `f58a3d6bedabdb1a7ab7d68733cd6ea885e2e4404d51f35c54eba82ed1f3115b`.
- **cmp-molluscum** (`assets/cmp/cmp-molluscum.jpg`) — *Resolution of Molluscum Contagiosum After Discontinuation of Topical Corticosteroids During Dupilumab Therapy for Atopic Dermatitis: A Case Report*. Creator: Marina Yunoki; Kensuke Fukuchi; Toshiharu Fujiyama; Taisuke Ito; Tetsuya Honda. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11415223/. Framing: Full frame (unmodified histology figure). SHA-256: `918e1cdb2d9e587ff717e6de8c9e3c19381f2bfc92216c6bb724a979cd7127a6`.
- **cmp-morphea** (`assets/cmp/cmp-morphea.jpg`) — *File:Morphea -- intermed mag.jpg*. Creator: Nephron. License: CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0). Source: https://commons.wikimedia.org/wiki/File:Morphea_--_intermed_mag.jpg. Framing: Full frame (unmodified histology figure). SHA-256: `bf0a12a8a496e5aa43df79b5ae5c24b383cb7c7372c536a89e1f7a3f6e2229a7`.
- **cmp-mycosis_fungoides** (`assets/cmp/cmp-mycosis_fungoides.jpg`) — *Coexistence of Mycosis Fungoides and Hodgkin Lymphoma in a Pediatric Patient: A Report of a Rare Case*. Creator: Alexander Muacevic; John R Adler; Cynthia Shanat Cruz Medina; José Alfredo Barrientos Hernandez; Victor Manuel Vargas Vargas; Miriam Ixell Escamilla López; Eduardo Tellez Bernal. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13456330/. Framing: Full frame (unmodified histology figure). SHA-256: `5df40102af2fa38e56c453a52e6d5b6733163eb3a21dfcab46999454b36c32a0`.
- **cmp-neurofibroma** (`assets/cmp/cmp-neurofibroma.jpg`) — *File:Neurofibroma, intermed. mag.jpg *. Creator: CoRus13. License: CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0). Source: https://commons.wikimedia.org/wiki/File:Neurofibroma,_intermed._mag.jpg. Framing: Full frame (unmodified histology figure). SHA-256: `08d6cae10e5c676caf28efa53f77910a65c6734a693c29e12d8015961d2ea915`.
- **cmp-nl** (`assets/cmp/cmp-nl.jpg`) — *Successful treatment of necrobiosis lipoidica and associated retinal vasculitis with tumor necrosis factor (TNF)-alpha inhibitor*. Creator: Ketaki Panse; Manuela Herrera; Maxwell Fung; Alain Brassard; Kareem Moussa. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10407115/. Framing: Full frame (unmodified histology figure). SHA-256: `72aa0ee36e607d8bbc7ccc1b03be889cc52daab120a035999228718a8339df7d`.
- **cmp-paget** (`assets/cmp/cmp-paget.jpg`) — *Non-Surgical Management of Scrotal Extramammary Paget Disease: A Case Report of a Cutaneous Malignancy Treated with Depth-Guided Superficial Radiation Therapy*. Creator: Douglas Jaxon Vadner; Sidney Smith; Geoffrey Brown. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13214932/. Framing: Cropped to single H&E histology panel [0.51, 0.00, 1.00, 0.49]. SHA-256: `a233dc08fe96302957b6c50d85e0d7f9479bea447b2968025eae0ab4818df60c`.
- **cmp-pen** (`assets/cmp/cmp-pen.jpg`) — *Unraveling Palisaded Encapsulated Neuroma: A Case Report and Diagnostic Challenges*. Creator: Alexander Muacevic; John R Adler; Kawaiola Cael Aoki; Joseph Gofman; Merrick D Elias. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11512661/. Framing: Full frame (unmodified histology figure). SHA-256: `ef77d1632a19d356b7a546074d67e158652e5528d082c04a51e8d2379817f4f4`.
- **cmp-pg** (`assets/cmp/cmp-pg.jpg`) — *Postoperative Pyoderma Gangrenosum Mimicking Early Periprosthetic Joint Infection After Total Hip Arthroplasty in a Patient With Hairy Cell Leukemia: A Diagnostic Challenge*. Creator: Alexander Muacevic; John R Adler; Richard Lehnert; Stephanie Schneider; Bernhard Walker; Daniel Schrednitzki. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13403944/. Framing: Full frame (unmodified histology figure). SHA-256: `e38952b4030b5141a81914450dc0f1fea4408530397aabe0e7f7342a59445dba`.
- **cmp-pilar_cyst** (`assets/cmp/cmp-pilar_cyst.jpg`) — *A Rare Presentation of a Pilar (Trichilemmal) Cyst of the Upper Arm in an Elderly Male*. Creator: Alexander Muacevic; John R Adler; Jasndeep Kaler; Ulrica S Armbrister; Taylor Tomko; Frederick Tiesenga. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13625924/. Framing: Full frame (unmodified histology figure). SHA-256: `1b6beba729774b5c96887c7dc074a70f82da17a5d8ea517a9e066f9d6bd07d4b`.
- **cmp-pilar_sheath** (`assets/cmp/cmp-pilar_sheath.jpg`) — *A Dilated Pore of Winer on the Thigh: Clinical and Histopathological Correlation*. Creator: Alexander Muacevic; John R Adler; Adnan Ahmad; Alsadat Mosbeh; Yashpal Manchanda; Kawthar Safar; Danah Al-Rasheedi; Fai Al-Saleeli; Abeer Albazali. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12638457/. Framing: Full frame (unmodified histology figure). SHA-256: `7183c1ed8ae0875f19310861f6c7c977b7586f82b915a922c7acd823b5f75150`.
- **cmp-pinkus** (`assets/cmp/cmp-pinkus.jpg`) — *Case for diagnosis. Fibroepithelioma of Pinkus in a 76-year-old patient ⋆*. Creator: Nicole Baldin; Gabriela Galvão Santos; Paulo Ricardo Martins Souza; Laura Luzzatto. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9263628/. Framing: Full frame (unmodified histology figure). SHA-256: `7ca6bc080bfb5be86f2b15e3ff0c33f0110a83fc4f12f9b6ed73cf23de53389c`.
- **cmp-post_steroid_panniculitis** (`assets/cmp/cmp-post_steroid_panniculitis.jpg`) — *Subcutaneous fat necrosis of the newborn with fluctuant nodules mimicking infection*. Creator: See PMC11101693 authors. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11101693/. Framing: Full frame (unmodified H&E histology figure). SHA-256: `60eb8b996a894ae26535d5a67f99120df12036918d377c4b2e9977665d78f186`.
- **cmp-prp** (`assets/cmp/cmp-prp.jpg`) — *Pityriasis Rubra Pilaris Following COVID-19 Infection: A Case of Successful Treatment With Ixekizumab*. Creator: Madelyn N Ross; William T Snider; Ian Depew; Shane Cook. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11890502/. Framing: Full frame (unmodified histology figure). SHA-256: `3ca827f449b7378c30d3543101045f490775933e8f1f0a5f9405da99c737ce60`.
- **cmp-psoriasis** (`assets/cmp/cmp-psoriasis.jpg`) — *Dupilumab-induced generalized pustular psoriasis in an elderly patient: a case report and literature review ؆*. Creator: Sangho Lee; Francis Yi Xing Lai; Senhong Lee. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13279149/. Framing: Full frame (unmodified histology figure). SHA-256: `37129c007ab36c310b69eb838992ea762ca62483f7807425f0338d3b6170aefe`.
- **cmp-ptt** (`assets/cmp/cmp-ptt.jpg`) — *Proliferating trichilemmal tumor*. Creator: See PMC10589485 authors. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10589485/. Framing: Full frame (unmodified H&E histology figure). SHA-256: `c050378f9e4b4c49d5ddd2d35416e20ed7c710c6a86fc04455efeb7ebd5c27d7`.
- **cmp-pv** (`assets/cmp/cmp-pv.jpg`) — *File:Pemphigus vulgaris - high mag.jpg *. Creator: Nephron. License: CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0). Source: https://commons.wikimedia.org/wiki/File:Pemphigus_vulgaris_-_high_mag.jpg. Framing: Full frame (unmodified histology figure). SHA-256: `a90deb319983365be335577f4562aa6cfacaed9b99f2d656ad54086409f5303d`.
- **cmp-reed** (`assets/cmp/cmp-reed.jpg`) — *Acral reed nevus with parallel ridge pattern: an exception to the rule of malignancy*. Creator: See PMC9984706 authors. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9984706/. Framing: Cropped to single H&E histology panel C [0.51, 0.00, 1.00, 0.49]. SHA-256: `f09afa9f69f0e8083f84dd7eb2d1d824ed7d341bd7a1affc57c8558ec364a166`.
- **cmp-sarcoid** (`assets/cmp/cmp-sarcoid.jpg`) — *File:Sarcoidosis histology skin involvement.jpg *. Creator: Jensflorian. License: CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0). Source: https://commons.wikimedia.org/wiki/File:Sarcoidosis_histology_skin_involvement.jpg. Framing: Full frame (unmodified histology figure). SHA-256: `e56c4391300095d321af2acdd32f168e1052de1bac62dc8ffd4c389442337e2d`.
- **cmp-scap** (`assets/cmp/cmp-scap.jpg`) — *Uncommon but Not Elusive: A Case of Syringocystadenoma Papilliferum in the External Auditory Canal*. Creator: Alexander Muacevic; John R Adler; Tabitha Shirani; Suhana Rahim; Nur Eliana Ahmad Tarmizi; Avatar Singh Mohan Singh; Chua Hui Heng. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10757048/. Framing: Full frame (unmodified H&E histology figure). SHA-256: `b2311a8300222010cf589076245b48fd032c36e09bee4b0c68db74ab0c6c3f7d`.
- **cmp-sccis** (`assets/cmp/cmp-sccis.jpg`) — *Arsenical keratoses with Bowen disease in Kuwait revealing transnational household well-water exposure*. Creator: Hashem Boalbanat; Ahmad Alsarraf; Daniah Hassan; Mohammad Hasan. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13571251/. Framing: Cropped to single H&E histology panel [0.00, 0.51, 0.49, 1.00]. SHA-256: `55ed51b2edb72cae566c13f95d6ca73f15adc5a255998e522db84e9c9e17cf24`.
- **cmp-scfn** (`assets/cmp/cmp-scfn.jpg`) — *Subcutaneous Fat Necrosis and Hypercalcemia with Nephrocalcinosis in Infancy: Case Report and Review of the Literature*. Creator: Katerina Chrysaidou; Georgios Sargiotis; Vasiliki Karava; Dimitrios Liasis; Victor Gourvas; Vissarios Moutsanas; Athanasios Christoforidis; Stella Stabouli; Yohei Ikezumi. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8151818/. Framing: Full frame (unmodified histology figure). SHA-256: `c23e276e85eeee7ff1cf11430991903e590d219208b9391f557dc847a544a34c`.
- **cmp-sebaceous_adenoma** (`assets/cmp/cmp-sebaceous_adenoma.jpg`) — *File:Sebaceous adenoma - very high mag.jpg *. Creator: Nephron. License: CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0). Source: https://commons.wikimedia.org/wiki/File:Sebaceous_adenoma_-_very_high_mag.jpg. Framing: Full frame (unmodified histology figure). SHA-256: `b5013532dd36bc9a6271c3fffff43bc1e6bc4827e6daf7fec28d6d33c097db48`.
- **cmp-sebaceous_hyperplasia** (`assets/cmp/cmp-sebaceous_hyperplasia.jpg`) — *Eruptive sebaceous hyperplasia induced by oral tacrolimus with good therapeutic response to isotretinoin*. Creator: See PMC13123472 authors. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13123472/. Framing: Cropped to single H&E histology panel [0.00, 0.00, 0.50, 1.00]. SHA-256: `0112eb042e36317b012a87eccb782f1a8fe9346b870c48fa7f365ac2c8d9f7ff`.
- **cmp-spiradenoma** (`assets/cmp/cmp-spiradenoma.jpg`) — *Spiradenoma: A Case Report and Review of the Literature*. Creator: Jia-Ying Chang; Yen-Chang Chen; Dah-Ching Ding; Giulia Ciccarese. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11763788/. Framing: Cropped to single H&E histology panel [0.00, 0.00, 0.49, 0.49]. SHA-256: `30df8244e60f3afe87b0520443ce9bd2c6ef89c19739055c05b7a5f4d1e8cdaa`.
- **cmp-spitz** (`assets/cmp/cmp-spitz.jpg`) — *Pigmented Spitz nevus of the lip*. Creator: João Teixeira; Mariana Pedroso; José Carlos Cardoso; Inês Coutinho; Hugo Schönenberger de Oliveira. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12890817/. Framing: Full frame (unmodified histology figure). SHA-256: `a033a604ea7c85d15d0e16afa742ecc61637e4a3d7629415e26de71436c5e0e0`.
- **cmp-spongiotic** (`assets/cmp/cmp-spongiotic.jpg`) — *Pembrolizumab and Nivolumab-Induced Late Drug Reaction With Eosinophilia and Systemic Symptoms (DRESS): A Case Report*. Creator: Alexander Muacevic; John R Adler; Ahmed Alqefari; Abdulelah A Aldossari; Mohammed Y Almohaimeed; Khalid A Aldossari; Ayoub Almohaimeed; Naif Aldossari; Hala Elsaka. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13036578/. Framing: Full frame (unmodified high-power H&E histology figure). SHA-256: `2ac4fba3999e04b898986fb145ea156b4311d1c1b14f6bbbc8e04be4f49b178a`.
- **cmp-sptcl** (`assets/cmp/cmp-sptcl.jpg`) — *A Case of Pediatric Subcutaneous Panniculitis-like T-Cell Lymphoma Successfully Treated with Immunosuppressive Therapy*. Creator: Min Chong Kim; Dong Hoon Shin; Jae Min Lee; Ahad Ahmed Kodipad; Ganesh Yadaigiri. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12384592/. Framing: Cropped to single H&E histology panel [0.00, 0.00, 0.49, 0.49]. SHA-256: `7a99b1bb678e587ebc4a1ca9827f8e58c2400bca1b442fc5db4ffe0461266b7c`.
- **cmp-superficial_fungi** (`assets/cmp/cmp-superficial_fungi.jpg`) — *Tinea Corporis and Tinea Pedis Can Masquerade As Other Cutaneous Conditions in Decedents: Forensic Dermatology of Dermatophyte Infections*. Creator: Alexander Muacevic; John R Adler; Philip R Cohen; Katie F Hanson; Joseph A Prahlow. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12900264/. Framing: Full frame (unmodified histology figure). SHA-256: `8a0674a9e9748f5d86c3e6b479c7f4adae93d00de3631e98b1bfa4a54c290124`.
- **cmp-sweet** (`assets/cmp/cmp-sweet.jpg`) — *File:Sweet Syndrome (neutrophilic dermatosis) (4703038177).jpg*. Creator: Ed Uthman  from Houston, TX, USA. License: CC BY 2.0 (https://creativecommons.org/licenses/by/2.0). Source: https://commons.wikimedia.org/wiki/File:Sweet_Syndrome_(neutrophilic_dermatosis)_(4703038177).jpg. Framing: Full frame (unmodified histology figure). SHA-256: `b8dc1dda536b33623f25dd6553e86764954520f7986ea4085450c9f4b2cee5e2`.
- **cmp-syncytial_myoepithelioma** (`assets/cmp/cmp-syncytial_myoepithelioma.jpg`) — *Cutaneous Syncytial Myoepithelioma with Positive CD34 Immunohistochemical Staining: An Unusual Tumor and a Challenging Diagnosis*. Creator: Cesare Ariasi; Carola Romanò; Iacopo Ghini; Gaetano Licata; Luca Rubelli; Grazia Linda Artelli; Piergiacomo Calzavara-Pinton; Mariachiara Arisi; Gürkan Kaya. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10529716/. Framing: Cropped to single H&E histology panel [0.51, 0.00, 1.00, 0.49]. SHA-256: `004c07530d4c7b05f1538019d802fd933ec33227a6b7f9596a4d4af96dca3a11`.
- **cmp-syringoma** (`assets/cmp/cmp-syringoma.jpg`) — *Recurrent Unilateral Vulvar Syringoma Mimicking Treatment-Resistant Condyloma Acuminata: A Case Report and Review of the Literature*. Creator: Saeed Baradwan; Mohammad Alyafi; Haneen Al-Maghrabi; Sumaih Shinawi; Andrea Tittarelli. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13564966/. Framing: Cropped to single H&E histology panel [0.51, 0.00, 1.00, 0.49]. SHA-256: `813395644b4a8513f83ee8f4ccb3f85cab4cad5c3bce6316194463dd46402fbb`.
- **cmp-te** (`assets/cmp/cmp-te.jpg`) — *Scalp Biopsies for Alopecia*. Creator: See PMC13605222 authors. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13605222/. Framing: Cropped to H&E histology panels [0.33, 0.02, 1.00, 1.00]. SHA-256: `2453609e1ccbc4d6564a6715f7a079b9194d786a44e997fa5ca2cf4e4d87b8df`.
- **cmp-trichilemmoma** (`assets/cmp/cmp-trichilemmoma.jpg`) — *Report of Basal Cell Carcinoma Occurring With a Desmoplastic Trichilemmoma Successfully Treated With Mohs Micrographic Surgery*. Creator: Alexander Muacevic; John R Adler; Haleigh D Stafford; Yelena Dokic; Yve Huttenbach; Carina Wasko; Jennifer S Ranario. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11227905/. Framing: Cropped to single H&E histology panel [0.51, 0.00, 1.00, 1.00]. SHA-256: `206c74f3057b824ee651748b06a2e15982fb4d180b023e48545b9ead1f986db3`.
- **cmp-trichoblastoma** (`assets/cmp/cmp-trichoblastoma.jpg`) — *The Multiple Faces of Nodular Trichoblastoma: Review of the Literature with Case Presentation*. Creator: See PMC8293240 authors. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8293240/. Framing: Cropped to H&E histology panel [0.00, 0.00, 0.50, 1.00]. SHA-256: `f6963aca3089e47b6e3e9cd2b9fe626d72d15365c61b2dbbf93021a054ad82ed`.
- **cmp-trichofolliculoma** (`assets/cmp/cmp-trichofolliculoma.jpg`) — *In vivo reflectance confocal microscopic findings in a case of trichofolliculoma ☆*. Creator: Isil Karaarslan; Gokturk Oraloglu; Banu Yaman. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9073312/. Framing: Cropped to single H&E histology panel [0.00, 0.00, 0.48, 1.00]. SHA-256: `28453e29f620a8bd8c88f7d5021e991aa75a0f917292c7ecdd180e8f9cef6392`.
- **cmp-trichotillomania** (`assets/cmp/cmp-trichotillomania.jpg`) — *Intraosseous hair-induced cyst-like lesion of the maxilla associated with trichotillomania: first reported case and review of the literature*. Creator: Jay Saepoo; Steven Dorris; Kittiphoj Tikkhanarak; Sherry Timmons; Nidhi Handoo; John Hellstein; Adam Holton; Emily Lanzel. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12779652/. Framing: Cropped to single H&E histology panel [0.51, 0.50, 1.00, 1.00]. SHA-256: `84263c6b700797223b1dc1f550a73eb0fc46d5db673f426fe5d01c9b3d54f0a5`.
- **cmp-tuberculoid** (`assets/cmp/cmp-tuberculoid.jpg`) — *Morbihan disease-like presentation of tuberculoid leprosy*. Creator: Abdullah Al-Omair; Moath Al Busair; Abdulaziz Al Sadhan; Ahmed Alhumidi. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10869309/. Framing: Full frame (unmodified histology figure). SHA-256: `458b98f10541cf2c68c69b36ba481793a13fc84095fbe8c3fe9584b8ee4b21a0`.
- **cmp-warty_dyskeratoma** (`assets/cmp/cmp-warty_dyskeratoma.jpg`) — *Claudin-4 Upregulation in Acantholytic and Autoimmune-Mediated Bullous Disorders*. Creator: See PMC10969394 authors. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10969394/. Framing: Cropped to single H&E histology panel C [0.00, 0.33, 0.50, 0.67]. SHA-256: `c4ad90be4bc1dfc24fcc743d9e7748abb6055af9aa4fbb2177c819e125594d2b`.
- **cmp-yeasts** (`assets/cmp/cmp-yeasts.jpg`) — *Disseminated Histoplasmosis: The Great Mimicker in Patients With Advanced HIV Disease*. Creator: Alexander Muacevic; John R Adler; Leslie Atenas Arteaga Bruno; Josue Luis Medina Estrada; Maritza de los Angeles Astudillo Melgar; Moises De la Cruz Cuevas; Marina Romero Navarrete. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13475915/. Framing: Full frame (unmodified histology figure). SHA-256: `ee4c52718fa4a7336a5d670e0d4503531aceef6a59acc4ee0483ee4a3517aef5`.
- **cmp-zinc** (`assets/cmp/cmp-zinc.jpg`) — *Necrolytic migratory erythema and hypoglycemia revealing a pancreatic neuroendocrine tumor*. Creator: Marine Roux; Aurélie Miot; Damien Boutin. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13320245/. Framing: Full frame (unmodified histology figure). SHA-256: `a3aab422d9f37343c314b15179ef09a567f228ec9f6ceb4a876300a262c684f1`.


## End-of-Section & Comprehensive Board Review MCQ Images (`assets/mcq/*`)

The 67 fields below are review material. Their correspondence to the questions remains pending specialist review, with a known mismatch in section 1, case 1. Some images overlap with the study or review sets.

- **mcq-sec01-01** (`assets/mcq/sec01_05/mcq_s01_c01.jpg`) — *Genital Folliculosebaceous Cystic Hamartoma: A Case Report and Concise Review of the Literature* (PMC9397042, DOI: `10.3390/dermatopathology9030032`). Creator: Maged Daruish; Mona Abdel-Halim Ibrahim. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9397042/. Caption: Anastomosing epithelial strands with multiple radiating sebaceous glands. Artefactual retraction can be seen between the mesenchymal component and surrounding uninvolved dermis. (H&E) ×100.. SHA-256: `3c043d66793adbc1d2011c7153c8521cde06ffa6508d56154ce06f0bcdf71cbe`.
- **mcq-sec01-02** (`assets/mcq/sec01_05/mcq_s01_c02.jpg`) — *Apocrine Hidrocystoma of Foreskin: A Rare Benign Cystic Lesion* (PMC13092328, DOI: `10.7759/cureus.107284`). Creator: Alexander Muacevic; John R Adler; Lin Aung Han; Laura Potter; Mallikarjun Bardapure. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13092328/. Caption: Histopathological feature of apocrine hidrocystoma (H&E, x20) showing large cystic structures in dermis lined by double layers of epithelial cells. SHA-256: `5a9405268b7455050cc8790a0df61d1a4ddf14e535ff038ad9b36924ee00734f`.
- **mcq-sec02-01** (`assets/mcq/sec01_05/mcq_s02_c01.jpg`) — *Upadacitinib Treatment for Fulminant Cutaneous and Mucosal Lichen Planus* (PMC13242173, DOI: `10.7759/cureus.108423`). Creator: Alexander Muacevic; John R Adler; Aarushi Gulati; Brittany P Smirnov. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13242173/. Caption: Cutaneous LP at 40x. Hematoxylin and eosin-stained section showing a dense band-like lymphocytic infiltrate closely apposed to the epidermis with basal layer injury, consistent with lichenoid interface dermatitis. LP: Lichen planus. SHA-256: `70f9e9df87979aed5796e373ef8f520cfe168eb09a919ebf91d26da4b6815fb6`.
- **mcq-sec02-02** (`assets/mcq/sec01_05/mcq_s02_c02.jpg`) — *Concurrent Gastrointestinal Perforation and Cardiopulmonary Arrest in Toxic Epidermal Necrolysis: A Case of Profound Multi-organ Involvement* (PMC13252684, DOI: `10.7759/cureus.108665`). Creator: Alexander Muacevic; John R Adler; Sheikha Alketbi; Amani Abdulla AlFalasi; Alia Galadari. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13252684/. Caption: Skin biopsy histopathology showing full-thickness epidermal necrosis with dermo-epidermal separation and a basket-weave stratum corneum (hematoxylin and eosin stain, ×20 magnification).. SHA-256: `1d1cc5a317fa420021add3929e6e6d327d6fc60ce4312663489fe3cdf87d2dd5`.
- **mcq-sec02-03** (`assets/mcq/sec01_05/mcq_s02_c03.jpg`) — *Dupilumab-Induced Psoriasiform Eruption in an 83-Year-Old Patient* (PMC13270905, DOI: `10.7759/cureus.109041`). Creator: Alexander Muacevic; John R Adler; Vy X Pham; Erik Gilbertson. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13270905/. Caption: Skin biopsy (a) 10x skin biopsy using hematoxylin and eosin (H&E) staining showing spongiotic dermatitis with eosinophils before starting dupilumab. Superficial perivascular inflammatory infiltrate is also notable. (b) 10x skin biopsy using H&E staining showing mild, patchy parakeratosis with alternating orthohyperkeratosis and a predominantly preserved granular cell layer overlying irregular epidermal acanthosis and spongiosis consistent with psoriasiform changes after starting dupilumab. Compared to (a), rete ridges are notably elongated and acanthosis is regular, which is a characteristic finding of psoriatic processes.. SHA-256: `abe8f4b7e080599b04dd9cede741ee65e17ce806c493e8b9a181f18b705313c8`.
- **mcq-sec03-01** (`assets/mcq/sec01_05/mcq_s03_c01.jpg`) — *Pembrolizumab and Nivolumab-Induced Late Drug Reaction With Eosinophilia and Systemic Symptoms (DRESS): A Case Report* (PMC13036578, DOI: `10.7759/cureus.104469`). Creator: Alexander Muacevic; John R Adler; Ahmed Alqefari; Abdulelah A Aldossari; Mohammed Y Almohaimeed; Khalid A Aldossari; Ayoub Almohaimeed; Naif Aldossari; Hala Elsaka. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13036578/. Caption: Epidermis with hyperkeratosis, parakeratosis, acanthosis, and Munro's microabscess (H&E stain). SHA-256: `cb896b6e5cc5b35b3f336e4ceb162ef67f6db9127d4cfbdd89227318be3ab862`.
- **mcq-sec03-02** (`assets/mcq/sec01_05/mcq_s03_c02.jpg`) — *Misdiagnosed Pityriasis Rubra Pilaris Successfully Managed With Isotretinoin: A Case Series* (PMC10166574, DOI: `10.7759/cureus.38657`). Creator: Nayla Al Khalifa; Manal Alsabbagh; Mazen Raees; Eman Aljufairi. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10166574/. Caption: Skin biopsy shows lamellar orthokeratosis, hypergranulosis, and broad elongated rete ridges. A mild superficial perivascular lymphocytic infiltrate is noted. (Hematoxylin and eosin stain, original magnification x20 and x100). SHA-256: `68ca37a24b7278491d84a9391b079a9ea9aee7e7c38011633a789da1d16486f6`.
- **mcq-sec03-03** (`assets/mcq/sec01_05/mcq_s03_c03.jpg`) — *Bilateral Linear Porokeratosis Treated With Topical Cholesterol 2%/Lovastatin 2%* (PMC9428266, DOI: `10.7759/cureus.27540`). Creator: Darlene Diep; Tyler Janitz; Kamilah S Kannan; Alison Crane; Bineetha Aluri; Kevin Wright; William Baker. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC9428266/. Caption: Microscopic presentation of linear porokeratosis Lower (A) and higher (B) power views of the biopsy specimen showing cornoid lamellae (black arrows), parakeratosis, and dyskeratosis in the epidermis (hematoxylin-eosin: A=x 1 and B=x10).. SHA-256: `88224f98500bbd62303fc02af3eae14f6ef5cee6ed3f51782816a56371c07d21`.
- **mcq-sec04-01** (`assets/mcq/sec01_05/mcq_s04_c01.jpg`) — *Deep Granuloma Annulare After Scalp Infection: Wolf’s Isotopic Response in a Pediatric Patient* (PMC12680449, DOI: `10.7759/cureus.96166`). Creator: Alexander Muacevic; John R Adler; Juliana M O'Reilly; Henok Eskinder; Elaine Keung; Luke Bloomquist; Shena Kravitz. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12680449/. Caption: Histology findings - hematoxylin and eosin (H&E) stain (a) At 4x, the hematoxylin and eosin section displays cellular dermal fibroconnective tissue with abundant inflammation and areas of necrobiosis to include foci of collagenolytic debris and mucin. (b) At 10x, the necrobiosis (red arrow) is variably eosinophilic to myxoid and surrounded by palisading lympho-histiocytic inflammatory infiltrate (blue arrow). SHA-256: `1a237a7cae727672ef8d14169d27f0a124553b4adcab1964de4a6403b44c9baa`.
- **mcq-sec04-02** (`assets/mcq/sec01_05/mcq_s04_c02.jpg`) — *Concurrent Vulvar Vitiligo and Lichen Sclerosus: The Importance of Melanocyte-Specific Immunostains in Resolving Diagnostic Ambiguity* (PMC13060205, DOI: `10.7759/cureus.104909`). Creator: Alexander Muacevic; John R Adler; Nabor S Mireles; Kaitlyn Levett; Annie Dai; Abdul Hafeez Diwan; Omid Jalali. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13060205/. Caption: Permanent section (H&E, 100×) Mild epidermal thinning (white double-headed arrow) is present over a homogeneously hyalinized papillary dermis (black brackets) and a dense, band-like lymphocytic infiltrate (red arrow).. SHA-256: `286c6c5ed83920dedcd3c8d8c1f664813787af4b5c113e4eaa7661d05ad3b9e5`.
- **mcq-sec04-03** (`assets/mcq/sec01_05/mcq_s04_c03.jpg`) — *Scleredema Diabeticorum: A Rare Metabolic Connective Tissue Manifestation of Type 2 Diabetes Mellitus Causing External Restrictive Lung Disease* (PMC11178434, DOI: `10.7759/cureus.60374`). Creator: Alexander Muacevic; John R Adler; Madhushan Ranabahu; Wasantha Karunarathna; Jayanjana Asanthi; Dinesh Dassanayake; Hemal Senanayake. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11178434/. Caption: Skin histology. The hematoxylin and eosin stain of the skin biopsy shows increased dermis volume due to increased collagen fibers and mucinous material. The red arrow shows type 1 collagen fibers, and the yellow arrow shows mucinous materials.. SHA-256: `d03974504c2d65e9ae82ef7ff85f3108cb5aa0a3d3b88b7c7f572bea7945211c`.
- **mcq-sec05-01** (`assets/mcq/sec01_05/mcq_s05_c01.jpg`) — *Cryoglobulinemic Vasculitis: Clinical Analysis of a Case and Its Diagnostic Relevance* (PMC13436841, DOI: `10.7759/cureus.112100`). Creator: Alexander Muacevic; John R Adler; Valeria Janet Martínez Evangelista; Paola V Rosales Verduzco; Ricardo Cid-Puente; Ana Laura Rodríguez Hernández; Nancy Arreola Sevilla. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13436841/. Caption: Hematoxylin and eosin-stained skin biopsy, high-power field (original magnification ×400), demonstrating a small dermal blood vessel with fibrinoid necrosis (blue arrow), prominent neutrophilic infiltration (green arrow), leukocytoclasia (yellow arrow), erythrocyte extravasation (red arrow), and endothelial damage (white arrow), findings characteristic of leukocytoclastic vasculitis.. SHA-256: `3c70a3670e7a527d74763ca7e535179bf056bf34f1b7b5726ccafaace7c1f1d4`.
- **mcq-sec05-02** (`assets/mcq/sec01_05/mcq_s05_c02.jpg`) — *Dapagliflozin-Induced Dermatological Condition: Sweet’s Syndrome* (PMC13355275, DOI: `10.7759/cureus.110647`). Creator: Alexander Muacevic; John R Adler; Nourah Alazemi; Adnan Ahmad; Alsadat Mosbeh; Abeer Albazali. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13355275/. Caption: High-power (×20) examination of skin biopsy Demonstrates papillary sub-epidermal edema with dermal infiltration (mainly neutrophils) with extravasated red blood cells and leukocytoclasia. SHA-256: `5f2d4d579b8d35354c79dde38b52d7f27ec2a68b7962e6650907a197c020f80e`.
- **mcq-sec05-03** (`assets/mcq/sec01_05/mcq_s05_c03.jpg`) — *Livedoid Vasculopathy with Severe Debilitating Neuropathy in a Prior Professional Athlete* (PMC11077617, DOI: `10.7759/cureus.57812`). Creator: Alexander Muacevic; John R Adler; Ian Del Valle; Devlin J Farr; Shannon Downie; Devin Broadwater; Peter W Barnes; Nam Nguyen; Jamison Hofer. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11077617/. Caption: Photomicrograph (100x) of skin punch from left lower leg away from ulcer. Low power demonstrates perivascular inflammation with evidence of inflammatory cells within the vessel walls. There is intravascular thrombosis and eosinophilic fibrinous exudate within the vessel walls.. SHA-256: `64aafbf33bae672801efd2ffde8411d4fa79813effe12243d752ce0ff69a0f6c`.
- **mcq-sec06-01** (`assets/mcq/sec06_10/mcq_s06_c01.jpg`) — *Pancreatic Panniculitis: A Case Associated With Acute Pancreatic Allograft Rejection* (PMC10810171, DOI: `10.7759/cureus.52925`). Creator: Alexander Muacevic; John R Adler; Avraham Kohanzadeh; Ariel Sher; Olivia Wind; Qiang Liu; Pooja Srivastava; Bijal Amin; Ranon Mann. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10810171/. Caption: Hematoxylin and Eosin stain (100x) demonstrating ghosts of lipocytes surrounded by basophilic material and a mixed inflammatory cell infiltrate, consistent with pancreatic panniculitis. SHA-256: `4ae9dac8e44b470daf8b2ff80029dd7872c1d4968f7ba848d0e8deea1a3197c0`.
- **mcq-sec06-02** (`assets/mcq/sec06_10/mcq_s06_c02.jpg`) — *Progression of Discoid Lupus to Lupus Panniculitis: An Unexplained and Likely Underreported Phenomenon* (PMC7505537, DOI: `10.7759/cureus.9904`). Creator: Christopher White; David Baltazar; Richard Miller. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC7505537/. Caption: Left Posterior Arm Histology Displaying Lupus Panniculitis This section of the punch biopsy demonstrates relative sparing of the superficial aspect of the sample, with nodular lymphoid aggregates (arrows) in the deep dermis (A); focal lymphoplasmacytic inflammation (squares) surrounds the adipose tissue (B,C), with typical lymphocytes and areas of sclerosis (star) interspersed with degenerated adipocytes (D).. SHA-256: `2e0a5765099b6683a7bde38895bcaec4166fcbfef0ec8e5c4dfd9c0f46647d18`.
- **mcq-sec06-03** (`assets/mcq/sec06_10/mcq_s06_c03.jpg`) — *Rapidly Progressive Cytophagic Histiocytic Panniculitis in a Child Triggered by Trauma and Scrub Typhus: A Dramatic Response to Cyclosporine* (PMC12951203, DOI: `10.7759/cureus.102680`). Creator: Alexander Muacevic; John R Adler; Pooja Unnikrishnan; Gopikrishna Mathurthi; Jami Vijayashree; Dilip Chandra. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12951203/. Caption: Histopathological features of cytophagic histiocytic panniculitis (hematoxylin and eosin stain). (A) Low-power view showing an intact epidermis with the involvement of the deeper dermis and subcutaneous tissue. (B) Low-power view demonstrating dense, patchy lobular lymphohistiocytic panniculitis involving the subcutaneous fat. (C) Intermediate-power view showing a moderately dense lymphohistiocytic infiltrate extending into the lower dermis with the prominent lobular involvement of the panniculus. (D) High-power view highlighting numerous large histiocytes with bilobed nuclei containing phagocytosed erythrocytes and nuclear debris (“bean-bag cells”), diagnostic of cytophagic activity.. SHA-256: `d7c968aa0efc3b90d56226f931f1ae03f3e3716c606f2dd333ef05ab43528286`.
- **mcq-sec07-01** (`assets/mcq/sec06_10/mcq_s07_c01.jpg`) — *Delayed-Onset Localized Bullous Pemphigoid on an Umbilical Hernia Repair Scar: An Example of Ruocco's Immunocompromised Cutaneous District* (PMC13509403, DOI: `10.7759/cureus.113453`). Creator: Alexander Muacevic; John R Adler; Ergün Tercan; Tubanur Cetinarslan; Peyker Temiz; Sule Yildiz Sagcan Tercan; Aylin Türel Ermertcan. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13509403/. Caption: Subepidermal separation and bullous formation (green arrow) (hematoxylin and eosin staining x40).. SHA-256: `2b7e2a8ab7345dee024ab9cfa69b09413c562b3b63c6320b9b3c4fb8c4042fc1`.
- **mcq-sec07-02** (`assets/mcq/sec06_10/mcq_s07_c02.jpg`) — *Pemphigus Foliaceus Mimicking Erythema Annulare Centrifugum: A Case Report* (PMC12869818, DOI: `10.7759/cureus.100813`). Creator: Alexander Muacevic; John R Adler; Takahiro Kobayashi; Shin Iinuma; Yasuyuki Fujita. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12869818/. Caption: Histopathology (high magnification) Acantholytic keratinocytes in the superficial epidermis (arrow) with minimal eosinophilic or neutrophilic infiltration (hematoxylin and eosin, original magnification ×400).. SHA-256: `5f95b1bd695046d39e92c1e5b4568064d1ba380885e0249080ac16628e9e5a38`.
- **mcq-sec07-03** (`assets/mcq/sec06_10/mcq_s07_c03.jpg`) — *Gingival-Dominant Presentation of DPP-4 Inhibitor-Associated Bullous Pemphigoid: A Case Report* (PMC13078854, DOI: `10.7759/cureus.105274`). Creator: Alexander Muacevic; John R Adler; Yasuyuki Fujii; Toshiyuki Kataoka; Chika Togashi; Moe Ishikawa; Yoko Kawase-Koga. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13078854/. Caption: Histopathological findings of the skin biopsy. Skin biopsy specimen from the right upper limb revealing a subepidermal blister containing numerous eosinophils. Dense perivascular infiltration of eosinophils and lymphocytes is also observed in the superficial dermis (hematoxylin and eosin staining). Scale bar = 200 μm.. SHA-256: `5b997c6659c8287ce010fdbeb35e520f30a671a840a2d337792f82686d1540b0`.
- **mcq-sec08-01** (`assets/mcq/sec06_10/mcq_s08_c01.jpg`) — *Atypical Histoid Leprosy With Virchowian Features: A Report of a Histologically Deceptive Case* (PMC12352862, DOI: `10.7759/cureus.88017`). Creator: Alexander Muacevic; John R Adler; Azalea Guadalupe Altamirano De La Cruz; César Alberto Santoyo Reza; Francisco Javier Lugo Rincón-Gallardo; Karen Sofia Cruz Dominguez; Lizeth Nayeli Gutiérrez Gómez. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12352862/. Caption: Histopathology (Ziehl-Neelsen staining, 100×): Abundant acid-fast bacilli and globi can be observed.. SHA-256: `08d80499e72f73418450d64955b830d7a3cd015b01da4ad534e038d986f45c1b`.
- **mcq-sec08-02** (`assets/mcq/sec06_10/mcq_s08_c02.jpg`) — *Diffuse Maculopapular Rash: An Uncommon Cutaneous Presentation of Secondary Syphilis* (PMC11661881, DOI: `10.7759/cureus.74087`). Creator: Alexander Muacevic; John R Adler; Landon Hobbs; Redina Bardhi; Priyanka Shah; Ali Rajabi-Estarabadi; Asfa Akhtar. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11661881/. Caption: Immunoperoxidase highlighting T. pallidum in the epidermis. Skin biopsy staining positive for spirochetes with immunohistochemistry (T. pallidum antibody, 400×). SHA-256: `7acd2033a32fdafb4fcf4695bb127d59ab31e2283efa0cf8d869b4f7683bdc3a`.
- **mcq-sec08-03** (`assets/mcq/sec06_10/mcq_s08_c03.jpg`) — *Treatment-Resistant Chromoblastomycosis Successfully Managed With Surgical Excision* (PMC11645176, DOI: `10.7759/cureus.73619`). Creator: Matthew B Martinelli; Clay J Cockerell; Philip R Cohen. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11645176/. Caption: Pathologic changes observed at higher magnification of the shave biopsy specimen of chromoblastomycosis Low magnification (A) and higher magnification (B-D) views of the granulomatous infiltrate and the presence of multiple thick-walled sclerotic (muriform or Medlar) bodies. The black circles in images A, B, and C include the portion of the dermal infiltrate that is shown in the subsequent photomicrograph. The black arrows in image D point to the brown-staining sclerotic bodies (Hematoxylin and eosin: A: x4, B: x10, C: x20, D: x40).. SHA-256: `497959dc328bd4db26f1436b5592366ac4b91cbd29204790ed5f13d4634b01fc`.
- **mcq-sec09-01** (`assets/mcq/sec06_10/mcq_s09_c01.jpg`) — *Surgical Excision and Skin Grafting for Severe Chronic Scalp Pyoderma: A Case Report and Literature Review* (PMC12315601, DOI: `10.7759/cureus.87162`). Creator: Alexander Muacevic; John R Adler; Ayane Ezaki; Suzuki Yushi; Mayuko Okura; Masahiro Toriumi; Junji Takano. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12315601/. Caption: Pathological findings Hyperkeratosis, follicular destruction, and abscess formation were observed. Hematoxylin and eosin (HE) staining (scale bar = 500 μm). SHA-256: `9e868c8e06b488ef968497a4a02ca1d1ca130e779d910df679fe6c2932782c77`.
- **mcq-sec09-02** (`assets/mcq/sec06_10/mcq_s09_c02.jpg`) — *Folliculotropic Mycosis Fungoides Masquerading as Nodulocystic Acne: A Diagnostic Challenge* (PMC12366769, DOI: `10.7759/cureus.88442`). Creator: Alexander Muacevic; John R Adler; Santiago Leal; Melanie Villamizar; Paola Rojas; Xavier Rueda. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12366769/. Caption: Histopathologic features of folliculotropic mycosis fungoides. Hematoxylin and eosin stain. (Top) Histopathology showing dense perifollicular lymphoid infiltrates involving hair follicles (triangles), consistent with folliculotropism. (Bottom) Higher magnification reveals mucinous degeneration of the follicular epithelium (arrow), a characteristic finding in this variant.. SHA-256: `788e091f7c286cf663b69e6726525b3620be13bbb147e04ea0b35a3eb7546f54`.
- **mcq-sec09-03** (`assets/mcq/sec06_10/mcq_s09_c03.jpg`) — *Plica Neuropathica (Polonica) Secondary to Diffuse Alopecia: A Case Report and Literature Review* (PMC12560555, DOI: `10.7759/cureus.93402`). Creator: Alexander Muacevic; John R Adler; Alondra Saray Polanco-Llanes; Abraham Isaí Cabello-Hernández; Paulina Nundehui Cortés-López; Ximena Gintare Alvarez-Estrada; Genaro Briseño-Gascón. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12560555/. Caption: Histological image of the scalp The terminal (T) to vellus (V) ratio is 3.2:1 (red arrow) with no pigment loss or dystrophic shafts. Follicular stumps without inflammatory infiltrate and sebaceous glands without alterations (black arrow) (hematoxylin-eosin stain; original magnification ×10). SHA-256: `19d8f24bd1c3d48d354b8764d01c6c4bd7360efbe0cc6bb064a22add9997b685`.
- **mcq-sec10-01** (`assets/mcq/sec06_10/mcq_s10_c01.jpg`) — *Systematized Linear Porokeratosis With Palmoplantar and Nail Involvement: A Rare Presentation* (PMC12988860, DOI: `10.7759/cureus.103504`). Creator: Alexander Muacevic; John R Adler; Greeshma Peddireddy; Divya Raviprakash; Leena Dennis Joseph; Adikrishnan Swaminathan. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12988860/. Caption: Histopathology revealed cornoid lamella, dyskeratotic keratinocytes (inset), and mild dermal perivascular and periadnexal lymphocytic infiltrates (H&E, 10x).. SHA-256: `9428d76d4a5a2dac9c21684800cb8b0fc43c9b7c108dff652e38d7dfa92969e4`.
- **mcq-sec10-02** (`assets/mcq/sec06_10/mcq_s10_c02.jpg`) — *Long-Standing Seborrheic Keratosis of the Scalp* (PMC12702391, DOI: `10.7759/cureus.96830`). Creator: Alexander Muacevic; John R Adler; Jean El Hajj; Claudia Chidiac; Myriam Hajj; Roland Tomb. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12702391/. Caption: Histopathologic examination (H&E stain, ×100) showing characteristic features of seborrheic keratosis such as papillomatous epidermal hyperplasia with acanthosis, hyperkeratosis, and multiple horn cysts.. SHA-256: `e6c80afe96764489f1609d1e91ae527134b8d332b6bca745930c936bf4d13641`.
- **mcq-sec10-03** (`assets/mcq/sec06_10/mcq_s10_c03.jpg`) — *Pedunculated Basal Cell Carcinoma Arising on the Nipple of a 62-Year-Old Man: An Atypical Presentation of the Most Common Skin Cancer* (PMC13390972, DOI: `10.7759/cureus.111301`). Creator: Alexander Muacevic; John R Adler; Bret Andersen; Peter Lee; Pooja Srivastava; Munir H Idriss. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13390972/. Caption: Biopsy histopathology showing basal cell carcinoma. Emanating from the basal layer of the epidermis are islands of basophilic tumor cells representing basal cell carcinoma, with peripheral palisading of the nuclei, associated fibromyxoid stroma, and stromal retraction. The sections show dense fibrous stroma with bundles of smooth muscle, suggestive of skin from the nipple region (hematoxylin & eosin stain, 4x (left pane) and 20x (right pane) magnification).. SHA-256: `138cf1bd67148380187fa78e764cd49cebfb285bf55a4225aeae32dfe54f35b7`.
- **mcq-sec11-01** (`assets/mcq/sec11_16/mcq_s11_c01.jpg`) — *Bullous Pilomatricoma of the Neck With Lymphatic Involvement: A Case Report* (PMC13031344, DOI: `10.7759/cureus.104260`). Creator: Alexander Muacevic; John R Adler; Guillermo Roa Álvarez; Mario Shuchleib Cukiert; Felix R Hernández Altamirano; Maria E Vega Memije. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13031344/. Caption: Histopathological features of bullous pilomatricoma (H&E). A) Low-power view (H&E slide in x40) showing a well-circumscribed, lobulated dermal tumor associated with marked superficial dermal edema and dilated lymphatic spaces. B) Intermediate magnification (H&E slide in x100) demonstrating epithelial tumor islands with peripheral basaloid cells and central eosinophilic ghost cells. C) (H&E slide in x100) Prominent lymphangiectasia and stromal edema surrounding the tumor nodules, correlating with the bullous clinical appearance.D) High-power view (H&E slide in x400) showing ghost cells with abrupt keratinization and adjacent foreign-body granulomatous reaction.. SHA-256: `a7206cc3a6ad3f1c427c18b24f4821f89158b7fb5f1c273d0922a020ea76cf08`.
- **mcq-sec11-02** (`assets/mcq/sec11_16/mcq_s11_c02.jpg`) — *Eccrine Poroma and Trichoblastoma Concurrently Arising Within a Nevus Sebaceous of Jadassohn: A Case Report* (PMC12657666, DOI: `10.7759/cureus.95544`). Creator: Alexander Muacevic; John R Adler; Anahi Santana Barreto; Amara Hazel Solorio Rivera; Nayeli González Pérez; María Fernanda Limón Limón; Ernesto Velazco Manzo. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12657666/. Caption: Follicular proliferation composed of basaloid cells with peripheral palisading (H&E, 10×).. SHA-256: `777590f1f2e598c2a2cc2fce461341d0a72836df17f6fab18ad3f3b57e85aced`.
- **mcq-sec11-03** (`assets/mcq/sec11_16/mcq_s11_c03.jpg`) — *Inverted Follicular Keratosis in a Young Female Patient: A Case Report of a Rare Occurrence* (PMC11848229, DOI: `10.7759/cureus.77907`). Creator: Alexander Muacevic; John R Adler; Haifa A Alfalah; Halah O Alamawi; Hamad J Aldhafiri; Alanood M Alharthi. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11848229/. Caption: Low power histologic review (H&E) from the skin shows a well circumscribed keratinized squamous cell lesion, with an endophytic growth pattern. (H&E): Hematoxylin and Eosin.. SHA-256: `476b51e9544bc3169b85ba380f9be089beac26e409a1734231a8d75c9e563cbb`.
- **mcq-sec12-01** (`assets/mcq/sec11_16/mcq_s12_c01.jpg`) — *Cutaneous Neoplasms with Sebaceous Differentiation: A Comprehensive Update on Clinical, Histopathological and Molecular Classification* (PMC13664556, DOI: `10.3390/cancers18183209`). Creator: Katharina Wiedemeyer; Iolanda Ferreira; David J Adams; Thomas Brenn. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13664556/. Caption: Sebaceous carcinoma (H&E). Infiltrative dermal lobules composed of atypical basaloid cells and multivacuolated sebocytes with scalloped hyperchromatic nuclei and brisk mitotic activity.. SHA-256: `1df6ce4ada22e65df80dbab72483ad7d5768fee7ab80e087413a6cd9da9e1236`.
- **mcq-sec12-02** (`assets/mcq/sec11_16/mcq_s12_c02.jpg`) — *Cytological Findings of Cylindroma: Differential Diagnosis and Literature Review* (PMC11681379, DOI: `10.7759/cureus.74648`). Creator: Alexander Muacevic; John R Adler; Junpei Wada; Haruto Nishida; Tsutomu Daa; Kenji Kashima; Aiko Kato; Shogo Urabe. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11681379/. Caption: The histopathological findings The tumor cells form clusters with a jigsaw puzzle-like appearance. (a) Basement membrane-like materials are around and inside the clusters of tumor cells and are divided into different compartments (x20). (b) The tumor cells are small, round to oval, with hyperchromatic nuclei, inconspicuous nucleoli, and scant cytoplasm (x40).. SHA-256: `9c14a36ef15c613f5a242d2caaa8dbbfd22e1382a77333f1cd64fc5c068a488c`.
- **mcq-sec12-03** (`assets/mcq/sec11_16/mcq_s12_c03.jpg`) — *Uncommon but Not Elusive: A Case of Syringocystadenoma Papilliferum in the External Auditory Canal* (PMC10757048, DOI: `10.7759/cureus.49685`). Creator: Alexander Muacevic; John R Adler; Tabitha Shirani; Suhana Rahim; Nur Eliana Ahmad Tarmizi; Avatar Singh Mohan Singh; Chua Hui Heng. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10757048/. Caption: The lesion is connected focally to epidermis and composed of two layers of cells forming dilated tubular and papillary structures (H&E, 40x magnification). H&E - hematoxylin and eosin staining. SHA-256: `d7356776735d5a8928d904dd4326d692786548de41fe7bde983ff8cdd4e4e68a`.
- **mcq-sec13-01** (`assets/mcq/sec11_16/mcq_s13_c01.jpg`) — *Desmoplastic Spitz Nevus of the Thigh in a Young Woman: Clinical Presentation and Histopathological Diagnosis* (PMC12976793, DOI: `10.7759/cureus.103250`). Creator: Alexander Muacevic; John R Adler; Nicolas Opazo; Diego I Mendez-Villanueva; Camila Gacitúa; Manuel Rodríguez; Paulina Naranjo. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12976793/. Caption: Histopathological section (10× magnification) demonstrating a dermal melanocytic proliferation composed of homogeneous Spitz-type cells with abundant eosinophilic cytoplasm and regular nuclei, arranged within a markedly desmoplastic stroma.. SHA-256: `576c9060f2f2d97f663858d3de825c49c55bc333cf86c9a185cac22162f2d705`.
- **mcq-sec13-02** (`assets/mcq/sec11_16/mcq_s13_c02.jpg`) — *Immune-Related Myocarditis Presenting as Upper Abdominal Discomfort in a Patient With Metastatic Subungual Melanoma Treated With Nivolumab* (PMC12579304, DOI: `10.7759/cureus.93683`). Creator: Alexander Muacevic; John R Adler; Rana Tokioka; Natsuko Saito-Sasaki; Yoko Amakata; Yu Sawada. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12579304/. Caption: Histological examination Histopathology of the primary tumor. Hematoxylin and eosin staining of the primary subungual melanoma showing atypical melanocytic proliferation within the dermis.. SHA-256: `30e72f8f77e7839ce6a4a80a7f4f4b7557ff3fe3376cd5e1b07559757c5899fe`.
- **mcq-sec13-03** (`assets/mcq/sec11_16/mcq_s13_c03.jpg`) — *Fluorodeoxyglucose Positron Emission Tomography/Computed Tomography (FDG PET/CT) Monitoring of Rapidly Progressive Low-Risk Cutaneous Melanoma: A Case Report of Durable Response to Combined Stereotactic Body Radiotherapy (SBRT) and Immunotherapy* (PMC13371050, DOI: `10.7759/cureus.110861`). Creator: Alexander Muacevic; John R Adler; Jelena Pantovic; Milica Kotur; Strahinja Odalovic; Ana Petkovic; Nikola Pantic; Dragana Sobic Saranovic; Vera Artiko; Biljana Seha. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13371050/. Caption: Histopathology-confirmed superficial spreading melanoma. SHA-256: `3f3d55b48fb4d0615b500b8c76d663d1ec10fd270facecef3168e3b30c1e87ce`.
- **mcq-sec14-01** (`assets/mcq/sec11_16/mcq_s14_c01.jpg`) — *Two-Day Mohs Excision of Large Scalp Dermatofibrosarcoma Protuberans Reconstructed With a Rotation Flap* (PMC12874930, DOI: `10.7759/cureus.100911`). Creator: Alexander Muacevic; John R Adler; Jeison De Guzman; Zaineb Makhzoumi; Ronald P Silverman. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12874930/. Caption: H&E revealing poorly demarcated neoplasms diffusely infiltrating the dermis and subcutis in a lace-like fashion.. SHA-256: `928ae3d1050aebc46d37841a8fe19f308d22486eaedac7b30cc60dead60c6876`.
- **mcq-sec14-02** (`assets/mcq/sec11_16/mcq_s14_c02.jpg`) — *A Unique Case of Cutaneous Schwannoma With Coexistent Masson's Hemangioma* (PMC11290594, DOI: `10.7759/cureus.63600`). Creator: Alexander Muacevic; John R Adler; Svetlana Bobkova; Eli P Oldham; Igor Shendrik. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11290594/. Caption: Schwannoma with Verocay body (hematoxylin & eosin, original magnification x100).. SHA-256: `c0d316b878c55d21349efc5379139d35b755c529f16a34a4745efc9cbd3c8aad`.
- **mcq-sec14-03** (`assets/mcq/sec11_16/mcq_s14_c03.jpg`) — *Multiple Painful Papules on the Arm: A Clue to Reed Syndrome* (PMC13472219, DOI: `10.7759/cureus.112648`). Creator: Alexander Muacevic; John R Adler; Simona Kogan; Mindy Kresch-Vatch; Tara Howard; Daniel Lutwak; Moises Lutwak; Stanley Skopit; Adam Greenberg; Eric Levy. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13472219/. Caption: Low-power hematoxylin and eosin (H&E) demonstrated a well-circumscribed dermal proliferation of intersecting fascicles of smooth muscle.. SHA-256: `92e5fe9dca1acd769ec13825cb0987e7339e1f71db8e9ce847e341ee68795589`.
- **mcq-sec15-01** (`assets/mcq/sec11_16/mcq_s15_c01.jpg`) — *Concurrent Kaposi Sarcoma and B-cell Lymphoma in an HIV-Negative Patient: A Case Report* (PMC13524308, DOI: `10.7759/cureus.113592`). Creator: Alexander Muacevic; John R Adler; Marwa Faik Ouahab; Bouchra El Ghouti; Soumiya Chiheb; Madiha Eljazouly. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13524308/. Caption: Histopathological findings. (A) H&E-stained section showing a dermal nodular proliferation of spindle cells (original magnification, ×2.5; black arrow). (B) Higher-magnification view showing erythrocyte extravasation within the spindle-cell proliferation (H&E; original magnification, ×10; white arrow).. SHA-256: `83f6df10839d696d9043cfdd90374eb129b5fdf970ef9f47a24d676ecc43e4bf`.
- **mcq-sec15-02** (`assets/mcq/sec11_16/mcq_s15_c02.jpg`) — *Cutaneous Angiosarcoma Mimicking Masson’s Tumor in an Elderly Male: A Diagnostic Challenge and Treatment Failure* (PMC12579539, DOI: `10.7759/cureus.93727`). Creator: Alexander Muacevic; John R Adler; Maryam Alzaabi; Ali Alroumi; Humoud Al-Sabah. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12579539/. Caption: At higher magnification, the tumor’s aggressiveness was evident, with significant nuclear atypia, numerous mitotic figures, and disorganized vascular channels disrupting the collagenous stroma—indicating malignant invasion into adjacent tissues (intermediate magnification x10, with hematoxylin & eosin stain).. SHA-256: `114b76e37e65d4fa6b54586d3ca72733bcee13e61e5541ef9557d45f4ee79ffe`.
- **mcq-sec15-03** (`assets/mcq/sec11_16/mcq_s15_c03.jpg`) — *A Unique Case of Cutaneous Schwannoma With Coexistent Masson's Hemangioma* (PMC11290594, DOI: `10.7759/cureus.63600`). Creator: Alexander Muacevic; John R Adler; Svetlana Bobkova; Eli P Oldham; Igor Shendrik. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11290594/. Caption: IPEH demonstrating centrally vascularized hyperplasia (hematoxylin & eosin, original magnification x100) IPEH: intravascular papillary endothelial hyperplasia.. SHA-256: `b63c0f7e8e1f9dcfc37c4f69798f7ee95fb5cd0d88815e7d40ff6daef26dc8a7`.
- **mcq-sec16-01** (`assets/mcq/sec11_16/mcq_s16_c01.jpg`) — *Contralateral Cutaneous T-cell Lymphoma as a Mimicker of Multi-decade Atopic Dermatitis* (PMC13557432, DOI: `10.7759/cureus.114292`). Creator: Alexander Muacevic; John R Adler; Acacia Dasher; Catherine Tawfik; Katerina Warda; Aurel Apple; Ronald Brancaccio; Cindy Hoffman; Charles Gropper. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13557432/. Caption: Histopathology of the first biopsy (left hypothenar eminence, 3 mm punch, accession 44112) A: Low-power view (H&E, 4×) demonstrating compact orthokeratosis, irregular epidermal hyperplasia, and superficial perivascular lymphocytic infiltrate with epidermotropism. B: High-power view (H&E, 10×) showing lymphocytic exocytosis with small lymphocytes, regular nuclear contours, and relative lack of spongiosis, consistent with a reactive process. C: CD3 immunostain (10×) confirming predominantly T-cell composition of the infiltrate. D: CD7 immunostain (10×) demonstrating only focal CD7 loss with partial preservation of staining within intraepidermal lymphocytes.. SHA-256: `5d35b285240168d347477dcc14d135b15500b7c4661e156594ce9d132445d4c6`.
- **mcq-sec16-02** (`assets/mcq/sec11_16/mcq_s16_c02.jpg`) — *Synchronous Recurrent Merkel Cell Carcinoma and Primary Cutaneous Melanoma: A Rare Case Report* (PMC12449036, DOI: `10.7759/cureus.90610`). Creator: Alexander Muacevic; John R Adler; Nektarios Ntalakos; Maria Arnaouti; Evdokia Arkoumani. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12449036/. Caption: Histopathological imaging of Merkel cell carcinoma. A: H&E stain (X200). B: H&E stain (X400).. SHA-256: `c33e2b342c7dea47a2eccb41e74458d2c82fd16fdfae9607bde9ea8ab2d64e90`.
- **mcq-sec16-03** (`assets/mcq/sec11_16/mcq_s16_c03.jpg`) — *Angiocentric Variant of Primary Cutaneous CD30-Positive Anaplastic Large Cell Lymphoma: A Case Report and Literature Review* (PMC13215661, DOI: `10.7759/cureus.109754`). Creator: Alexander Muacevic; John R Adler; Mariana Herrera Ocampo; Guillermo Roa Alvarez; Mario Shuchleib Cukiert; Marcela Hernández Vera; Laura S Parra Jaramillo; Maria E Vega Memije. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13215661/. Caption: Histopathologic and immunohistochemical findings A: Dense infiltrate of large mononuclear cells extending into the subcutaneous tissue (hematoxylin and eosin, original magnification, 40×). B: Mononuclear cells dissecting collagen fibers (hematoxylin and eosin, original magnification, 100×). C: Infiltrate of large atypical mononuclear cells with irregular nuclei (hematoxylin and eosin, original magnification, 400×). D: Focal areas of necrosis and hemorrhage with vascular involvement (hematoxylin and eosin, original magnification, 100×). E: CD30 positivity in more than 75% of neoplastic cells (immunohistochemistry, original magnification, 400×). F: Negative ALK immunostaining (immunohistochemistry, original magnification, 400×). ALK: anaplastic lymphoma kinase. SHA-256: `51f81849c02aa750a3b963cf52914948ceb98250a3b7bfc117fcf1fdbb844849`.
- **mcq-final-01** (`assets/mcq/final_exam/mcq_final_c01.jpg`) — *Exploring a Unique Case of Hailey-Hailey Disease: Understanding the Manifestation of Fragile Skin* (PMC11479426, DOI: `10.7759/cureus.69432`). Creator: Alexander Muacevic; John R Adler; Lakshmi Priya Asokan; Sumithra Arumugam; Sulochana Sonti. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11479426/. Caption: Acantholysis depicting dilapidated brick wall appearance (black arrow) (hematoxylin and eosin, 400×). SHA-256: `ba2047913a3d821e33d72baf347edae064e9118e25edc306be79d5e35ac019f5`.
- **mcq-final-02** (`assets/mcq/final_exam/mcq_final_c02.jpg`) — *Sustained Successful Treatment of Two Phenotypically Different Cases of Genital Papular Acantholytic Dyskeratosis* (PMC12448047, DOI: `10.7759/cureus.90583`). Creator: Alexander Muacevic; John R Adler; Sarah M Johnston; Vrinda Bajaj; Aparna Bhat; Paul Barrett; Sachinta G Wijesiri. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12448047/. Caption: Higher power view of dyskeratosis with corp ronds in the upper epidermis and grains toward the stratum corneum (haemotoxylin and eosin, magnification x200) (Case 1). SHA-256: `e8de2a26a87ec1377e3037845a7307e65a546b83ef1b1564552b4a6ef007822a`.
- **mcq-final-03** (`assets/mcq/final_exam/mcq_final_c03.jpg`) — *Bacillary Angiomatosis in a Patient With HIV and Disseminated Mycobacterium avium Complex Infection* (PMC11283915, DOI: `10.7759/cureus.63392`). Creator: Alexander Muacevic; John R Adler; Ibeth P Caceres; Angelique Ruml; Rubi Montejano; Omid Jalali; Theodore Rosen. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11283915/. Caption: Low-power hematoxylin and eosin (H&E) staining showing a popular lesion composed of a well-defined dermal proliferation of vascular spaces. SHA-256: `9f822a1b2542003793b04a7913d1567b7e6fff1292dda54c3ec6e4184966ac48`.
- **mcq-final-04** (`assets/mcq/final_exam/mcq_final_c04.jpg`) — *Concurrent Kaposi Sarcoma and B-cell Lymphoma in an HIV-Negative Patient: A Case Report* (PMC13524308, DOI: `10.7759/cureus.113592`). Creator: Alexander Muacevic; John R Adler; Marwa Faik Ouahab; Bouchra El Ghouti; Soumiya Chiheb; Madiha Eljazouly. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13524308/. Caption: Histopathological findings. (A) H&E-stained section showing a dermal nodular proliferation of spindle cells (original magnification, ×2.5; black arrow). (B) Higher-magnification view showing erythrocyte extravasation within the spindle-cell proliferation (H&E; original magnification, ×10; white arrow).. SHA-256: `9fe3518d1d28fc70545513af4fabb1f14102935a2e001c1d3a76b5f13f001d31`.
- **mcq-final-05** (`assets/mcq/final_exam/mcq_final_c05.jpg`) — *Merkel cell carcinoma in a patient on ruxolitinib treatment for polycythemia vera* (PMC13636017, DOI: `10.1016/j.jdcr.2026.02.015`). Creator: Suraj Patel; Milena Dragovic; Anja Olsen; Brett Bender. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13636017/. Caption: (H&E 5× with inset at 40×). Dermal infiltrate composed of sheets of uniform basaloid cells with high nuclear: cytoplasm ratio (inset). Neuroendocrine carcinoma consistent with Merkel cell carcinoma involving the deep margin.. SHA-256: `26a6266037739af642e6074d70eae8744bb4d97e76a62baa64c8c86ec90a3428`.
- **mcq-final-06** (`assets/mcq/final_exam/mcq_final_c06.jpg`) — *Decoding the Spitz Puzzle: Histological Patterns and Diagnostic Challenges in Everyday Pathology Practice—A Single-Center Study* (PMC12388115, DOI: `10.3390/medicina61081501`). Creator: Iuliu Gabriel Cocuz; Georgian-Nicolae Radu; Maria Cătălina Popelea; Raluca Niculescu; Maria Elena Cocuz; Adrian-Horațiu Sabău; Andreea-Cătălina Tinca; Andreea Raluca Cozac-Szoke; Bogdan Pastor; Diana Maria Chiorean; Corina Eugenia Budin; Irina Bianca Kosovski; Ovidiu Simion Cotoi; Andrzej Slominski; Konstantinos Dimas; Adam Reich. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12388115/. Caption: Cellular morphology in Spitz nevus: ( A ) nests of epithelioid melanocytes; ( B ) junctional nest composed of spindle melanocytes; ( C ) cluster of rhomboid melanocytes.. SHA-256: `de0009599ac74d3656d35e855f794a932de079dfa1441f04b1c09572612086ae`.
- **mcq-final-07** (`assets/mcq/final_exam/mcq_final_c07.jpg`) — *Bullous Pilomatricoma of the Neck With Lymphatic Involvement: A Case Report* (PMC13031344, DOI: `10.7759/cureus.104260`). Creator: Alexander Muacevic; John R Adler; Guillermo Roa Álvarez; Mario Shuchleib Cukiert; Felix R Hernández Altamirano; Maria E Vega Memije. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13031344/. Caption: Histopathological features of bullous pilomatricoma (H&E). A) Low-power view (H&E slide in x40) showing a well-circumscribed, lobulated dermal tumor associated with marked superficial dermal edema and dilated lymphatic spaces. B) Intermediate magnification (H&E slide in x100) demonstrating epithelial tumor islands with peripheral basaloid cells and central eosinophilic ghost cells. C) (H&E slide in x100) Prominent lymphangiectasia and stromal edema surrounding the tumor nodules, correlating with the bullous clinical appearance.D) High-power view (H&E slide in x400) showing ghost cells with abrupt keratinization and adjacent foreign-body granulomatous reaction.. SHA-256: `28058c0c3a441feb2cea36b8b6a9a9796ecad1c1adb8c2ed7ad35c39afdd8ad8`.
- **mcq-final-08** (`assets/mcq/final_exam/mcq_final_c08.jpg`) — *Clear Cell Acanthoma: A Review of Clinical and Histologic Variants* (PMC7583597, DOI: `10.3390/dermatopathology7020005`). Creator: Arif Usmani; Syeda Qasim. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC7583597/. Caption: Psoriasiform epidermal hyperplasia composed of pale, glycogen-rich keratinocytes with spared adnexal structures and overlying parakeratosis containing neutrophils (H&E).. SHA-256: `45c7a2b8f687d51fa7adddaf9aea8d0f8038dbafc691fbaae6886e454e90689d`.
- **mcq-final-09** (`assets/mcq/final_exam/mcq_final_c09.jpg`) — *Keloid of Pinna Revealed a Chondroid Syringoma in Disguise* (PMC11234921, DOI: `10.7759/cureus.62060`). Creator: Alexander Muacevic; John R Adler; Gopikrishnan Vijayakumar; Anju Devi; Anjali Narwal; Mala Kamboj. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11234921/. Caption: Photomicrograph showing two cell layered tubular structures with outer cuboidal (red arrow) and inner columnar cells (black arrow) (200X).. SHA-256: `dede871caa5d52350f6e4273d4359f3f3e7105b475de92eaa44692f606a14fa6`.
- **mcq-final-10** (`assets/mcq/final_exam/mcq_final_c10.jpg`) — *Extramammary Paget’s Disease of the Scalp with an Underlying Atypical Meningioma—A Case Report and Review of the Literature* (PMC12298491, DOI: `10.3390/life15071064`). Creator: Carolina Solomon; Adina Patricia Apostu; Ioana Irina Trufin; Salomea Ruth Halmagyi; Liliana Rogojan; Simona Corina Șenilă; Loredana Ungureanu; Katalin Prokai-Tatrai. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12298491/. Caption: Histopathological picture. Large cells with clear cytoplasm and atypical nuclei, arranged on their own or in nests in the epidermis (Paget cells), spread partially to the adnexa, but with no dermal infiltration (hematoxylin and eosin, original magnification, ×10 ×20).. SHA-256: `70e8e76ca60e22dc75345805507c08fac1916621e689b29afc12519a67d8ba63`.
- **mcq-final-11** (`assets/mcq/final_exam/mcq_final_c11.jpg`) — *Erythema Multiforme Associated With Pembrolizumab Treatment for Recurrent Urothelial Carcinoma: A Case Report* (PMC13083045, DOI: `10.7759/cureus.105345`). Creator: Alexander Muacevic; John R Adler; Carolina Ledesma-Félix; Sofía Valdés-Loperena; Sofía E Márquez-Macedo; Michelle Gatica-Torres; Sergio E Leal-Osuna. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13083045/. Caption: Histopathologic findings A) Hematoxylin and eosin stain (H&E, 100×), showing scattered necrotic keratinocytes throughout the epidermis, and vacuolar degeneration of the basal layer. B) Higher magnification (H&E, 400×), demonstrating confluent necrotic keratinocytes and a superficial perivascular inflammatory infiltrate, composed predominantly of lymphocytes and histiocytes, consistent with an interface dermatitis pattern compatible with erythema multiforme.. SHA-256: `f59b7f3379934bfc19f7539f3f5d5bf8f5f68fb87f1c3e99cffe4702e9f690f2`.
- **mcq-final-12** (`assets/mcq/final_exam/mcq_final_c12.jpg`) — *Upadacitinib Treatment for Fulminant Cutaneous and Mucosal Lichen Planus* (PMC13242173, DOI: `10.7759/cureus.108423`). Creator: Alexander Muacevic; John R Adler; Aarushi Gulati; Brittany P Smirnov. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13242173/. Caption: Cutaneous LP at 4x. Hematoxylin and eosin-stained section showing a lichenoid interface dermatitis with a dense band-like lymphocytic infiltrate at the dermoepidermal junction. LP: Lichen planus. SHA-256: `8af01790a57bffaeb8e67d323f64b9e888f065d50f0b644472c44878e9b13af6`.
- **mcq-final-13** (`assets/mcq/final_exam/mcq_final_c13.jpg`) — *A Persistent Flexural Dermatosis Unmasking Adult Langerhans Cell Histiocytosis: A Case Report* (PMC13531629, DOI: `10.7759/cureus.113802`). Creator: Alexander Muacevic; John R Adler; Lamis El Yamani; Ouissal Hormi; Salma Moujahid; Khadija Imam; Nassiba Zerrouki; Nada Zizi. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13531629/. Caption: Histopathological features of cutaneous Langerhans cell histiocytosis. A dense dermal infiltrate composed of large histiocytic cells with abundant pale cytoplasm and characteristic grooved nuclei, admixed with inflammatory cells. These histopathological findings are consistent with Langerhans cell histiocytosis (hematoxylin and eosin, ×400).. SHA-256: `fbe4ad89ce16f973251ab2fdcd9f640932c3442741db024ceef28403e99aa528`.
- **mcq-final-14** (`assets/mcq/final_exam/mcq_final_c14.jpg`) — *Juvenile Xanthogranuloma Mimicking Other Dermal Nodules: A Diagnostic Challenge in an Infant* (PMC13035371, DOI: `10.7759/cureus.104450`). Creator: Alexander Muacevic; John R Adler; Rashed A Alhusaini; Alsadat Mosbeh; Abeer Albazali. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13035371/. Caption: Histopathological image (×20 magnification) showing pandermal infiltration composed of epithelioid histiocytes, foamy histiocytes, Touton-type giant cells, and other inflammatory cells.. SHA-256: `3a18db78c725f098882c20aab4951b486bb14fc5efedef12c5f3b918637e40d0`.
- **mcq-final-15** (`assets/mcq/final_exam/mcq_final_c15.jpg`) — *Infantile Mastocytoma: Clinical Presentation and Diagnostic Insights* (PMC13222670, DOI: `10.7759/cureus.108107`). Creator: Alexander Muacevic; John R Adler; Khedija Bennani; Salim Gallouj; Meryem El Bakkali; Ouiame El Jouari. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13222670/. Caption: Histological findings (H&E, ×50) Dense dermal infiltrate of monomorphic mast cells with round to oval nuclei and granular cytoplasm, extending into the hypodermal compartments. H&E: hematoxylin and eosin.. SHA-256: `41a46cc1c00269993d653e762803e62dd6c97b9ef374ed3bcf2bad5615366c1e`.
- **mcq-final-16** (`assets/mcq/final_exam/mcq_final_c16.jpg`) — *Atypical Orofacial Lupus Vulgaris in a Pediatric Patient: A Report of a Unique Case* (PMC13423594, DOI: `10.7759/cureus.111846`). Creator: Alexander Muacevic; John R Adler; Hritik V Shah; Aneet Mahendra; Sanjeev Gupta; Aditi Dabhra; Jhanvi Goyal. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC13423594/. Caption: Dermis showing numerous confluent epithelioid cell granulomas with Langhans giant cells (Black arrow), surrounded by dense lymphoplasmacytic infiltrate (Hematoxylin and eosin stain, 20X).. SHA-256: `8215f859505fc4830bfe1af3dfcfe1659cd616ec4829cb0872a2dfaee7a160bd`.
- **mcq-final-17** (`assets/mcq/final_exam/mcq_final_c17.jpg`) — *Hypothetical Abductive Reasoning in Dermatology and Dermatopathology* (PMC12821428, DOI: `10.3390/dermatopathology13010003`). Creator: Carlo Francesco Tomasini; Lorenzo Magnani; Gürkan Kaya. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC12821428/. Caption: Ulcerative cutaneous leishmaniasis misinterpreted as pyoderma gangrenosum. ( A ) A large cutaneous ulcer with a bleeding, fibrinoid bed and an irregular, violaceous, undermined border. ( B ) High magnification demonstrating Leishmania amastigotes within macrophages.. SHA-256: `3031a8235edcadfb61f17c5ba18cf9cd8438700691e7b69809ab14de344b2c7a`.
- **mcq-final-18** (`assets/mcq/final_exam/mcq_final_c18.jpg`) — *A Unique Case of Cutaneous Schwannoma With Coexistent Masson's Hemangioma* (PMC11290594, DOI: `10.7759/cureus.63600`). Creator: Alexander Muacevic; John R Adler; Svetlana Bobkova; Eli P Oldham; Igor Shendrik. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11290594/. Caption: Schwannoma with Verocay body (hematoxylin & eosin, original magnification x100).. SHA-256: `761c301ccc1c0d3b5c7367359bbe8beb6c449005e5cbc6ba91d411d6dab70498`.
- **mcq-final-19** (`assets/mcq/final_exam/mcq_final_c19.jpg`) — *Reflectance Confocal Microscopy Can Help Differentiate Adult Xanthogranulomatous Disease from Xanthelasma—A Case Report* (PMC11856271, DOI: `10.3390/jcm14041359`). Creator: Larysa Krajewska-Węglewicz; Monika Dźwigała; Piotr Sobolewski; Anna Wasążnik-Jędras; Irena Walecka; Luigi Bennardo. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11856271/. Caption: XP histology: arrow indicates small clusters of foamy histiocytes in the dermis (H&E, 10× magnification).. SHA-256: `950ad4cd13758d1859a5dd94bae943c30d610c670858a6898dc1c888866e6d43`.
- **mcq-final-20** (`assets/mcq/final_exam/mcq_final_c20.jpg`) — *Perforating Gout: Expanding the Differential for Transepidermal Elimination* (PMC10366899, DOI: `10.3390/dermatopathology10030029`). Creator: Michal Bohdanowicz; Scott H. Bradshaw; Gürkan Kaya. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10366899/. Caption: Reactive perforating collagenosis. ( A ) Hematoxylin and eosin-stained skin at low magnification shows a cup-shaped depression with degenerating collagen extending from the ulcer base into the crust. ( B ) High magnification showing the TE of collagen fibers between keratinocytes at one edge of the ulcer (white arrows). ( C ) Masson’s trichrome confirms the presence of collagen fibers extruding between keratinocytes (black arrow). ( D ) Verhoeff elastic stain showing extrusion of elastic fragments between keratinocytes at one edge of the ulcer (white arrows).. SHA-256: `c6df25dc9c6b72b288404911277926f9ffe6191545824f502edcd4fd51a05a44`.

## Distributed file digests that differ from the source records

| Field | Served SHA-256 |
| --- | --- |
| `app-plate-003` | `5e2d73930b14c57d2c29f4befd75b8d2881ddb38c68a7a9cde3df444af399970` |
| `app-plate-004` | `23ba513706f294cb5603829ed7b46629310cc2f0e88b398047b5cc8ed349c9da` |
| `app-plate-005` | `261120ea76c8c7489d3cdca24a7ca45071b8267047a8f2092cb71f81fcb5bc05` |
| `app-plate-007` | `47e47b269e1b4c84b3fa3c04e7c458ae6362deeb3bf058fae6e98e4c0c8d7ffd` |
| `app-plate-008` | `0f6a0afd01b3f01ca2ded8ebb4390a6372ac1f507cd3793cff9ca7f977fbf833` |
| `app-plate-009` | `4f719ae9bf38c5d6c9a46a012b9420744b8d05297872ea9a6cf4e22eb2992c6c` |
| `app-plate-010` | `53fee7f302459fb9f3b1ced2e0e05b92cbf0968dd7c1f0213aeff0e4fb404497` |
| `app-plate-011` | `d10716006ecf6d0adb888dd9c7ec14714b943e1480b47534ecc0a152c769d326` |
| `app-plate-012` | `41d1e8bf0da52883c5ab9528489b9ce3ed0059e09f0e8c18e1de186d23d5cf5d` |
| `app-plate-013` | `ca7a3c7a1786e311b401f042e9a0e059e8806b9f75c6c32a418d2b2151817651` |
| `app-plate-014` | `22db6aad92cccb3bec6847946de58dc52b179ffd8118f5fe7853f1bc0d2d9be5` |
| `app-plate-015` | `1551244655746040edb516236862ed3897b9b18d8792f7312fa7523b7b14f1f4` |
| `app-plate-017` | `8318516c61ed99c6ee6db1b8b7c7fc8d35f972a6b1fddb34be2edbe0c79af13c` |
| `app-plate-019` | `d7b6db3023634a19e2539cfb9c66d47843ef51405a28ceb5f6c6d50998f53cf7` |
| `app-plate-021` | `76b1ea43103a6c4dfbc746892b742346f9c4fb71e4f431e619b3709ffeabebc8` |
| `app-plate-022` | `3213bac9d9db1b8fbdd8873e050024c76386b78bc7eb79749c282aa88741fe76` |
| `app-plate-024` | `416dcaba2d17ed177f84063f6b17e9db87efe15aa220d16f4d1ede921c2cef82` |
| `app-plate-029` | `4c96eaf9e6e6a4dbf07f406433c1a9db193de22c61cd34b0a5ecbe9cbfbdd563` |
| `app-plate-030` | `e991059e7383f501d281072d7b5eff62bfee1daef7c30aa9906e5efaf99edcad` |
| `app-plate-032` | `0ce8213a5966a2093ea7104839b6b1e06e6201fb970679c136276ed06c086e9e` |
| `app-plate-034` | `725220b09c05c515cfbb383aff112505ebafc44018f0d43c11e4e3dbd9bd944d` |
| `app-plate-035` | `11304d9480f8c52811f59bcec3f229618666ce59e1c7789afa896d1f7b95e2f2` |
| `app-plate-040` | `26cf1af0477f76b8999d13ca522c3f247e43d883c61e179b7b4ca97eeea402b2` |
| `app-plate-046` | `074dec07c5c21d846446e48c436297cbd7088e3d637cf97ae5f4773110682604` |
| `app-plate-047` | `736585148e7a66f84025251067a034582057f28763d238470f605a109fcf9c34` |
| `app-plate-063` | `22ae2c69b3dd5f2c9705dd5b63d01a86cb806e38666bdc0191bb04a2f67c4a5c` |
| `app-plate-071` | `d01cdb09cba4094a6b5c4572b85d78a55cdcd33c3acf24cd4dee2a8ebbfca50d` |
| `app-plate-072` | `422c448aa76e7dd0c120f7402f74319f5aed7bbcdbc11415f6f0be6c97b73970` |
| `app-plate-073` | `f4f8236719dd04c2ea83ba327c46e2a6b9dd4f63dc4bc1f67c68c99ee81fbf1d` |
| `app-plate-074` | `a9210a02ca3bafe5027b4736cafd2401c5c7145e187acd35a6b6b5c096ea6c75` |
| `app-plate-084` | `743752466585998f0b7d95474dd78cb3bbd8ca52acd8cef4fed30c2d49b743d7` |
| `app-plate-085` | `52c265b17f2b13083841de8d5195e730d08760fa6d01d597f11b755709dd06da` |
| `app-plate-088` | `65a65d8a29e24e754e5c9dba75f85b071918d9e694b4bb5fd64c233c5765ef7e` |
| `app-plate-092` | `2365a76afab16ae88dcc6502bc40d1be6f12638b9feb1029466cf007ad25445c` |
| `app-plate-093` | `5d5def245ab476342c7959944cdea8c0cb991e2b82bac097e6ab13593a97e864` |
| `app-plate-096` | `0ff1dd96fe24ecd5250df15742f70911a98f59e6f31752045b8bf2dcf1772089` |
| `app-plate-098` | `380e928a5d103e093a0518c248d4ec54985a709bbf24f94e9bf3d96142fbb29d` |
| `app-plate-099` | `c489955c2cf0e593e921594221a1fc6cf26a772ca2f63103d6612d24194b7c13` |
| `app-plate-110` | `66bd6d9d4487f51bd2dd4995d4112d4e98167f7eb4eb36f2e6141519683221c5` |
| `app-plate-117` | `77664911ad2ad66011a8e877e2b9ad0971b43e342f3326e8201bd04b4516e060` |
| `app-plate-121` | `e34fe692f6de7a19f7e88efb8df6bdfd7d0e1670c9a2665c11bbcafeb10b0350` |
| `app-plate-122` | `9151a19bcdf48e07aa70e1addbd2ae6f3f404b3640d6d183e59cd428294c6b9c` |
| `app-plate-125` | `728697644f25657c861b7d85b272a6f40b064830bc223f9afe597539eaf15e73` |
| `app-plate-126` | `3bf257979d2814f8988f5e2dd033cf9a5e11ea57e60535f1daad93b5942ed22c` |
| `app-plate-130` | `9549b9aae9dfc1ab22f9fac34d480073984c49de2e8604fda995d2baf4a8b490` |
| `app-plate-131` | `a8036cd1818e82fe2cb0528c57e9f8cb767c47af9b68138c78cb822a9ca90255` |
| `app-plate-133` | `2f610e9a98d7e68476d003cbfad0283b631ff5dd296224c6970a5e232790a342` |
| `app-plate-135` | `1b3ac4a89c8d82cb2a132ab5034c09ec38c33ebe3b1ff1ce564cd9a0a847fb1a` |
| `app-plate-136` | `1af4d19dd8dbb14b94ffe902c619639260688a0e1a348758c4d94688f030ea38` |
| `app-plate-137` | `d54cccac868ec1536ef286686a600dc8f3e7cbc46f6f71b1c64099868c39ee56` |
| `app-plate-143` | `de915ed11b78dd5fd708b7cf26d5286d27ca2863add4463a0866ece4fa4672fe` |
| `app-plate-144` | `3dd6e3ebeea4a1f41bc47655cdb5977610f3c4c1e94c0c4179159ee6d39b7b7e` |
| `app-plate-145` | `cc4786147d771796442e8d137a81af391223ce55b1ade171f7dd826850ca81ce` |
| `app-plate-146` | `f97ffcbcb536ef8180538bc2ad926db711b5614503ae5ae9c72f2dde6427ea77` |
| `app-plate-147` | `f664027b5d4a2be32a961cda7de47cef08b135dcf4f3c2efa4c3d2b6e3ae6473` |
| `app-plate-151` | `11b8bb198407f1466b9c680895f524d7b73659dd5c1158f6bd287287da7ae2d3` |
| `app-plate-154` | `b998d7d52cdc492b1006f76161874f38742ce63c818cbd6dfa22d138d770a40d` |
| `app-plate-155` | `f7fb0eee8e2c47af1fe7201dbe8ca9e27ea302efe1ddb67e72450ba5a2ea1c0b` |
| `app-plate-158` | `18487d8b7f06d5e06c498f8ccc235a6c83f94c748d0c8fca0c4f7883ef899753` |
| `app-plate-169` | `826aa08f4fc4195160dda6f2702de03f312af5d9c09c8383a22939d48fddf1ce` |
| `app-plate-170` | `34352ff055f75b1c5085618bd6caf0d2297c4c5dee6a5955527ff40c9d18575b` |
| `app-plate-171` | `e347062353a36cb083267b2c404ba22e035a7817a482b312b4d9903cd7ef7f4a` |
| `app-plate-172` | `45cc57ed65c05af5dd4d76f9564aebf4e29386f7489b3e3f05f2fe09c9255e25` |
| `app-plate-173` | `f28cad7acf49a4956a22eb5d6eb80ddd2adce1c07a4984eaaaec58f9dd5c5b14` |
| `app-plate-174` | `07d08942bc474fdbd1b693f3ab06c6c41f9683b98600051a7a0b83cc732f3ab4` |
| `cmp-aa` | `f86feb2200e807f8662f48a491637339bfe0169acb0929330a4b2afdddc33b4f` |
| `cmp-acral_invasive` | `063e04cb364c04c035b266a042d46eab32a49a7ec797ecc5f6ea053a22e6fa51` |
| `cmp-angiokeratoma` | `003f1c597914e65ad0ff71eaa5fd20da631c7fa33dd34ef1ef757a5795fa8f01` |
| `cmp-bcc` | `fcabfa558c17ddc4b5c1c932a4894e048df65249ac6ef7eb7a9927ae507bfd0c` |
| `cmp-ccca` | `a1d9a9a4972093be5670867c9e58626f028cb2799ab493f4e2a5aa5116a3dfdb` |
| `cmp-chondroid_syringoma` | `00996f1602e9759d3c5e0ebce19a3decd0219c43af38241ea313b2b716adfea6` |
| `cmp-cutaneous_bcell` | `8be80c86eeefe19ccc2eabf91feefa5d5258a646b51946e1336e33f9b8202614` |
| `cmp-cylindroma` | `ea11b633d97e8ca40b6adf24620fbd432e3977e125287fd07a233c82cc4fda21` |
| `cmp-en` | `cc405f1b5a3b86ff2bd5e501f5824725146fa2929171bf283ef12750123618b2` |
| `cmp-epidermal_cyst` | `11e539d253d1f7998bab00704f7b6bf01fc0ef0a32e52e409d3b7005342a6463` |
| `cmp-epidermal_necrosis` | `8f83ca943c431057f06293e300cb91b4ba5e4ee6aedc6afa89ae8d4089c29d1a` |
| `cmp-fibrofolliculoma` | `642a728d7b771ab804023224d7493c38284143f3c7e2f6afbb0ec5aa9cc92066` |
| `cmp-ga` | `3abfbf4e039b257ef8ff26cd921671cae8bf6854eb32e302702740e5e32f12a1` |
| `cmp-gran_rosacea` | `b0b0743bd86a0940fe0cbe1a535339352eb3a5d69e6ed2c4e2bf4b0121d40402` |
| `cmp-kaposi` | `6141e9d5a08ff3650a6db5db526dc3a093519c802d856a331c96830883362727` |
| `cmp-lpp` | `9db7b7f9fd2ecfef383f7bd208441a81c986429ae158f2937f1cf0ee952ad298` |
| `cmp-ls` | `cb2dc81371abb489eff86e39c8f01e4072e0f1d08f45eb79e6b67657017902f3` |
| `cmp-morphea` | `5d155c8b46f1a2246b1fc19fec3109e0964f2f08195da17db783fe0ba63a06ef` |
| `cmp-neurofibroma` | `38ebe1a32ef58934c646afe8e3febe8560ecb44b3e6e8dd804aeddec3918cff0` |
| `cmp-nl` | `18a01d461797a43d76ce4793adba3206b90227f5761202cefd85494cb597faa4` |
| `cmp-paget` | `f2b7ed7d37c91766baf5b9eefa0365b765594b7106d8a35f72e5673853224c48` |
| `cmp-pg` | `8c13427a35321366d2f5b77a130494945f7db5cf8eb19ab47b586836c015ad1d` |
| `cmp-psoriasis` | `d21bcb7b9ad92e64eb7595d33f5668d5397fede7bea87565b5e8922c1a677d91` |
| `cmp-ptt` | `bb586597bd9cd7a0cf68c12e17169d3858cd69582b7414b32e39ea5d9e098aee` |
| `cmp-pv` | `543a1427eed369c160fbf69d4703d493de9a9a28c85d4f708236ea60f6c898cc` |
| `cmp-reed` | `0e480d07ef92169a7eb005699ae25f6ea17a4b92785670db8ff142a3c86549a8` |
| `cmp-sarcoid` | `106426737b65703aeaba00abbddb1f3155d8b8141b70f936db25116afb29c0a1` |
| `cmp-scap` | `a17a5026dc0c5ec5aefd8f2d1547605529a2495b18baa4beeb6c25049d7c638d` |
| `cmp-sccis` | `8597a8aea578e64cc914e18af38368866f2e97af8520654846bbe6f5727f98ec` |
| `cmp-scfn` | `1e4f8fa9d09c78a771e99dcfe981cb5a7921a53004811d334e4cbaf7a5b24cb5` |
| `cmp-spitz` | `62f29a225ade6b8da53e2b281cf52bafdcc7df79c5e6877f19749037e880f27e` |
| `cmp-spongiotic` | `8b27f546932f7be92389fd8278e301396c3d2e26c03007acaf905c318b28f75e` |
| `cmp-sweet` | `4e77854fcc0c29a33ca16856ca48aa51cdbeb8ab2225752d54299958d1637b71` |
| `cmp-trichoblastoma` | `10db782e432fadbac9c1a2f3bb74b2813ffc3d12120927105c907829221a584c` |
| `cmp-trichofolliculoma` | `133a275739bd17d19858a222cfb3b1ded06b4811776dc67498e5a7caed75ea20` |
| `cmp-tuberculoid` | `b22b6c7db64b497590e91ee11782d752b20909cbf5d52424f4a428c32148ff18` |
| `cmp-zinc` | `b5a6a962d1af4f23571fa8954bf7083de93df820380b077d1cd91279c472cf2a` |
| `mcq-final-01` | `64223a8db1b6a3c82118eb026bb4355b5ea742bf8445d83aeef48b901f3580f7` |
| `mcq-final-03` | `e3f9347d2b490c76aa6f1ce5f2a6b90350ed08fd892f8751c6a9bc3641ca514f` |
| `mcq-final-04` | `89e2c5b3d35c9c70e1cdf924fd9648fb701d4f2d204b8479fd628bd98073bf2e` |
| `mcq-final-05` | `2fc10b79bfd0642e4f8100627d15b76ddf0d89ed01d31b2dffa0761353397205` |
| `mcq-final-07` | `70dc6bd6fca361703c8cf16691c26335ebb9cf431d0cbcd48ba3a391af1b0965` |
| `mcq-final-08` | `4573da66bfa2ae12733dbf36957c39dedac4715068d336cf914ca976f9dd28d8` |
| `mcq-final-09` | `b0c022921f8f49c23a4c80a4552f604b38972550721961efb6d7738352cdb9fc` |
| `mcq-final-10` | `caec625ebb8ffebd62ec8fa25f91626bca9e9c64fd866a672432253f45221eec` |
| `mcq-final-11` | `5e3bb7b0eca2996c7719bf0774b1771d71df0015dfa6d7cd066f623049abcf25` |
| `mcq-final-12` | `49866455cded6f7599c636182f4021c941a44a1ce813f7a726dd7bbefca7388b` |
| `mcq-final-13` | `feb3637ed5c814a98afed09ff5e9567e3170c43c67f179edf0873699b8db544a` |
| `mcq-final-15` | `0f5d0d8e5675d2f372c6dbbdc61cc3cd24d7144ae2a91541459849cde12d850d` |
| `mcq-final-16` | `88ca637caebb3734bec5881ec296b230f1ac0cbc3e12c8ebffd77be664b71d2c` |
| `mcq-final-18` | `ef0fbc3f9072ef6918678f2a4aaa32bf8f3dbfd6bde582f89c979417d9a541a7` |
| `mcq-final-19` | `4fa4286f0a868158df6412f70c9c5f38f60162bb3c376662305ae97f0031b982` |
| `mcq-sec01-01` | `dd76ae1111b77f6db224c7b8f3111c0e363c8a16bff59c4d0b2ef0cd3870f8e0` |
| `mcq-sec01-02` | `1b9438a70fba293f1c8d0c1a09546e074e430b91493fcccb459ac16ef5869023` |
| `mcq-sec02-01` | `61e558512661a3e012a81e541ed6310623c7c4b9a23671e5891525c685e8f30d` |
| `mcq-sec02-02` | `03571e57d376aad443c45d95ecfcb4daf49024371dced337ecc8274294d06220` |
| `mcq-sec02-03` | `c478a511fc13f10e3a2c9c2ba0c20ae163d8cb9146d8943dd366a71a3dd8da47` |
| `mcq-sec03-01` | `fd31039866b3756cb7236793b055ffc5ea20deb5ca6c93305298a1120c4db8b3` |
| `mcq-sec03-02` | `81987dde633fe4bf817da7a57eccacde1082fc14fe44b8da969b5f27707cfd23` |
| `mcq-sec03-03` | `77a262cf502a8d598f495121d245bd58989deadd7d5bbf94a43cbddef937971d` |
| `mcq-sec04-01` | `7b8683914616bd42bd9044d677f021a9856c4925e25287f9ca4c8f2c972e6ec1` |
| `mcq-sec04-02` | `faa603dd5085bdc4590834fc2a921981938bf49081461b3fe8f0cd7da11faf9e` |
| `mcq-sec04-03` | `4044ecf4c3b8108e32a5e676296371f4585c20a511f13bdc03a8b63410a51738` |
| `mcq-sec05-01` | `948a92d87aa7d07e94bd0a19546383b2c575f99cfc4d6628bf43e25557d73d43` |
| `mcq-sec05-02` | `43951a1c3ae4257542194c36def749ad931982f00c856524ed3d3574c0a35f39` |
| `mcq-sec05-03` | `4323c8a91ebc27f540298f99169a0ae31967ace44dac21fb043cc29d083cfb4a` |
| `mcq-sec06-01` | `f5d10a71aed9a1d79199fab56c3d25fb14820a147b615ed220da6d706cf5cf8f` |
| `mcq-sec06-03` | `23bd0b0acac41f44199aab6c8a38c9334603ea0ddfb328a5eec46d841d4951be` |
| `mcq-sec07-01` | `0779463381b14bc8d5c8f862aa656244f07e5bfc06bb73157a9ff07af3c891f4` |
| `mcq-sec07-02` | `0f7af9dac95791f6dc6ebd4a78ce7c949cb2d97dc98abb289985a480ff9ba91a` |
| `mcq-sec07-03` | `eedb29916733a6a0c444ce2dd857b573d07a67b20052bcab2d1c6973e9cd41ed` |
| `mcq-sec09-01` | `5bc9cefc187fb0e4a64e77f20db6d409fabc6f8359f7064a1363c94504899155` |
| `mcq-sec09-02` | `31fbddd1d5045e2423cad2122a3c77354218ad0f30e79ae4b277d2b1a7fca9cd` |
| `mcq-sec09-03` | `1ea8f085f764d2c8d65ba8d64fd182e1c60410e60938a071877d6cb1f9fdc2a8` |
| `mcq-sec10-01` | `009e7ff2dce83047742e233d315d6dbd30a1afef7adce3176b04741f2ac3c369` |
| `mcq-sec10-02` | `5a59f1100991ff0c59b7e0dc8ee9a4558f8253f8ce4e7c81aaad754ddbd56c89` |
| `mcq-sec10-03` | `ba7ac42ab10b1b8195d370c2950be25484fffd59c074ac065d8434ba8c203034` |
| `mcq-sec11-02` | `7979d72318542ca307b8a758251f51b3b09a0f161e92c27e623ea2ff24db3c49` |
| `mcq-sec11-03` | `a54cf9ed51c1ba16e59cab8d2a5e97fc12ca6375c21e0fdfb533e0de36a4ab2f` |
| `mcq-sec12-02` | `d6b91570b53b2bdc6d536e09a8b85c4b377be20931946a2fd0037481e6f1dd02` |
| `mcq-sec12-03` | `41479118b758d16fe210d0d24063aebe9c88924a8db69dee3efa6dbbc2a537cd` |
| `mcq-sec13-01` | `3ab546ebe57ddd4fc4919347b11ebf19daabb520a5b4557e5142b864b96ff032` |
| `mcq-sec14-01` | `ef6f36daf2bd8be6cdf9f12ba039377e8f008f21a7bd3692169e9873da5692e0` |
| `mcq-sec15-01` | `5a33cf14e9b5102162abb91c9bf511aaa52721160dac1d3397cd7de8fe538bda` |
| `mcq-sec15-03` | `4d5b101f20d0ff4bbec807bc194b5f474c96e9b6680273e008988f49ccfc6bfb` |
| `mcq-sec16-01` | `08af45e5296868056f5183a04b0df6f15a8a4e88f17ab0866752d5db8473164d` |
| `prior-002` | `1ced9118f83132b069644288f0e77479e5352164eab9c7611968095ec0c2a942` |
| `prior-003` | `49c3d955086a16d34e4effe09f3aed9a9aef8ddaa126f3ab92b68049dc96e070` |
| `prior-009` | `f840f6b933f2ff79de5c57d5c43f5e7db6c7e8539f724a0a2dd41267c04b370e` |
| `prior-010` | `34dfedfed52096d2473098130fdd01c51ef6e344e5809bd9efe3b21200920b4a` |
| `prior-013` | `b5e63f721eb8aa649f26181a5563e8c117b28ffc4e34f13274aa042ec8e76141` |
| `prior-014` | `9693bfbbc81525dbf249028fa05fc0fce2da9c8214ff33cbdcae15be4188f820` |
| `prior-017` | `8f8c9a4b076062518df0a73b00978892a2c867b87b85275e71b83a3c3fff5841` |
| `prior-019` | `f1d17dd89d848d5144250410570c1e5fa510a88528548f89987a9f106f93d8f4` |
| `prior-028` | `01bae6d4c02c614adf91689138a1f0cb6f579993ba81f46624de90e4ba0a5c22` |
| `prior-033` | `2199fa2b4d073b8988b78103e3773c379d304c4d895a12974e2eef804c098fbf` |
| `prior-035` | `89f630d9dcff7c943a8064abba49ab9b0464e9af200c99fad1c0be4f2596af88` |
| `prior-050` | `438e22aa7e640a686a1ec96ff209f996baeb607b01d9bb1375998745b9f14853` |
| `prior-052` | `dde9c349c09173145f89e600c8800a20ae3f8179039683ceada47718a2cccc0b` |
| `prior-055` | `ac6c442248565941b89e332fe72eff29d72c42ce9c0baa5ec0433ef005e110a8` |
| `prior-056` | `9d8a15d3cb3591c56e2a35bbb0e076643a43fbb3cbc81b50126474945a111cf1` |
| `prior-058` | `c1be80f6d76874bd4d186e91c8614d9bda0cc1d790f1f7def3a39e7a8d3597cf` |
| `prior-059` | `68f93072e6b5f242aa05d7a8bd8f0fc00d00e2d4dc53a4ecfbd94676f5d2339f` |
| `prior-060` | `b5768ce3254759e7c82bb58cababfd4b46decdfd006f851fd27dc1aa0b0dc7c1` |
| `prior-061` | `8effb6cccf426b51cde0876b127b1d555eec4393fbd8af8b37bd0eb94308d42d` |
| `prior-067` | `9a84960c49a578495bfc52823c9b62fa13959e2eaddc56d5af71c35c829c3e46` |
| `prior-068` | `f9917e60537ba790b7f3a93f5aea8cbdf452f748a604d0ce997f104f2e824d0d` |
| `prior-072` | `3a9a054b93b0dffbdd01800bbd0553432aa3c4ed057dc2f5ad880b5eef634141` |
| `prior-075` | `aeb974790f076495a0926c1e990f0894b308b6ac8d06870cef870216c801b99f` |
| `prior-077` | `f0fafe5c0f3d757cebd18e864463d783a0792d47e593f94f7973ec149eafc105` |
| `prior-078` | `cf38d8ebe1fb3565546b9353df599dee8b3c37453fa528d11397c6ade6ec423c` |
| `prior-079` | `93bc0868f2509102208d3ba5e2b4ffa8e5b3b298648ce8a4994eeda443f2778d` |
| `prior-084` | `c9d01aa55d8f626f583e7a62e2de21d8efcaabcbd3e947dc7b1fb417f74b074d` |
| `prior-085` | `aeb67ff78790c4a86caf96a417f65cae74441ba3a3a34503d8246ddbf288d3ca` |
| `prior-086` | `4817fa546cfeceec7906a9d45596f45c647cf17eb682a619c425abf8ad261c48` |
| `prior-087` | `defb01517cd6ac737b84a528dcb2e0c4707d4433f9ecdccfa3ad3a89791655b4` |
| `prior-092` | `f3eacfbbea87874239c79fc0374a02b1ec039c93f2e80c24e97d9cf120b36831` |
| `prior-093` | `a6ecd3f4f9db7a71e14e581ee6dd056ed98cc1390a95c9d34818b2970d906e5d` |
| `prior-094` | `c4bdcb4ecce42afbbff8e4ec0701cf9ab97b38ba21f02d096399f2d3cf2725c0` |
| `prior-096` | `d1aee40943930e2fa5333f5c3db3b8c5e76441e96c7314bdbe978e1b02be333e` |
| `prior-098` | `4431f61a6076e0e0c80d16460cf326ce8886a74261fac2e994ddbe7b01be128e` |
| `prior-100` | `dbc03a6ac059eb9659a9a4d5474ac83dc9b1cccb60d2d20956c31aca488660a0` |
| `prior-101` | `37458b3b7408347d1ddb2ea770fd32b983bc33a909c54cc292c2035e9a337e29` |
| `prior-104` | `b241f55edd8e860b2d31ce8ebddd5aeccf0a0360f5ca5f97234517a705986a12` |
| `prior-109` | `0178e68016a2de4856f63ab5fea8862e7d35c8158607aec3e9b9a29e131e70e7` |
| `prior-110` | `d7e42dbc5318c39f209e210652451e11e0eed5d58ce08be97a45a0214c96b6c4` |
| `prior-112` | `e108c3006593ef63e4e23e001d6dd87e6b8799932fc7cfa834cbcdc59c54fa36` |
| `v03-018-pmc12479053-fig2` | `734abad325d51c1dd0a4a03d436c123ea33ec8e49b8448a0f61db2e23695fba7` |
| `v03-041-pmc11962920-fig0025` | `133a170b2480c6332b138d0cfddfedf4817fa2a1cf09cb9440c09338ab67956d` |
| `v03-043-pmc4124686-f2` | `8a4a6402a3d9022eff5bc11b2d2f59aeb9878cc2d29ad33d09020b1dc6face26` |
| `v03-044-pmc6743397-f4` | `26bff82820c81ee9561fe084fe4465456232e6724c042016e58230d40a95b820` |
| `v03-049-pmc12830022-ijd.ijd-1064-23-f005` | `ba6abf613dbe7f29b8cfed4aac6afb012536abee799aa0519d497a699522af38` |
| `v03-049-pmc12830022-ijd.ijd-1064-23-f006` | `cf81a631da8b09a9ec91b37c90d48d75cd5ad53a2997bcf4b1a84f93dff260fe` |
| `v03-049-pmc12830022-ijd.ijd-1064-23-f008` | `5a1498bffc5d66e18e0143c2630977e4c951543ad5d7b07d1163a2ecb15d3115` |
| `v03-069-commons-11962896` | `efa661d3e42d579336a33ee6b654fc14c799fe8346a24ebee3f6a0dde7411d3e` |
| `v03-069-pmc3657267-f2` | `55e46e04168be2c1b51d63eb86693eca3cc284bb3477e2a973e3c0b14430c8aa` |
| `v03-071-commons-11799055` | `3e99f14e05bece01a4f253c3212c27a39bb4a9f7914c3c39fd1819740359bb35` |
| `v03-071-commons-11799080` | `2fb96f4991f29449a14ca58a9de301bbfcddfb5d03269e93dcada45636936c54` |
| `v03-074-commons-11578910` | `a4f5080d97891c6bdb370a7d7151050b65c07ee8d8e29ae3b498bcce7bc8ffa9` |
| `v03-074-commons-16509708` | `a5b70ffe32689edea0e264665941fd01e3ef2f8617aeec1f1127335bff25ac90` |
