import { Table } from '../../interfaces/ITable';

/** One row of the medicine type list (`VM_MedicineType` on the backend, plus the paging fields). */
export interface MedicineTypeRow {
  id: string;
  typeName: string;
  medicinePotency: string[] | null;
  /** 1 = active, 0 = inactive. */
  status: number;
  serialNo: number;
}

/** What `getMedicineTypeById` answers with (`VM_MedicinetypeById`). */
export interface MedicineTypeDetail {
  typeName: string;
  medicinePotency: string[] | null;
}

/** Body of `ActiveInActive`. */
export interface MedicineTypeStatusRequest {
  id: string;
  status: 0 | 1;
}

/** Body of `addEditmedicineType`; `medicineTypeId` is only sent when editing. */
export interface AddEditMedicineTypeRequest {
  medicineTypeId?: string;
  typeName: string;
  medicinePotency: string[];
}

/** Body of `GetAllByProc`: the paging/sorting fields plus the search filter. */
export interface MedicineTypeListRequest extends Table {
  typeName?: string;
}
