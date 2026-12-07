import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { categories, categoryGroups } from '../src/categories.js';
import { panels, renderFields } from '../src/content.js';

const templates = ['page', 'workbench', 'home-guide'].map(name => new URL(`../templates/${name}.html`, import.meta.url));
export const templateFiles = templates.map(fileURLToPath);

const byType = new Map(categories.map(category => [category.type, category]));
const homeQuestions = [
  ['Is Imprint free to use?', 'Yes. Create and download as many static QR codes as you need, including for commercial projects. Imprint requires no account to generate codes.'],
  ['Will my QR code expire?', 'A static QR code stores the data you entered directly in the image and has no expiration date. If it points to a website or file, that address needs to stay available.'],
  ['Can I change a code after printing?', 'To change the information embedded in a static QR code, generate and print a new one. You can still update the content at an existing website address.'],
  ['Is the content I enter private?', 'Imprint processes the QR content in your browser. Anyone who can see the QR image can scan its contents, including a Wi-Fi password.'],
  ['How do I test a QR code before printing?', 'Scan a proof at the intended size and distance. Check that the destination opens on a phone and keep a clear margin around the code.'],
];
const formatQuestion = ['Which file format should I download?', 'PNG works well for websites and documents. SVG stays sharp at any size, making it a good choice for signs, packaging, and other printed materials.'];
const designSteps = [
  ['Choose a design', 'Pick a preset or adjust the colors and shape. Keep the code dark against a light background.'],
  ['Download and test', 'Use PNG for screens or SVG for print. Scan a proof at the size you plan to use.'],
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function template(source, values) {
  return source.replace(/{{(\w+)}}/g, (_, key) => {
    if (!Object.hasOwn(values, key)) throw new Error(`Missing template value: ${key}`);
    return values[key];
  });
}

function renderTabs(selectedType) {
  return categories.map(({ type, icon, name, tab }) => {
    const selected = type === selectedType;
    return `<button type="button" role="tab" id="tab-${type}" aria-controls="content-fields" aria-selected="${selected}"${selected ? '' : ' tabindex="-1"'} data-type="${type}"><i data-lucide="${icon}" aria-hidden="true"></i> ${escapeHtml(tab ?? name)}</button>`;
  }).join('\n              ');
}

function renderCards(cards, root, related = false) {
  return `<ul class="directory-grid${related ? ' directory-related' : ''}">
          ${cards.map(tool => `<li>
            <a class="tool-card" href="${root}qr/${tool.slug}/">
              <span class="tool-card-icon"><i data-lucide="${tool.icon}" aria-hidden="true"></i></span>
              <span class="tool-card-copy"><strong>${escapeHtml(tool.name)}</strong><span>${escapeHtml(tool.summary)}</span></span>
              <i class="tool-card-arrow" data-lucide="arrow-up-right" aria-hidden="true"></i>
            </a>
          </li>`).join('\n          ')}
        </ul>`;
}

function renderDirectory(category, root) {
  const heading = category ? 'Related QR tools' : 'Explore QR code types';
  const id = category ? 'related-qr-types' : 'qr-types';
  const directory = category
    ? renderCards(category.related.map(type => byType.get(type)), root, true)
    : Object.entries(categoryGroups).map(([group, label]) => `<div class="directory-group">
          <h3>${escapeHtml(label)}</h3>
          ${renderCards(categories.filter(tool => tool.group === group), root)}
        </div>`).join('\n        ');

  return `<section class="shell tool-directory" id="${id}" aria-labelledby="${id}-title">
        <div class="directory-heading">
          <div>
            <h2 id="${id}-title">${heading}</h2>
            ${category ? '' : '<p>Choose what you want people to open or see when they scan.</p>'}
          </div>
          ${category ? `<a class="guide-link" href="${root}#qr-types">See all QR types <i data-lucide="arrow-up-right" aria-hidden="true"></i></a>` : ''}
        </div>
        ${directory}
      </section>`;
}

function renderCategoryGuide(category) {
  return `<section class="shell category-guide" id="how-it-works" aria-labelledby="guide-title">
        <h2 id="guide-title">How to make your QR code</h2>
        <ol class="steps category-steps">
          ${[category.instruction, ...designSteps].map(([title, text]) => `<li><div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p></div></li>`).join('\n          ')}
        </ol>
      </section>`;
}

function renderUseCases(root) {
  const examples = [
    ['document', 'Menus and product guides', 'Share a hosted PDF from a table sign, package, or counter display.', 'Create a document code'],
    ['wifi', 'Guest Wi-Fi', 'Put a QR code at reception so visitors can join your guest network from their phones.', 'Create a Wi-Fi code'],
    ['calendar', 'Events and invitations', 'Let guests save the date, time, and venue from a flyer or invitation.', 'Create a calendar code'],
  ];
  return `<section class="business-cases" id="use-cases" aria-labelledby="use-cases-title">
        <div class="shell">
          <div class="directory-heading">
            <div><h2 id="use-cases-title">QR codes for business</h2><p>Connect the things people see in person with the information they need on their phones.</p></div>
          </div>
          <div class="case-grid">
            ${examples.map(([type, title, description, action]) => {
              const tool = byType.get(type);
              return `<article class="case-card">
                <span class="tool-card-icon"><i data-lucide="${tool.icon}" aria-hidden="true"></i></span>
                <h3>${escapeHtml(title)}</h3>
                <p>${escapeHtml(description)}</p>
                <a class="guide-link" href="${root}qr/${tool.slug}/">${escapeHtml(action)} <i data-lucide="arrow-up-right" aria-hidden="true"></i></a>
              </article>`;
            }).join('\n            ')}
          </div>
        </div>
      </section>`;
}

function renderQuestions(questions) {
  return questions.map(([question, answer]) => `<details>
            <summary>${escapeHtml(question)}<i data-lucide="plus" aria-hidden="true"></i></summary>
            <p>${escapeHtml(answer)}</p>
          </details>`).join('\n          ');
}

function renderPage(category, [layout, workbench, homeGuide], publicBase) {
  const type = category?.type ?? 'link';
  const root = category ? '../../' : './';
  const hasExample = !category;
  const name = category ? `${category.name} QR code generator` : 'Free QR code generator';
  const description = category?.description ?? 'Create and download free static QR codes for websites, documents, Wi-Fi, images, audio, calendar events, and more.';
  const directory = renderDirectory(category, root);
  const guide = category ? renderCategoryGuide(category) : template(homeGuide, { root });
  const canonical = publicBase ? escapeHtml(new URL(categoryRoute(category), publicBase).href) : '';
  const socialImage = publicBase ? new URL('imprint-print-study.webp', publicBase).href : `${root}imprint-print-study.webp`;

  return template(layout, {
    root,
    indexing: canonical
      ? `<link rel="canonical" href="${canonical}">\n    <meta property="og:url" content="${canonical}">`
      : '<meta name="robots" content="noindex, nofollow">',
    socialImage: escapeHtml(socialImage),
    title: escapeHtml(`${name} | Imprint`),
    description: escapeHtml(description),
    schema: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: `${name} — Imprint`,
      description,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      inLanguage: 'en',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    }).replaceAll('<', '\\u003c'),
    mastheadClass: category ? ' category-masthead' : ' masthead-home',
    breadcrumbs: category ? `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${root}#qr-types">QR generators</a><span aria-hidden="true">/</span><span aria-current="page">${escapeHtml(category.name)}</span></nav>` : '',
    heading: category
      ? `${escapeHtml(category.name)} <span class="heading-subject">QR code</span> <span class="heading-accent">generator</span>`
      : 'Free <span class="heading-subject">QR code</span> <span class="heading-accent">generator</span>',
    intro: escapeHtml(category?.intro ?? 'Create a QR code for a link, Wi-Fi network, file, or event. Pick a design and download it in seconds.'),
    heroAction: category ? '' : '<a class="hero-action" href="#generator">Create a QR code <i data-lucide="arrow-down" aria-hidden="true"></i></a>',
    heroArt: category ? '' : '<div class="hero-art" aria-hidden="true"></div>',
    workbench: template(workbench, {
      type, tabs: renderTabs(type), fields: renderFields(type, hasExample),
      state: hasExample ? 'ready' : 'waiting',
      status: hasExample ? 'Code ready' : 'Waiting for input',
      hideArt: hasExample ? '' : ' hidden', hideEmpty: hasExample ? ' hidden' : '',
      emptyMessage: escapeHtml(panels[type].placeholder),
    }),
    sections: category ? `${guide}\n      ${directory}` : `${directory}\n      ${renderUseCases(root)}\n      ${guide}`,
    faqTitle: category ? `${escapeHtml(category.name)} QR code FAQ` : 'Frequently asked questions',
    questions: renderQuestions(category ? [category.question, homeQuestions[1], formatQuestion] : [...homeQuestions, formatQuestion]),
  });
}

function categoryRoute(category) {
  return category ? `qr/${category.slug}/` : '';
}

export async function renderPages(publicUrl) {
  const sources = await Promise.all(templates.map(path => readFile(path, 'utf8')));
  const publicBase = publicUrl ? new URL(`${publicUrl.replace(/\/$/, '')}/`) : null;
  return Object.fromEntries(await Promise.all([null, ...categories].map(async category => {
    const route = categoryRoute(category);
    const file = fileURLToPath(new URL(`../${route}index.html`, import.meta.url));
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, renderPage(category, sources, publicBase));
    return [category?.slug ?? 'home', file];
  })));
}
