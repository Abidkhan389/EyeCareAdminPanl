import { saveAs } from 'file-saver';
// "universal-single-thread" builds the file on the calling thread (no web worker to bundle).
import writeXlsxFile, { type Row as XlsxRow } from 'write-excel-file/universal-single-thread';

/** One patient line of the doctor report. */
export interface ReportPatient {
  patientFirstName: string;
  patientLastName: string;
  patientCnic: string;
  patientCity: string;
  patientMobile: string;
  timeSlot: string;
  docterDiscountFee: number;
  appointmentDate: string;
}

/** One doctor of the report with the doctor's patients. */
export interface ReportDoctorBlock {
  doctor: {
    doctorFirstName: string;
    doctorLastName: string;
    doctorCnic: string;
    doctorMobile: string;
  };
  totalPatients: number;
  patients: ReportPatient[];
}

type Cell = string | number | null | { value: string; fontWeight: 'bold' };
type Row = Cell[];

const bold = (value: string): Cell => ({ value, fontWeight: 'bold' });

export class excelGeneratorService {
  /**
   * One block per doctor: a summary row, then a bold header and one row per patient,
   * with two blank rows between doctors.
   */
  static buildDoctorPatientRows(data: ReportDoctorBlock[]): Row[] {
    const rows: Row[] = [];

    data.forEach((docBlock) => {
      // Doctor header (single row)
      rows.push([
        'Doctor',
        `${docBlock.doctor.doctorFirstName} ${docBlock.doctor.doctorLastName}`,
        'CNIC',
        docBlock.doctor.doctorCnic,
        'Mobile',
        docBlock.doctor.doctorMobile,
        'Total Patients',
        docBlock.totalPatients,
      ]);

      rows.push([]);

      // Patient table header (bold)
      rows.push([
        bold('Patient Name'),
        bold('CNIC'),
        bold('City'),
        bold('Mobile'),
        bold('TimeSlot'),
        bold('Fee'),
        bold('Appointment Date'),
      ]);

      docBlock.patients.forEach((p) => {
        rows.push([
          `${p.patientFirstName} ${p.patientLastName}`,
          p.patientCnic,
          p.patientCity,
          p.patientMobile,
          p.timeSlot,
          p.docterDiscountFee,
          new Date(p.appointmentDate).toLocaleDateString(),
        ]);
      });

      rows.push([]);
      rows.push([]);
    });

    return rows;
  }

  /** The finished .xlsx file. */
  static async buildDoctorPatientReport(data: ReportDoctorBlock[]): Promise<Blob> {
    const rows = excelGeneratorService.buildDoctorPatientRows(data);
    // The library's row type does not model our `{ value, fontWeight }` header cells, hence the cast.
    return writeXlsxFile(rows as unknown as XlsxRow[], {
      sheet: 'Report',
      columns: Array.from({ length: 8 }, () => ({ width: 18 })),
    }).toBlob();
  }

  static async exportDoctorPatientReport(data: ReportDoctorBlock[], fileName: string): Promise<void> {
    const blob = await excelGeneratorService.buildDoctorPatientReport(data);
    saveAs(blob, `${fileName}.xlsx`);
  }
}
