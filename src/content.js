import { calendarPayload } from './calendar.js';

function linkFields(id, label, icon, placeholder) {
  return `
    <label for="${id}">${label}</label>
    <div class="input-frame">
      <i data-lucide="${icon}" aria-hidden="true"></i>
      <input id="${id}" name="url" type="text" inputmode="url" placeholder="${placeholder}" autocapitalize="off" spellcheck="false" aria-describedby="field-hint">
    </div>`;
}

const panels = {
  link: {
    name: 'Link',
    hint: 'The page people will open when they scan.',
    placeholder: 'Enter a website address to preview a code.',
    fields: linkFields('url', 'Website address', 'globe', 'https://yourwebsite.com'),
  },
  document: {
    name: 'Document',
    hint: 'Use a PDF or sharing link that the people scanning will have permission to open.',
    placeholder: 'Enter a document link to preview a code.',
    fields: linkFields('document-url', 'Document link', 'file-text', 'https://example.com/menu.pdf'),
  },
  image: {
    name: 'Image',
    hint: 'Paste the share link for a hosted image or gallery.',
    placeholder: 'Enter an image link to preview a code.',
    fields: linkFields('image-url', 'Image or gallery link', 'image', 'https://example.com/photo.jpg'),
  },
  audio: {
    name: 'Audio',
    hint: 'Paste a link to a recording, episode, or audio player.',
    placeholder: 'Enter an audio link to preview a code.',
    fields: linkFields('audio-url', 'Audio link', 'audio-lines', 'https://example.com/episode.mp3'),
  },
  calendar: {
    name: 'Calendar event',
    hint: 'Times use your device’s time zone. Calendar-aware scanners can add the event.',
    placeholder: 'Enter an event title and start time to preview a code.',
    fields: `
      <label>Event title <input name="title" type="text" placeholder="Open house"></label>
      <div class="field-row calendar-fields">
        <label>Starts at <input name="start" type="datetime-local" aria-describedby="field-hint"></label>
        <label>Ends at <span class="optional">(optional)</span> <input name="end" type="datetime-local"></label>
      </div>
      <label>Event location <span class="optional">(optional)</span> <input name="venue" type="text" placeholder="Venue name or address"></label>`,
  },
  location: {
    name: 'Location',
    hint: 'Enter a street address or a share link from your maps app.',
    placeholder: 'Enter a location to preview a code.',
    fields: `
      <label for="location">Address or map link</label>
      <div class="input-frame">
        <i data-lucide="map-pin" aria-hidden="true"></i>
        <input id="location" name="location" type="text" placeholder="10 Downing Street, London" aria-describedby="field-hint">
      </div>`,
  },
  social: {
    name: 'Social',
    hint: 'A profile URL works for any platform. Select a platform to use a handle.',
    placeholder: 'Enter a profile link or handle to preview a code.',
    fields: `
      <div class="field-row social-fields">
        <label>Platform <select name="platform"><option value="instagram">Instagram</option><option value="linkedin">LinkedIn</option><option value="tiktok">TikTok</option><option value="youtube">YouTube</option><option value="x">X</option></select></label>
        <label>Profile URL or handle <input name="profile" type="text" placeholder="@yourname or https://…" autocapitalize="off" spellcheck="false" aria-describedby="field-hint"></label>
      </div>`,
  },
  text: {
    name: 'Text',
    hint: 'Scanners will display these words directly.',
    placeholder: 'Enter text to preview a code.',
    fields: `
      <label for="text">Plain text</label>
      <textarea id="text" name="text" rows="3" placeholder="Write a message, an instruction, or a note…" aria-describedby="field-hint"></textarea>`,
  },
  wifi: {
    name: 'Wi-Fi',
    hint: 'People can join this network when they scan the code.',
    placeholder: 'Enter your network details to preview a code.',
    fields: `
      <div class="field-row">
        <label>Network name <input name="ssid" type="text" placeholder="Wi-Fi network name" autocapitalize="off" spellcheck="false" autocomplete="off"></label>
        <label>Security <select name="security"><option value="WPA">WPA / WPA2</option><option value="WEP">WEP</option><option value="nopass">Open network</option></select></label>
      </div>
      <div id="password-field">
        <label for="wifi-password">Password</label>
        <div class="input-frame">
          <input id="wifi-password" name="password" type="password" placeholder="Network password" autocomplete="off">
          <button type="button" class="password-toggle" aria-label="Show Wi-Fi password" aria-pressed="false"><i data-lucide="eye" aria-hidden="true"></i></button>
        </div>
      </div>
      <label class="check-label"><input name="hidden" type="checkbox"> Hidden network</label>`,
  },
  email: {
    name: 'Email',
    hint: 'Opens a draft message in the scanner’s email app.',
    placeholder: 'Enter an email address to preview a code.',
    fields: `
      <label>Email address <input name="email" type="email" placeholder="hello@example.com" autocapitalize="off" spellcheck="false" autocomplete="off" aria-describedby="field-hint"></label>
      <label>Subject <span class="optional">(optional)</span> <input name="subject" type="text" placeholder="Say hello"></label>
      <label>Message <span class="optional">(optional)</span> <textarea name="body" rows="2" placeholder="Write a message…"></textarea></label>`,
  },
  phone: {
    name: 'Phone',
    hint: 'Opens the phone app with the number filled in.',
    placeholder: 'Enter a phone number to preview a code.',
    fields: `
      <label for="phone">Phone number</label>
      <div class="input-frame">
        <i data-lucide="phone" aria-hidden="true"></i>
        <input id="phone" name="phone" type="tel" placeholder="+1 555 123 4567" aria-describedby="field-hint">
      </div>`,
  },
  contact: {
    name: 'Contact',
    hint: 'Opens a vCard that scanners can add to their contacts.',
    placeholder: 'Enter a name to preview a contact code.',
    fields: `
      <div class="field-row">
        <label>First name <input name="first" type="text" placeholder="Jane"></label>
        <label>Last name <input name="last" type="text" placeholder="Rivera"></label>
      </div>
      <label>Company <span class="optional">(optional)</span> <input name="company" type="text" placeholder="Studio name"></label>
      <div class="field-row">
        <label>Email <span class="optional">(optional)</span> <input name="email" type="email" placeholder="jane@example.com" autocapitalize="off" spellcheck="false"></label>
        <label>Phone <span class="optional">(optional)</span> <input name="phone" type="tel" placeholder="+1 555 123 4567"></label>
      </div>`,
  },
};

function httpUrl(value) {
  const address = value.trim();
  if (!address) return '';
  let url;
  try {
    const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(address);
    const hasHostAndPort = /^[\w.-]+:\d+(?:[/?#]|$)/.test(address);
    const candidate = hasScheme && !hasHostAndPort ? address : `https://${address.replace(/^\/\//, '')}`;
    url = new URL(candidate);
  } catch {
    throw new Error('Enter a valid website address, such as https://example.com.');
  }
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || /\s/.test(address)) {
    throw new Error('Enter an HTTP or HTTPS address without spaces or sign-in details.');
  }
  return url.href;
}

function looksLikeLink(value) {
  return /^(?:[a-z][a-z\d+.-]*:\/\/|\/\/|www\.|[\w.-]+\.[a-z]{2,}\b)/i.test(value) && !/\s/.test(value);
}

function locationPayload({ location }) {
  const place = location.trim();
  if (!place) return '';
  if (looksLikeLink(place)) return httpUrl(place);
  const map = new URL('https://www.google.com/maps/search/');
  map.searchParams.set('api', '1');
  map.searchParams.set('query', place);
  return map.href;
}

const profilePrefixes = {
  instagram: 'https://www.instagram.com/',
  linkedin: 'https://www.linkedin.com/in/',
  tiktok: 'https://www.tiktok.com/@',
  youtube: 'https://www.youtube.com/@',
  x: 'https://x.com/',
};

function socialPayload({ platform, profile }) {
  const value = profile.trim();
  if (!value) return '';
  if (looksLikeLink(value) && (value.includes('/') || value.startsWith('www.'))) return httpUrl(value);
  const handle = value.replace(/^@/, '');
  if (!/^[\w.-]+$/.test(handle) || handle === '.' || handle === '..') {
    throw new Error('Enter a complete profile URL or a handle, such as @yourname.');
  }
  return `${profilePrefixes[platform]}${encodeURIComponent(handle)}`;
}

function phoneNumber(value) {
  const phone = value.trim();
  if (!phone) return '';
  if (!/^\+?[\d\s().-]+$/.test(phone) || !/\d/.test(phone)) {
    throw new Error('Use a phone number with digits and an optional country code.');
  }
  return phone.replace(/[\s().-]/g, '');
}

function emailAddress(value, form) {
  if (form.querySelector('[name="email"]').validity.typeMismatch) {
    throw new Error('Enter a valid email address, such as hello@example.com.');
  }
  return value.trim();
}

function escapeWifi(value) {
  return value.replace(/[\\;,:"]/g, character => `\\${character}`);
}

function escapeContact(value) {
  return value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[,;]/g, character => `\\${character}`);
}

function wifiPayload(values) {
  if (!values.ssid.trim() || (values.security !== 'nopass' && !values.password)) return '';
  const fields = [`T:${values.security}`, `S:${escapeWifi(values.ssid)}`];
  if (values.security !== 'nopass') fields.push(`P:${escapeWifi(values.password)}`);
  if (values.hidden) fields.push('H:true');
  return `WIFI:${fields.join(';')};;`;
}

function emailPayload(values, form) {
  const address = emailAddress(values.email, form);
  if (!address) return '';
  const headers = [];
  if (values.subject) headers.push(`subject=${encodeURIComponent(values.subject)}`);
  if (values.body) headers.push(`body=${encodeURIComponent(values.body.replace(/\r\n|\r|\n/g, '\r\n'))}`);
  const recipient = encodeURIComponent(address).replace('%40', '@');
  return headers.length ? `mailto:${recipient}?${headers.join('&')}` : `mailto:${recipient}`;
}

function contactPayload(values, form) {
  const first = escapeContact(values.first.trim());
  const last = escapeContact(values.last.trim());
  if (!first && !last) return '';
  const phone = phoneNumber(values.phone);
  const email = emailAddress(values.email, form);
  const card = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${last};${first};;;`,
    `FN:${[first, last].filter(Boolean).join(' ')}`,
  ];
  if (values.company.trim()) card.push(`ORG:${escapeContact(values.company.trim())}`);
  if (phone) card.push(`TEL;TYPE=CELL:${phone}`);
  if (email) card.push(`EMAIL:${escapeContact(email)}`);
  return [...card, 'END:VCARD', ''].join('\r\n');
}

const encoders = {
  link: ({ url }) => httpUrl(url),
  document: ({ url }) => httpUrl(url),
  image: ({ url }) => httpUrl(url),
  audio: ({ url }) => httpUrl(url),
  calendar: calendarPayload,
  location: locationPayload,
  social: socialPayload,
  text: ({ text }) => text.trim() ? text : '',
  wifi: wifiPayload,
  email: emailPayload,
  phone: ({ phone }) => {
    const number = phoneNumber(phone);
    return number ? `tel:${number}` : '';
  },
  contact: contactPayload,
};

function readFields(panel) {
  return Object.fromEntries(Array.from(panel.querySelectorAll('[name]'), field => [
    field.name,
    field.type === 'checkbox' ? field.checked : field.value,
  ]));
}

function renderFields(type, showExample = false) {
  const { fields, hint } = panels[type];
  const markup = showExample && type === 'link'
    ? fields.replace('name="url"', 'name="url" value="https://example.com"')
    : fields;
  return `${markup}<p class="field-hint" id="field-hint">${hint}</p>`;
}

export { encoders, panels, readFields, renderFields };
