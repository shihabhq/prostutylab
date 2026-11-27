# Image prompts

The logo, favicons, brand pattern, hero illustration, empty-state art and the default social image are hand-written SVG / generated locally (`node scripts/make-brand.mjs`), so no AI images are required to launch.

Richer images (batch banners, blog covers) benefit from generation. If `GEMINI_API_KEY` has image access, use these prompts; otherwise create them with any tool and upload from the admin (Batch → Details → Banner, 16:9; social image 1200×630).

Common style line (append to every prompt):
> flat vector illustration, soft gradients, fresh green (#079455, #12B76A) and mint palette with warm amber (#FDB022) accents, modern, clean, friendly, white background, no text, no letters, no logos

| Use | Prompt (before the style line) | Size |
| --- | --- | --- |
| DU science unit banner | Students studying science together: a beaker, an atom symbol, a notebook and a laptop showing a multiple-choice quiz | 16:9, 1600 px |
| JU A unit banner | Students with books, a globe and a pencil, practising a multiple-choice test on a tablet | 16:9, 1600 px |
| HSC MCQ model test banner | A student at a desk ticking answers on an exam paper, a clock and a progress bar nearby | 16:9, 1600 px |
| Medical admission banner (coming soon) | A stethoscope, a DNA helix and a notebook with a checklist | 16:9, 1600 px |
| GST cluster banner (coming soon) | A group of students around a calendar and a quiz screen | 16:9, 1600 px |
| SSC banner (coming soon) | A school student with a backpack and a checked answer sheet | 16:9, 1600 px |
| BCS preliminary banner (coming soon) | A briefcase, a map outline and an open book with a checklist | 16:9, 1600 px |
| Blog cover: negative marking | A balance scale with a check mark on one side and a minus sign on the other | 16:9, 1600 px |
| Blog cover: study plan | A four-week calendar with a pencil and a progress ring | 16:9, 1600 px |
| Blog cover: practice tests | A magnifying glass over an answer sheet with a highlighted correction | 16:9, 1600 px |
| Blog cover: time management | An hourglass beside a stack of question cards | 16:9, 1600 px |

Rules: never ask for text inside the image (Bengali text renders unreliably — put text in HTML), no real people, no real institution logos or campuses presented as official.

Generated images are recorded below (prompt → output) so they can be regenerated consistently.

_No AI images generated yet._
