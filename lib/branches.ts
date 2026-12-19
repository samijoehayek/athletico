// lib/branches.ts
//
// The club's 10 branches — the one list behind the contact page map, its FAQ
// and the store's collection picker.

export interface Branch {
  /** Stable id, also stored on store orders. */
  id: string;
  name: string;
  phone: string;
  mapUrl: string;
  lat: number;
  lng: number;
  /** Branch photo in /public/branches. Until the club sends one, a branded placeholder shows. */
  image?: string;
}

export const BRANCHES: Branch[] = [
  {
    id: "cornet-chahwan",
    name: "Saint Joseph - Cornet Chahwan",
    phone: "+961 79 100 023",
    mapUrl: "https://maps.app.goo.gl/nY3A78bPXVdG6goR7",
    lat: 33.9166823,
    lng: 35.6336115,
    image: "/branches/cornet-chahwan.jpg",
  },
  {
    id: "sami-el-soleh",
    name: "Freres - Sami El Soleh",
    phone: "+961 79 100 025",
    mapUrl: "https://maps.app.goo.gl/HNs3XKgWSRuZysHm9",
    lat: 33.8713467,
    lng: 35.5176699,
    image: "/branches/sami-el-soleh.jpg",
  },
  {
    id: "horsh-tabet",
    name: "Hooligans - Horsh Tabet",
    phone: "+961 79 100 024",
    mapUrl: "https://maps.app.goo.gl/TWckchEYKzvzYGGh8",
    lat: 33.875421,
    lng: 35.536366,
    image: "/branches/horsh-tabet.jpg",
  },
  {
    id: "dbaye",
    name: "Athletico Sports City - Dbaye",
    phone: "+961 78 824 357",
    mapUrl: "https://maps.app.goo.gl/tRMG1gvVwQov67bu8",
    lat: 33.9460312,
    lng: 35.6006699,
    image: "/branches/dbaye.jpg",
  },
  {
    id: "mansourieh",
    name: "Mansourieh",
    phone: "+961 79 100 026",
    mapUrl: "https://maps.app.goo.gl/Ukhuv7swQHE2JHJf6",
    lat: 33.8524864,
    lng: 35.5699343,
    image: "/branches/mansourieh.jpg",
  },
  {
    id: "jal-el-dib",
    name: "Vclub - Jal el Dib",
    phone: "+961 76 499 049",
    mapUrl: "https://maps.app.goo.gl/6VKeRjoc45HKcfya9",
    lat: 33.9105636,
    lng: 35.5836163,
    image: "/branches/jal-el-dib.jpg",
  },
  {
    id: "jnah",
    name: "Jnah",
    phone: "+961 70 343 483",
    mapUrl: "https://maps.app.goo.gl/Uhr4Qznqtzuv27Bi8",
    lat: 33.8711738,
    lng: 35.4856033,
    image: "/branches/jnah.jpg",
  },
  {
    // Replaced Sin El Fil (Dec 2026). The pin is OpenStreetMap's point for the
    // school on Main Bchamoun Road; "Get directions" searches Google Maps by name.
    id: "lycee-national-choueifat",
    name: "Lycée National Choueifat",
    phone: "+961 71 434 903",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Lyc%C3%A9e+National+Choueifat",
    lat: 33.7964,
    lng: 35.4929,
    image: "/branches/lycee-national-choueifat.jpg",
  },
  {
    id: "dik-el-mahdi",
    name: "Champville - Dik el Mahdi",
    phone: "+961 70 886 980",
    mapUrl: "https://maps.app.goo.gl/rVJZNREX43geHS3VA",
    lat: 33.9334759,
    lng: 35.6198336,
    image: "/branches/dik-el-mahdi.jpg",
  },
  {
    id: "beit-mery",
    name: "Deir el Alaa Country Club - Beit Meri",
    phone: "+961 76 779 027",
    mapUrl: "https://maps.app.goo.gl/JiRUoKjUAHExPdS76",
    lat: 33.8552964,
    lng: 35.6051484,
    image: "/branches/beit-mery.jpg",
  },
];

export function getBranch(id: string): Branch | undefined {
  return BRANCHES.find((b) => b.id === id);
}
