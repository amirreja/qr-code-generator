const linkFields = document.querySelector('#content-fields').innerHTML;

const panels = {
  link: {
    name: 'Link',
    hint: 'The page people will open when they scan.',
    placeholder: 'Enter a website address to preview a code.',
    fields: linkFields,
  },
  text: {
    name: 'Text',
    hint: 'Scanners will display these words directly.',
    placeholder: 'Enter text to preview a code.',
    fields: `
      <label for="text">Plain text</label>
      <textarea id="text" name="text" rows="3" placeholder="Write a message, an instruction, or a note…" aria-describedby="field-hint"></textarea>
      <p class="field-hint" id="field-hint"></p>`,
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
      <label class="check-label"><input name="hidden" type="checkbox"> Hidden network</label>
      <p class="field-hint" id="field-hint"></p>`,
  },
  email: {
    name: 'Email',
    hint: 'Opens a draft message in the scanner’s email app.',
    placeholder: 'Enter an email address to preview a code.',
    fields: `
      <label>Email address <input name="email" type="email" placeholder="hello@example.com" autocapitalize="off" spellcheck="false" autocomplete="off" aria-describedby="field-hint"></label>
      <label>Subject <span class="optional">(optional)</span> <input name="subject" type="text" placeholder="Say hello"></label>
      <label>Message <span class="optional">(optional)</span> <textarea name="body" rows="2" placeholder="Write a message…"></textarea></label>
      <p class="field-hint" id="field-hint"></p>`,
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
      </div>
      <p class="field-hint" id="field-hint"></p>`,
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
      </div>
      <p class="field-hint" id="field-hint"></p>`,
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

export { encoders, panels, readFields };
