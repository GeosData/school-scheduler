/**
 * Config del producto — lo único que se edita para ajustar la landing.
 */
export const product = {
  name: 'Horarios Escolares',
  site: 'https://horarios-escolares.geosdata.com',
  version: '1.0.0',

  title: 'Generador de horarios escolares gratis, en línea o sin internet | Horarios Escolares',
  description:
    'Arma gratis el horario de tu colegio sin choques y sin pelear con Excel. Úsalo en línea sin instalar nada o descárgalo para trabajar sin internet. Preescolar, primaria y secundaria según el MEN.',

  onlineUrl: 'https://school-scheduler.geosdata.com',
  downloadUrl: '/descargar', // redirige (public/_redirects) al .exe de la release
  reportUrl: '/reportar',
  guideUrl: 'https://docs.geosdata.com/w/horarios/empezar',
  exeSize: '~110 MB',

  brand: 'Geosdata',
  brandUrl: 'https://geosdata.com',
} as const;
