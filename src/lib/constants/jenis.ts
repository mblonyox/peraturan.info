export enum JenisPeraturan {
  UU = "uu",
  Perppu = "perppu",
  PP = "pp",
  Perpres = "perpres",
  Permenkeu = "permenkeu",
}

export const JenisPeraturanOrders: JenisPeraturan[] = [
  JenisPeraturan.UU,
  JenisPeraturan.Perppu,
  JenisPeraturan.PP,
  JenisPeraturan.Perpres,
  JenisPeraturan.Permenkeu,
];

export const JenisPeraturanMap: Record<
  JenisPeraturan,
  { pendek: string; panjang: string }
> = {
  [JenisPeraturan.UU]: { pendek: "UU", panjang: "Undang-Undang" },
  [JenisPeraturan.Perppu]: {
    pendek: "Perpu",
    panjang: "Peraturan Pemerintah Penganti Undang-undang",
  },
  [JenisPeraturan.PP]: { pendek: "PP", panjang: "Peraturan Pemerintah" },
  [JenisPeraturan.Perpres]: {
    pendek: "Perpres",
    panjang: "Peraturan Presiden",
  },
  [JenisPeraturan.Permenkeu]: {
    pendek: "PMK",
    panjang: "Peraturan Menteri Keuangan",
  },
};
