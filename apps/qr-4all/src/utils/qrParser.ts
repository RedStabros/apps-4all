import { Linking, Platform } from "react-native";
import i18n from "@apps4all/i18n";

export type ParsedQrKind =
  | "wifi"
  | "whatsapp"
  | "url"
  | "phone"
  | "email"
  | "sms"
  | "contact"
  | "geo"
  | "text";

export interface ParsedQrField {
  label: string;
  value: string;
}

export interface ParsedQrResult {
  kind: ParsedQrKind;
  badgeLabel: string;
  fields: ParsedQrField[];
  copyValue: string;
  copyLabel: string;
  primaryActionLabel?: string;
  onPrimaryAction?: () => Promise<void>;
}

type TranslateFn = (key: string, defaultValue: string) => string;

const defaultTranslate: TranslateFn = (key, defaultValue) =>
  String(i18n.t(key, { defaultValue }));

const unescapeQrField = (val: string) =>
  val.replace(/\\([\\;,:"])/g, "$1").trim();

export function parseQrPayload(
  raw: string,
  tr: TranslateFn = defaultTranslate,
): ParsedQrResult {
  const data = raw.trim();

  // 1. Wi-Fi (WIFI:S:<ssid>;T:<WPA|WEP|nopass>;P:<pass>;H:<true|false>;;)
  if (/^WIFI:/i.test(data)) {
    const body = data.slice(5);
    const getField = (key: string) => {
      const m = body.match(new RegExp(`(?:^|;)${key}:((?:\\\\.|[^;])*)`, "i"));
      return m ? unescapeQrField(m[1]) : "";
    };
    const ssid = getField("S");
    const security = getField("T") || "WPA";
    const password = getField("P");
    const hidden = getField("H").toLowerCase() === "true";

    const fields: ParsedQrField[] = [];
    if (ssid) fields.push({ label: tr("qr_parsed_wifi_network", "Red Wi-Fi"), value: ssid });
    fields.push({
      label: tr("qr_parsed_security", "Seguridad"),
      value:
        security === "nopass"
          ? tr("qr_parsed_open_network", "Abierta")
          : security.toUpperCase(),
    });
    if (password) fields.push({ label: tr("qr_parsed_password", "Contraseña"), value: password });
    if (hidden) {
      fields.push({
        label: tr("qr_parsed_hidden_network", "Red oculta"),
        value: tr("qr_parsed_yes", "Sí"),
      });
    }

    return {
      kind: "wifi",
      badgeLabel: "Wi-Fi",
      fields,
      copyValue: password || ssid || data,
      copyLabel: password
        ? tr("qr_parsed_copy_password", "Copiar clave")
        : tr("qr_parsed_copy_network", "Copiar red"),
      primaryActionLabel: tr("qr_parsed_open_wifi", "Abrir Wi-Fi"),
      onPrimaryAction: async () => {
        if (Platform.OS === "android") {
          try {
            await Linking.sendIntent("android.settings.WIFI_SETTINGS");
            return;
          } catch {
            // Fallback to general settings
          }
        }
        await Linking.openSettings().catch(() => {});
      },
    };
  }

  // 2. WhatsApp
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(data) || /^whatsapp:/i.test(data)) {
    const phoneMatch = data.match(/wa\.me\/(\+?\d+)/i) || data.match(/phone=(\+?\d+)/i);
    const textMatch = data.match(/[?&]text=([^&]+)/i);
    const fields: ParsedQrField[] = [];
    if (phoneMatch) fields.push({ label: "WhatsApp", value: phoneMatch[1] });
    if (textMatch) {
      try {
        fields.push({
          label: tr("qr_parsed_message", "Mensaje"),
          value: decodeURIComponent(textMatch[1].replace(/\+/g, " ")),
        });
      } catch {}
    }
    if (fields.length === 0) fields.push({ label: "WhatsApp", value: data });

    return {
      kind: "whatsapp",
      badgeLabel: "WhatsApp",
      fields,
      copyValue: phoneMatch ? phoneMatch[1] : data,
      copyLabel: tr("qr_copy", "Copiar"),
      primaryActionLabel: tr("qr_parsed_open_whatsapp", "Abrir WhatsApp"),
      onPrimaryAction: async () => {
        await Linking.openURL(data).catch(() => {});
      },
    };
  }

  // 3. Web URL
  if (/^(https?:\/\/|www\.)/i.test(data)) {
    const url = /^https?:\/\//i.test(data) ? data : `https://${data}`;
    return {
      kind: "url",
      badgeLabel: tr("qr_parsed_web_link", "Enlace Web"),
      fields: [{ label: "URL", value: data }],
      copyValue: url,
      copyLabel: tr("qr_copy", "Copiar"),
      primaryActionLabel: tr("qr_parsed_open_link", "Abrir enlace"),
      onPrimaryAction: async () => {
        await Linking.openURL(url).catch(() => {});
      },
    };
  }

  // 4. Phone
  if (/^tel:/i.test(data)) {
    const phone = data.replace(/^tel:/i, "").trim();
    return {
      kind: "phone",
      badgeLabel: tr("qr_parsed_phone", "Teléfono"),
      fields: [{ label: tr("qr_parsed_number", "Número"), value: phone }],
      copyValue: phone,
      copyLabel: tr("qr_copy", "Copiar"),
      primaryActionLabel: tr("qr_parsed_call", "Llamar"),
      onPrimaryAction: async () => {
        await Linking.openURL(`tel:${phone}`).catch(() => {});
      },
    };
  }

  // 5. Email (mailto: or MATMSG:)
  if (/^mailto:/i.test(data) || /^MATMSG:/i.test(data)) {
    let to = "";
    let subject = "";
    let body = "";
    if (/^mailto:/i.test(data)) {
      const [addr, qs] = data.slice(7).split("?");
      to = decodeURIComponent(addr || "");
      if (qs) {
        const subM = qs.match(/(?:^|&)subject=([^&]*)/i);
        const bodM = qs.match(/(?:^|&)body=([^&]*)/i);
        if (subM) subject = decodeURIComponent(subM[1].replace(/\+/g, " "));
        if (bodM) body = decodeURIComponent(bodM[1].replace(/\+/g, " "));
      }
    } else {
      to = (data.match(/TO:([^;]*)/i)?.[1] || "").trim();
      subject = (data.match(/SUB:([^;]*)/i)?.[1] || "").trim();
      body = (data.match(/BODY:([^;]*)/i)?.[1] || "").trim();
    }
    const fields: ParsedQrField[] = [];
    if (to) fields.push({ label: tr("qr_parsed_to", "Para"), value: to });
    if (subject) fields.push({ label: tr("qr_parsed_subject", "Asunto"), value: subject });
    if (body) fields.push({ label: tr("qr_parsed_message", "Mensaje"), value: body });
    const mailUrl = `mailto:${to}${subject || body ? `?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : ""}`;

    return {
      kind: "email",
      badgeLabel: tr("qr_parsed_email", "Correo"),
      fields: fields.length ? fields : [{ label: tr("qr_parsed_email", "Correo"), value: data }],
      copyValue: to || data,
      copyLabel: tr("qr_copy", "Copiar"),
      primaryActionLabel: tr("qr_parsed_send_email", "Enviar correo"),
      onPrimaryAction: async () => {
        await Linking.openURL(mailUrl).catch(() => {});
      },
    };
  }

  // 6. SMS (smsto: or sms:)
  if (/^smsto?:/i.test(data)) {
    const rest = data.replace(/^smsto?:/i, "");
    const [phone, ...msgParts] = rest.split(":");
    const msg = msgParts.join(":").trim();
    const fields: ParsedQrField[] = [{ label: tr("qr_parsed_number", "Número"), value: phone.trim() }];
    if (msg) fields.push({ label: tr("qr_parsed_message", "Mensaje"), value: msg });
    const smsUrl = `sms:${phone.trim()}${msg ? `?body=${encodeURIComponent(msg)}` : ""}`;
    return {
      kind: "sms",
      badgeLabel: "SMS",
      fields,
      copyValue: phone.trim() || data,
      copyLabel: tr("qr_copy", "Copiar"),
      primaryActionLabel: tr("qr_parsed_send_sms", "Enviar SMS"),
      onPrimaryAction: async () => {
        await Linking.openURL(smsUrl).catch(() => {});
      },
    };
  }

  // 7. Contact (vCard / MECARD)
  if (/^BEGIN:VCARD/i.test(data) || /^MECARD:/i.test(data)) {
    const isVcard = /^BEGIN:VCARD/i.test(data);
    const name = isVcard
      ? data.match(/^FN[^:]*:(.+)$/im)?.[1]?.trim() || ""
      : data.match(/N:([^;]+)/i)?.[1]?.trim() || "";
    const phone = isVcard
      ? data.match(/^TEL[^:]*:(.+)$/im)?.[1]?.trim() || ""
      : data.match(/TEL:([^;]+)/i)?.[1]?.trim() || "";
    const email = isVcard
      ? data.match(/^EMAIL[^:]*:(.+)$/im)?.[1]?.trim() || ""
      : data.match(/EMAIL:([^;]+)/i)?.[1]?.trim() || "";
    const org = isVcard
      ? data.match(/^ORG[^:]*:(.+)$/im)?.[1]?.trim() || ""
      : "";

    const fields: ParsedQrField[] = [];
    if (name) fields.push({ label: tr("qr_parsed_name", "Nombre"), value: name });
    if (phone) fields.push({ label: tr("qr_parsed_phone", "Teléfono"), value: phone });
    if (email) fields.push({ label: tr("qr_parsed_email", "Correo"), value: email });
    if (org) fields.push({ label: tr("qr_parsed_company", "Empresa"), value: org });

    return {
      kind: "contact",
      badgeLabel: tr("qr_parsed_contact", "Contacto"),
      fields: fields.length ? fields : [{ label: tr("qr_parsed_contact", "Contacto"), value: data }],
      copyValue: [name, phone, email].filter(Boolean).join(" · ") || data,
      copyLabel: tr("qr_copy", "Copiar"),
      primaryActionLabel: phone
        ? tr("qr_parsed_call", "Llamar")
        : email
          ? tr("qr_parsed_send_email", "Enviar correo")
          : undefined,
      onPrimaryAction: phone
        ? async () => {
            await Linking.openURL(`tel:${phone}`).catch(() => {});
          }
        : email
          ? async () => {
              await Linking.openURL(`mailto:${email}`).catch(() => {});
            }
          : undefined,
    };
  }

  // 8. Geo location (geo:lat,lng)
  if (/^geo:/i.test(data)) {
    const coords = data.slice(4).split("?")[0].trim();
    return {
      kind: "geo",
      badgeLabel: tr("qr_parsed_location", "Ubicación"),
      fields: [{ label: tr("qr_parsed_coordinates", "Coordenadas"), value: coords }],
      copyValue: coords,
      copyLabel: tr("qr_copy", "Copiar"),
      primaryActionLabel: tr("qr_parsed_open_maps", "Abrir Mapas"),
      onPrimaryAction: async () => {
        await Linking.openURL(data).catch(() => {});
      },
    };
  }

  // 9. Plain text / barcode
  return {
    kind: "text",
    badgeLabel: tr("qr_parsed_text", "Texto"),
    fields: [{ label: tr("qr_parsed_content", "Contenido"), value: data }],
    copyValue: data,
    copyLabel: tr("qr_copy", "Copiar"),
  };
}
