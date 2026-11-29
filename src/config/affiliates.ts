const ids = {
  getYourGuide: import.meta.env.VITE_GYG_ID || '',
  civitatis: import.meta.env.VITE_CIVITATIS_ID || '',
  booking: import.meta.env.VITE_BOOKING_ID || '',
  holafly: import.meta.env.VITE_HOLAFLY_ID || '',
  iati: import.meta.env.VITE_IATI_ID || '',
}
export function affiliateUrl(type: 'tickets'|'hotel'|'transfer'|'esim'|'insurance', query = '') {
  const q = encodeURIComponent(query)
  const urls: Record<string,string> = {
    tickets: ids.getYourGuide ? `https://www.getyourguide.com/s/?q=${q}&partner_id=${ids.getYourGuide}` : `https://www.google.com/search?q=${q}+entradas`,
    hotel: ids.booking ? `https://www.booking.com/searchresults.html?ss=${q}&aid=${ids.booking}` : `https://www.booking.com/searchresults.html?ss=${q}`,
    transfer: ids.civitatis ? `https://www.civitatis.com/es/?aid=${ids.civitatis}&q=${q}` : `https://www.google.com/search?q=traslados+${q}`,
    esim: ids.holafly ? `https://esim.holafly.com/?ref=${ids.holafly}` : 'https://esim.holafly.com/',
    insurance: ids.iati ? `https://www.iatiseguros.com/?r=${ids.iati}` : 'https://www.iatiseguros.com/',
  }
  return urls[type]
}