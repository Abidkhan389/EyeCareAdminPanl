/** Body of `Medicine/GetAllDoctorMedicine`: the medicines one doctor prescribes. */
export interface DoctorMedicineRequest {
  doctorId: string;
}

export interface DoctorMedicineOption {
  medicineId: string;
  medicineName: string;
}

/** Body of `Medicine/GetDoctorMedicinePotencyById`. */
export interface DoctorMedicinePotencyRequest {
  medicineId: string;
}

export interface DoctorMedicinePotency {
  potencyId: string;
  potency: string;
}

export interface DoctorIdEntry {
  doctorId: string;
}

/** `Medicine/GetDoctorMedicineMappingList`: the doctors assigned to a medicine. */
export interface DoctorMedicineMapping {
  medicineId: string;
  doctorIds: DoctorIdEntry[] | null;
}

/** Body of `Medicine/CreateDoctorMedicineMapping`. */
export interface SaveDoctorMedicineRequest {
  id?: string;
  medicineId: string;
  doctorIds: DoctorIdEntry[];
}
