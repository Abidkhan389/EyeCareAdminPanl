import { saveAs } from 'file-saver';
// "universal-single-thread" builds the file on the calling thread (no web worker to bundle).
import writeXlsxFile from 'write-excel-file/universal-single-thread';

type Cell = string | number | null | { value: string; fontWeight: 'bold' };
type Row = Cell[];

const bold = (value: string): Cell => ({ value, fontWeight: 'bold' });

export class excelGeneratorService {
  /**
   * One block per doctor: a summary row, then a bold header and one row per patient,
   * with two blank rows between doctors.
   */
  static buildDoctorPatientRows(data: any[]): Row[] {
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

      docBlock.patients.forEach((p: any) => {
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
  static async buildDoctorPatientReport(data: any[]): Promise<Blob> {
    const rows = excelGeneratorService.buildDoctorPatientRows(data);
    return writeXlsxFile(rows as any, {
      sheet: 'Report',
      columns: Array.from({ length: 8 }, () => ({ width: 18 })),
    }).toBlob();
  }

  static async exportDoctorPatientReport(data: any[], fileName: string): Promise<void> {
    const blob = await excelGeneratorService.buildDoctorPatientReport(data);
    saveAs(blob, `${fileName}.xlsx`);
  }
}
