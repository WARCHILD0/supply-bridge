export interface FacilityDirectoryEntry {
  name: string;
  address: string;
  location: string;
}

/**
 * A practical quick-select list for the prototype. Selection only assists
 * onboarding; identity and regulatory status are still verified separately.
 */
export const lagosFacilityDirectory: FacilityDirectoryEntry[] = [
  ["Lagos University Teaching Hospital (LUTH)", "Idi-Araba, Mushin, Lagos", "Lagos"],
  ["Lagos State University Teaching Hospital (LASUTH)", "1-5 Oba Akinjobi Way, Ikeja, Lagos", "Lagos"],
  ["National Orthopaedic Hospital, Igbobi", "Ikorodu Road, Igbobi, Lagos", "Lagos"],
  ["Federal Medical Centre, Ebute-Metta", "1A Railway Compound, Ebute-Metta, Lagos", "Lagos"],
  ["Lagos Island General Hospital", "1 Broad Street, Lagos Island, Lagos", "Lagos"],
  ["Randle General Hospital", "Randle Road, Surulere, Lagos", "Lagos"],
  ["Mainland Hospital, Yaba", "54 Borno Way, Yaba, Lagos", "Lagos"],
  ["Massey Street Children's Hospital", "Massey Street, Lagos Island, Lagos", "Lagos"],
  ["Lagos Island Maternity Hospital", "Campbell Street, Lagos Island, Lagos", "Lagos"],
  ["Gbagada General Hospital", "Diya Street, Gbagada, Lagos", "Lagos"],
  ["Apapa General Hospital", "Wharf Road, Apapa, Lagos", "Lagos"],
  ["Ajeromi General Hospital", "Ajeromi-Ifelodun, Lagos", "Lagos"],
  ["Alimosho General Hospital", "Alimosho, Lagos", "Lagos"],
  ["Amuwo Odofin General Hospital", "Festac Town, Amuwo Odofin, Lagos", "Lagos"],
  ["Ifako-Ijaiye General Hospital", "Ifako-Ijaiye, Lagos", "Lagos"],
  ["Mushin General Hospital", "Mushin, Lagos", "Lagos"],
  ["Surulere General Hospital", "Surulere, Lagos", "Lagos"],
  ["Shomolu General Hospital", "Shomolu, Lagos", "Lagos"],
  ["Badagry General Hospital", "Badagry, Lagos", "Lagos"],
  ["Epe General Hospital", "Epe, Lagos", "Lagos"],
  ["Ijede General Hospital", "Ijede, Ikorodu, Lagos", "Lagos"],
  ["Ibeju-Lekki General Hospital", "Ibeju-Lekki, Lagos", "Lagos"],
  ["Agbowa General Hospital", "Agbowa, Lagos", "Lagos"],
  ["Orile-Agege General Hospital", "Orile-Agege, Lagos", "Lagos"],
  ["Eti-Osa Maternal and Child Centre", "Eti-Osa, Lagos", "Lagos"],
  ["Harvey Road Health Centre", "Yaba, Lagos", "Lagos"],
  ["Onikan Health Centre", "Onikan, Lagos Island, Lagos", "Lagos"],
  ["Ebute-Metta Health Centre", "Ebute-Metta, Lagos", "Lagos"],
  ["Ketu-Ejinrin Health Centre", "Ketu-Ejinrin, Lagos", "Lagos"],
  ["ABAT Comprehensive Health Centre", "Lagos, Nigeria", "Lagos"],
  ["Lagoon Hospitals", "8 Marine Road, Apapa, Lagos", "Lagos"],
  ["Reddington Hospital", "12 Idowu Martins Street, Victoria Island, Lagos", "Lagos"],
  ["Evercare Hospital Lekki", "Admiralty Way, Lekki Phase 1, Lagos", "Lagos"],
  ["St. Nicholas Hospital", "57 Campbell Street, Lagos Island, Lagos", "Lagos"],
  ["First Consultant Hospital", "16/24 Ikoyi Crescent, Ikoyi, Lagos", "Lagos"],
  ["The Eko Hospital", "31 Mobolaji Bank Anthony Way, Ikeja, Lagos", "Lagos"],
  ["Duchess International Hospital", "171B Rauf Aregbesola Street, Victoria Island, Lagos", "Lagos"],
  ["Paelon Memorial Hospital", "1221A Bishop Oluwole Street, Victoria Island, Lagos", "Lagos"],
  ["Nigerian-German Hospital", "142B Akerele Road, Surulere, Lagos", "Lagos"],
  ["Euracare Multi-Specialist Hospital", "293A Ajose Adeogun Street, Victoria Island, Lagos", "Lagos"],
].map(([name, address, location]) => ({ name, address, location }));

export function findLagosFacility(name: string): FacilityDirectoryEntry | undefined {
  const normalized = name.trim().toLocaleLowerCase();
  return lagosFacilityDirectory.find((facility) => facility.name.toLocaleLowerCase() === normalized);
}
