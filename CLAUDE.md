# Project: كفّوا ألسنتكم عنهم (Kuffo Alsinatakum)

Scholarly trilingual website defending figures of Islamic history who were wrongly accused, using strict verification of historical reports (isnad, jarh wa ta'dil, logical and shar'i criteria).

- Live site: https://kuffo-alsinatakum.github.io
- Hosting: GitHub Pages, published from the main branch. Anything pushed to main goes live.
- Owner: Med. He uses GitHub Desktop and is not a programmer. Explain things simply.

## Languages
- Arabic is the original and primary language (full RTL). English and Turkish are translations.
- English uses American spelling and phrasing.
- Turkish brand name: "Onlar Hakkında Dilinizi Tutun"
- Locked Turkish nav labels: Önemli Terimler / Standartlar ve Ölçütler / Şahsiyetler / Bize Ulaşın
- Locked Turkish terms: İsnad, Tadlis, Buhârî, Mâlik, el-Ka'nebî, Zeyd bin el-Hubâb, Bişr el-Ğanevî
- Every image and diagram (isnad trees, infographics) must be in the language of its page. Never place an Arabic image on an English or Turkish page. If the image for a language is missing, stop and ask Med to upload it.

## Structure
- index.html: home page
- about/index.html: "The purpose of this site" page (complete; it is the logical main page)
- terms/sanad.html: "What is the Sanad" page (complete; the model for all term pages)
- figures/index.html: list of all figures
- Each figure has a main page plus one page per accusation, e.g. figures/al-fatih.html (Sultan Mehmed al-Fatih) with figures/al-fatih-constantinople.html and figures/al-fatih-fratricide.html, and figures/baybars.html (al-Zahir Baybars) with figures/baybars-qutuz.html and figures/baybars-turanshah.html. The same files exist under en/figures/ and tr/figures/.
- images/: all images
- English pages live under en/ and Turkish pages under tr/, mirroring the Arabic folder layout (e.g. terms/sanad.html becomes en/terms/sanad.html and tr/terms/sanad.html).
- Each section, term and criterion is its own standalone HTML page. No accordions anywhere.

## Shared elements on every page
1. Top bar: site name centered in Amiri with a decorative symbol on each side and a gold shadow; real visitor counter on one side; language switcher on the other.
2. Fixed nav bar, right to left: The purpose of this site, Important terms, Standards and criteria, Figures, Contact us.
3. Verse marquee moving right to left with a golden shimmer. Separator between verses is • (round dot).
4. Breadcrumb and page title.
5. Simple footer.

## Design
- Colors: --olive: #1B3A2F; --olive-deep: #12281F; --copper: #8B5A2B; --gold: #C9A227; --parchment: #F5EFE0
- Fonts: Amiri (Arabic, primary), Lora (Latin, fallback)
- Two-column image/text layouts stack on mobile with the image above the text.

## Writing rules (all languages, all pages)
- Never use the em-dash character anywhere.
- Verse citations go in parentheses, e.g. (سورة الحجرات: ٦), never set off with a dash.
- Qur'an translations: Sahih International (English), Diyanet İşleri Başkanlığı Meali (Turkish).

## Content rules (strict)
- Never write, summarize, rephrase, or translate religious content (verses, hadith, gradings, scholarly quotes) on your own. Only insert text Med provides, exactly as given.
- No independent conclusions. Med links the evidence and draws conclusions.
- Never accept, strengthen or "prefer" a report because it has several routes or several origins (تعدد الطرق أو المخارج). A report is accepted only if one isnad passes Med's criteria on its own. Never write that the "origin" of an event is likely, widespread or mustafid because several unaccepted routes agree (Med, 2 Dec 2026). This applies to every research page in the project.
- Apply Med's acceptance criteria literally, exactly as he states them. Do not add your own reasoning (ijtihad), soften a criterion, or reinterpret it. If a criterion seems not to fit a case, ask Med before writing anything.

## Methodology rules set by Med
- **Sahih al-Bukhari, Abu Dharr al-Harawi recension (Med, 2 Dec 2026), a site-wide rule for the research on every figure:** every narration al-Bukhari placed in his Sahih is sahih under the site's methodology. Never study the isnad of such a narration: no narrator analysis, no isnad tree, no verdict on its chain. Cite it as «أخرجه البخاري في صحيحه» with its number.
- Supporting basis Med adopted (2 Dec 2026), for al-Bukhari only, not Sahih Muslim or any other book: a mudallis's 'an'ana inside Bukhari counts as established hearing, per al-Nawawi, al-Taqrib wa al-Taysir p. 39: «وما كان في الصحيحين وشبههما عن المدلسين بعن محمول على ثبوت السماع من جهة أخرى».
- **Isnad verdicts (Med, 2 Dec 2026):** Med asks Claude to study chains outside al-Bukhari and to propose a verdict for each route by applying Med's written conditions (for level 3: full chain, and each narrator checked for tashayyu', lying, weakness, tadlis, established hearing and bid'a, and no conflict with al-Bukhari or Malik). This is the one exception to the content rule above: Claude reaches the verdict by applying the conditions (see the next rule), Med reviews the finished page before it is published, and every narrator statement is quoted verbatim from its source.
- **Decide verdicts yourself (Med, 3 Dec 2026):** never ask Med what the verdict on a route or narrator is. Apply his written conditions (the eleven levels on standards/index.html, the rules in this file, and any conditions he gives in the task) literally and state the result. Ask him only when no written condition covers the case at all.
  - Narrator statements come from the early critics up to al-Daraqutni (d. 385). A later book may be cited only as the transmitter of an early critic's words. Later gradings (Ibn Hajar's Taqrib, modern editors) are never the basis of a verdict.
  - Books that copy one source count as one route. A sound isnad proves the chain, not the wording of the text. Silence of the scholars is a secondary indication only.
  - An eyewitness claim (level 6) needs the narrator to say he saw it («رأيت» or an equivalent such as «جعلنا نستره»). A contemporary who reports an event without saying he saw it does not meet level 6.
  - A mudallis's «عن» outside al-Bukhari fails the tadlis condition (e.g. Sufyan b. 'Uyayna: Ahmad's report in al-Tamhid 1/31).
- **Al-Waqidi (Med, 2 Dec 2026):** every time al-Waqidi is named in site text, add «المتهم بالكذب» (or «الذي كذّبه الكثيرون») right after his name. Not inside verbatim quotes, book titles, a heading that asks who he is, or source-list labels.
- **Wording of a negative verdict (Med, 2 Dec 2026):** for any route outside al-Bukhari, never write «ضعيف» as the verdict.
  - If the chain has a liar, a narrator accused of lying, a matruk narrator or an unknown (majhul) narrator, do not write «غير مقبول بحسب منهجنا»: name each such narrator with his defect, e.g. «فيه الواقدي المتهم بالكذب، وهو متروك» or «فيه مجهولان: فلان وفلان».
  - Otherwise write «غير مقبول بحسب منهجنا» followed by the reasons. When the shortfall is only Med's stricter condition (e.g. hearing not established), say so, e.g. «لم يتحقق شرط ثبوت السماع».
- **Narrators accused of lying or fabrication (Med, 3 Dec 2026):** when an early critic states explicitly that a narrator lies or fabricates hadith (e.g. al-Waqidi: Ibn Rahawayh «ممن يضع الحديث»), his report is still studied, to show why it is rejected, but its verdict is «موضوع» or «مكذوب», never «لم يثبت بإسناد مقبول». Name the narrator and his charge, and quote the critic. Nothing is built on such a report afterwards: it is not a supporting indication (قرينة) for either side, and it does not count against the argument from silence. A narrator described only as «متروك» or «ليس بثقة» stays under the negative-verdict rule above. Narrators accused of tashayyu' and unknown (majhul) narrators are always named with their defect, everywhere.

## Working rules
- Do not modify the code of a section until Med explicitly says "انتهيت" (I'm done) for that section.
- For a page with a new design, build one page first as a model and get Med's approval before repeating it on other files or languages. Pages that follow an existing model (for example a new figure built like the al-Fatih and Baybars pages) skip this step.
- When Med sends all the material for a task in one message, build everything in one go (all pages and all three languages) without asking questions along the way.
- If something essential is missing (a text, a translation or an image), collect every missing item into one single message instead of asking one at a time.
- When the work is done, show one short plain-language summary of everything that changed and wait for Med's approval before committing.
- Never push to main without Med's explicit approval.
- After Med approves the summary of changes, Claude publishes to main itself (by pushing or by merging a pull request) and checks the deployment. Med does not need to press merge (Med, 3 Dec 2026).
- After adding images, confirm the file actually exists in images/ with the exact name and letter case used in the HTML.
- Do not change the contact form (Web3Forms) setup or the visitor counter unless asked.
- If an update does not appear on the live site, check the GitHub Pages deployment status before changing code.
