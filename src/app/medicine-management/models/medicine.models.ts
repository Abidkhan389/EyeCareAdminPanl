import { ListData } from '../../core/api/api-response';
import { Table } from '../../interfaces/ITable';

/** One row of the medicine list (`Medicine/GetAllByProc`). */
export interface MedicineListItem {
  id: string;
  serialNo: number;
  medicineName: string;
  medicineTypeName: string;
  medicineTypePotencyName: string | null;
  startingDate: string;
  expiryDate: string;
  /** 1 = active, 0 = inactive. */
  status: number;
}

/** Paging/sorting of the list plus the advanced-search field. */
export interface MedicineListRequest extends Table {
  medicineName?: string | null;
}

export type MedicineListData = ListData<MedicineListItem>;

/** Body of `Medicine/ActiveInActive`. */
export interface MedicineStatusRequest {
  id: string;
  status: number;
}

/** `Medicine/GetMedicineById`. */
export interface MedicineDetail {
  medicineName: string;
  medicineTypeId: string;
  medicineTypePotencyId: string;
  medicineTypePotencyName: string | null;
  medicineTypeName: string | null;
  doctorId: string | null;
  doctorName: string | null;
  potency: string | null;
  startingDate: string;
  expiryDate: string;
}

/** Body of `Medicine/AddEditmedicine`; `id` is only sent when editing. */
export interface SaveMedicineRequest {
  id?: string;
  medicineName: string;
  medicineTypeId: string;
  medicineTypePotencyId: string;
  expiryDate: Date | string;
}

/** Drop-down entry of `Medicine/GetMedicineTypesList`. */
export interface MedicineTypeOption {
  medicineTypeId: string;
  medicineTypeName: string;
}

/** Drop-down entry of `Medicine/GetMedicinePotencyByMedicineTypeId`. */
export interface MedicinePotencyOption {
  medicineTypePotencyId: string;
  medicineTypeId: string;
  potency: string;
}
