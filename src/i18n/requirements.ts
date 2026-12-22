import type { Lang } from './ui';

type Profile = [name: string, performance: string];
type Requirement = [component: string, minimum: string, medium: string, recommended: string];

interface Requirements {
  id: string;
  title: string;
  lead: string;
  component: string;
  profiles: [Profile, Profile, Profile];
  rows: Requirement[];
}

const browsers = 'Chrome 110+, Edge 110+, Firefox 115+, Safari 16.4+';
const graphics = 'Intel Iris Xe, Radeon Vega 8, GeForce MX250';
const ram: Requirement = ['RAM', '4 GB', '8 GB', '8–16 GB'];
const connection = ['5 Mb/s · ping < 200 ms', '10 Mb/s', '20 Mb/s+ · ping < 80 ms'] as const;

export const requirements: Record<Lang, Requirements> = {
  es: {
    id: 'requisitos',
    title: 'Requisitos para jugar',
    lead: 'Flagrum se juega siempre en línea. Los requisitos y los fps son orientativos.',
    component: 'Componente',
    profiles: [
      ['Mínimos', 'Calidad baja · ~30 fps'],
      ['Medios', 'Calidad alta · 30–60 fps'],
      ['Recomendados', 'Calidad alta · 60 fps estables'],
    ],
    rows: [
      ['Procesador', '2 núcleos y 4 hilos (2015 o posterior). Intel Core i3 de 6.ª gen. o Ryzen 3 2200U',
        '4 núcleos. Intel Core i5 de 8.ª gen. o Ryzen 5 2500U', 'Intel Core i5 de 10.ª gen. o Ryzen 5 3600 o superior'],
      ['Gráfica', 'Integrada con WebGL 2, como Intel UHD 620 o Radeon Vega 3', graphics,
        'Dedicada GTX 1050 Ti, RX 560 o superior, o un equipo con Apple M1'],
      ram,
      ['Navegador', browsers, browsers, 'Última versión de Chrome, Edge, Firefox o Safari'],
      ['Tablet o móvil', 'iPad con A12 o iPad Pro de 2018 (A12X) con iPadOS 16.4+. Android de gama media de 2019 con 4 GB de RAM',
        'iPad Air 4 (A14) o equivalente', 'iPad con M1, A15 o superior'],
      ['Conexión', ...connection],
      ['Caché', '~150 MB', '~300 MB si exploras todo el juego', '~300 MB'],
    ],
  },
  en: {
    id: 'requirements',
    title: 'System requirements',
    lead: 'Flagrum requires a constant internet connection. System requirements and frame rates are estimates.',
    component: 'Component',
    profiles: [
      ['Minimum', 'Low quality · ~30 fps'],
      ['Medium', 'High quality · 30–60 fps'],
      ['Recommended', 'High quality · steady 60 fps'],
    ],
    rows: [
      ['Processor', '2 cores and 4 threads (2015 or newer). 6th-gen Intel Core i3 or Ryzen 3 2200U',
        '4 cores. 8th-gen Intel Core i5 or Ryzen 5 2500U', '10th-gen Intel Core i5 or Ryzen 5 3600 or better'],
      ['Graphics', 'Integrated graphics with WebGL 2, such as Intel UHD 620 or Radeon Vega 3', graphics,
        'Dedicated GTX 1050 Ti, RX 560 or better, or a device with Apple M1'],
      ram,
      ['Browser', browsers, browsers, 'Latest version of Chrome, Edge, Firefox or Safari'],
      ['Tablet or phone', 'iPad with A12 or 2018 iPad Pro (A12X) running iPadOS 16.4+. Mid-range Android device from 2019 with 4 GB of RAM',
        'iPad Air 4 (A14) or equivalent', 'iPad with M1, A15 or newer'],
      ['Connection', ...connection],
      ['Cache', '~150 MB', '~300 MB if you explore the entire game', '~300 MB'],
    ],
  },
  pt: {
    id: 'requisitos',
    title: 'Requisitos para jogar',
    lead: 'Flagrum requer conexão constante com a internet. Os requisitos e os fps são estimativas.',
    component: 'Componente',
    profiles: [
      ['Mínimos', 'Qualidade baixa · ~30 fps'],
      ['Médios', 'Qualidade alta · 30–60 fps'],
      ['Recomendados', 'Qualidade alta · 60 fps estáveis'],
    ],
    rows: [
      ['Processador', '2 núcleos e 4 threads (2015 ou posterior). Intel Core i3 de 6ª geração ou Ryzen 3 2200U',
        '4 núcleos. Intel Core i5 de 8ª geração ou Ryzen 5 2500U', 'Intel Core i5 de 10ª geração ou Ryzen 5 3600 ou superior'],
      ['Placa de vídeo', 'Integrada com WebGL 2, como Intel UHD 620 ou Radeon Vega 3', graphics,
        'Dedicada GTX 1050 Ti, RX 560 ou superior, ou um dispositivo com Apple M1'],
      ram,
      ['Navegador', browsers, browsers, 'Versão mais recente do Chrome, Edge, Firefox ou Safari'],
      ['Tablet ou celular', 'iPad com A12 ou iPad Pro de 2018 (A12X) com iPadOS 16.4+. Android intermediário de 2019 com 4 GB de RAM',
        'iPad Air 4 (A14) ou equivalente', 'iPad com M1, A15 ou superior'],
      ['Conexão', ...connection],
      ['Cache', '~150 MB', '~300 MB se explorar todo o jogo', '~300 MB'],
    ],
  },
};
