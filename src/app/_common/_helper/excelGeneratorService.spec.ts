import { unzipSync, strFromU8 } from 'fflate';

import { excelGeneratorService } from './excelGeneratorService';

describe('excelGeneratorService', () => {
  const doctor = {
    doctor: { doctorFirstName: 'Asad', doctorLastName: 'Khan', doctorCnic: '3520100000011', doctorMobile: '03001110011' },
    totalPatients: 2,
    patients: [
      { patientFirstName: 'Sara', patientLastName: 'Ali', patientCnic: '35201-0000001-1', patientCity: 'Lahore', patientMobile: '03001234567', timeSlot: '09:00 AM', docterDiscountFee: 1500, appointmentDate: '2027-03-03T00:00:00' },
      { patientFirstName: 'Omar', patientLastName: 'Raza', patientCnic: '35201-0000002-1', patientCity: 'Multan', patientMobile: '03007654321', timeSlot: '09:15 AM', docterDiscountFee: 1200, appointmentDate: '2027-03-04T00:00:00' },
    ],
  };

  it('lays out a summary row, a bold header, one row per patient and two spacer rows per doctor', () => {
    const rows = excelGeneratorService.buildDoctorPatientRows([doctor]);

    expect(rows[0]).toEqual(['Doctor', 'Asad Khan', 'CNIC', '3520100000011', 'Mobile', '03001110011', 'Total Patients', 2]);
    expect(rows[1]).toEqual([]);
    expect((rows[2][0] as { value: string; fontWeight: string })).toEqual({ value: 'Patient Name', fontWeight: 'bold' });
    expect(rows[3][0]).toBe('Sara Ali');
    expect(rows[3][5]).toBe(1500);
    expect(rows[4][0]).toBe('Omar Raza');
    expect(rows.length).toBe(1 + 1 + 1 + 2 + 2);
  });

  it('produces no rows for an empty report', () => {
    expect(excelGeneratorService.buildDoctorPatientRows([])).toEqual([]);
  });

  it('builds a real .xlsx (zip with a worksheet) that contains the data and a bold style', async () => {
    const blob = await excelGeneratorService.buildDoctorPatientReport([doctor]);
    expect(blob.size).toBeGreaterThan(1000);

    const files = unzipSync(new Uint8Array(await blob.arrayBuffer()));
    const names = Object.keys(files);
    expect(names).toContain('xl/workbook.xml');
    expect(names.some((n) => n.startsWith('xl/worksheets/sheet'))).toBeTrue();

    const text = names.filter((n) => n.endsWith('.xml')).map((n) => strFromU8(files[n])).join('\n');
    for (const expected of ['Asad Khan', 'Patient Name', 'Sara Ali', 'Omar Raza', 'Lahore', '1500']) {
      expect(text).withContext(expected).toContain(expected);
    }
    expect(strFromU8(files['xl/styles.xml'])).toContain('<b/>');
    expect(strFromU8(files['xl/workbook.xml'])).toContain('Report');
  });
});
