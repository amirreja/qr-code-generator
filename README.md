# Imprint

[Open the live QR code generator](https://imprint-qr-generator.solidpelican16.chatgpt.site). Sign in with the ChatGPT account that owns the site.

A free static QR code studio with twelve tools for websites, documents, text, contact cards, locations, Wi-Fi, social profiles, email, phone numbers, images, audio, and calendar events. Choose a design preset or customize the code in a live preview, then export it as SVG or PNG at up to 2048 × 2048 pixels.

QR content stays in the browser. Imprint has no CRM, accounts, tracking, or backend. The generated code contains the destination or text directly. Changes to that encoded content require a new code.

## Run the web app

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Run `npm run build` to create the home page and all category pages in `dist/`. Run `npm run preview` to test that build locally. Assets and links use relative paths so the site can be served from a GitHub Pages project path.

## Pages and architecture

The home page links to a dedicated generator at `/qr/<category>/` for each supported type. Examples include `/qr/website/`, `/qr/business-card/`, `/qr/wifi/`, and `/qr/calendar/`. Each page opens with the relevant fields selected and includes a category-specific guide, FAQ, and related tools.

```mermaid
flowchart LR
    Registry[Category registry and HTML templates] --> Build[Vite build]
    Build --> Home[Home and QR tool directory]
    Build --> Pages[Dedicated category pages]
    Home --> Workbench[Shared generator]
    Pages --> Workbench
    Workbench --> Payloads[Browser-side payload encoders]
    Payloads --> Exports[QR preview and PNG or SVG downloads]
```

- `src/categories.js` defines routes, titles, guides, FAQs, and related tools. `scripts/render-pages.js` combines that registry with the files in `templates/` during development and production builds.
- `src/content.js` defines the input forms and payload formats. `src/calendar.js` encodes calendar events in the device’s time zone.
- `src/main.js` manages the shared form, preview, and design controls. `src/qr.js` renders and exports the QR image locally.
- The generated `index.html` and `qr/` source entries are ignored by Git. Edit the templates and registry to update the pages.

## Product research

| Product | What Imprint takes from the workflow |
| --- | --- |
| [Scanova](https://scanova.io/) | Keep the type picker, content fields, design gallery, and download controls together. |
| [QRCode Monkey](https://www.qrcode-monkey.com/) | Keep color, shape, and a resolution-independent SVG export within easy reach. |
| [Adobe Express](https://www.adobe.com/express/feature/image/qr-code-generator) | Explain the workflow in three steps and use a print example to show where QR codes are useful. |
| [QR Code Generator](https://www.qr-code-generator.com/) | Explain static QR codes, their lifetime, and common questions alongside the generator. |

Imprint has twelve static content types, five design presets, and a contrast check. Document, image, and audio codes use existing share URLs. A location code accepts a map link or builds a Google Maps search URL from an address.

## Private GitHub Pages and search metadata

GitHub Enterprise Cloud organizations can publish [private GitHub Pages project sites](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site). GitHub can serve Pages publicly from a private repository, so verify the site visibility separately.

1. Push this repository to a private repository in an eligible organization.
2. In **Settings → Pages**, choose **GitHub Actions** as the source and **Private** as the site visibility.
3. Run **Deploy private Pages** from the Actions tab. The workflow checks both repository and Pages visibility before deploying. On success, the workflow shows the access-controlled Pages URL.

The build ships with a page title, description, social metadata, static guide and FAQ content, and WebApplication structured data. It uses `noindex, nofollow` for private distribution. Privacy comes from host access control. A deliberately public release would need its own canonical URL, absolute social preview URL, and updated indexing setting.

## Python CLI

The original Python tool also generates PNG codes offline after installation. Use Python 3.9 or later.

```sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

On Windows PowerShell, activate with `.\.venv\Scripts\Activate.ps1`.

```sh
python generate_qr.py "https://example.com" --output website.png
python generate_qr.py "Hello, world!"
```

The default output is `qr-code.png`. The command replaces the specified file if it already exists.
