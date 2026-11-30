import { Linking, Platform } from "react-native";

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

const unescapeQrField = (val: string) =>
  val.replace(/\\([\\;,:"])/g, "$1").trim();

export function parseQrPayload(raw: string): ParsedQrResult {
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
    if (ssid) fields.push({ label: "Red Wi-Fi", value: ssid });
    fields.push({
      label: "Seguridad",
      value: security === "nopass" ? "Abierta" : security.toUpperCase(),
    });
    if (password) fields.push({ label: "Contraseña", value: password });
    if (hidden) fields.push({ label: "Red oculta", value: "Sí" });

    return {
      kind: "wifi",
      badgeLabel: "Wi-Fi",
      fields,
      copyValue: password || ssid || data,
      copyLabel: password ? "Copiar clave" : "Copiar red",
      primaryActionLabel: "Abrir Wi-Fi",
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
        fields.push({ label: "Mensaje", value: decodeURIComponent(textMatch[1].replace(/\+/g, " ")) });
      } catch {}
    }
    if (fields.length === 0) fields.push({ label: "WhatsApp", value: data });

    return {
      kind: "whatsapp",
      badgeLabel: "WhatsApp",
      fields,
      copyValue: phoneMatch ? phoneMatch[1] : data,
      copyLabel: "Copiar",
      primaryActionLabel: "Abrir WhatsApp",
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
      badgeLabel: "Enlace Web",
      fields: [{ label: "URL", value: data }],
      copyValue: url,
      copyLabel: "Copiar",
      primaryActionLabel: "Abrir enlace",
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
      badgeLabel: "Teléfono",
      fields: [{ label: "Número", value: phone }],
      copyValue: phone,
      copyLabel: "Copiar",
      primaryActionLabel: "Llamar",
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
    if (to) fields.push({ label: "Para", value: to });
    if (subject) fields.push({ label: "Asunto", value: subject });
    if (body) fields.push({ label: "Mensaje", value: body });
    const mailUrl = `mailto:${to}${subject || body ? `?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : ""}`;

    return {
      kind: "email",
      badgeLabel: "Correo",
      fields: fields.length ? fields : [{ label: "Correo", value: data }],
      copyValue: to || data,
      copyLabel: "Copiar",
      primaryActionLabel: "Enviar correo",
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
    const fields: ParsedQrField[] = [{ label: "Número", value: phone.trim() }];
    if (msg) fields.push({ label: "Mensaje", value: msg });
    const smsUrl = `sms:${phone.trim()}${msg ? `?body=${encodeURIComponent(msg)}` : ""}`;
    return {
      kind: "sms",
      badgeLabel: "SMS",
      fields,
      copyValue: phone.trim() || data,
      copyLabel: "Copiar",
      primaryActionLabel: "Enviar SMS",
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
    if (name) fields.push({ label: "Nombre", value: name });
    if (phone) fields.push({ label: "Teléfono", value: phone });
    if (email) fields.push({ label: "Correo", value: email });
    if (org) fields.push({ label: "Empresa", value: org });

    return {
      kind: "contact",
      badgeLabel: "Contacto",
      fields: fields.length ? fields : [{ label: "Contacto", value: data }],
      copyValue: [name, phone, email].filter(Boolean).join(" · ") || data,
      copyLabel: "Copiar",
      primaryActionLabel: phone ? "Llamar" : email ? "Enviar correo" : undefined,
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
      badgeLabel: "Ubicación",
      fields: [{ label: "Coordenadas", value: coords }],
      copyValue: coords,
      copyLabel: "Copiar",
      primaryActionLabel: "Abrir Mapas",
      onPrimaryAction: async () => {
        await Linking.openURL(data).catch(() => {});
      },
    };
  }

  // 9. Plain text / barcode
  return {
    kind: "text",
    badgeLabel: "Texto",
    fields: [{ label: "Contenido", value: data }],
    copyValue: data,
    copyLabel: "Copiar",
  };
}
